import { describe, expect, it } from "vitest";
import { chooseBotAction } from "../src/game/bot.js";
import { cardId, type CardData, type Rank, type Suit } from "../src/game/cards.js";
import { Hand, Match, other, type Seat } from "../src/game/engine.js";
import { PRESETS, parseRules, parseSettings, presetOf, type Rules } from "../src/game/rules.js";

const S: Record<string, Suit> = { h: "hearts", d: "diamonds", c: "clubs", s: "spades" };
/** "hA" = Ace of hearts, "s10" = Ten of spades. */
const c = (code: string): CardData => ({ suit: S[code[0]], rank: code.slice(1) as Rank });
const cs = (codes: string) => codes.split(" ").map(c);
const id = (code: string) => cardId(c(code));

/** A hand with known cards. Seat 0 is forehand (leads first). */
function setup(opts: {
  p0: string;
  p1: string;
  stock: string;
  trump?: Suit;
  turn?: Seat;
  rules?: Rules;
}): Hand {
  const hand = new Hand(1, () => 0.5, opts.rules);
  hand.hands = [cs(opts.p0), cs(opts.p1)];
  hand.stock = opts.stock ? cs(opts.stock) : [];
  hand.trumpSuit = opts.trump ?? hand.stock[hand.stock.length - 1]?.suit ?? "clubs";
  hand.turn = opts.turn ?? 0;
  return hand;
}

function trick(hand: Hand, lead: string, follow: string) {
  const leader = hand.turn as Seat;
  expect(hand.play(leader, id(lead))).toBe(true);
  expect(hand.play(other(leader), id(follow))).toBe(true);
  expect(hand.collect()).toBe(true);
}

describe("dealing", () => {
  it("gives five cards each, ten to the stock, and forehand leads", () => {
    const hand = new Hand(1);
    expect(hand.hands[0]).toHaveLength(5);
    expect(hand.hands[1]).toHaveLength(5);
    expect(hand.stock).toHaveLength(10);
    expect(hand.trumpCard).toEqual(hand.stock[9]);
    expect(hand.turn).toBe(0);
  });
});

describe("tricks", () => {
  it("scores the trick and lets the winner draw first", () => {
    const hand = setup({
      p0: "hA hK dJ sQ cJ",
      p1: "h10 dQ dK sJ s10",
      stock: "d10 dA hJ hQ sK sA cQ cK c10 cA",
    });
    trick(hand, "hA", "h10");
    expect(hand.points).toEqual([21, 0]);
    expect(hand.tricks).toEqual([1, 0]);
    expect(hand.hands[0].map(cardId)).toContain(id("d10"));
    expect(hand.hands[1].map(cardId)).toContain(id("dA"));
    expect(hand.turn).toBe(0);
  });

  it("does not force following suit while the stock is open", () => {
    const hand = setup({ p0: "hA", p1: "h10 cJ", stock: "d10 dA hJ cA" });
    hand.play(0, id("hA"));
    expect(hand.legalCards(1).sort()).toEqual([id("h10"), id("cJ")].sort());
  });

  it("forces follow suit and winning once the stock is empty", () => {
    const hand = setup({ p0: "hK", p1: "hA hJ cJ", stock: "", trump: "clubs" });
    hand.play(0, id("hK"));
    expect(hand.legalCards(1)).toEqual([id("hA")]);
  });

  it("forces a trump without the led suit", () => {
    const hand = setup({ p0: "hK", p1: "dA cJ", stock: "", trump: "clubs" });
    hand.play(0, id("hK"));
    expect(hand.legalCards(1)).toEqual([id("cJ")]);
  });

  it("rejects a card out of turn or not in hand", () => {
    const hand = setup({ p0: "hA", p1: "h10", stock: "d10 dA hJ cA" });
    expect(hand.play(1, id("h10"))).toBe(false);
    expect(hand.play(0, id("sA"))).toBe(false);
  });
});

