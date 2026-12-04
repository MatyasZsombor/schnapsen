import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { boot, type ColyseusTestServer } from "@colyseus/testing";
import appConfig from "../src/app.config.js";
import { db } from "../src/db.js";
import type { Match } from "../src/game/engine.js";
import { timing, type SchnapsenRoom } from "../src/rooms/SchnapsenRoom.js";
import type { GameState } from "../src/rooms/schema/GameState.js";
import { createUser } from "./helpers.js";
import { createCheckin } from "../src/auth.js";

describe("SchnapsenRoom", () => {
  let colyseus: ColyseusTestServer<typeof appConfig>;

  beforeAll(async () => {
    Object.assign(timing, { trickPause: 5, nextHand: 20, turn: 60_000, bot: 1 });
    colyseus = await boot(appConfig);
  });
  afterAll(async () => {
    await colyseus.shutdown();
  });
  beforeEach(async () => {
    await colyseus.cleanup();
  });

  async function join(room: SchnapsenRoom, token: string) {
    colyseus.sdk.auth.token = token;
    return colyseus.connectTo(room);
  }

  async function table() {
    const alice = await createUser();
    const bob = await createUser();
    colyseus.sdk.auth.token = alice.token;
    const room = (await colyseus.createRoom("schnapsen", {})) as unknown as SchnapsenRoom;
    const a = await join(room, alice.token);
    const b = await join(room, bob.token);
    return { room, a, b, alice, bob };
  }

  const matchOf = (room: SchnapsenRoom) => (room as unknown as { match: Match }).match;

  it("lets no management account sit down", async () => {
    const owner = await createUser();
    db().prepare("UPDATE users SET role = 'venue' WHERE id = ?").run(owner.id);
    colyseus.sdk.auth.token = owner.token;
    await expect(colyseus.sdk.create("schnapsen", { bot: true })).rejects.toThrow();
  });

  it("needs a login", async () => {
    colyseus.sdk.auth.token = "nope";
    await expect(colyseus.sdk.create("schnapsen", {})).rejects.toThrow();
  });

  it("deals when the second player sits down", async () => {
    const { room, a } = await table();
    const state = room.state as GameState;
    expect(state.phase).toBe("playing");
    expect(state.stockCount).toBe(10);
    expect([...state.players.values()].map((p) => p.handCount)).toEqual([5, 5]);
    expect(state.turn).toBe(0);
    expect(state.players.get(a.sessionId)?.seat).toBe(0);
  });

  it("keeps hands and points private", async () => {
    const { a, b } = await table();
    const view = a.state as unknown as GameState;
    await vi.waitFor(() => {
      expect(view.players.get(a.sessionId)?.hand).toHaveLength(5);
      expect(view.players.get(b.sessionId)?.handCount).toBe(5);
    });
    expect(view.players.get(b.sessionId)?.hand ?? []).toHaveLength(0);
  });

  it("shows won cards to their owner and the first trick to both", async () => {
    const { room, a, b } = await table();
    const clients = [a, b];
    const hand = matchOf(room).hand;
    for (const seat of [0, 1] as const) {
      clients[seat].send("play", { card: hand.legalCards(seat)[0] });
      await room.waitForMessage("play");
    }
    const winner = hand.tricks[0] === 1 ? 0 : 1;
    const [mine, theirs] = winner === 0 ? [a, b] : [b, a];
    const winnerId = mine.sessionId;
    await vi.waitFor(() => {
      const own = (mine.state as unknown as GameState).players.get(winnerId);
      expect(own?.won).toHaveLength(2);
      expect(own?.firstTrick).toHaveLength(2);
      expect((theirs.state as unknown as GameState).players.get(winnerId)?.firstTrick).toHaveLength(
        2,
      );
    });
    expect((theirs.state as unknown as GameState).players.get(winnerId)?.won ?? []).toHaveLength(0);
  });

  it("ignores moves out of turn", async () => {
    const { room, b } = await table();
    const hand = matchOf(room).hand;
    b.send("play", { card: `${hand.hands[1][0].suit}-${hand.hands[1][0].rank}` });
    await room.waitForMessage("play");
    expect(hand.hands[1]).toHaveLength(5);
  });

  it("plays a whole Bummerl and records the result", async () => {
    const { room, a, b, alice, bob } = await table();
    const clients = [a, b];

    // Both players always play their first legal card.
    for (let step = 0; step < 2000 && room.state.phase !== "matchOver"; step++) {
      const state = room.state as GameState;
      if (state.phase === "handOver") {
        a.send("ready");
        b.send("ready");
        await room.waitForMessage("ready");
        await vi.waitFor(() => expect(room.state.phase).not.toBe("handOver"));
        continue;
      }
      const hand = matchOf(room).hand;
      if (hand.turn === null) {
        await new Promise((r) => setTimeout(r, 10));
        continue;
      }
      const seat = hand.turn;
      clients[seat].send("play", { card: hand.legalCards(seat)[0] });
      await room.waitForMessage("play");
    }

    expect(room.state.phase).toBe("matchOver");
    const rows = db()
      .prepare("SELECT winner_id, loser_id FROM matches WHERE winner_id IN (?, ?)")
      .all(alice.id, bob.id);
    expect(rows).toHaveLength(1);
  });

  it("starts a game against the computer at once", async () => {
    const alice = await createUser();
    colyseus.sdk.auth.token = alice.token;
    const client = await colyseus.sdk.create("schnapsen", { bot: true });
    const room = colyseus.getRoomById(client.roomId) as unknown as SchnapsenRoom;
    expect(room.state.phase).toBe("playing");
    expect(room.state.players.get("bot")?.isBot).toBe(true);
  });

  it("keeps venue tables and online tables apart in matchmaking", async () => {
    const owner = await createUser();
    db()
      .prepare(
        "INSERT INTO venues (owner_id, slug, name, created_at) VALUES (?, 'beisl', 'Beisl', 0)",
      )
      .run(owner.id);
    const venueId = (
      db().prepare("SELECT id FROM venues WHERE slug = 'beisl'").get() as { id: number }
    ).id;
    const checkin = createCheckin(venueId).token;
    const [a, b, c] = [await createUser(), await createUser(), await createUser()];

    colyseus.sdk.auth.token = a.token;
    const atVenue = await colyseus.sdk.joinOrCreate("schnapsen", { venue: "beisl", checkin });
    colyseus.sdk.auth.token = b.token;
    const online = await colyseus.sdk.joinOrCreate("schnapsen", { venue: "" });
    expect(online.roomId).not.toBe(atVenue.roomId);

    colyseus.sdk.auth.token = c.token;
    // Without scanning the QR code in the pub nobody sits down there.
    await expect(colyseus.sdk.joinOrCreate("schnapsen", { venue: "beisl" })).rejects.toThrow();
    const second = await colyseus.sdk.joinOrCreate("schnapsen", { venue: "beisl", checkin });
    expect(second.roomId).toBe(atVenue.roomId);
    const room = colyseus.getRoomById(atVenue.roomId) as unknown as SchnapsenRoom;
    expect(room.state.venueName).toBe("Beisl");
  });

  it("uses the venue's house rules and deck", async () => {
    const owner = await createUser();
    db()
      .prepare(
        "INSERT INTO venues (owner_id, slug, name, created_at, settings) VALUES (?, 'scharfes-eck', 'Scharfes Eck', 0, ?)",
      )
      .run(owner.id, JSON.stringify({ rules: "scharf", deck: "franzoesisch" }));
    const venueId = (
      db().prepare("SELECT id FROM venues WHERE slug = 'scharfes-eck'").get() as { id: number }
    ).id;
    const guest = await createUser();
    colyseus.sdk.auth.token = guest.token;
    // The guest's own choice does not matter at a venue.
    const client = await colyseus.sdk.joinOrCreate("schnapsen", {
      venue: "scharfes-eck",
      checkin: createCheckin(venueId).token,
      settings: "haus",
      rules: "weich",
      deck: "doppeldeutsch",
    });
    const room = colyseus.getRoomById(client.roomId) as unknown as SchnapsenRoom;
    expect(room.state.rules.preset).toBe("scharf");
    expect(room.state.deck).toBe("franzoesisch");
  });

  it("plays online with the fixed online rules, whatever is asked for", async () => {
    const [a, b] = [await createUser(), await createUser()];
    const join = async (token: string, rules: string, deck: string) => {
      colyseus.sdk.auth.token = token;
      return colyseus.sdk.joinOrCreate("schnapsen", { venue: "", settings: "online", rules, deck });
    };
    const first = await join(a.token, "scharf", "franzoesisch");
    const second = await join(b.token, "turnier", "einfachdeutsch");
    expect(second.roomId).toBe(first.roomId);
    const room = colyseus.getRoomById(first.roomId) as unknown as SchnapsenRoom;
    expect(room.state.rules.preset).toBe("weich");
  });

  it("allows no computer opponent at a Wirtshaus", async () => {
    const owner = await createUser();
    db()
      .prepare(
        "INSERT INTO venues (owner_id, slug, name, created_at) VALUES (?, 'ohne-bot', 'Ohne Bot', 0)",
      )
      .run(owner.id);
    colyseus.sdk.auth.token = owner.token;
    await expect(
      colyseus.sdk.create("schnapsen", { bot: true, venue: "ohne-bot" }),
    ).rejects.toThrow();
  });

  it("keeps taken tricks face down in scharf play", async () => {
    const alice = await createUser();
    colyseus.sdk.auth.token = alice.token;
    const client = await colyseus.sdk.create("schnapsen", { bot: true, rules: "scharf" });
    const room = colyseus.getRoomById(client.roomId) as unknown as SchnapsenRoom;
    const match = matchOf(room);
    client.send("play", { card: match.hand.legalCards(0)[0] });
    await vi.waitFor(() => expect(match.hand.tricks[0] + match.hand.tricks[1]).toBeGreaterThan(0), {
      timeout: 10_000,
      interval: 20,
    });
    for (const player of room.state.players.values()) {
      expect(player.won).toHaveLength(0);
      expect(player.firstTrick).toHaveLength(0);
    }
    expect(room.state.rules.lookAtTricks).toBe(false);
  });

  it("gives the Bummerl to the opponent when a player leaves", async () => {
    const { room, a } = await table();
    await a.leave(true);
    await vi.waitFor(() => expect(room.state.phase).toBe("matchOver"));
    expect(room.state.matchWinner).toBe(1);
  });

  it("counts only online games in the overall ranking", async () => {
    const totals = (id: number) =>
      db().prepare("SELECT wins, losses FROM users WHERE id = ?").get(id) as {
        wins: number;
        losses: number;
      };
    // Online table.
    const online = await table();
    await online.a.leave(true);
    await vi.waitFor(() => expect(online.room.state.phase).toBe("matchOver"));
    expect(totals(online.bob.id)).toEqual({ wins: 1, losses: 0 });

    // Private table: recorded, but not in the ranking.
    const [c, d] = [await createUser(), await createUser()];
    colyseus.sdk.auth.token = c.token;
    const room = (await colyseus.createRoom("schnapsen", {
      private: true,
    })) as unknown as SchnapsenRoom;
    const cc = await join(room, c.token);
    await join(room, d.token);
    await cc.leave(true);
    await vi.waitFor(() => expect(room.state.phase).toBe("matchOver"));
    expect(totals(d.id)).toEqual({ wins: 0, losses: 0 });
    const kind = db().prepare("SELECT kind FROM matches WHERE winner_id = ?").get(d.id) as {
      kind: string;
    };
    expect(kind.kind).toBe("private");
  });
});
