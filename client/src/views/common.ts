import { api, session, type Sponsor } from "../api";
import { cssImage } from "../cards";
import { h } from "../dom";
import { t } from "../i18n";

/** True when ads should be shown: everyone except Pro players. */
export const showAds = () => !session.user?.pro;

/** A sponsor card for ad slots (lobby, venue lists). Empty for Pro players. */
export function sponsorSlot(): HTMLElement {
  const slot = h("div", { class: "sponsor-slot" });
  if (!showAds()) return slot;
  api<{ sponsor: Sponsor | null }>("/sponsor")
    .then(({ sponsor }) => {
      if (!sponsor) return;
      slot.append(sponsorBanner(sponsor));
    })
    .catch(() => {});
  return slot;
}

export function sponsorBanner(sponsor: Sponsor): HTMLElement {
  return h(
    "aside",
    { class: "sponsor-banner", "aria-label": t("ad") },
    h("span", { class: "ad-label" }, t("ad")),
    sponsor.cardBack
      ? h("div", {
          class: "sponsor-thumb",
          style: `background-image:${cssImage(sponsor.cardBack)}`,
        })
      : null,
    h(
      "div",
      { class: "sponsor-text" },
      h("a", { href: `#/v/${sponsor.venueSlug}`, class: "sponsor-name" }, sponsor.venueName),
      sponsor.tagline ? h("span", null, sponsor.tagline) : null,
    ),
    sponsor.link
      ? h(
          "a",
          {
            href: sponsor.link,
            target: "_blank",
            rel: "noopener sponsored",
            class: "btn small ghost",
          },
          t("website"),
        )
      : null,
  );
}

export function pageTitle(title: string, text?: string) {
  return h(
    "header",
    { class: "page-title" },
    h("h1", null, title),
    text ? h("p", null, text) : null,
  );
}

export function loading() {
  return h("div", { class: "loading" }, h("span", { class: "spinner" }));
}
