/**
 * Austrian Schnapsen rules engine (two players, 20 cards).
 *
 * Pure TypeScript with no I/O, shared by the room, the bot and the tests.
 * The room calls the methods; every method checks the rules and returns
 * false (or throws nothing) when a move is not allowed.
 */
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
  type Suit,
} from "./cards.js";
import { PRESETS, type Rules } from "./rules.js";

export type Seat = 0 | 1;
export const other = (seat: Seat): Seat => (seat === 0 ? 1 : 0);

/** Game points that win a Bummerl. */
export const TARGET_GAME_POINTS = 7;

export type HandEndReason = "points" | "lastTrick" | "closedFailed" | "forfeit";

export interface HandResult {
  winner: Seat;
  gamePoints: 1 | 2 | 3;
  reason: HandEndReason;
  points: [number, number];
}

export interface Marriage {
  seat: Seat;
  suit: Suit;
  points: 20 | 40;
}

export interface PlayedCard {
  seat: Seat;
  card: CardData;
}

export class Hand {
  readonly dealer: Seat;
  readonly rules: Rules;
  trumpSuit: Suit;
  /** Remaining stock. The last card is the face-up trump card. */
  stock: CardData[];
  hands: [CardData[], CardData[]];
  /** Card points, including credited marriages. */
  points: [number, number] = [0, 0];
  /** Marriage points waiting for the player's first trick. */
  pending: [number, number] = [0, 0];
  tricks: [number, number] = [0, 0];
  /** Cards each player has won, two per trick, in the order won. */
  won: [CardData[], CardData[]] = [[], []];
  /** Whose move it is; null while a finished trick waits to be collected, or after the hand. */
  turn: Seat | null;
  trick: PlayedCard[] = [];
  lastTrick: PlayedCard[] = [];
  marriages: Marriage[] = [];
  /** Marriage announced with the card currently led. */
  announced: Marriage | null = null;
  closedBy: Seat | null = null;
  /** The opponent's points and tricks when the stock was closed. */
  closedAt: { points: number; tricks: number } | null = null;
  /** Winner of the trick on the table, waiting for collect(). */
  trickWinner: Seat | null = null;
  result: HandResult | null = null;

  constructor(dealer: Seat, random: () => number = Math.random, rules: Rules = PRESETS.weich) {
    this.dealer = dealer;
    this.rules = rules;
    const forehand = other(dealer);
    const deck = shuffle(createDeck(), random);
    const hands: [CardData[], CardData[]] = [[], []];
    hands[forehand] = deck.slice(0, HAND_SIZE);
    hands[dealer] = deck.slice(HAND_SIZE, HAND_SIZE * 2);
    this.hands = hands;
    this.stock = deck.slice(HAND_SIZE * 2);
    this.trumpSuit = this.stock[this.stock.length - 1].suit;
    this.turn = forehand;
  }

  get closed(): boolean {
    return this.closedBy !== null;
  }

  /** Face-up trump card, while the stock is open. */
  get trumpCard(): CardData | null {
    return !this.closed && this.stock.length > 0 ? this.stock[this.stock.length - 1] : null;
  }

  /** Follow suit and win rules apply once the stock is closed or empty. */
  get strict(): boolean {
    return this.closed || this.stock.length === 0;
  }

  private isLeading(seat: Seat): boolean {
    return this.result === null && this.turn === seat && this.trick.length === 0;
  }

  /**
   * Swap the trump Unter from the hand for the face-up trump card.
   * Scharf: not with only one card left on the trump card, and not before the first trick.
   */
  canExchange(seat: Seat): boolean {
    const minStock = this.rules.exchangeLastCard ? 2 : 3;
    const firstLead = this.tricks[0] + this.tricks[1] === 0;
    return (
      this.isLeading(seat) &&
      !this.closed &&
      this.stock.length >= minStock &&
      (this.rules.exchangeFirstLead || !firstLead) &&
      this.hands[seat].some((c) => c.suit === this.trumpSuit && c.rank === "J")
    );
  }

