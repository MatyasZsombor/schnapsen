import { api } from "../api";
import { h, mount } from "../dom";
import { t } from "../i18n";
import { pageTitle } from "./common";

export interface RankRow {
  username: string;
  wins: number;
  losses?: number;
}

export function rankingTable(rows: RankRow[], withLosses = true) {
  if (rows.length === 0) return h("p", { class: "muted" }, t("noRanking"));
  return h(
    "table",
    { class: "ranking" },
    h(
      "thead",
      null,
      h(
        "tr",
        null,
        h("th", null, t("rank")),
        h("th", null, t("player")),
        h("th", { class: "num" }, t("wins")),
        withLosses ? h("th", { class: "num" }, t("losses")) : null,
      ),
    ),
    h(
      "tbody",
      null,
      ...rows.map((row, i) =>
        h(
          "tr",
          null,
          h("td", null, String(i + 1)),
          h("td", null, row.username),
          h("td", { class: "num" }, String(row.wins)),
          withLosses ? h("td", { class: "num" }, String(row.losses ?? 0)) : null,
        ),
      ),
    ),
  );
}

export async function rankingView(root: HTMLElement) {
  const box = h("section", { class: "card-panel" });
  mount(
    root,
    pageTitle(t("rankingTitle"), t("rankingNote")),
    box,
    h(
      "p",
      { class: "muted small" },
      t("rankingVenuesNote"),
      " ",
      h("a", { href: "#/regeln" }, t("onlineRulesLink")),
    ),
  );
  const rows = await api<RankRow[]>("/leaderboard").catch(() => []);
  box.append(rankingTable(rows));
}
