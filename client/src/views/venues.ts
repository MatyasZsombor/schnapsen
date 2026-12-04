import { api, type VenueSummary } from "../api";
import { h, mount } from "../dom";
import { t } from "../i18n";
import { pageTitle, sponsorSlot } from "./common";

export async function venuesView(root: HTMLElement) {
  const list = h("div", { class: "venue-list" });
  const search = h("input", {
    type: "search",
    placeholder: t("searchPlaceholder"),
    "aria-label": t("search"),
  });

  let timer: number | undefined;
  const load = async () => {
    const venues = await api<VenueSummary[]>(`/venues?q=${encodeURIComponent(search.value)}`).catch(
      () => [],
    );
    mount(
      list,
      venues.length === 0
        ? h("p", { class: "muted" }, t("noVenues"))
        : venues.map((v) =>
            h(
              "a",
              { href: `#/v/${v.slug}`, class: "venue-item" },
              h("strong", null, v.name),
              v.city ? h("span", { class: "muted" }, v.city) : null,
              v.sponsor ? h("span", { class: "badge" }, t("sponsorBadge")) : null,
            ),
          ),
    );
  };
  search.addEventListener("input", () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(load, 250);
  });

  const add = h(
    "section",
    { class: "card-panel" },
    h("h2", null, t("venueRegQuestion")),
    h("p", null, t("addVenueText")),
    h("a", { href: "#/wirtshaus-registrieren", class: "btn primary" }, t("venueRegLink")),
  );

  mount(
    root,
    pageTitle(t("venuesTitle"), t("venuesText")),
    h("div", { class: "card-panel" }, search, list),
    sponsorSlot(),
    add,
  );
  await load();
}