  exchange(seat: Seat): boolean {
    if (!this.canExchange(seat)) return false;
    const hand = this.hands[seat];
    const index = hand.findIndex((c) => c.suit === this.trumpSuit && c.rank === "J");
    const last = this.stock.length - 1;
    [hand[index], this.stock[last]] = [this.stock[last], hand[index]];
    return true;
  }

  /**
   * Close the stock ("zudrehen"): no more drawing, strict rules from now on.
   * Not allowed once only one card lies on the trump card.
   */
  canClose(seat: Seat): boolean {
    return this.isLeading(seat) && !this.closed && this.stock.length > 2;
  }

  close(seat: Seat): boolean {
    if (!this.canClose(seat)) return false;
    const opponent = other(seat);
    this.closedBy = seat;
    this.closedAt = { points: this.points[opponent], tricks: this.tricks[opponent] };
    return true;
  }

  /** Suits in which the player could announce a marriage (King and Ober) right now. */
  marriageSuits(seat: Seat): Suit[] {
    if (!this.isLeading(seat)) return [];
    // Scharf: only after the player has won a trick.
    if (!this.rules.marriageBeforeTrick && this.tricks[seat] === 0) return [];
    const hand = this.hands[seat];
    const has = (suit: Suit, rank: string) => hand.some((c) => c.suit === suit && c.rank === rank);
    const suits = [...new Set(hand.map((c) => c.suit))];
    return suits.filter((suit) => has(suit, "K") && has(suit, "Q"));
  }

  /** Card ids the player may play now. */
  legalCards(seat: Seat): string[] {
    if (this.result !== null || this.turn !== seat) return [];
    const hand = this.hands[seat];
    if (this.trick.length === 0) return hand.map(cardId);
    return legalFollows(hand, this.trick[0].card, this.trumpSuit, this.strict).map(cardId);
  }

  /**
   * Play a card. When leading with a King or Queen, `announce` declares the
   * marriage of that suit (20, or 40 in trumps).
   */
  play(seat: Seat, id: string, announce = false): boolean {
    if (!this.legalCards(seat).includes(id)) return false;
    const hand = this.hands[seat];
    const card = hand.find((c) => cardId(c) === id)!;

    if (this.trick.length === 0) {
      if (announce) {
        if (!(card.rank === "K" || card.rank === "Q")) return false;
        // Scharf: the King must be led.
        if (!this.rules.marriageEitherCard && card.rank !== "K") return false;
        if (!this.marriageSuits(seat).includes(card.suit)) return false;
        const marriage: Marriage = {
          seat,
          suit: card.suit,
          points: card.suit === this.trumpSuit ? 40 : 20,
        };
        this.marriages.push(marriage);
        this.announced = marriage;
        if (this.tricks[seat] > 0) this.points[seat] += marriage.points;
        else this.pending[seat] += marriage.points;
      } else {
        this.announced = null;
      }

      this.removeCard(seat, id);
      this.trick.push({ seat, card });

      // A marriage can take the player to 66 without another trick.
      if (this.points[seat] >= WINNING_POINTS) {
        this.finish(seat, "points");
        return true;
      }
      this.turn = other(seat);
      return true;
    }

    this.removeCard(seat, id);
    this.trick.push({ seat, card });

    const [lead, follow] = this.trick;
    const winner = beats(follow.card, lead.card, this.trumpSuit) ? follow.seat : lead.seat;
    this.points[winner] += POINTS[lead.card.rank] + POINTS[follow.card.rank];
    this.tricks[winner]++;
    this.won[winner].push(lead.card, follow.card);
    if (this.tricks[winner] === 1 && this.pending[winner] > 0) {
      this.points[winner] += this.pending[winner];
      this.pending[winner] = 0;
    }
    this.trickWinner = winner;
    this.turn = null;
    return true;
  }

