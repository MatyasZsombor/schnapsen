import { api, checkout, logout, manageSubscription, refreshSession, session } from "../api";
import { formValues, h, mount, toast } from "../dom";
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
  const flash = sessionStorage.getItem("flash");
  if (flash) {
    sessionStorage.removeItem("flash");
    toast(flash);
  }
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
    h("a", { href: "#/wirtshaus-registrieren", class: "btn small" }, t("addVenue")),
  );

  // Email and password; changes need the current password.
  const securityError = h("p", { class: "form-error", role: "alert" });
  const security = h(
    "form",
    { class: "card-panel form-grid" },
    h("h2", { class: "span" }, t("securityTitle")),
    user.email ? null : h("p", { class: "span notice" }, t("addEmailHint")),
    h(
      "label",
      { class: "span" },
      t("email"),
      h("input", {
        name: "email",
        type: "email",
        required: true,
        value: user.email,
        autocomplete: "email",
        maxLength: 254,
      }),
    ),
    h(
      "label",
      null,
      t("newPasswordOptional"),
      h("input", {
        name: "newPassword",
        type: "password",
        minLength: 8,
        autocomplete: "new-password",
      }),
    ),
    h(
      "label",
      null,
      t("currentPassword"),
      h("input", {
        name: "currentPassword",
        type: "password",
        required: true,
        autocomplete: "current-password",
      }),
    ),
    h("div", { class: "span" }, securityError),
    h("div", { class: "span" }, h("button", { type: "submit", class: "btn primary" }, t("save"))),
  );
  security.addEventListener("submit", async (event) => {
    event.preventDefault();
    securityError.textContent = "";
    const values = formValues(security);
    try {
      await api("/me", {
        method: "PATCH",
        body: {
          email: values.email,
          currentPassword: values.currentPassword,
          ...(values.newPassword ? { newPassword: values.newPassword } : {}),
        },
      });
      toast(t("saved"));
      await rerender();
    } catch (e) {
      securityError.textContent = errorText((e as Error).message);
    }
  });

  mount(
    root,
    pageTitle(
      t("accountTitle"),
      user.owner ? t("ownerAccount", { name: user.username }) : user.username,
    ),
    // Management accounts do not play: no results and no Pro.
    user.owner ? null : h("div", { class: "grid two" }, stats, pro),
    security,
    user.owner ? venues : null,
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
