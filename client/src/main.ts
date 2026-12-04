import "./style.css";
import { refreshSession, session } from "./api";
import { h, mount } from "./dom";
import { lang, setLang, t } from "./i18n";
import { beforeEach, currentPath, fallback, navigate, render, route } from "./router";
import { current, restoreTable } from "./game/connection";
import { gameView, inviteView, leaveGameView } from "./game/table";
import { accountView } from "./views/account";
import { forgotView, loginView, resetView } from "./views/auth";
import { lobbyView } from "./views/lobby";
import { manageView } from "./views/manage";
import { rankingView } from "./views/ranking";
import { rulesView } from "./views/rules";
import { venueView } from "./views/venue";
import { venuesView } from "./views/venues";
import { registerVenueView } from "./views/register-venue";
import { MAIN_ONLY, area, enterVenue, home, leaveVenue } from "./area";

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
route("/passwort-vergessen", forgotView);
route("/passwort-neu", resetView);
route("/wirtshaeuser", venuesView);
route("/wirtshaus-registrieren", registerVenueView);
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
  updateArea();
  renderNav();
  window.scrollTo(0, 0);
});

/** Which area the page belongs to: a Wirtshaus or the main site. */
function updateArea() {
  const path = currentPath();
  const venue = /^\/(?:v|manage)\/([^/]+)/.exec(path);
  const tableVenue = current?.state.venueSlug;
  if (venue) enterVenue(decodeURIComponent(venue[1]));
  else if (path === "/game" && tableVenue) enterVenue(tableVenue, current?.state.venueName);
  else if (path === "/game" && current) leaveVenue();
  else if (MAIN_ONLY.includes(path)) leaveVenue();
}

function renderNav() {
  const nav = document.getElementById("nav")!;
  const path = currentPath();
  const link = (href: string, label: string, match: string) =>
    h("a", { href, class: path === match || path.startsWith(`${match}/`) ? "active" : "" }, label);

  // Header: the Wirtshaus's name in its own area, otherwise the site's.
  document.body.classList.toggle("venue-area", !!area);
  (document.getElementById("brand") as HTMLAnchorElement).href = home();
  document.getElementById("brand-name")!.textContent = area ? area.name || area.slug : t("appName");

  mount(
    nav,
    current && path !== "/game"
      ? h("a", { href: "#/game", class: "back-to-table" }, t("appName") + " ▸")
      : null,
    ...(area
      ? [
          link(`#/v/${area.slug}`, t("navTables"), `/v/${area.slug}`),
          link("#/regeln", t("navHouseRules"), "/regeln"),
        ]
      : [
          link("#/", t("navPlay"), "/"),
          link("#/wirtshaeuser", t("navVenues"), "/wirtshaeuser"),
          link("#/rangliste", t("navRanking"), "/rangliste"),
          link("#/regeln", t("navRules"), "/regeln"),
        ]),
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
document.addEventListener("area", renderNav);
document.addEventListener("table", renderNav);

async function start() {
  await refreshSession();
  if (await restoreTable()) {
    if (currentPath() !== "/game") navigate("#/game");
  }
  await render();
}

void start();
