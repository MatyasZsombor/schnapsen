import { schema, t, type SchemaType } from "@colyseus/schema";

export const Card = schema(
  {
    suit: t.string(),
    rank: t.string(),
  },
  "Card",
);
export type Card = SchemaType<typeof Card>;

export const PlayedCard = schema(
  {
    suit: t.string(),
    rank: t.string(),
    /** sessionId of the player who played it. */
    by: t.string(),
  },
  "PlayedCard",
);
export type PlayedCard = SchemaType<typeof PlayedCard>;

export const Player = schema(
  {
    name: t.string().default(""),
    points: t.uint8().default(0),
    tricks: t.uint8().default(0),
    handCount: t.uint8().default(0),
    connected: t.boolean().default(true),
    /** Only sent to the player who owns it (see StateView in the room). */
    hand: t.array(Card).view(),
  },
  "Player",
);
export type Player = SchemaType<typeof Player>;

export const GameState = schema(
  {
    players: t.map(Player),

    /** "waiting" for a second player, "playing", or "finished". */
    phase: t.string().default("waiting"),

    /** sessionId of whoever may play now; empty while nobody may. */
    currentTurn: t.string().default(""),

    trumpSuit: t.string().default(""),

    /** Face-up card under the stock; drawn last. */
    trumpCard: t.ref(Card).optional(),

    stockCount: t.uint8().default(0),

    /** Cards on the table in the current trick, in play order. */
    trick: t.array(PlayedCard),

    /** sessionId of the winner once the phase is "finished". */
    winner: t.string().default(""),
  },
  "GameState",
);
export type GameState = SchemaType<typeof GameState>;
