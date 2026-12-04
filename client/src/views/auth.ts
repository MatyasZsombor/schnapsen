import { api, refreshSession, session, setToken, type User } from "../api";
import { formValues, h, mount } from "../dom";
import { errorText, lang, t } from "../i18n";
import { navigate, query } from "../router";

/** Login and registration on one page. */
export function loginView(root: HTMLElement, mode: "login" | "register" = "login") {
  const error = h("p", { class: "form-error", role: "alert" });
  const isLogin = mode === "login";

  const form = h(
    "form",
    { class: "card-panel auth-form" },
    h("h1", null, isLogin ? t("loginTitle") : t("registerTitle")),
    h(
      "label",
      null,
      isLogin ? t("usernameOrEmail") : t("username"),
      h("input", {
        name: "username",
        required: true,
        autocomplete: "username",
        minLength: 3,
        maxLength: isLogin ? 254 : 20,
      }),
      isLogin ? null : h("small", null, t("usernameHint")),
    ),
    isLogin
      ? null
      : h(
          "label",
          null,
          t("email"),
          h("input", {
            name: "email",
            type: "email",
            required: true,
            autocomplete: "email",
            maxLength: 254,
          }),
          h("small", null, t("emailHint")),
        ),
    h(
      "label",
      null,
      t("password"),
      h("input", {
        name: "password",
        type: "password",
        required: true,
        minLength: isLogin ? 1 : 8,
        autocomplete: isLogin ? "current-password" : "new-password",
      }),
      isLogin ? null : h("small", null, t("passwordHint")),
    ),
    error,
    h(
      "button",
      { type: "submit", class: "btn primary wide" },
      isLogin ? t("login") : t("register"),
    ),
    isLogin
      ? h("p", { class: "center" }, h("a", { href: "#/passwort-vergessen" }, t("forgotLink")))
      : null,
    h(
      "p",
      { class: "center muted small venue-reg-hint" },
      t("venueRegQuestion"),
      " ",
      h("a", { href: "#/wirtshaus-registrieren" }, t("venueRegLink")),
    ),
    h(
      "p",
      { class: "muted center" },
      isLogin ? t("noAccount") : t("haveAccount"),
      " ",
      h(
        "a",
        {
          href: "#",
          on: {
            click: (e) => {
              e.preventDefault();
              loginView(root, isLogin ? "register" : "login");
            },
          },
        },
        isLogin ? t("createAccount") : t("login"),
      ),
    ),
  );

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    error.textContent = "";
    const button = form.querySelector("button[type=submit]") as HTMLButtonElement;
    button.disabled = true;
    try {
      const result = await api<{ token: string; user: User }>(
        isLogin ? "/auth/login" : "/auth/register",
        { body: formValues(form) },
      );
      setToken(result.token);
      await refreshSession();
      const back = sessionStorage.getItem("afterLogin") || "#/";
      sessionStorage.removeItem("afterLogin");
      navigate(back);
    } catch (e) {
      error.textContent = errorText((e as Error).message);
    } finally {
      button.disabled = false;
    }
  });

  mount(root, h("div", { class: "narrow" }, form));
  (form.querySelector("input") as HTMLInputElement).focus();
}

/** Ask for a reset link by email. */
export function forgotView(root: HTMLElement) {
  const mode = session.config.mail;
  const error = h("p", { class: "form-error", role: "alert" });
  const done = h("p", { class: "notice", role: "status", hidden: true }, t("forgotSent"));
  const form = h(
    "form",
    { class: "card-panel auth-form" },
    h("h1", null, t("forgotTitle")),
    h("p", null, t("forgotText")),
    h(
      "label",
      null,
      t("email"),
      h("input", { name: "email", type: "email", required: true, autocomplete: "email" }),
    ),
    error,
    done,
    h(
      "button",
      { type: "submit", class: "btn primary wide", disabled: mode === "off" },
      t("forgotSend"),
    ),
    mode === "log" ? h("p", { class: "muted small" }, t("forgotLogMode")) : null,
    mode === "off" ? h("p", { class: "muted small" }, t("forgotOff")) : null,
    h("p", { class: "center" }, h("a", { href: "#/login" }, t("backToLogin"))),
  );
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    error.textContent = "";
    const button = form.querySelector("button[type=submit]") as HTMLButtonElement;
    button.disabled = true;
    try {
      await api("/auth/forgot", { body: { ...formValues(form), lang } });
      done.hidden = false;
    } catch (e) {
      error.textContent = errorText((e as Error).message);
    } finally {
      button.disabled = false;
    }
  });
  mount(root, h("div", { class: "narrow" }, form));
  (form.querySelector("input") as HTMLInputElement).focus();
}

/** Choose a new password from the link in the email. */
export function resetView(root: HTMLElement) {
  const token = query().get("token") ?? "";
  const error = h("p", { class: "form-error", role: "alert" });
  const form = h(
    "form",
    { class: "card-panel auth-form" },
    h("h1", null, t("resetTitle")),
    h("p", null, t("resetText")),
    h(
      "label",
      null,
      t("newPassword"),
      h("input", {
        name: "password",
        type: "password",
        required: true,
        minLength: 8,
        autocomplete: "new-password",
      }),
      h("small", null, t("passwordHint")),
    ),
    error,
    h("button", { type: "submit", class: "btn primary wide" }, t("resetSave")),
    h("p", { class: "center" }, h("a", { href: "#/passwort-vergessen" }, t("forgotLink"))),
  );
  if (!token) error.textContent = errorText("invalid_token");
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    error.textContent = "";
    const button = form.querySelector("button[type=submit]") as HTMLButtonElement;
    button.disabled = true;
    try {
      const result = await api<{ token: string; user: User }>("/auth/reset", {
        body: { token, password: formValues(form).password },
      });
      setToken(result.token);
      await refreshSession();
      sessionStorage.setItem("flash", t("resetDone"));
      navigate("#/account");
    } catch (e) {
      error.textContent = errorText((e as Error).message);
    } finally {
      button.disabled = false;
    }
  });
  mount(root, h("div", { class: "narrow" }, form));
  (form.querySelector("input") as HTMLInputElement).focus();
}
