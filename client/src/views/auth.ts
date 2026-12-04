import { api, refreshSession, setToken, type User } from "../api";
import { formValues, h, mount } from "../dom";
import { errorText, t } from "../i18n";
import { navigate } from "../router";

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
      t("username"),
      h("input", {
        name: "username",
        required: true,
        autocomplete: "username",
        minLength: 3,
        maxLength: 20,
      }),
      isLogin ? null : h("small", null, t("usernameHint")),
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
