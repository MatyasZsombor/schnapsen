/**
 * Table settings: the rule variant and the card deck.
 *
 * Schnapsen rules vary by region and by table. The variants follow
 * pagat.com/marriage/schnaps.html and de.wikipedia.org/wiki/Schnapsen:
 * "weiches" Schnapsen (the common form), "scharfes" Schnapsen with five
 * stricter rules, and tournament counting after closing.
 */

export interface Rules {
  /** Players may look at their own tricks, and the first trick lies face up. Scharf: no. */
  lookAtTricks: boolean;
  /** The trump Unter may be exchanged with only one card left on the trump card. Scharf: no. */
  exchangeLastCard: boolean;
  /** The forehand may exchange before leading to the first trick. Scharf: no. */
  exchangeFirstLead: boolean;
  /** A marriage may be announced before the player has won a trick. Scharf: no. */
  marriageBeforeTrick: boolean;
  /** After announcing, King or Ober may be led. Scharf: the King only. */
  marriageEitherCard: boolean;
  /** After closing, the opponent's points at the moment of closing count. Tournament: at the end. */
  closingCountsAtClose: boolean;
  /** Losing a Bummerl 0:7 counts as two Bummerl (Schneider-Bummerl). Tournament: no. */
  schneiderBummerl: boolean;
}

export const RULE_KEYS = [
  "lookAtTricks",
  "exchangeLastCard",
  "exchangeFirstLead",
  "marriageBeforeTrick",
  "marriageEitherCard",
  "closingCountsAtClose",
  "schneiderBummerl",
] as const satisfies readonly (keyof Rules)[];

export const PRESETS = {
  weich: {
    lookAtTricks: true,
    exchangeLastCard: true,
    exchangeFirstLead: true,
    marriageBeforeTrick: true,
    marriageEitherCard: true,
    closingCountsAtClose: true,
    schneiderBummerl: true,
  },
  scharf: {
    lookAtTricks: false,
    exchangeLastCard: false,
    exchangeFirstLead: false,
    marriageBeforeTrick: false,
    marriageEitherCard: false,
    closingCountsAtClose: true,
    schneiderBummerl: true,
  },
  turnier: {
    lookAtTricks: false,
    exchangeLastCard: false,
    exchangeFirstLead: false,
    marriageBeforeTrick: false,
    marriageEitherCard: false,
    closingCountsAtClose: false,
    schneiderBummerl: false,
  },
} as const satisfies Record<string, Rules>;

export type PresetName = keyof typeof PRESETS;
export const PRESET_NAMES = Object.keys(PRESETS) as PresetName[];
export const DEFAULT_PRESET: PresetName = "weich";
/**
 * Online tables (strangers, counted in the ranking) always play these rules,
 * so every ranked game is played the same way. Each player picks the cards
 * they see; the deck does not change the rules.
 */
export const ONLINE_PRESET: PresetName = "weich";

export const DECKS = ["doppeldeutsch", "einfachdeutsch", "franzoesisch"] as const;
export type Deck = (typeof DECKS)[number];
export const DEFAULT_DECK: Deck = "doppeldeutsch";

export interface TableSettings {
  rules: Rules;
  deck: Deck;
}

const isPreset = (value: unknown): value is PresetName =>
  typeof value === "string" && value in PRESETS;

/** Rules from a preset name or an object of switches; anything missing comes from "weich". */
export function parseRules(input: unknown): Rules {
  if (isPreset(input)) return { ...PRESETS[input] };
  const rules: Rules = { ...PRESETS[DEFAULT_PRESET] };
  if (input && typeof input === "object") {
    const record = input as Record<string, unknown>;
    if (isPreset(record.preset)) Object.assign(rules, PRESETS[record.preset]);
    for (const key of RULE_KEYS) {
      if (typeof record[key] === "boolean") rules[key] = record[key];
    }
  }
  return rules;
}

export function parseDeck(input: unknown): Deck {
  return (DECKS as readonly unknown[]).includes(input) ? (input as Deck) : DEFAULT_DECK;
}

/** The preset these rules match, or "eigene" for a custom mix. */
export function presetOf(rules: Rules): PresetName | "eigene" {
  for (const name of PRESET_NAMES) {
    if (RULE_KEYS.every((key) => PRESETS[name][key] === rules[key])) return name;
  }
  return "eigene";
}

/** Settings stored with a venue (JSON), with defaults for missing parts. */
export function parseSettings(json: string | null | undefined): TableSettings {
  let data: Record<string, unknown>;
  try {
    data = json ? (JSON.parse(json) as Record<string, unknown>) : {};
  } catch {
    data = {};
  }
  return { rules: parseRules(data.rules), deck: parseDeck(data.deck) };
}
