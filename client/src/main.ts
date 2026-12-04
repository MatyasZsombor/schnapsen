import "./style.css";
import { refreshSession, session } from "./api";
import { h, mount } from "./dom";
import { lang, setLang, t } from "./i18n";
import { beforeEach, currentPath, fallback, navigate, render, route } from "./router";
import { current, restoreTable } from "./game/connection";
import { gameView, inviteView, leaveGameView } from "./game/table";
import { accountView } from "./views/account";
import { loginView } from "./views/auth";
import { lobbyView } from "./views/lobby";
import { manageView } from "./views/manage";
import { rankingView } from "./views/ranking";
import { rulesView } from "./views/rules";
import { venueView } from "./views/venue";
import { venuesView } from "./views/venues";

const requireLogin =
  (view: (root: HTMLElement, ...p: string[]) => void | Promise<void>) =>
  (root: HTMLElement, ...params: string[]) => {
    if (!session.user) {
      sessionStorage.setItem("afterLogin", location.hash);
      navigate("#/login");
      return;
    }
    return view(root, ...params);
  };

route("/", lobbyView);
route("/login", (root) => loginView(root, "login"));
route("/register", (root) => loginView(root, "register"));
route("/wirtshaeuser", venuesView);
route("/v/:slug", venueView);
route("/manage/:slug", requireLogin(manageView));
route("/account", requireLogin(accountView));
route("/rangliste", rankingView);
route("/regeln", rulesView);
route("/game", requireLogin(gameView));
route("/t/:roomId", requireLogin(inviteView));
fallback(() => navigate("#/"));

beforeEach(() => {
  leaveGameView();
  renderNav();
  window.scrollTo(0, 0);
});

function renderNav() {
  const nav = document.getElementById("nav")!;
  const path = currentPath();
  const link = (href: string, label: string, match: string) =>
    h("a", { href, class: path === match || path.startsWith(`${match}/`) ? "active" : "" }, label);

  mount(
    nav,
    current && path !== "/game"
      ? h("a", { href: "#/game", class: "back-to-table" }, t("appName") + " ▸")
      : null,
    link("#/", t("navPlay"), "/"),
    link("#/wirtshaeuser", t("navVenues"), "/wirtshaeuser"),
    link("#/rangliste", t("navRanking"), "/rangliste"),
    link("#/regeln", t("navRules"), "/regeln"),
    session.user
      ? link(
          "#/account",
          session.user.pro ? `${session.user.username} · Pro` : session.user.username,
          "/account",
        )
      : link("#/login", t("navLogin"), "/login"),
    h(
      "button",
      {
        class: "lang",
        on: {
          click: () => {
            setLang(lang === "de" ? "en" : "de");
            void render();
          },
        },
      },
      t("language"),
    ),
  );
}

document.addEventListener("session", renderNav);
document.addEventListener("table", renderNav);

async function start() {
  await refreshSession();
  if (await restoreTable()) {
    if (currentPath() !== "/game") navigate("#/game");
  }
  await render();
}

void start();
