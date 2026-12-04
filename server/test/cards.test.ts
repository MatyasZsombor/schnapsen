import { describe, expect, it } from "vitest";
import { beats, createDeck, legalFollows, shuffle, type CardData } from "../src/game/cards.js";

const c = (suit: CardData["suit"], rank: CardData["rank"]): CardData => ({ suit, rank });

describe("deck", () => {
  it("has 20 unique cards", () => {
    const ids = new Set(createDeck().map((card) => `${card.suit}-${card.rank}`));
    expect(ids.size).toBe(20);
  });

  it("shuffle keeps every card", () => {
    const deck = createDeck();
    expect(shuffle(deck)).toHaveLength(20);
    expect(new Set(shuffle(deck))).toEqual(new Set(deck));
  });
});

describe("beats", () => {
  it("higher card of the led suit wins", () => {
    expect(beats(c("hearts", "A"), c("hearts", "10"), "clubs")).toBe(true);
    expect(beats(c("hearts", "K"), c("hearts", "10"), "clubs")).toBe(false);
  });

  it("trump beats another suit", () => {
    expect(beats(c("clubs", "J"), c("hearts", "A"), "clubs")).toBe(true);
  });

  it("a different non-trump suit loses", () => {
    expect(beats(c("spades", "A"), c("hearts", "J"), "clubs")).toBe(false);
  });
});

describe("legalFollows", () => {
  const hand = [c("hearts", "J"), c("hearts", "A"), c("clubs", "Q"), c("spades", "10")];

  it("allows any card while the stock is open", () => {
    expect(legalFollows(hand, c("hearts", "10"), "clubs", false)).toHaveLength(4);
  });

  it("must follow suit and win when the stock is empty", () => {
    expect(legalFollows(hand, c("hearts", "10"), "clubs", true)).toEqual([c("hearts", "A")]);
  });

  it("must follow suit even when it cannot win", () => {
    const result = legalFollows(hand, c("hearts", "Q"), "clubs", true);
    expect(result).toEqual([c("hearts", "A")]);
    expect(
      legalFollows([c("hearts", "J"), c("clubs", "Q")], c("hearts", "A"), "clubs", true),
    ).toEqual([c("hearts", "J")]);
  });

  it("must trump without the led suit", () => {
    expect(legalFollows(hand, c("diamonds", "K"), "clubs", true)).toEqual([c("clubs", "Q")]);
  });
});