  /** Take the finished trick off the table, draw cards and check for the end of the hand. */
  collect(): boolean {
    if (this.trickWinner === null || this.result !== null) return false;
    const winner = this.trickWinner;
    this.lastTrick = this.trick;
    this.trick = [];
    this.announced = null;
    this.trickWinner = null;

    if (this.points[winner] >= WINNING_POINTS) {
      this.finish(winner, "points");
      return true;
    }

    if (!this.closed && this.stock.length > 0) {
      this.hands[winner].push(this.stock.shift()!);
      this.hands[other(winner)].push(this.stock.shift()!);
    }

    if (this.hands[0].length === 0 && this.hands[1].length === 0) {
      if (this.closedBy !== null) this.finish(other(this.closedBy), "closedFailed");
      else this.finish(winner, "lastTrick");
      return true;
    }

    this.turn = winner;
    return true;
  }

  /** The player gives up the hand (for example by leaving). */
  forfeit(loser: Seat) {
    if (this.result !== null) return;
    const winner = other(loser);
    this.result = { winner, gamePoints: 3, reason: "forfeit", points: [...this.points] };
    this.turn = null;
  }

  private finish(winner: Seat, reason: HandEndReason) {
    const loser = other(winner);
    let gamePoints: 1 | 2 | 3;

    if (this.closedBy !== null && this.closedAt) {
      if (winner === this.closedBy) {
        // The closer made it: count the opponent's state at the time of closing,
        // or (tournament rule) at the end of the hand.
        const opp = this.rules.closingCountsAtClose
          ? this.closedAt
          : { points: this.points[loser], tricks: this.tricks[loser] };
        gamePoints = opp.tricks === 0 ? 3 : opp.points < 33 ? 2 : 1;
      } else {
        // The closer failed: the opponent scores 2, or 3 without a trick at closing.
        gamePoints = this.closedAt.tricks === 0 ? 3 : 2;
        reason = "closedFailed";
      }
    } else {
      gamePoints = this.tricks[loser] === 0 ? 3 : this.points[loser] < 33 ? 2 : 1;
    }

    this.result = { winner, gamePoints, reason, points: [...this.points] };
    this.turn = null;
  }

  private removeCard(seat: Seat, id: string) {
    const hand = this.hands[seat];
    hand.splice(
      hand.findIndex((c) => cardId(c) === id),
      1,
    );
  }
}

/** A Bummerl: hands until one player has 7 game points. */
export class Match {
  readonly rules: Rules;
  gamePoints: [number, number] = [0, 0];
  hand: Hand;
  handNumber = 1;
  winner: Seat | null = null;
  private readonly random: () => number;

  constructor(
    random: () => number = Math.random,
    firstDealer: Seat = 1,
    rules: Rules = PRESETS.weich,
  ) {
    this.random = random;
    this.rules = rules;
    this.hand = new Hand(firstDealer, random, rules);
  }

  /** Bummerl the loser gets: two for 0:7 when the Schneider-Bummerl rule is on. */
  bummerlForLoser(): number {
    if (this.winner === null) return 0;
    const loserPoints = this.gamePoints[other(this.winner)];
    return this.rules.schneiderBummerl && loserPoints === 0 ? 2 : 1;
  }

  /** Add the finished hand's game points. Returns true once the match is decided. */
  scoreHand(): boolean {
    const result = this.hand.result;
    if (!result || this.winner !== null) return this.winner !== null;
    this.gamePoints[result.winner] += result.gamePoints;
    if (this.gamePoints[result.winner] >= TARGET_GAME_POINTS) this.winner = result.winner;
    return this.winner !== null;
  }

  /** Deal the next hand; the deal alternates. */
  nextHand() {
    this.hand = new Hand(other(this.hand.dealer), this.random, this.rules);
    this.handNumber++;
  }

  forfeit(loser: Seat) {
    this.hand.forfeit(loser);
    this.winner = other(loser);
  }
}
