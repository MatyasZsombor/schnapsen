import { api, session } from "../api";
import { cardFace } from "../cards";
import { h, mount } from "../dom";
import { t } from "../i18n";
import { joinTable } from "../game/connection";
import { pageTitle, sponsorSlot } from "./common";
import { presetOf } from "../../../server/src/game/rules";
import { settingsForm, storeSettings, storedSettings } from "./settings";
import { rankingTable, type RankRow } from "./ranking";

function playCard(title: string, text: string, button: string, action: () => void) {
  const btn = h("button", { class: "btn primary", on: { click: action } }, button);
  return h(
    "div",
    { class: "card-panel play-option" },
    h("h2", null, title),
    h("p", null, text),
    btn,
  );
}

function hero(compact = false) {
  const fan = h(
    "div",
    { class: "hero-fan", "aria-hidden": "true" },
    ...[
      { suit: "hearts", rank: "K" },
      { suit: "hearts", rank: "Q" },
      { suit: "spades", rank: "A" },
      { suit: "diamonds", rank: "10" },
      { suit: "clubs", rank: "J" },
    ].map((c) => cardFace(c)),
  );
  return h(
    "section",
    { class: compact ? "hero compact" : "hero" },
    fan,
    compact ? null : h("h1", null, t("appName")),
    compact ? null : h("p", { class: "lead" }, t("tagline")),
  );
}

export async function lobbyView(root: HTMLElement) {
  if (!session.user) {
    mount(
      root,
      hero(),
      h(
        "div",
        { class: "center stack" },
        h("p", null, t("loginNeeded")),
        h(
          "div",
          { class: "row center" },
          h("a", { href: "#/login", class: "btn primary" }, t("login")),
          h("a", { href: "#/register", class: "btn" }, t("register")),
        ),
      ),
      sponsorSlot(),
    );
    return;
  }

  // Rules and deck for the tables this player opens.
  let settings = storedSettings();
  const onlineCard = playCard(t("playOnline"), t("playOnlineText"), t("find"), () => {
    const preset = presetOf(settings.rules);
    if (preset !== "eigene") void joinTable({ rules: preset, deck: settings.deck });
  });
  const onlineHint = h("p", { class: "muted small", hidden: true }, t("onlineNeedsPreset"));
  onlineCard.append(onlineHint);
  const syncOnline = () => {
    const custom = presetOf(settings.rules) === "eigene";
    (onlineCard.querySelector("button") as HTMLButtonElement).disabled = custom;
    onlineHint.hidden = !custom;
  };
  syncOnline();

  const options = h(
    "div",
    { class: "grid three" },
    playCard(t("playBot"), t("playBotText"), t("start"), () =>
      joinTable({ bot: true, rules: settings.rules, deck: settings.deck }),
    ),
    onlineCard,
    playCard(t("playPrivate"), t("playPrivateText"), t("open"), () =>
      joinTable({ private: true, rules: settings.rules, deck: settings.deck }),
    ),
  );

  const settingsPanel = h(
    "details",
    { class: "card-panel table-settings" },
    h("summary", null, h("h2", null, t("tableSettings"))),
    h("p", { class: "muted" }, t("tableSettingsText")),
    settingsForm(settings, (next) => {
      settings = next;
      storeSettings(next);
      syncOnline();
    }),
  );

  const ranking = h("section", { class: "card-panel" }, h("h2", null, t("rankingTitle")));
  const venues = h(
    "section",
    { class: "card-panel" },
    h("h2", null, t("venuesTitle")),
    h("p", null, t("venuesText")),
    h("a", { href: "#/wirtshaeuser", class: "btn" }, t("navVenues")),
  );

  mount(
    root,
    hero(true),
    pageTitle(t("appName"), t("tagline")),
    options,
    settingsPanel,
    sponsorSlot(),
    h("div", { class: "grid two" }, venues, ranking),
  );

  const rows = await api<RankRow[]>("/leaderboard").catch(() => []);
  ranking.append(rankingTable(rows.slice(0, 5)));
}
