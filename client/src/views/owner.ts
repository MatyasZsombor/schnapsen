import { session } from "../api";
import { h, mount } from "../dom";
import { t } from "../i18n";
import { pageTitle } from "./common";

/** Start page of a management account: its Wirtshäuser, nothing to play. */
export function ownerHomeView(root: HTMLElement) {
  mount(
    root,
    pageTitle(t("ownerTitle"), t("ownerText")),
    h(
      "section",
      { class: "card-panel" },
      h("h2", null, t("myVenues")),
      session.venues.length === 0
        ? h("p", { class: "muted" }, t("noOwnVenues"))
        : h(
            "ul",
            { class: "plain owner-venues" },
            ...session.venues.map((v) =>
              h(
                "li",
                null,
                h("strong", null, v.name),
                v.sponsor ? h("span", { class: "badge ok" }, t("adsActive")) : null,
                h("a", { href: `#/manage/${v.slug}`, class: "btn small primary" }, t("manage")),
              ),
            ),
          ),
      h("a", { href: "#/wirtshaus-registrieren", class: "btn small" }, t("addVenue")),
    ),
  );
}
