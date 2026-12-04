import { StateView } from "@colyseus/schema";
import { Room, type Client, type CloseCode, type Delayed } from "colyseus";
import {
  HAND_SIZE,
  POINTS,
  WINNING_POINTS,
  beats,
  cardId,
  createDeck,
  legalFollows,
  shuffle,
  type CardData,
  type Rank,
  type Suit,
} from "../game/cards.js";
import { Card, GameState, PlayedCard, Player } from "./schema/GameState.js";

/** How long a finished trick stays on the table, in ms. */
const TRICK_PAUSE = 1200;

/** How long a dropped player keeps their seat, in seconds. */
const RECONNECT_SECONDS = 60;

const toData = (card: { suit: string; rank: string }): CardData => ({
  suit: card.suit as Suit,
  rank: card.rank as Rank,
});

export interface JoinOptions {
  name?: string;
}

export class SchnapsenRoom extends Room<{ state: GameState }> {
  maxClients = 2;
  state = new GameState();

  /** Remaining stock. Server-only, so nobody can peek at it. */
  private stock: CardData[] = [];
  private trickTimer?: Delayed;

  messages = {
    /** Play a card from the sender's hand. Every rule is checked here. */
    play: (client: Client, message: { card: string }) => {
      this.playCard(client.sessionId, message?.card);
    },
  };

  onJoin(client: Client, options: JoinOptions = {}) {
    const name = String(options.name ?? "")
      .trim()
      .slice(0, 20);
    const player = new Player({ name: name || `Player ${this.state.players.size + 1}` });
    this.state.players.set(client.sessionId, player);

    // The player's own hand is tagged .view(): only their view includes it.
    const view = new StateView();
    view.add(player);
    client.view = view;

    if (this.state.players.size === this.maxClients) {
      void this.lock();
      this.deal();
    }
  }

  onDrop(client: Client) {
    const player = this.state.players.get(client.sessionId);
    if (player) player.connected = false;
    this.allowReconnection(client, RECONNECT_SECONDS).catch(() => {});
  }

  onReconnect(client: Client) {
    const player = this.state.players.get(client.sessionId);
    if (player) player.connected = true;
  }

  onLeave(client: Client, _code: CloseCode) {
    this.state.players.delete(client.sessionId);
    if (this.state.phase === "playing") {
      // The opponent wins when someone leaves for good.
      this.finish([...this.state.players.keys()][0] ?? "");
    }
  }

  onDispose() {
    this.trickTimer?.clear();
  }

  /** Shuffle, deal five cards each and turn up the trump. */
  deal(random: () => number = Math.random) {
    this.stock = shuffle(createDeck(), random);
    const ids = [...this.state.players.keys()];

    for (const id of ids) {
      for (let i = 0; i < HAND_SIZE; i++) this.giveCard(id, this.stock.shift()!);
    }

    // The trump card lies face up under the stock and is drawn last.
    const trump = this.stock[this.stock.length - 1];
    this.state.trumpSuit = trump.suit;
    this.state.trumpCard = new Card(trump);
    this.state.stockCount = this.stock.length;

    this.state.phase = "playing";
    this.state.currentTurn = ids[0];
  }

  playCard(sessionId: string, id: unknown) {
    const state = this.state;
    if (state.phase !== "playing" || state.currentTurn !== sessionId) return;

    const player = state.players.get(sessionId);
    if (!player) return;

    const index = player.hand.findIndex((card) => cardId(toData(card)) === id);
    if (index === -1) return;

    const trump = state.trumpSuit as Suit;
    const card = toData(player.hand[index]);

    if (state.trick.length === 1) {
      const lead = toData(state.trick[0]);
      const allowed = legalFollows(player.hand.map(toData), lead, trump, this.stock.length === 0);
      if (!allowed.some((c) => cardId(c) === id)) return;
    }

    player.hand.splice(index, 1);
    player.handCount = player.hand.length;
    state.trick.push(new PlayedCard({ ...card, by: sessionId }));

    if (state.trick.length === 1) {
      state.currentTurn = this.opponentOf(sessionId);
      return;
    }

    // Second card: settle the trick, pause so both players can see it.
    const [first, second] = state.trick.map((c) => ({ ...toData(c), by: c.by }));
    const winnerId = beats(second, first, trump) ? second.by : first.by;
    const winner = state.players.get(winnerId)!;
    winner.points += POINTS[first.rank] + POINTS[second.rank];
    winner.tricks++;
    state.currentTurn = "";

    this.trickTimer = this.clock.setTimeout(() => this.endTrick(winnerId), TRICK_PAUSE);
  }

  private endTrick(winnerId: string) {
    const state = this.state;
    state.trick.clear();

    // Winner draws first, then the loser.
    const loserId = this.opponentOf(winnerId);
    for (const id of [winnerId, loserId]) {
      const card = this.stock.shift();
      if (card) this.giveCard(id, card);
    }
    state.stockCount = this.stock.length;
    if (this.stock.length === 0) state.trumpCard = undefined;

    const winner = state.players.get(winnerId)!;
    const handsEmpty = [...state.players.values()].every((p) => p.hand.length === 0);

    // Simplified ending: 66 points wins at once; otherwise the last trick wins.
    if (winner.points >= WINNING_POINTS || handsEmpty) {
      this.finish(winnerId);
    } else {
      state.currentTurn = winnerId;
    }
  }

  private finish(winnerId: string) {
    this.trickTimer?.clear();
    this.state.phase = "finished";
    this.state.currentTurn = "";
    this.state.winner = winnerId;
  }

  private giveCard(sessionId: string, data: CardData) {
    const player = this.state.players.get(sessionId)!;
    const card = new Card(data);
    player.hand.push(card);
    player.handCount = player.hand.length;
    // New cards must be added to the owner's view, or they stay hidden.
    this.clients.getById(sessionId)?.view?.add(card);
  }

  private opponentOf(sessionId: string): string {
    return [...this.state.players.keys()].find((id) => id !== sessionId) ?? "";
  }
}
