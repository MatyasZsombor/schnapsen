import { api, logout, refreshSession, session, setToken, type User, type Venue } from "../api";
import { formValues, h, mount } from "../dom";
import { errorText, t } from "../i18n";
import { navigate } from "../router";
import { pageTitle } from "./common";

/**
 * Registration for Wirtshäuser, apart from the player sign-up: the venue and,
 * without a login, the owner's account in one form.
 */
export function registerVenueView(root: HTMLElement) {
  const user = session.user;
  // Player accounts cannot own a Wirtshaus: a Wirtshaus gets its own account.
  if (user && !user.owner) {
    mount(
      root,
      pageTitle(t("venueRegTitle"), t("venueRegIntro")),
      h(
        "section",
        { class: "card-panel stack" },
        h("p", null, t("venueRegPlayer", { name: user.username })),
        h(
          "div",
          null,
          h(
            "button",
            {
              class: "btn primary",
              on: {
                click: async () => {
                  await logout();
                  document.dispatchEvent(new Event("session"));
                  registerVenueView(root);
                },
              },
            },
            t("logout"),
          ),
        ),
      ),
    );
    return;
  }
  const error = h("p", { class: "form-error span", role: "alert" });
  const field = (label: string, input: HTMLElement, hint?: string, span = false) =>
    h("label", span ? { class: "span" } : null, label, input, hint ? h("small", null, hint) : null);

  const form = h(
    "form",
    { class: "card-panel form-grid" },
    h("h2", { class: "span" }, t("venueRegStep1")),
    field(
      t("venueName"),
      h("input", { name: "name", required: true, minLength: 2, maxLength: 60 }),
    ),
    field(t("city"), h("input", { name: "city", maxLength: 60 })),
    field(t("address"), h("input", { name: "address", maxLength: 120 }), undefined, true),
    field(
      t("description"),
      h("textarea", { name: "description", maxLength: 500, rows: 3 }),
      undefined,
      true,
    ),
    h("h2", { class: "span" }, t("venueRegStep2")),
    user
      ? h("p", { class: "span" }, t("venueRegLoggedIn", { name: user.username }))
      : h(
          "div",
          { class: "span form-grid inner" },
          h("p", { class: "span muted" }, t("venueRegAccountText")),
          field(
            t("username"),
            h("input", {
              name: "username",
              required: true,
              minLength: 3,
              maxLength: 20,
              autocomplete: "username",
            }),
            t("usernameHint"),
          ),
          field(
            t("email"),
            h("input", { name: "email", type: "email", required: true, autocomplete: "email" }),
          ),
          field(
            t("password"),
            h("input", {
              name: "password",
              type: "password",
              required: true,
              minLength: 8,
              autocomplete: "new-password",
            }),
            t("passwordHint"),
          ),
          h(
            "p",
            { class: "span muted small" },
            t("haveAccount"),
            " ",
            h(
              "a",
              {
                href: "#/login",
                on: {
                  click: () => sessionStorage.setItem("afterLogin", "#/wirtshaus-registrieren"),
                },
              },
              t("venueRegLoginFirst"),
            ),
          ),
        ),
    error,
    h(
      "div",
      { class: "span" },
      h("button", { type: "submit", class: "btn primary" }, t("venueRegSubmit")),
    ),
  );

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    error.textContent = "";
    const v = formValues(form);
    const button = form.querySelector("button[type=submit]") as HTMLButtonElement;
    button.disabled = true;
    try {
      const result = await api<{ token?: string; user?: User; venue: Venue }>("/venues/register", {
        body: {
          venue: { name: v.name, city: v.city, address: v.address, description: v.description },
          ...(user
            ? {}
            : { account: { username: v.username, email: v.email, password: v.password } }),
        },
      });
      if (result.token) setToken(result.token);
      await refreshSession();
      navigate(`#/manage/${result.venue.slug}`);
    } catch (e) {
      error.textContent = errorText((e as Error).message);
    } finally {
      button.disabled = false;
    }
  });

  mount(
    root,
    pageTitle(t("venueRegTitle"), t("venueRegIntro")),
    h(
      "section",
      { class: "card-panel" },
      h("h2", null, t("venueRegWhat")),
      h(
        "ul",
        { class: "plain-list" },
        ...(["venueRegPoint1", "venueRegPoint2", "venueRegPoint3", "venueRegPoint4"] as const).map(
          (key) => h("li", null, t(key)),
        ),
      ),
    ),
    form,
  );
}
