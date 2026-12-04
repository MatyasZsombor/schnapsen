import { checkout, logout, manageSubscription, refreshSession, session } from "../api";
import { h, mount, toast } from "../dom";
import { errorText, t } from "../i18n";
import { navigate, query } from "../router";
import { pageTitle } from "./common";

export function accountView(root: HTMLElement) {
  const user = session.user;
  if (!user) {
    navigate("#/login");
    return;
  }
  if (query().get("paid")) toast(t("paid"));
  const payments = session.config.payments;
  const rerender = async () => {
    await refreshSession();
    accountView(root);
  };
  const fail = (e: unknown) => toast(errorText((e as Error).message), "error");

  const pro = h(
    "section",
    { class: "card-panel" },
    h(
      "div",
      { class: "row spread" },
      h("h2", null, t("proTitle")),
      user.pro ? h("span", { class: "badge ok" }, "Pro") : null,
    ),
    h("p", null, t("proText")),
    user.pro
      ? h(
          "div",
          { class: "stack" },
          h("p", null, t("proActive")),
          h(
            "button",
            {
              class: "btn",
              on: {
                click: async () => {
                  try {
                    if (await manageSubscription("pro")) await rerender();
                  } catch (e) {
                    fail(e);
                  }
                },
              },
            },
            payments === "demo" ? t("cancelSubscription") : t("manageSubscription"),
          ),
        )
      : h(
          "button",
          {
            class: "btn primary",
            disabled: payments === "off",
            on: {
              click: async () => {
                try {
                  if (await checkout("pro")) {
                    toast(t("activated"));
                    await rerender();
                  }
                } catch (e) {
                  fail(e);
                }
              },
            },
          },
          `${t("getPro")} (${session.config.prices.pro})`,
        ),
    payments === "demo" ? h("p", { class: "muted small" }, t("demoMode")) : null,
    payments === "off" ? h("p", { class: "muted small" }, t("paymentsOff")) : null,
  );

  const stats = h(
    "section",
    { class: "card-panel" },
    h("h2", null, t("stats")),
    h(
      "div",
      { class: "stats" },
      h("div", null, h("strong", null, String(user.wins)), h("span", null, t("wins"))),
      h("div", null, h("strong", null, String(user.losses)), h("span", null, t("losses"))),
    ),
  );

  const venues = h(
    "section",
    { class: "card-panel" },
    h("h2", null, t("myVenues")),
    session.venues.length === 0
      ? h("p", { class: "muted" }, t("noOwnVenues"))
      : h(
          "ul",
          { class: "plain" },
          ...session.venues.map((v) =>
            h(
              "li",
              null,
              h("a", { href: `#/manage/${v.slug}` }, v.name),
              v.sponsor ? h("span", { class: "badge ok" }, t("adsActive")) : null,
            ),
          ),
        ),
    h("a", { href: "#/wirtshaeuser", class: "btn small" }, t("addVenue")),
  );

  mount(
    root,
    pageTitle(t("accountTitle"), user.username),
    h("div", { class: "grid two" }, stats, pro),
    venues,
    h(
      "button",
      {
        class: "btn ghost",
        on: {
          click: async () => {
            await logout();
            navigate("#/");
            document.dispatchEvent(new Event("session"));
          },
        },
      },
      t("logout"),
    ),
  );
}
