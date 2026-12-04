import { api, session, type Venue } from "../api";
import { cssImage } from "../cards";
import { h, mount } from "../dom";
import { errorText, t } from "../i18n";
import { joinTable } from "../game/connection";
import { loading, showAds } from "./common";
import { settingsSummary } from "./settings";
import { rankingTable, type RankRow } from "./ranking";
import { dropCheckin, enterVenue, leaveVenue, saveCheckin } from "../area";
import { query } from "../router";

interface Table {
  roomId: string;
  players: string[];
  full: boolean;
}

/** Shown to anyone who has not scanned the QR code in the pub tonight. */
function scanPage(root: HTMLElement, message?: string) {
  leaveVenue();
  document.dispatchEvent(new Event("area"));
  mount(
    root,
    h(
      "div",
      { class: "narrow" },
      h(
        "section",
        { class: "card-panel center stack" },
        h("h1", null, t("scanTitle")),
        message ? h("p", { class: "form-error" }, message) : null,
        h("p", null, t("scanText")),
        h("a", { href: "#/", class: "btn" }, t("scanToMain")),
      ),
    ),
  );
}

export async function venueView(root: HTMLElement, slug: string) {
  mount(root, loading());

  // Coming from the QR code: the key in the link checks the guest in.
  const key = query().get("k");
  if (key) {
    try {
      const scan = await api<{ checkin: string; expiresAt: number; name: string }>(
        `/venues/${encodeURIComponent(slug)}/checkin`,
        { body: { key } },
      );
      saveCheckin({ slug, name: scan.name, token: scan.checkin, expiresAt: scan.expiresAt });
    } catch (e) {
      scanPage(root, errorText((e as Error).message));
      return;
    }
    // Drop the key from the address, so it is not shared by accident.
    history.replaceState(null, "", `#/v/${slug}`);
  }

  let data: { venue: Venue; leaderboard: RankRow[] };
  try {
    data = await api(`/venues/${encodeURIComponent(slug)}`);
  } catch (e) {
    const code = (e as Error).message;
    if (code === "checkin_required") {
      dropCheckin(slug);
      scanPage(root);
    } else mount(root, h("p", { class: "card-panel" }, errorText(code)));
    return;
  }
  const { venue, leaderboard } = data;
  if (enterVenue(slug)) document.dispatchEvent(new Event("area"));
  const branded = venue.sponsor && showAds();

  const header = h(
    "header",
    { class: `venue-hero${branded && venue.background ? " branded" : ""}` },
    h("h1", null, venue.name),
    h("p", null, [venue.address, venue.city].filter(Boolean).join(", ")),
    venue.tagline ? h("p", { class: "venue-tagline" }, venue.tagline) : null,
    h(
      "div",
      { class: "row" },
      venue.link
        ? h(
            "a",
            { href: venue.link, target: "_blank", rel: "noopener", class: "btn small ghost" },
            t("website"),
          )
        : null,
      venue.isOwner
        ? h("a", { href: `#/manage/${venue.slug}`, class: "btn small" }, t("manage"))
        : null,
    ),
  );
  if (branded && venue.background) header.style.backgroundImage = cssImage(venue.background);

  const tables = h("div", { class: "table-list" }, loading());
  const play = session.user?.owner
    ? h(
        "section",
        { class: "card-panel" },
        h("h2", null, t("playHere")),
        h("p", null, t("ownerCannotPlay")),
      )
    : session.user
      ? h(
          "section",
          { class: "card-panel" },
          h("h2", null, t("playHere")),
          h("p", null, t("playHereText")),
          h(
            "p",
            { class: "house-summary" },
            h("strong", null, `${t("houseRules")}: `),
            settingsSummary(venue.settings.preset, venue.settings.deck),
            " ",
            h("a", { href: "#/regeln" }, t("houseRulesLink")),
          ),
          h(
            "div",
            { class: "row" },
            h(
              "button",
              { class: "btn primary", on: { click: () => joinTable({ venue: venue.slug }) } },
              t("playHere"),
            ),
            h(
              "button",
              {
                class: "btn",
                on: { click: () => joinTable({ venue: venue.slug, private: true }) },
              },
              t("privateHere"),
            ),
          ),
          h("h3", null, t("openTables")),
          tables,
        )
      : h(
          "section",
          { class: "card-panel" },
          h("p", null, t("loginNeeded")),
          h(
            "a",
            {
              href: "#/login",
              class: "btn primary",
              on: { click: () => sessionStorage.setItem("afterLogin", location.hash) },
            },
            t("login"),
          ),
        );

  mount(
    root,
    header,
    venue.description ? h("p", { class: "card-panel venue-description" }, venue.description) : null,
    h(
      "div",
      { class: "grid two" },
      play,
      h(
        "section",
        { class: "card-panel" },
        h("h2", null, t("regulars")),
        h("p", { class: "muted small" }, t("regularsNote")),
        leaderboard.length
          ? rankingTable(leaderboard, false)
          : h("p", { class: "muted" }, t("noGamesYet")),
      ),
    ),
  );

  if (session.user && !session.user.owner) {
    const list = await api<Table[]>(`/tables?venue=${encodeURIComponent(venue.slug)}`).catch(
      () => [],
    );
    mount(
      tables,
      list.length === 0
        ? h("p", { class: "muted" }, t("noTables"))
        : list.map((table) =>
            h(
              "div",
              { class: "table-item" },
              h("span", null, table.players.join(" – ") || "–"),
              table.full
                ? h("span", { class: "muted" }, t("running"))
                : h(
                    "button",
                    {
                      class: "btn small primary",
                      on: { click: () => joinTable({ roomId: table.roomId }) },
                    },
                    t("joinTable"),
                  ),
            ),
          ),
    );
  }
}
