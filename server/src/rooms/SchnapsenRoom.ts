import { StateView } from "@colyseus/schema";
import { Room, ServerError, type AuthContext, type Client, type Delayed } from "colyseus";
import { hasCheckin, publicUser, type PublicUser, userFromToken } from "../auth.js";
import { randomSponsor, venueBranding } from "../api/router.js";
import { findVenueBySlug, recordMatch, type VenueRow } from "../db.js";
import { chooseBotAction, type BotAction } from "../game/bot.js";
import { cardId, type CardData } from "../game/cards.js";
import { Match, other, type Seat } from "../game/engine.js";
import {
  DEFAULT_PRESET,
  parseDeck,
  parseRules,
  parseSettings,
  presetOf,
  type Rules,
  ONLINE_PRESET,
  DEFAULT_DECK,
} from "../game/rules.js";
import {
  Branding,
  Card,
  GameState,
  HandResult,
  Marriage,
  PlayedCard,
  Player,
  TableRules,
} from "./schema/GameState.js";

/** Timings in ms. Tests shorten them. */
export const timing = {
  /** How long a finished trick stays on the table. */
  trickPause: 1300,
  /** Pause before the next hand starts by itself. */
  nextHand: 10_000,
  /** Time per move; after that the server plays for the player. */
  turn: 45_000,
  /** Bot thinking time. */
  bot: 900,
};

/** How long a dropped player keeps their seat, in seconds. */
const RECONNECT_SECONDS = 90;

export interface CreateOptions {
  /** Venue slug for a table at a Wirtshaus. */
  venue?: string;
  /** Check-in from scanning the venue's QR code; needed for its tables. */
  checkin?: string;
  /** Play against the computer. */
  bot?: boolean;
  /** Not listed; join by link only. */
  private?: boolean;
  /**
   * Rule variant: a preset name ("weich", "scharf", "turnier") or, for private
   * and computer tables, an object of switches. Venue tables use the house rules.
   */
  rules?: unknown;
  /** "doppeldeutsch" or "franzoesisch". Venue tables use the venue's deck. */
  deck?: string;
  /** Matchmaking key, see TableMetadata.settings. */
  settings?: string;
}

export interface TableMetadata {
  players: string[];
  /** Venue slug, or "" for online tables. Matchmaking filters on it. */
  venue: string;
  venueName: string;
  bot: boolean;
  private: boolean;
  /**
   * Matchmaking key for the settings: "haus" at venues, otherwise
   * "<preset>|<deck>". Online players only meet players who chose the same.
   */
  settings: string;
  /** Rule preset name, or "eigene". */
  preset: string;
  deck: string;
}

type SeatUser = { userId: number | null; sessionId: string };

