import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { boot, type ColyseusTestServer } from "@colyseus/testing";
import appConfig from "../src/app.config.js";
import type { GameState } from "../src/rooms/schema/GameState.js";
import { cardId, type CardData } from "../src/game/cards.js";

describe("SchnapsenRoom", () => {
  let colyseus: ColyseusTestServer<typeof appConfig>;

  beforeAll(async () => {
    colyseus = await boot(appConfig);
  });
  afterAll(async () => {
    await colyseus.shutdown();
  });
  beforeEach(async () => {
    await colyseus.cleanup();
  });

  it("deals when the second player joins", async () => {
    const room = await colyseus.createRoom<GameState>("schnapsen", {});
    const alice = await colyseus.connectTo(room, { name: "Alice" });
    expect(room.state.phase).toBe("waiting");

    const bob = await colyseus.connectTo(room, { name: "Bob" });
    expect(room.state.phase).toBe("playing");
    expect(room.state.currentTurn).toBe(alice.sessionId);
    expect(room.state.players.get(alice.sessionId)?.hand).toHaveLength(5);
    expect(room.state.players.get(bob.sessionId)?.hand).toHaveLength(5);
    expect(room.state.stockCount).toBe(10);
  });

  it("keeps each hand private", async () => {
    const room = await colyseus.createRoom<GameState>("schnapsen", {});
    const alice = await colyseus.connectTo(room);
    const bob = await colyseus.connectTo(room);
    const aliceView = alice.state as unknown as GameState;

    // Wait until the dealt state has reached Alice's client.
    await vi.waitFor(() => {
      expect(aliceView.players.get(alice.sessionId)?.hand).toHaveLength(5);
      expect(aliceView.players.get(bob.sessionId)?.handCount).toBe(5);
    });

    expect(aliceView.players.get(alice.sessionId)?.hand).toHaveLength(5);
    expect(aliceView.players.get(bob.sessionId)?.hand ?? []).toHaveLength(0);
    expect(aliceView.players.get(bob.sessionId)?.handCount).toBe(5);
  });

  it("ignores a card played out of turn", async () => {
    const room = await colyseus.createRoom<GameState>("schnapsen", {});
    await colyseus.connectTo(room);
    const bob = await colyseus.connectTo(room);

    const card = room.state.players.get(bob.sessionId)!.hand[0] as CardData;
    bob.send("play", { card: cardId(card) });
    await room.waitForMessage("play");

    expect(room.state.trick).toHaveLength(0);
    expect(room.state.players.get(bob.sessionId)?.hand).toHaveLength(5);
  });

  it("plays a trick and gives the points to the winner", async () => {
    const room = await colyseus.createRoom<GameState>("schnapsen", {});
    const alice = await colyseus.connectTo(room);
    const bob = await colyseus.connectTo(room);

    const lead = room.state.players.get(alice.sessionId)!.hand[0] as CardData;
    alice.send("play", { card: cardId(lead) });
    await room.waitForMessage("play");
    expect(room.state.trick).toHaveLength(1);
    expect(room.state.currentTurn).toBe(bob.sessionId);

    const follow = room.state.players.get(bob.sessionId)!.hand[0] as CardData;
    bob.send("play", { card: cardId(follow) });
    await room.waitForMessage("play");
    expect(room.state.trick).toHaveLength(2);

    const total = [...room.state.players.values()].reduce((sum, p) => sum + p.points, 0);
    expect(total).toBeGreaterThan(0);
  });
});
