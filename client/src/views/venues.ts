import { api, session, type Venue, type VenueSummary } from "../api";
import { formValues, h, mount, toast } from "../dom";
import { errorText, t } from "../i18n";
import { navigate } from "../router";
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

  const add = session.user ? addVenueForm() : null;

  mount(
    root,
    pageTitle(t("venuesTitle"), t("venuesText")),
    h("div", { class: "card-panel" }, search, list),
    sponsorSlot(),
    add,
  );
  await load();
}

function addVenueForm() {
  const form = h(
    "form",
    { class: "card-panel form-grid" },
    h("h2", null, t("addVenue")),
    h("p", { class: "muted span" }, t("addVenueText")),
    h("label", null, t("venueName"), h("input", { name: "name", required: true, maxLength: 60 })),
    h("label", null, t("city"), h("input", { name: "city", maxLength: 60 })),
    h("label", { class: "span" }, t("address"), h("input", { name: "address", maxLength: 120 })),
    h(
      "label",
      { class: "span" },
      t("description"),
      h("textarea", { name: "description", maxLength: 500, rows: 3 }),
    ),
    h("div", { class: "span" }, h("button", { type: "submit", class: "btn primary" }, t("create"))),
  );
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      const venue = await api<Venue>("/venues", { body: formValues(form) });
      session.venues.push(venue);
      navigate(`#/manage/${venue.slug}`);
    } catch (e) {
      toast(errorText((e as Error).message), "error");
    }
  });
  return form;
}
