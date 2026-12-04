/**
 * A simple computer opponent. It only uses what a player at the table could
 * know: its own hand, the trump card, the cards on the table and its own points.
 */
import { POINTS, WINNING_POINTS, beats, cardId, type CardData } from "./cards.js";
import type { Hand, Seat } from "./engine.js";

export type BotAction =
  { type: "exchange" } | { type: "close" } | { type: "play"; card: string; announce: boolean };

const value = (card: CardData) => POINTS[card.rank];

export function chooseBotAction(hand: Hand, seat: Seat): BotAction | null {
  if (hand.result !== null || hand.turn !== seat) return null;

  const cards = hand.hands[seat];
  const trump = hand.trumpSuit;
  const isTrump = (c: CardData) => c.suit === trump;
  const legal = new Set(hand.legalCards(seat));
  const playable = cards.filter((c) => legal.has(cardId(c)));
  const cheapest = (list: CardData[]) =>
    [...list].sort((a, b) => value(a) - value(b) || Number(isTrump(a)) - Number(isTrump(b)))[0];

  // Leading.
  if (hand.trick.length === 0) {
    if (hand.canExchange(seat)) return { type: "exchange" };

    // Announce a marriage, trumps first. Lead the Queen and keep the King.
    const suits = hand
      .marriageSuits(seat)
      .sort((a, b) => Number(b === trump) - Number(a === trump));
    if (suits.length > 0) {
      // Lead the Ober and keep the King, unless the rules demand the King.
      const rank = hand.rules.marriageEitherCard ? "Q" : "K";
      const card = cards.find((c) => c.suit === suits[0] && c.rank === rank)!;
      return { type: "play", card: cardId(card), announce: true };
    }

    // Close when the points are close to 66 and the trumps are strong.
    const trumpStrength = cards.filter(isTrump).reduce((sum, c) => sum + value(c), 0);
    if (
      hand.canClose(seat) &&
      hand.tricks[seat] > 0 &&
      hand.points[seat] >= 45 &&
      trumpStrength >= 21
    ) {
      return { type: "close" };
    }

    if (hand.strict) {
      // Cash the highest cards once following is forced.
      const best = [...playable].sort((a, b) => value(b) - value(a))[0];
      return { type: "play", card: cardId(best), announce: false };
    }

    // While drawing: lead a low card, avoid giving away trumps and Kings/Queens of a pair.
    const plain = playable.filter((c) => !isTrump(c) && value(c) < 10);
    const choice = cheapest(plain.length > 0 ? plain : playable);
    return { type: "play", card: cardId(choice), announce: false };
  }

  // Following.
  const lead = hand.trick[0].card;
  const winners = playable.filter((c) => beats(c, lead, trump));
  const losers = playable.filter((c) => !beats(c, lead, trump));
  const needed = WINNING_POINTS - hand.points[seat];

  const take = () => {
    // Prefer winning with the same suit, then the cheapest trump.
    const sameSuit = winners.filter((c) => c.suit === lead.suit);
    return cheapest(sameSuit.length > 0 ? sameSuit : winners);
  };

  if (winners.length > 0) {
    const winner = take();
    const gain = value(lead) + value(winner);
    const worthIt =
      hand.strict ||
      value(lead) >= 10 ||
      gain >= needed ||
      (winner.suit === lead.suit && !isTrump(winner));
    if (worthIt || losers.length === 0) {
      return { type: "play", card: cardId(winner), announce: false };
    }
  }

  const discard = cheapest(losers.length > 0 ? losers : playable);
  return { type: "play", card: cardId(discard), announce: false };
}