describe("marriages", () => {
  it("keeps marriage points pending until the first trick", () => {
    const hand = setup({
      p0: "hK hQ dJ sJ cJ",
      p1: "hA d10 dK sQ s10",
      stock: "d10 dA hJ cQ sK sA dQ cK c10 cA",
    });
    expect(hand.marriageSuits(0)).toEqual(["hearts"]);
    expect(hand.play(0, id("hQ"), true)).toBe(true);
    expect(hand.pending[0]).toBe(20);
    expect(hand.points[0]).toBe(0);
    hand.play(1, id("hA"));
    hand.collect();
    // Seat 1 won; seat 0 still has no trick, so the 20 stays pending.
    expect(hand.points[1]).toBe(14);
    expect(hand.pending[0]).toBe(20);

    // Seat 1 leads, seat 0 wins with a trump and gets the 20 credited.
    hand.play(1, id("sQ"));
    hand.play(0, id("cJ"));
    hand.collect();
    expect(hand.points[0]).toBe(3 + 2 + 20);
    expect(hand.pending[0]).toBe(0);
  });

  it("counts 40 in trumps and can end the hand at 66", () => {
    const hand = setup({
      p0: "cK cQ dJ sJ hJ",
      p1: "hA d10 dK sQ s10",
      stock: "d10 dA hQ cQ sK sA dQ hK c10 cA",
      trump: "clubs",
    });
    hand.tricks[0] = 1;
    hand.points[0] = 30;
    hand.play(0, id("cK"), true);
    expect(hand.result).toMatchObject({ winner: 0, reason: "points" });
  });

  it("only allows announcing with the King or Queen of the pair", () => {
    const hand = setup({ p0: "hK hQ hA", p1: "dA", stock: "d10 dJ c10 cA" });
    expect(hand.play(0, id("hA"), true)).toBe(false);
  });
});

describe("trump exchange and closing", () => {
  it("swaps the trump jack for the trump card", () => {
    const hand = setup({ p0: "cJ hA", p1: "dA d10", stock: "hJ hQ sK cA" });
    expect(hand.canExchange(0)).toBe(true);
    hand.exchange(0);
    expect(hand.hands[0].map(cardId)).toContain(id("cA"));
    expect(hand.trumpCard).toEqual(c("cJ"));
  });

  it("allows the exchange with one card on the trump card only in soft play", () => {
    const soft = setup({ p0: "cJ hA", p1: "dA d10", stock: "hJ cA" });
    expect(soft.canExchange(0)).toBe(true);
    const sharp = setup({ p0: "cJ hA", p1: "dA d10", stock: "hJ cA", rules: PRESETS.scharf });
    sharp.tricks = [1, 0];
    expect(sharp.canExchange(0)).toBe(false);
  });

  it("closing stops drawing and makes the rules strict", () => {
    const hand = setup({
      p0: "hA h10 hK cA c10",
      p1: "hJ dA d10 dK sJ",
      stock: "dJ dQ sA s10 sK sQ hQ cQ cK cJ",
      trump: "clubs",
    });
    expect(hand.close(0)).toBe(true);
    expect(hand.trumpCard).toBeNull();
    hand.play(0, id("hA"));
    expect(hand.legalCards(1)).toEqual([id("hJ")]);
    hand.play(1, id("hJ"));
    hand.collect();
    expect(hand.hands[0]).toHaveLength(4);
    expect(hand.stock).toHaveLength(10);
  });

  it("cannot close when only one card lies on the trump card", () => {
    const hand = setup({ p0: "hA h10 hK cA c10", p1: "hJ dA d10 dK sJ", stock: "dJ cQ" });
    expect(hand.canClose(0)).toBe(false);
    expect(hand.close(0)).toBe(false);
    hand.stock = cs("dJ dQ cQ");
    expect(hand.close(0)).toBe(true);
  });

  it("keeps the cards each player won, in order", () => {
    const hand = setup({
      p0: "hA h10 hK cA c10",
      p1: "hJ dA d10 dK sJ",
      stock: "dJ dQ sA s10 sK sQ hQ cQ cK cJ",
      trump: "clubs",
    });
    trick(hand, "hA", "hJ");
    trick(hand, "cA", "dK");
    expect(hand.won[0]).toEqual(cs("hA hJ cA dK"));
    expect(hand.won[1]).toEqual([]);
  });

  it("gives the closer game points by the opponent's state at closing", () => {
    const hand = setup({
      p0: "hA h10 cA c10 cK",
      p1: "hJ dA dQ dK sJ",
      stock: "dJ d10 sA s10 sK sQ hQ hK cQ cJ",
      trump: "clubs",
    });
    hand.close(0);
    trick(hand, "hA", "hJ"); // 13
    trick(hand, "h10", "dQ"); // 26
    trick(hand, "cA", "dK"); // 41
    trick(hand, "c10", "sJ"); // 53
    trick(hand, "cK", "dA"); // 68
    expect(hand.result).toMatchObject({ winner: 0, gamePoints: 3, reason: "points" });
  });

  it("gives the opponent 2 or 3 game points when the closer fails", () => {
    const hand = setup({
      p0: "hJ sJ dJ hQ sQ",
      p1: "hA h10 dA d10 sA",
      stock: "dQ dK sK s10 hK cQ cK cJ c10 cA",
      trump: "clubs",
    });
    hand.close(0);
    trick(hand, "hJ", "hA");
    expect(hand.turn).toBe(1);
    trick(hand, "dA", "dJ");
    trick(hand, "h10", "hQ");
    trick(hand, "d10", "sJ");
    trick(hand, "sA", "sQ");
    expect(hand.result).toMatchObject({ winner: 1, gamePoints: 3, reason: "closedFailed" });
  });
});

