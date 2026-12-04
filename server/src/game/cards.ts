/**
 * Pure Schnapsen card rules. No Colyseus imports, so the client can use this
 * file too and it is easy to unit test.
 */

export const SUITS = ["hearts", "diamonds", "clubs", "spades"] as const;
export const RANKS = ["J", "Q", "K", "10", "A"] as const;

export type Suit = (typeof SUITS)[number];
export type Rank = (typeof RANKS)[number];

export interface CardData {
  suit: Suit;
  rank: Rank;
}

/** Card points. They also decide which card is higher inside a suit. */
export const POINTS: Record<Rank, number> = { J: 2, Q: 3, K: 4, "10": 10, A: 11 };

/** Points needed to win a game. */
export const WINNING_POINTS = 66;

export const HAND_SIZE = 5;

export const cardId = (card: CardData): string => `${card.suit}-${card.rank}`;

/** The 20-card Schnapsen deck, in a fixed order. */
export function createDeck(): CardData[] {
  return SUITS.flatMap((suit) => RANKS.map((rank) => ({ suit, rank })));
}

/** Fisher-Yates shuffle. Pass `random` to make it deterministic in tests. */
export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** True if `follow` beats `lead`, given the trump suit. */
export function beats(follow: CardData, lead: CardData, trump: Suit): boolean {
  if (follow.suit === lead.suit) return POINTS[follow.rank] > POINTS[lead.rank];
  return follow.suit === trump;
}

/**
 * Cards the second player may play.
 * While the stock is open any card is allowed. Once it is empty the player
 * must follow suit and win the trick if they can; without the suit they must
 * play a trump if they have one.
 */
export function legalFollows<T extends CardData>(
  hand: readonly T[],
  lead: CardData,
  trump: Suit,
  stockEmpty: boolean,
): T[] {
  if (!stockEmpty) return [...hand];

  const sameSuit = hand.filter((card) => card.suit === lead.suit);
  if (sameSuit.length > 0) {
    const winning = sameSuit.filter((card) => beats(card, lead, trump));
    return winning.length > 0 ? winning : sameSuit;
  }

  const trumps = hand.filter((card) => card.suit === trump);
  return trumps.length > 0 ? trumps : [...hand];
}