export class SchnapsenRoom extends Room<{
  state: GameState;
  metadata: TableMetadata;
  auth: PublicUser;
}> {
  maxClients = 2;
  state = new GameState();

  private match?: Match;
  private seats: [SeatUser | null, SeatUser | null] = [null, null];
  private venue?: VenueRow;
  private timer?: Delayed;
  private turnTimer?: Delayed;
  private botTimer?: Delayed;
  private matchRecorded = false;
  private rules: Rules = parseRules(DEFAULT_PRESET);

  messages = {
    play: (client: Client, message: { card?: unknown; announce?: unknown }) => {
      const seat = this.seatOf(client.sessionId);
      if (seat === null || this.state.phase !== "playing" || !this.match) return;
      if (this.match.hand.play(seat, String(message?.card), message?.announce === true)) {
        this.afterMove();
      }
    },
    exchange: (client: Client) => {
      const seat = this.seatOf(client.sessionId);
      if (seat === null || this.state.phase !== "playing" || !this.match) return;
      if (this.match.hand.exchange(seat)) this.afterMove();
    },
    close: (client: Client) => {
      const seat = this.seatOf(client.sessionId);
      if (seat === null || this.state.phase !== "playing" || !this.match) return;
      if (this.match.hand.close(seat)) this.afterMove();
    },
    /** Ready for the next hand, or for a rematch after a Bummerl. */
    ready: (client: Client) => {
      const player = this.state.players.get(client.sessionId);
      if (!player) return;
      if (this.state.phase === "handOver" || this.state.phase === "matchOver") {
        player.ready = true;
        this.checkReady();
      }
    },
  };

  static async onAuth(token: string, _options: unknown, _context: AuthContext) {
    const user = userFromToken(token);
    if (!user) throw new ServerError(401, "login_required");
    // Management accounts of Wirtshäuser do not play.
    if (user.role === "venue") throw new ServerError(403, "owner_account");
    return publicUser(user);
  }

  onCreate(options: CreateOptions = {}) {
    if (options.venue) {
      this.venue = findVenueBySlug(String(options.venue));
      if (!this.venue) throw new ServerError(404, "venue_not_found");
      this.state.venueSlug = this.venue.slug;
      this.state.venueName = this.venue.name;
    }

    // Venue tables show the venue's own art; online tables show a rotating sponsor.
    const sponsor = this.venue ? (this.venue.sponsor ? this.venue : undefined) : randomSponsor();
    if (sponsor) this.state.branding = new Branding(venueBranding(sponsor));

    this.state.vsBot = options.bot === true;
    this.state.isPrivate = options.private === true;
    // A Wirtshaus is for people at the venue: no games against the computer there.
    if (this.venue && this.state.vsBot) throw new ServerError(400, "no_bot_at_venue");
    // Only guests in the pub, who scanned its QR code, play at its tables.
    if (this.venue && !hasCheckin(options.checkin, this.venue.id)) {
      throw new ServerError(403, "checkin_required");
    }

    // Rules and deck: house settings at a venue, fixed rules online,
    // the creator's choice at private and computer tables.
    if (this.venue) {
      const house = parseSettings(this.venue.settings);
      this.rules = house.rules;
      this.state.deck = house.deck;
    } else if (this.isOnline) {
      this.rules = parseRules(ONLINE_PRESET);
      this.state.deck = DEFAULT_DECK;
    } else {
      this.rules = parseRules(options.rules);
      this.state.deck = parseDeck(options.deck);
    }
    this.state.rules = new TableRules({ ...this.rules, preset: presetOf(this.rules) });
    if (this.state.vsBot) this.maxClients = 1;
    if (this.state.isPrivate || this.state.vsBot) void this.setPrivate(true);
    this.updateMetadata();
  }

  onJoin(client: Client, options: CreateOptions = {}, auth?: PublicUser) {
    const user = auth ?? (client.auth as PublicUser);
    if (this.venue && !hasCheckin(options.checkin, this.venue.id)) {
      throw new ServerError(403, "checkin_required");
    }
    for (const seat of this.seats) {
      if (seat && seat.userId === user.id) throw new ServerError(409, "already_seated");
    }

    const seat: Seat = this.seats[0] === null ? 0 : 1;
    this.seats[seat] = { userId: user.id, sessionId: client.sessionId };
    const player = new Player({ name: user.username, seat });
    this.state.players.set(client.sessionId, player);
    this.grantView(client, player);

    if (this.state.vsBot) {
      this.seats[1] = { userId: null, sessionId: "bot" };
      this.state.players.set("bot", new Player({ name: "Computer", seat: 1, isBot: true }));
    }

    this.updateMetadata();
    if (this.seats[0] && this.seats[1]) {
      void this.lock();
      this.startMatch(1);
    }
  }

  onDrop(client: Client) {
    const player = this.state.players.get(client.sessionId);
    if (player) player.connected = false;
    this.allowReconnection(client, RECONNECT_SECONDS).catch(() => {});
  }

  onReconnect(client: Client) {
    const player = this.state.players.get(client.sessionId);
    if (!player) return;
    player.connected = true;
    this.grantView(client, player);
  }

  onLeave(client: Client) {
    const seat = this.seatOf(client.sessionId);
    const player = this.state.players.get(client.sessionId);
    if (seat === null || !player) return;

    if (this.state.phase === "waiting") {
      this.state.players.delete(client.sessionId);
      this.seats[seat] = null;
      this.updateMetadata();
      return;
    }

    player.connected = false;
    player.left = true;
    if (this.match && this.match.winner === null) {
      // Leaving during a Bummerl gives it to the opponent.
      this.match.forfeit(seat);
      this.endMatch();
    }
    this.clearTimers();
    this.state.turn = -1;
  }

  onDispose() {
    this.clearTimers();
  }

  // Flow.

  private startMatch(firstDealer: Seat) {
    this.match = new Match(Math.random, firstDealer, this.rules);
    this.matchRecorded = false;
    this.state.matchWinner = -1;
    this.state.handNumber = 1;
    this.state.phase = "playing";
    this.forEachPlayer((p) => {
      p.ready = false;
      p.gamePoints = 0;
    });
    this.sync();
    this.schedule();
  }

  private afterMove() {
    this.sync();
    this.schedule();
  }

  /** Set the timers for whatever happens next: collect, bot move or turn timeout. */
  private schedule() {
    this.timer?.clear();
    this.turnTimer?.clear();
    this.botTimer?.clear();
    const hand = this.match?.hand;
    if (!hand || this.state.phase !== "playing") return;

    if (hand.result) {
      // Leave the last cards on the table for a moment before scoring.
      this.timer = this.clock.setTimeout(() => this.endHand(), timing.trickPause);
      return;
    }

    if (hand.trickWinner !== null) {
      this.timer = this.clock.setTimeout(() => {
        hand.collect();
        this.sync();
        this.schedule();
      }, timing.trickPause);
      return;
    }

    const seat = hand.turn;
    if (seat === null) return;
    if (this.seats[seat]?.userId === null) {
      this.botTimer = this.clock.setTimeout(() => this.autoMove(seat), timing.bot);
    } else {
      this.state.turnDeadline = this.clock.currentTime + timing.turn;
      this.turnTimer = this.clock.setTimeout(() => this.autoMove(seat), timing.turn);
    }
  }

  /** The bot's move, or a move made for a player whose time ran out. */
  private autoMove(seat: Seat) {
    const hand = this.match?.hand;
    if (!hand || hand.turn !== seat) return;
    const action: BotAction | null = chooseBotAction(hand, seat);
    if (!action) return;
    const ok =
      action.type === "exchange"
        ? hand.exchange(seat)
        : action.type === "close"
          ? hand.close(seat)
          : hand.play(seat, action.card, action.announce);
    if (ok) this.afterMove();
  }

  private endHand() {
    const match = this.match;
    if (!match || this.state.phase !== "playing") return;
    const decided = match.scoreHand();
    this.sync();
    if (decided) {
      this.endMatch();
      return;
    }
    this.state.phase = "handOver";
    this.state.turn = -1;
    this.forEachPlayer((p) => (p.ready = p.isBot));
    this.timer = this.clock.setTimeout(() => this.nextHand(), timing.nextHand);
  }

  private nextHand() {
    if (this.state.phase !== "handOver" || !this.match) return;
    this.timer?.clear();
    this.match.nextHand();
    this.state.handNumber = this.match.handNumber;
    this.state.phase = "playing";
    this.forEachPlayer((p) => (p.ready = false));
    this.sync();
    this.schedule();
  }

  private endMatch() {
    const match = this.match!;
    this.clearTimers();
    this.sync();
    this.state.phase = "matchOver";
    this.state.turn = -1;
    const winner = match.winner!;
    this.state.matchWinner = winner;
    this.forEachPlayer((p) => {
      p.ready = p.isBot;
      if (p.seat === other(winner)) p.bummerl += match.bummerlForLoser();
    });

    // Rankings count games between two people only.
    const w = this.seats[winner];
    const l = this.seats[other(winner)];
    if (!this.matchRecorded && w?.userId && l?.userId) {
      this.matchRecorded = true;
      recordMatch({
        kind: this.venue ? "venue" : this.state.isPrivate ? "private" : "online",
        venueId: this.venue?.id ?? null,
        winnerId: w.userId,
        loserId: l.userId,
        winnerPoints: match.gamePoints[winner],
        loserPoints: match.gamePoints[other(winner)],
      });
    }
  }

  private checkReady() {
    const players = [...this.state.players.values()];
    if (players.some((p) => p.left)) return;
    if (!players.every((p) => p.ready)) return;
    if (this.state.phase === "handOver") this.nextHand();
    else if (this.state.phase === "matchOver" && this.match) {
      this.startMatch(other(this.match.hand.dealer));
    }
  }

  // State sync.

  /** Copy the engine's state into the synced schema. */
  private sync() {
    const match = this.match;
    if (!match) return;
    const hand = match.hand;
    const s = this.state;

    s.turn = hand.turn ?? -1;
    s.dealer = hand.dealer;
    s.trumpSuit = hand.trumpSuit;
    s.stockCount = hand.stock.length;
    s.closed = hand.closed;
    s.closedBy = hand.closedBy ?? -1;
    const trump = hand.trumpCard;
    if (!trump) s.trumpCard = undefined;
    else if (!s.trumpCard || s.trumpCard.suit !== trump.suit || s.trumpCard.rank !== trump.rank) {
      s.trumpCard = new Card(trump);
    }

    syncPlayed(s.trick, hand.trick);
    syncPlayed(s.lastTrick, hand.lastTrick);
    if (s.marriages.length !== hand.marriages.length) {
      s.marriages.clear();
      for (const m of hand.marriages) s.marriages.push(new Marriage(m));
    }

    if (hand.result) {
      const r = hand.result;
      if (!s.result) {
        s.result = new HandResult({
          winner: r.winner,
          gamePoints: r.gamePoints,
          reason: r.reason,
          points0: r.points[0],
          points1: r.points[1],
        });
      }
    } else if (s.result) {
      s.result = undefined;
    }

    for (const [sessionId, player] of this.state.players) {
      const seat = player.seat as Seat;
      player.tricks = hand.tricks[seat];
      player.points = hand.points[seat];
      player.pending = hand.pending[seat];
      player.gamePoints = match.gamePoints[seat];

      const client = this.clients.getById(sessionId);
      const cards = hand.hands[seat];
      player.handCount = cards.length;
      syncCards(player.hand, cards, client);
      // Scharf: taken tricks are face down and may not be looked at.
      const open = this.rules.lookAtTricks;
      syncCards(player.won, open ? hand.won[seat] : [], client);
      syncCards(player.firstTrick, open ? hand.won[seat].slice(0, 2) : []);
    }
  }

  /** Let a client see their own hand and points. */
  private grantView(client: Client, player: Player) {
    const view = new StateView();
    view.add(player);
    for (const card of player.hand) view.add(card);
    for (const card of player.won) view.add(card);
    client.view = view;
  }

  /** Open table without a venue: strangers meet, the result counts in the ranking. */
  private get isOnline(): boolean {
    return !this.venue && !this.state.isPrivate && !this.state.vsBot;
  }

  private updateMetadata() {
    void this.setMetadata({
      players: [...this.state.players.values()].map((p) => p.name),
      venue: this.state.venueSlug,
      venueName: this.state.venueName,
      bot: this.state.vsBot,
      private: this.state.isPrivate,
      settings: this.venue ? "haus" : this.isOnline ? "online" : "eigene",
      preset: presetOf(this.rules),
      deck: this.state.deck,
    });
  }

  private seatOf(sessionId: string): Seat | null {
    if (this.seats[0]?.sessionId === sessionId) return 0;
    if (this.seats[1]?.sessionId === sessionId) return 1;
    return null;
  }

  private forEachPlayer(fn: (player: Player) => void) {
    for (const player of this.state.players.values()) fn(player);
  }

  private clearTimers() {
    this.timer?.clear();
    this.turnTimer?.clear();
    this.botTimer?.clear();
  }
}

/** Replace a card list when it changed; private lists also go into the owner's view. */
function syncCards(target: Player["hand"], source: CardData[], client?: Client) {
  if (target.map((c) => `${c.suit}-${c.rank}`).join() === source.map(cardId).join()) return;
  target.clear();
  for (const data of source) {
    const card = new Card(data);
    target.push(card);
    client?.view?.add(card);
  }
}

function syncPlayed(
  target: GameState["trick"],
  source: { seat: Seat; card: { suit: string; rank: string } }[],
) {
  const same =
    target.length === source.length &&
    source.every(
      (p, i) =>
        target[i].seat === p.seat &&
        target[i].suit === p.card.suit &&
        target[i].rank === p.card.rank,
    );
  if (same) return;
  target.clear();
  for (const p of source) target.push(new PlayedCard({ ...p.card, seat: p.seat }));
}