describe("rule variants", () => {
  const sharp = { rules: PRESETS.scharf };

  it("scharf: no exchange before the first trick", () => {
    const hand = setup({ p0: "cJ hA", p1: "dA d10", stock: "hJ hQ sK cA", ...sharp });
    expect(hand.canExchange(0)).toBe(false);
    hand.tricks = [0, 1];
    expect(hand.canExchange(0)).toBe(true);
  });

  it("scharf: no marriage before the player's first trick", () => {
    const hand = setup({ p0: "hK hQ hA", p1: "dA", stock: "d10 dJ c10 cA", ...sharp });
    expect(hand.marriageSuits(0)).toEqual([]);
    expect(hand.play(0, id("hQ"), true)).toBe(false);
    hand.tricks[0] = 1;
    expect(hand.marriageSuits(0)).toEqual(["hearts"]);
  });

  it("scharf: the King must be led after announcing", () => {
    const hand = setup({ p0: "hK hQ hA", p1: "dA", stock: "d10 dJ c10 cA", ...sharp });
    hand.tricks[0] = 1;
    expect(hand.play(0, id("hQ"), true)).toBe(false);
    expect(hand.play(0, id("hK"), true)).toBe(true);
    expect(hand.marriages).toHaveLength(1);
  });

  it("weich: the Ober may be led and the marriage waits for a trick", () => {
    const hand = setup({ p0: "hK hQ hA", p1: "dA", stock: "d10 dJ c10 cA" });
    expect(hand.play(0, id("hQ"), true)).toBe(true);
    expect(hand.pending[0]).toBe(20);
  });

  it("turnier: after closing, the opponent's points at the end count", () => {
    const play = (rules: Rules) => {
      const hand = setup({
        p0: "hA h10 cA c10 cK",
        p1: "hJ dA dQ cJ sJ",
        stock: "dJ d10 sA s10 sK sQ hQ hK cQ dK",
        trump: "clubs",
        rules,
      });
      hand.points[0] = 20; // from an earlier trick and marriage
      hand.tricks[0] = 1;
      hand.close(0); // the opponent has no trick yet
      trick(hand, "hA", "hJ"); // 33
      trick(hand, "h10", "cJ"); // the opponent must trump and takes a trick
      trick(hand, "dA", "cA"); // 55
      trick(hand, "c10", "dQ"); // 68
      return hand.result;
    };
    expect(play(PRESETS.weich)).toMatchObject({ winner: 0, gamePoints: 3 });
    expect(play(PRESETS.turnier)).toMatchObject({ winner: 0, gamePoints: 2 });
  });

  it("counts a 7:0 Bummerl double only with the Schneider-Bummerl rule", () => {
    for (const [rules, expected] of [
      [PRESETS.weich, 2],
      [PRESETS.turnier, 1],
    ] as const) {
      const match = new Match(() => 0.5, 1, rules);
      match.gamePoints = [7, 0];
      match.winner = 0;
      expect(match.bummerlForLoser()).toBe(expected);
    }
  });

  it("reads presets, switches and stored settings", () => {
    expect(presetOf(parseRules("scharf"))).toBe("scharf");
    expect(presetOf(parseRules({ preset: "scharf", lookAtTricks: true }))).toBe("eigene");
    expect(parseRules({ nonsense: 1 })).toEqual(PRESETS.weich);
    expect(parseSettings('{"rules":"turnier","deck":"franzoesisch"}')).toEqual({
      rules: PRESETS.turnier,
      deck: "franzoesisch",
    });
    expect(parseSettings("not json").deck).toBe("doppeldeutsch");
  });
});

