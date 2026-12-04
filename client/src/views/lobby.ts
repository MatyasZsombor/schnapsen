import { api, session } from "../api";
import { cardFace } from "../cards";
import { h, mount } from "../dom";
import { t } from "../i18n";
import { joinTable } from "../game/connection";
import { pageTitle, sponsorSlot } from "./common";
import { settingsForm, storeSettings, storedSettings } from "./settings";
import { rankingTable, type RankRow } from "./ranking";
import { ownerHomeView } from "./owner";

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
  if (session.user?.owner) {
    ownerHomeView(root);
    return;
  }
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
        h(
          "p",
          { class: "muted" },
          t("venueRegQuestion"),
          " ",
          h("a", { href: "#/wirtshaus-registrieren" }, t("venueRegLink")),
        ),
      ),
      sponsorSlot(),
    );
    return;
  }

  // Rules and deck for the tables this player opens.
  let settings = storedSettings();
  const onlineCard = playCard(t("playOnline"), t("playOnlineText"), t("find"), () => joinTable({}));
  onlineCard.append(
    h(
      "p",
      { class: "muted small" },
      t("onlineRulesNote"),
      " ",
      h("a", { href: "#/regeln" }, t("onlineRulesLink")),
    ),
  );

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
    }),
  );

  const ranking = h(
    "section",
    { class: "card-panel" },
    h("h2", null, t("rankingTitle")),
    h("p", { class: "muted small" }, t("rankingNote")),
  );
  const venues = h(
    "section",
    { class: "card-panel" },
    h("h2", null, t("venuesTitle")),
    h("p", null, t("venuesText")),
    h("p", { class: "muted small" }, t("venueRegQuestion")),
    h("a", { href: "#/wirtshaus-registrieren", class: "btn ghost" }, t("venueRegLink")),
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
