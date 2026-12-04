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
    seat: t.int8(),
  },
  "PlayedCard",
);
export type PlayedCard = SchemaType<typeof PlayedCard>;

export const Player = schema(
  {
    name: t.string().default(""),
    seat: t.int8().default(0),
    isBot: t.boolean().default(false),
    connected: t.boolean().default(true),
    /** Left the table for good. */
    left: t.boolean().default(false),
    handCount: t.uint8().default(0),
    tricks: t.uint8().default(0),
    /** Game points in the current Bummerl (to 7). */
    gamePoints: t.uint8().default(0),
    /** Bummerl lost at this table. */
    bummerl: t.uint8().default(0),
    /** Ready for the next hand or a rematch. */
    ready: t.boolean().default(false),
    /** The first trick the player won; it lies face up for both players. */
    firstTrick: t.array(Card),

    // Private: only sent to the player who owns them (StateView).
    hand: t.array(Card).view(),
    points: t.uint8().view().default(0),
    pending: t.uint8().view().default(0),
    /** All cards the player has won this hand. */
    won: t.array(Card).view(),
  },
  "Player",
);
export type Player = SchemaType<typeof Player>;

export const Marriage = schema(
  {
    seat: t.int8(),
    suit: t.string(),
    points: t.uint8(),
  },
  "Marriage",
);
export type Marriage = SchemaType<typeof Marriage>;

export const HandResult = schema(
  {
    winner: t.int8(),
    gamePoints: t.uint8(),
    /** "points", "lastTrick", "closedFailed" or "forfeit". */
    reason: t.string(),
    points0: t.uint8(),
    points1: t.uint8(),
  },
  "HandResult",
);
export type HandResult = SchemaType<typeof HandResult>;

/** The table's rule variant (see game/rules.ts). */
export const TableRules = schema(
  {
    /** "weich", "scharf", "turnier" or "eigene". */
    preset: t.string().default("weich"),
    lookAtTricks: t.boolean().default(true),
    exchangeLastCard: t.boolean().default(true),
    exchangeFirstLead: t.boolean().default(true),
    marriageBeforeTrick: t.boolean().default(true),
    marriageEitherCard: t.boolean().default(true),
    closingCountsAtClose: t.boolean().default(true),
    schneiderBummerl: t.boolean().default(true),
  },
  "TableRules",
);
export type TableRules = SchemaType<typeof TableRules>;

/** Venue art and ad text for this table; empty strings mean the classic look. */
export const Branding = schema(
  {
    venueName: t.string().default(""),
    venueSlug: t.string().default(""),
    cardBack: t.string().default(""),
    background: t.string().default(""),
    tagline: t.string().default(""),
    link: t.string().default(""),
  },
  "Branding",
);
export type Branding = SchemaType<typeof Branding>;

export const GameState = schema(
  {
    players: t.map(Player),

    /** "waiting", "playing", "handOver" or "matchOver". */
    phase: t.string().default("waiting"),

    /** Seat to move, or -1 while nobody may. */
    turn: t.int8().default(-1),
    /** Room-clock time when the current player's time runs out. */
    turnDeadline: t.number().default(0),
    dealer: t.int8().default(0),
    handNumber: t.uint16().default(0),

    trumpSuit: t.string().default(""),
    /** Face-up trump card under the stock; empty once drawn or closed. */
    trumpCard: t.ref(Card).optional(),
    stockCount: t.uint8().default(0),
    closed: t.boolean().default(false),
    closedBy: t.int8().default(-1),

    trick: t.array(PlayedCard),
    lastTrick: t.array(PlayedCard),
    /** Marriages announced this hand. */
    marriages: t.array(Marriage),

    result: t.ref(HandResult).optional(),
    matchWinner: t.int8().default(-1),

    /** Where the table is: venue page slug, or empty for online tables. */
    venueSlug: t.string().default(""),
    venueName: t.string().default(""),
    branding: t.ref(Branding).optional(),
    vsBot: t.boolean().default(false),
    /** Rule variant and card deck of this table. */
    rules: t.ref(TableRules),
    /** "doppeldeutsch", "einfachdeutsch" or "franzoesisch". */
    deck: t.string().default("doppeldeutsch"),
    isPrivate: t.boolean().default(false),
  },
  "GameState",
);
export type GameState = SchemaType<typeof GameState>;