describe("hand and match scoring", () => {
  it("gives 3 game points when the loser has no trick, 2 under 33, 1 otherwise", () => {
    const h = setup({ p0: "hA", p1: "hJ", stock: "", trump: "clubs" });
    h.points[0] = 54;
    h.tricks[0] = 4;
    trick(h, "hA", "hJ");
    expect(h.result).toMatchObject({ winner: 0, gamePoints: 3 });

    const h2 = setup({ p0: "hA", p1: "hJ", stock: "", trump: "clubs" });
    h2.points = [54, 20];
    h2.tricks = [3, 1];
    trick(h2, "hA", "hJ");
    expect(h2.result?.gamePoints).toBe(2);

    const h3 = setup({ p0: "hA", p1: "hJ", stock: "", trump: "clubs" });
    h3.points = [54, 40];
    h3.tricks = [3, 2];
    trick(h3, "hA", "hJ");
    expect(h3.result?.gamePoints).toBe(1);
  });

  it("gives the hand to the last trick when nobody reaches 66", () => {
    const h = setup({ p0: "hJ", p1: "hQ", stock: "", trump: "clubs" });
    h.points = [50, 60];
    h.tricks = [4, 4];
    trick(h, "hJ", "hQ");
    expect(h.result).toMatchObject({ winner: 1, reason: "lastTrick", gamePoints: 1 });
  });

  it("ends a Bummerl at 7 game points and alternates the deal", () => {
    const match = new Match(() => 0.3);
    const dealer = match.hand.dealer;
    match.hand.forfeit(1);
    match.scoreHand();
    expect(match.gamePoints).toEqual([3, 0]);
    match.nextHand();
    expect(match.hand.dealer).toBe(other(dealer));
    match.hand.forfeit(1);
    match.scoreHand();
    match.nextHand();
    match.hand.forfeit(1);
    expect(match.scoreHand()).toBe(true);
    expect(match.winner).toBe(0);
  });
});

describe("bot", () => {
  it.each(["weich", "scharf", "turnier"] as const)(
    "plays full games against itself without breaking the rules (%s)",
    (preset) => {
      let seed = 1;
      const random = () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
      };

      for (let game = 0; game < 200; game++) {
        const match = new Match(random, 1, PRESETS[preset]);
        let moves = 0;
        while (match.winner === null) {
          const hand = match.hand;
          while (hand.result === null) {
            if (hand.turn === null) {
              hand.collect();
              continue;
            }
            const seat = hand.turn;
            const action = chooseBotAction(hand, seat)!;
            const ok =
              action.type === "exchange"
                ? hand.exchange(seat)
                : action.type === "close"
                  ? hand.close(seat)
                  : hand.play(seat, action.card, action.announce);
            expect(ok).toBe(true);
            expect(++moves).toBeLessThan(10_000);
          }
          if (!match.scoreHand()) match.nextHand();
        }
        expect(Math.max(...match.gamePoints)).toBeGreaterThanOrEqual(7);
      }
    },
  );
});
