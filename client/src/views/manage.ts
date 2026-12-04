import qrcode from "qrcode-generator";
import { api, checkout, manageSubscription, refreshSession, session, type Venue } from "../api";
import { cardBack, cssImage } from "../cards";
import { formValues, h, mount, toast } from "../dom";
import { errorText, t } from "../i18n";
import { query } from "../router";
import { loading, pageTitle } from "./common";
import { settingsForm, type Settings } from "./settings";

export async function manageView(root: HTMLElement, slug: string) {
  mount(root, loading());
  let venue: Venue;
  try {
    venue = (await api<{ venue: Venue }>(`/venues/${encodeURIComponent(slug)}`)).venue;
  } catch (e) {
    mount(root, h("p", { class: "card-panel" }, errorText((e as Error).message)));
    return;
  }
  if (!venue.isOwner) {
    mount(root, h("p", { class: "card-panel" }, errorText("not_owner")));
    return;
  }
  if (query().get("paid")) toast(t("paid"));

  const rerender = () => manageView(root, venue.slug);
  const fail = (e: unknown) => toast(errorText((e as Error).message), "error");

  // Details.
  const details = h(
    "form",
    { class: "card-panel form-grid" },
    h("h2", { class: "span" }, t("details")),
    h(
      "label",
      null,
      t("venueName"),
      h("input", { name: "name", value: venue.name, required: true, maxLength: 60 }),
    ),
    h("label", null, t("city"), h("input", { name: "city", value: venue.city, maxLength: 60 })),
    h(
      "label",
      { class: "span" },
      t("address"),
      h("input", { name: "address", value: venue.address, maxLength: 120 }),
    ),
    h(
      "label",
      { class: "span" },
      t("description"),
      h("textarea", { name: "description", maxLength: 500, rows: 3, value: venue.description }),
    ),
    h("div", { class: "span" }, h("button", { type: "submit", class: "btn primary" }, t("save"))),
  );
  details.addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      venue = await api<Venue>(`/venues/${venue.slug}`, {
        method: "PATCH",
        body: formValues(details),
      });
      toast(t("saved"));
    } catch (e) {
      fail(e);
    }
  });

  // Advertising plan.
  const payments = session.config.payments;
  const planButton = venue.sponsor
    ? h(
        "button",
        {
          class: "btn",
          on: {
            click: async () => {
              try {
                if (await manageSubscription("venue", venue.slug)) rerender();
              } catch (e) {
                fail(e);
              }
            },
          },
        },
        payments === "demo" ? t("cancelSubscription") : t("manageSubscription"),
      )
    : h(
        "button",
        {
          class: "btn primary",
          disabled: payments === "off",
          on: {
            click: async () => {
              try {
                if (await checkout("venue", venue.slug)) {
                  toast(t("activated"));
                  await refreshSession();
                  rerender();
                }
              } catch (e) {
                fail(e);
              }
            },
          },
        },
        `${t("bookAds")} (${session.config.prices.venue})`,
      );

  const adText = h(
    "form",
    { class: "form-grid" },
    h(
      "label",
      { class: "span" },
      t("adText"),
      h("input", { name: "tagline", value: venue.tagline, maxLength: 80 }),
      h("small", null, t("adTextHint")),
    ),
    h(
      "label",
      { class: "span" },
      t("adLink"),
      h("input", { name: "link", value: venue.link, maxLength: 200, placeholder: "https://" }),
    ),
    h("div", { class: "span" }, h("button", { type: "submit", class: "btn" }, t("save"))),
  );
  adText.addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      venue = await api<Venue>(`/venues/${venue.slug}`, {
        method: "PATCH",
        body: formValues(adText),
      });
      toast(t("saved"));
    } catch (e) {
      fail(e);
    }
  });

  const imageField = (kind: "card-back" | "background") => {
    const url = kind === "card-back" ? venue.cardBack : venue.background;
    const preview =
      kind === "card-back"
        ? h("div", { class: "preview-card" }, cardBack(url))
        : h(
            "div",
            { class: "preview-table felt" },
            h("div", { class: "preview-card small" }, cardBack(venue.cardBack)),
          );
    if (kind === "background" && url) preview.style.backgroundImage = cssImage(url);

    const input = h("input", {
      type: "file",
      accept: "image/png,image/jpeg,image/webp",
      hidden: true,
    });
    input.addEventListener("change", async () => {
      const file = input.files?.[0];
      if (!file) return;
      if (file.size > 2 * 1024 * 1024) {
        toast(errorText("too_large"), "error");
        return;
      }
      try {
        await api(`/venues/${venue.slug}/images/${kind}`, { method: "PUT", raw: file });
        rerender();
      } catch (e) {
        fail(e);
      }
    });

    return h(
      "div",
      { class: "image-field" },
      h("h3", null, kind === "card-back" ? t("cardBack") : t("background")),
      preview,
      h(
        "small",
        { class: "muted" },
        kind === "card-back" ? t("cardBackHint") : t("backgroundHint"),
      ),
      h(
        "div",
        { class: "row" },
        h(
          "button",
          { type: "button", class: "btn small", on: { click: () => input.click() } },
          t("upload"),
        ),
        url
          ? h(
              "button",
              {
                type: "button",
                class: "btn small ghost",
                on: {
                  click: async () => {
                    try {
                      await api(`/venues/${venue.slug}/images/${kind}`, { method: "DELETE" });
                      rerender();
                    } catch (e) {
                      fail(e);
                    }
                  },
                },
              },
              t("remove"),
            )
          : null,
      ),
      input,
    );
  };

  const ads = h(
    "section",
    { class: "card-panel" },
    h(
      "div",
      { class: "row spread" },
      h("h2", null, t("adsTitle")),
      h(
        "span",
        { class: `badge ${venue.sponsor ? "ok" : ""}` },
        venue.sponsor ? t("adsActive") : t("adsInactive"),
      ),
    ),
    h("p", null, t("adsText")),
    h("div", { class: "row" }, planButton),
    payments === "demo" ? h("p", { class: "muted small" }, t("demoMode")) : null,
    payments === "off" ? h("p", { class: "muted small" }, t("paymentsOff")) : null,
    h("hr"),
    adText,
    h("div", { class: "grid two" }, imageField("card-back"), imageField("background")),
    venue.sponsor ? null : h("p", { class: "muted small" }, t("previewOnly")),
  );

  // QR code to the venue page, with the secret key: only who scans it in the
  // pub gets into the Wirtshaus area.
  const venueUrl = `${location.origin}${location.pathname}#/v/${venue.slug}?k=${venue.accessKey}`;
  const qr = qrcode(0, "M");
  qr.addData(venueUrl);
  qr.make();
  const qrBox = h("div", { class: "qr" });
  qrBox.innerHTML = qr.createSvgTag({ cellSize: 5, margin: 2, scalable: true });
  const printSheet = h(
    "div",
    { class: "print-sheet" },
    h("h1", null, t("printHeadline")),
    h("h2", null, venue.name),
    h("div", {
      class: "qr big",
      innerHTML: qr.createSvgTag({ cellSize: 8, margin: 2, scalable: true }),
    }),
    h("p", null, t("printText")),
    h("p", { class: "small" }, venueUrl),
  );

  const qrPanel = h(
    "section",
    { class: "card-panel qr-panel" },
    h("h2", null, t("qrTitle")),
    h("p", null, t("qrText")),
    qrBox,
    h("p", { class: "small muted break" }, venueUrl),
    h(
      "div",
      { class: "row" },
      h("button", { class: "btn", on: { click: () => window.print() } }, t("print")),
      h(
        "button",
        {
          class: "btn ghost",
          on: {
            click: async () => {
              if (!confirm(t("newQrConfirm"))) return;
              try {
                await api(`/venues/${venue.slug}/key`, { body: {} });
                toast(t("newQrDone"));
                await manageView(root, venue.slug);
              } catch (e) {
                fail(e);
              }
            },
          },
        },
        t("newQr"),
      ),
    ),
    h("p", { class: "muted small" }, t("qrSecret")),
  );

  // House rules and deck.
  let house: Settings = { rules: venue.settings.rules, deck: venue.settings.deck };
  const houseSave = h(
    "button",
    {
      class: "btn primary",
      on: {
        click: async () => {
          try {
            venue = await api<Venue>(`/venues/${venue.slug}`, {
              method: "PATCH",
              body: { settings: house },
            });
            toast(t("saved"));
          } catch (e) {
            fail(e);
          }
        },
      },
    },
    t("save"),
  );
  const housePanel = h(
    "section",
    { class: "card-panel house-rules" },
    h("h2", null, t("houseRules")),
    h("p", { class: "muted" }, t("houseRulesText")),
    settingsForm(house, (next) => (house = next)),
    houseSave,
  );

  mount(
    root,
    pageTitle(t("manageTitle"), venue.name),
    h("p", null, h("a", { href: `#/v/${venue.slug}` }, `← ${venue.name}`)),
    ads,
    h("div", { class: "grid two" }, details, qrPanel),
    housePanel,
    printSheet,
  );
}
