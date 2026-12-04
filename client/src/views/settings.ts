/**
 * Choosing a table's rules and deck: used in the lobby (for tables the player
 * opens) and on the venue management page (house rules).
 */
import {
  DECKS,
  PRESETS,
  PRESET_NAMES,
  RULE_KEYS,
  parseDeck,
  parseRules,
  presetOf,
  type Deck,
  type Rules,
} from "../../../server/src/game/rules";
import { cardFace } from "../cards";
import { h, mount } from "../dom";
import { t } from "../i18n";

export interface Settings {
  rules: Rules;
  deck: Deck;
}

type PresetChoice = ReturnType<typeof presetOf>;

const STORE_KEY = "tableSettings";

/** The player's last choice for tables they open. */
export function storedSettings(): Settings {
  try {
    const data = JSON.parse(localStorage.getItem(STORE_KEY) ?? "{}") as Record<string, unknown>;
    return { rules: parseRules(data.rules), deck: parseDeck(data.deck) };
  } catch {
    return { rules: parseRules("weich"), deck: parseDeck("") };
  }
}

export function storeSettings(settings: Settings) {
  localStorage.setItem(STORE_KEY, JSON.stringify(settings));
}

/** "Weich, Doppeldeutsche Karten" */
export function settingsSummary(preset: string, deck: string): string {
  return t("playedWith", {
    rules: t(`preset_${preset}` as "preset_weich"),
    deck: t(`deck_${deck}` as "deck_doppeldeutsch"),
  });
}

/**
 * The form. `onChange` gets every change. Custom switches can be turned off
 * (online play only offers the presets), but they stay visible.
 */
export function settingsForm(initial: Settings, onChange: (settings: Settings) => void) {
  const settings: Settings = { rules: { ...initial.rules }, deck: initial.deck };
  const root = h("div", { class: "settings-form" });
  const id = Math.random().toString(36).slice(2, 8);

  const render = () => {
    const preset = presetOf(settings.rules);
    const choices: PresetChoice[] = [...PRESET_NAMES, "eigene"];

    const presetList = h(
      "div",
      { class: "choice-list", role: "radiogroup", "aria-label": t("rulesTitle") },
      ...choices.map((name) =>
        h(
          "label",
          { class: preset === name ? "choice selected" : "choice" },
          h("input", {
            type: "radio",
            name: `preset-${id}`,
            value: name,
            checked: preset === name,
            on: {
              change: () => {
                // "Eigene" starts from the current rules; the switches below change them.
                if (name !== "eigene") settings.rules = { ...PRESETS[name] };
                update();
                if (name === "eigene") root.querySelector("details")?.setAttribute("open", "");
              },
            },
          }),
          h(
            "span",
            null,
            h("strong", null, t(`preset_${name}`)),
            h("span", { class: "muted small" }, t(`presetText_${name}`)),
          ),
        ),
      ),
    );

    const switches = h(
      "details",
      { class: "rule-switches", open: preset === "eigene" },
      h("summary", null, t("rulesDetails")),
      ...RULE_KEYS.map((key) =>
        h(
          "label",
          { class: "switch-row" },
          h("input", {
            type: "checkbox",
            checked: settings.rules[key],
            on: {
              change: (e: Event) => {
                settings.rules[key] = (e.target as HTMLInputElement).checked;
                update();
              },
            },
          }),
          h("span", null, t(`rule_${key}`)),
        ),
      ),
      h("p", { class: "muted small" }, t("rulesSource")),
    );

    const deckList = h(
      "div",
      { class: "deck-list", role: "radiogroup", "aria-label": t("deckTitle") },
      ...DECKS.map((deck) =>
        h(
          "label",
          { class: settings.deck === deck ? "deck-choice selected" : "deck-choice" },
          h("input", {
            type: "radio",
            name: `deck-${id}`,
            value: deck,
            checked: settings.deck === deck,
            on: {
              change: () => {
                settings.deck = deck;
                update();
              },
            },
          }),
          h(
            "div",
            { class: "deck-preview", "aria-hidden": "true" },
            cardFace({ suit: "hearts", rank: "K" }, "div", deck),
            cardFace({ suit: "clubs", rank: "J" }, "div", deck),
          ),
          h("span", null, t(`deck_${deck}`)),
        ),
      ),
    );

    mount(
      root,
      h("h3", null, t("rulesTitle")),
      presetList,
      switches,
      h("h3", null, t("deckTitle")),
      deckList,
    );
  };

  const update = () => {
    const open = root.querySelector("details")?.hasAttribute("open");
    render();
    if (open) root.querySelector("details")?.setAttribute("open", "");
    onChange({ rules: { ...settings.rules }, deck: settings.deck });
  };

  render();
  return root;
}
