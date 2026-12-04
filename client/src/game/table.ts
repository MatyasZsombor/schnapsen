import { home } from "../area";
import { storedSettings } from "../views/settings";
import {
  POINTS,
  beats,
  legalFollows,
  type CardData,
  type Suit,
} from "../../../server/src/game/cards";
import type { GameState } from "../../../server/src/rooms/schema/GameState";
import { cardBack, cardFace, cssImage, suitIcon } from "../cards";
import { h, mount, toast } from "../dom";
import { deck, rankName, setDeck, suitName, t } from "../i18n";
import { navigate } from "../router";
import { showAds, sponsorBanner } from "../views/common";
import { current, joinTable, leaveTable, type GameRoom } from "./connection";

/** Seconds per move; matches the server's timing.turn. */
const TURN_SECONDS = 45;
const NEXT_HAND_SECONDS = 10;

type State = GameState;
type PlayerState = ReturnType<State["players"]["get"]> & object;

const id = (c: { suit: string; rank: string }) => `${c.suit}-${c.rank}`;

/** Remembers what is on screen so only changed parts are redrawn. */
interface Rendered {
  oppHand: string;
  myHand: string;
  trick: string;
  trickCount: number;
  stock: string;
  marriages: number;
  overlay: string;
  turnKey: string;
  scores: string;
  branding: string;
  myHandIds: Set<string>;
}

let cleanup: (() => void) | null = null;

/** Called by the router when leaving the game page. */
export function leaveGameView() {
  cleanup?.();
  cleanup = null;
}

export function gameView(root: HTMLElement) {
  if (!current) {
    navigate(home());
    return;
  }
  const room: GameRoom = current;

  // Skeleton.
  const oppName = h("div", { class: "seat-name" });
  const oppInfo = h("div", { class: "seat-info" });
  const oppTimer = h("div", { class: "turn-timer" });
  const oppHand = h("div", { class: "hand opp-hand" });
  const oppPile = h("div", { class: "pile" });

  const stock = h("div", { class: "stock-area" });
  const trick = h("div", { class: "trick-area" });
  const info = h("div", { class: "info-area" });
  const banner = h("div", { class: "table-banner", role: "status" });

  const myHand = h("div", { class: "hand my-hand" });
  const myName = h("div", { class: "seat-name" });
  const myInfo = h("div", { class: "seat-info" });
  const myTimer = h("div", { class: "turn-timer" });
  const myPile = h("button", {
    class: "pile mine",
    type: "button",
    title: t("showTricks"),
    "aria-label": t("showTricks"),
    on: { click: () => showTricks() },
  });
  const tricksDialog = h("div", { class: "overlay prompt", hidden: true });
  const actions = h("div", { class: "actions" });

  const scoreboard = h("aside", { class: "scoreboard" });
  const sponsor = h("div", { class: "table-sponsor" });
  const overlay = h("div", { class: "overlay", hidden: true });
  const prompt = h("div", { class: "overlay prompt", hidden: true });
  const status = h("div", { class: "connection-status", hidden: true }, t("reconnecting"));

  const felt = h(
    "div",
    { class: "felt" },
    h(
      "div",
      { class: "seat opp-seat" },
      h("div", { class: "seat-label" }, oppName, oppInfo, oppTimer),
      oppPile,
    ),
    oppHand,
    h("div", { class: "middle" }, stock, trick, info),
    banner,
    myHand,
    h(
      "div",
      { class: "seat my-seat" },
      h("div", { class: "seat-label" }, myName, myInfo, myTimer),
      actions,
      myPile,
    ),
    overlay,
    prompt,
    tricksDialog,
    status,
  );

  const leaveButton = h(
    "button",
    {
      class: "btn small ghost",
      on: {
        click: async () => {
          const s = room.state;
          if (s.phase === "playing" || s.phase === "handOver") {
            if (!confirm(t("leaveConfirm"))) return;
          }
          await leaveTable();
          navigate(home());
        },
      },
    },
    t("leave"),
  );
  const title = h("div", { class: "game-title" });

  const game = h(
    "div",
    { class: "game" },
    h("div", { class: "game-top" }, title, leaveButton),
    h("div", { class: "game-body" }, felt, scoreboard),
    sponsor,
  );
  mount(root, game);
  document.body.classList.add("in-game");

  const rendered: Rendered = {
    oppHand: "",
    myHand: "",
    trick: "",
    trickCount: 0,
    stock: "",
    marriages: 0,
    overlay: "",
    turnKey: "",
    scores: "",
    branding: "",
    myHandIds: new Set(),
  };
  let promptCard: string | null = null;
  let countdown: number | undefined;
  let bannerTimer: number | undefined;

  const showBanner = (text: string) => {
    banner.textContent = text;
    banner.classList.add("show");
    window.clearTimeout(bannerTimer);
    bannerTimer = window.setTimeout(() => banner.classList.remove("show"), 2600);
  };

  const render = (state: State) => {
    if (!state?.players) return;
    const me = state.players.get(room.sessionId) as PlayerState | undefined;
    if (!me) return;
    const opp = [...state.players.values()].find((p) => p !== me) as PlayerState | undefined;
    const mySeat = me.seat;
    const ads = showAds() && !!state.branding;
    const backImage = ads ? (state.branding?.cardBack ?? "") : "";
    const rules = state.rules;

    // The table's deck: redraw every card when it changes. Online the rules
    // are fixed and each player sees the cards they chose.
    const online = !state.venueSlug && !state.isPrivate && !state.vsBot;
    const tableDeck = online ? storedSettings().deck : state.deck;
    if (tableDeck && tableDeck !== deck) {
      setDeck(tableDeck);
      for (const key of ["oppHand", "myHand", "trick", "stock"] as const) rendered[key] = "";
      mount(trick);
      rendered.trickCount = 0;
      delete myPile.dataset.key;
      delete oppPile.dataset.key;
    }
    const oppLabel = opp?.name ?? "…";

    // Title and branding.
    title.textContent = [
      t("appName"),
      state.vsBot ? t("vsComputer") : "",
      state.venueName ? t("atVenue", { name: state.venueName }) : "",
      online ? `· ${t("onlineTable")}` : "",
      state.handNumber ? `· ${t("handNo", { n: state.handNumber })}` : "",
      rules ? `· ${t(`preset_${rules.preset}` as "preset_weich")}` : "",
      tableDeck ? `· ${t(`deck_${tableDeck}` as "deck_doppeldeutsch")}` : "",
    ]
      .filter(Boolean)
      .join(" ");

    const brandingKey = `${ads}|${state.branding?.background}|${state.branding?.venueName}`;
    if (brandingKey !== rendered.branding) {
      rendered.branding = brandingKey;
      felt.style.backgroundImage =
        ads && state.branding?.background ? cssImage(state.branding.background) : "";
      felt.classList.toggle("branded", ads && !!state.branding?.background);
      mount(sponsor, ads && state.branding ? sponsorBanner(state.branding) : null);
      // Force card backs to redraw with the new image.
      rendered.oppHand = "";
      rendered.stock = "";
    }

    // Seats.
    oppName.textContent = oppLabel;
    oppInfo.textContent = opp
      ? `${t("tricks")}: ${opp.tricks}${opp.connected || opp.isBot ? "" : ` · ${t("reconnecting")}`}`
      : "";
    myName.textContent = me.name;
    const pending = me.pending ? ` (${t("pendingPoints", { n: me.pending })})` : "";
    myInfo.textContent = `${t("yourPoints")}: ${me.points ?? 0}${pending} · ${t("tricks")}: ${me.tricks}`;

    renderPile(oppPile, opp, backImage);
    renderPile(myPile, me, backImage);
    if (!tricksDialog.hidden) showTricks();

    // Opponent's hand (backs only).
    const oppKey = `${opp?.handCount ?? 0}|${backImage}`;
    if (oppKey !== rendered.oppHand) {
      rendered.oppHand = oppKey;
      mount(
        oppHand,
        Array.from({ length: opp?.handCount ?? 0 }, () => cardBack(backImage)),
      );
    }

    // Stock and trump.
    const stockKey = `${state.stockCount}|${state.closed}|${state.trumpCard ? id(state.trumpCard) : ""}|${state.trumpSuit}|${backImage}`;
    if (stockKey !== rendered.stock) {
      rendered.stock = stockKey;
      renderStock(stock, state, backImage);
    }

    // Info: trump suit and announced marriages.
    mount(
      info,
      state.trumpSuit
        ? h(
            "div",
            { class: "trump-label" },
            suitIcon(state.trumpSuit, 22),
            h("span", null, `${t("trump")}: ${suitName(state.trumpSuit)}`),
          )
        : null,
      state.closed
        ? h(
            "div",
            { class: "chip" },
            t("closedBy", { name: state.closedBy === mySeat ? me.name : oppLabel }),
          )
        : null,
      ...[...state.marriages].map((m) =>
        h(
          "div",
          { class: "chip" },
          suitIcon(m.suit, 14),
          ` ${m.points} · ${m.seat === mySeat ? me.name : oppLabel}`,
        ),
      ),
      // Scharf: taken tricks, the last one included, stay face down.
      state.lastTrick.length === 2 && rules?.lookAtTricks !== false
        ? h(
            "details",
            { class: "last-trick" },
            h("summary", null, t("lastTrick")),
            h("div", { class: "mini-cards" }, ...[...state.lastTrick].map((c) => cardFace(c))),
          )
        : null,
    );

    if (state.marriages.length > rendered.marriages) {
      const m = state.marriages[state.marriages.length - 1];
      showBanner(
        t("marriageAnnounced", {
          name: m.seat === mySeat ? me.name : oppLabel,
          points: m.points,
          suit: suitName(m.suit),
        }),
      );
    }
    rendered.marriages = state.marriages.length;

    // Trick.
    renderTrick(state, mySeat);

    // My hand.
    const myTurn = state.phase === "playing" && state.turn === mySeat;
    const leading = myTurn && state.trick.length === 0;
    const hand = [...(me.hand ?? [])].map((c) => ({
      suit: c.suit as Suit,
      rank: c.rank as CardData["rank"],
    }));
    let legal = new Set<string>();
    if (myTurn) {
      if (leading) legal = new Set(hand.map(id));
      else {
        const lead = state.trick[0];
        const strict = state.closed || state.stockCount === 0;
        legal = new Set(
          legalFollows(
            hand,
            { suit: lead.suit as Suit, rank: lead.rank as CardData["rank"] },
            state.trumpSuit as Suit,
            strict,
          ).map(id),
        );
      }
    }
    const marriageAllowed = leading && (rules?.marriageBeforeTrick !== false || me.tricks > 0);
    const marriageSuits = marriageAllowed
      ? new Set(
          hand
            .filter((c) => c.rank === "K" && hand.some((q) => q.suit === c.suit && q.rank === "Q"))
            .map((c) => c.suit),
        )
      : new Set<string>();

    const handKey = `${hand.map(id).join()}|${[...legal].join()}|${[...marriageSuits].join()}`;
    if (handKey !== rendered.myHand) {
      rendered.myHand = handKey;
      const previous = rendered.myHandIds;
      const sorted = sortHand(hand, state.trumpSuit);
      mount(
        myHand,
        sorted.map((card) => {
          const el = cardFace(card, "button") as HTMLButtonElement;
          const cid = id(card);
          const playable = legal.has(cid);
          el.disabled = !playable;
          el.classList.toggle("playable", playable);
          if (previous.size > 0 && !previous.has(cid)) el.classList.add("drawn");
          // Scharf: only the King may be led with an announcement.
          const announceRanks = rules?.marriageEitherCard === false ? ["K"] : ["K", "Q"];
          const canMarry = marriageSuits.has(card.suit) && announceRanks.includes(card.rank);
          if (canMarry) el.classList.add("marriage");
          el.setAttribute("aria-label", `${rankName(card.rank)} ${suitName(card.suit)}`);
          el.addEventListener("click", () => {
            if (!playable) return;
            if (canMarry) {
              promptCard = cid;
              showMarriagePrompt(card, card.suit === state.trumpSuit ? 40 : 20);
            } else {
              room.send("play", { card: cid });
            }
          });
          return el;
        }),
      );
      rendered.myHandIds = new Set(hand.map(id));
    }
    if (!leading && promptCard) {
      promptCard = null;
      prompt.hidden = true;
    }

    // Actions.
    const hasTrumpJack = hand.some((c) => c.suit === state.trumpSuit && c.rank === "J");
    const minStock = rules?.exchangeLastCard === false ? 3 : 2;
    const firstLead = me.tricks + (opp?.tricks ?? 0) === 0;
    const canExchange =
      leading &&
      !state.closed &&
      state.stockCount >= minStock &&
      (rules?.exchangeFirstLead !== false || !firstLead) &&
      hasTrumpJack;
    // Not once only one card lies on the trump card.
    const canClose = leading && !state.closed && state.stockCount > 2;
    mount(
      actions,
      canExchange
        ? h(
            "button",
            { class: "btn small", on: { click: () => room.send("exchange") } },
            t("exchange"),
          )
        : null,
      canClose
        ? h(
            "button",
            {
              class: "btn small",
              on: {
                click: () => {
                  if (confirm(t("closeConfirm"))) room.send("close");
                },
              },
            },
            t("close"),
          )
        : null,
    );

    // Whose turn, with a timer bar.
    const turnKey = `${state.phase}|${state.turn}|${state.handNumber}|${state.trick.length}|${state.stockCount}|${state.closed}`;
    if (turnKey !== rendered.turnKey) {
      rendered.turnKey = turnKey;
      const oppTurn = state.phase === "playing" && state.turn !== -1 && state.turn !== mySeat;
      startTimer(myTimer, myTurn);
      startTimer(oppTimer, oppTurn && !opp?.isBot);
      felt.classList.toggle("my-turn", myTurn);
      if (myTurn) showBanner(t("yourTurn"));
      else if (banner.textContent === t("yourTurn")) banner.classList.remove("show");
    }
    myName.classList.toggle("active", myTurn);
    oppName.classList.toggle(
      "active",
      state.phase === "playing" && state.turn !== -1 && state.turn !== mySeat,
    );

    renderScoreboard(state, me, opp);
    renderOverlay(state, me, opp);
  };

  /** Won tricks: the first one lies face up, the others face down beside it. */
  function renderPile(el: HTMLElement, player: PlayerState | undefined, backImage: string) {
    const tricks = player?.tricks ?? 0;
    const first = [...(player?.firstTrick ?? [])];
    const open = room.state.rules?.lookAtTricks !== false;
    const key = `${tricks}|${first.map(id).join()}|${backImage}|${open}`;
    if (el.dataset.key === key) return;
    el.dataset.key = key;
    // Scharf: every trick lies face down and cannot be opened.
    el.classList.toggle("empty", tricks === 0 || !open);
    if (el instanceof HTMLButtonElement) el.disabled = !open;
    const faceDown = first.length ? tricks - 1 : tricks;
    mount(
      el,
      first.length ? h("div", { class: "first-trick" }, ...first.map((c) => cardFace(c))) : null,
      faceDown > 0
        ? h(
            "div",
            { class: "trick-backs" },
            ...Array.from({ length: Math.min(faceDown, 4) }, () => cardBack(backImage)),
          )
        : null,
    );
  }

  /** The player's own won tricks, two cards per trick. */
  function showTricks() {
    const me = room.state?.players?.get(room.sessionId) as PlayerState | undefined;
    if (!me) return;
    const cards = [...(me.won ?? [])];
    const pairs: (typeof cards)[] = [];
    for (let i = 0; i + 1 < cards.length; i += 2) pairs.push([cards[i], cards[i + 1]]);
    const points = cards.reduce((sum, c) => sum + (POINTS[c.rank as CardData["rank"]] ?? 0), 0);
    mount(
      tricksDialog,
      h(
        "div",
        { class: "dialog tricks-dialog" },
        h("h3", null, t("yourTricks")),
        pairs.length
          ? h(
              "div",
              { class: "trick-list" },
              ...pairs.map((pair, i) =>
                h(
                  "div",
                  { class: "trick-pair" },
                  h("span", { class: "muted small" }, `${i + 1}.`),
                  h("div", { class: "mini-cards" }, ...pair.map((c) => cardFace(c))),
                ),
              ),
            )
          : h("p", { class: "muted" }, t("noTricks")),
        pairs.length ? h("p", null, t("tricksPoints", { n: points })) : null,
        h(
          "button",
          { class: "btn primary", on: { click: () => (tricksDialog.hidden = true) } },
          t("done"),
        ),
      ),
    );
    tricksDialog.hidden = false;
  }

  function renderStock(el: HTMLElement, state: State, backImage: string) {
    const children: Node[] = [];
    if (state.stockCount > 0) {
      // Once closed, the trump card lies face down on top of the stock.
      const trumpCard = state.closed ? undefined : state.trumpCard;
      if (trumpCard) {
        const face = cardFace(trumpCard);
        face.classList.add("trump-card");
        children.push(face);
      }
      const hidden = trumpCard ? state.stockCount - 1 : state.stockCount;
      const pile = h("div", { class: "stock-pile" });
      for (let i = 0; i < Math.min(hidden, 5); i++) {
        const back = cardBack(backImage);
        back.style.transform = `translate(${-i}px, ${-i}px)`;
        pile.append(back);
      }
      if (hidden > 0) children.push(pile);
    }
    mount(
      el,
      h("div", { class: "stock" }, ...children),
      h(
        "div",
        { class: "stock-label" },
        state.closed
          ? t("closed")
          : state.stockCount > 0
            ? `${t("stock")}: ${state.stockCount}`
            : "",
      ),
    );
  }

  function renderTrick(state: State, mySeat: number) {
    const key = [...state.trick].map((c) => `${c.seat}:${id(c)}`).join();
    if (key === rendered.trick) return;
    const count = state.trick.length;

    if (count === 0 && rendered.trickCount > 0) {
      // The trick goes to whoever won it.
      const last = state.lastTrick;
      let winnerSeat = -1;
      if (last.length === 2) {
        const [a, b] = [last[0], last[1]];
        winnerSeat = beats(
          { suit: b.suit as Suit, rank: b.rank as CardData["rank"] },
          { suit: a.suit as Suit, rank: a.rank as CardData["rank"] },
          state.trumpSuit as Suit,
        )
          ? b.seat
          : a.seat;
      }
      const direction = winnerSeat === mySeat ? "collect-me" : "collect-opp";
      for (const el of trick.children) el.classList.add(direction);
      window.setTimeout(() => {
        for (const el of [...trick.querySelectorAll(".collect-me, .collect-opp")]) el.remove();
      }, 420);
    } else {
      // Add only the new cards so earlier ones do not animate again.
      if (rendered.trickCount === 0 || count < rendered.trickCount) mount(trick);
      for (let i = trick.children.length; i < count; i++) {
        const played = state.trick[i];
        const el = cardFace(played);
        el.classList.add(
          played.seat === mySeat ? "enter-me" : "enter-opp",
          i === 0 ? "lead" : "follow",
        );
        trick.append(el);
      }
    }
    rendered.trick = key;
    rendered.trickCount = count;
  }

  function startTimer(el: HTMLElement, active: boolean) {
    mount(el);
    if (!active) return;
    const bar = h("div", { class: "turn-timer-bar" });
    bar.style.animationDuration = `${TURN_SECONDS}s`;
    el.append(bar);
  }

  function showMarriagePrompt(card: CardData, points: number) {
    const cid = id(card);
    mount(
      prompt,
      h(
        "div",
        { class: "dialog" },
        h("p", null, t("marriageQuestion", { points, suit: suitName(card.suit) })),
        h(
          "div",
          { class: "mini-cards" },
          cardFace({ suit: card.suit, rank: "K" }),
          cardFace({ suit: card.suit, rank: "Q" }),
        ),
        h(
          "div",
          { class: "row center" },
          h(
            "button",
            {
              class: "btn primary",
              on: {
                click: () => {
                  prompt.hidden = true;
                  promptCard = null;
                  room.send("play", { card: cid, announce: true });
                },
              },
            },
            t("announce", { points }),
          ),
          h(
            "button",
            {
              class: "btn",
              on: {
                click: () => {
                  prompt.hidden = true;
                  promptCard = null;
                  room.send("play", { card: cid });
                },
              },
            },
            t("playWithout"),
          ),
        ),
      ),
    );
    prompt.hidden = false;
  }

  function renderScoreboard(state: State, me: PlayerState, opp?: PlayerState) {
    const key = `${me.gamePoints}|${me.bummerl}|${opp?.gamePoints}|${opp?.bummerl}|${opp?.name}`;
    if (key === rendered.scores) return;
    rendered.scores = key;
    const row = (p: PlayerState | undefined, label: string) =>
      h(
        "div",
        { class: "score-row" },
        h("div", { class: "score-name" }, label),
        h(
          "div",
          { class: "score-dots", "aria-label": `${p?.gamePoints ?? 0} / 7` },
          ...Array.from({ length: 7 }, (_, i) =>
            h("span", { class: i < (p?.gamePoints ?? 0) ? "dot on" : "dot" }),
          ),
        ),
        h("div", { class: "score-num" }, `${p?.gamePoints ?? 0}/7`),
        h(
          "div",
          { class: "score-bummerl", title: t("bummerl") },
          p?.bummerl ? "B".repeat(Math.min(p.bummerl, 9)) : "",
        ),
      );
    mount(scoreboard, h("h2", null, t("bummerl")), row(me, me.name), row(opp, opp?.name ?? "…"));
    void state;
  }

  function renderOverlay(state: State, me: PlayerState, opp?: PlayerState) {
    const result = state.result;
    const key = `${state.phase}|${me.ready}|${opp?.ready}|${opp?.left}|${result ? `${result.winner}${result.gamePoints}` : ""}|${state.handNumber}`;
    if (key === rendered.overlay) return;
    rendered.overlay = key;
    window.clearInterval(countdown);
    const oppLabel = opp?.name ?? "…";

    if (state.phase === "waiting") {
      const link = `${location.origin}${location.pathname}#/t/${room.roomId}`;
      const copy = h(
        "button",
        {
          class: "btn small",
          on: {
            click: async () => {
              await navigator.clipboard?.writeText(link).catch(() => {});
              toast(t("copied"));
            },
          },
        },
        t("copy"),
      );
      mount(
        overlay,
        h(
          "div",
          { class: "dialog" },
          h("span", { class: "spinner" }),
          h("p", null, t("waiting")),
          state.isPrivate
            ? h(
                "div",
                { class: "stack" },
                h("p", { class: "small" }, t("waitingInvite")),
                h("div", { class: "invite" }, h("input", { value: link, readOnly: true }), copy),
              )
            : null,
        ),
      );
      overlay.hidden = false;
      return;
    }

    if ((state.phase === "handOver" || state.phase === "matchOver") && result) {
      const won = result.winner === me.seat;
      const myPoints = me.seat === 0 ? result.points0 : result.points1;
      const oppPoints = me.seat === 0 ? result.points1 : result.points0;
      const reasons: Record<string, string> = {
        points: t("reasonPoints"),
        lastTrick: t("reasonLastTrick"),
        closedFailed: t("reasonClosedFailed"),
        forfeit: t("reasonForfeit"),
      };
      const matchOver = state.phase === "matchOver";
      const matchWon = state.matchWinner === me.seat;

      const footer = h("div", { class: "stack center" });
      if (matchOver) {
        if (opp?.left) footer.append(h("p", null, t("opponentLeft", { name: oppLabel })));
        footer.append(
          h(
            "div",
            { class: "row center" },
            opp?.left
              ? null
              : h(
                  "button",
                  {
                    class: "btn primary",
                    disabled: me.ready,
                    on: { click: () => room.send("ready") },
                  },
                  t("rematch"),
                ),
            h(
              "button",
              {
                class: "btn",
                on: {
                  click: async () => {
                    await leaveTable();
                    navigate(home());
                  },
                },
              },
              t("toLobby"),
            ),
          ),
        );
        if (me.ready && !opp?.ready && !opp?.left)
          footer.append(
            h("p", { class: "muted small" }, t("waitingForOpponent", { name: oppLabel })),
          );
      } else {
        const timer = h("p", { class: "muted small" });
        let left = NEXT_HAND_SECONDS;
        const tick = () => {
          timer.textContent =
            me.ready && !opp?.ready
              ? t("waitingForOpponent", { name: oppLabel })
              : t("nextIn", { n: Math.max(0, left) });
          left--;
        };
        tick();
        countdown = window.setInterval(tick, 1000);
        footer.append(
          h(
            "button",
            { class: "btn primary", disabled: me.ready, on: { click: () => room.send("ready") } },
            t("next"),
          ),
          timer,
        );
      }

      mount(
        overlay,
        h(
          "div",
          { class: `dialog result ${won ? "won" : "lost"}` },
          matchOver ? h("h2", null, matchWon ? t("matchWon") : t("matchLost")) : null,
          h("h3", null, won ? t("handWon") : t("handLost", { name: oppLabel })),
          h(
            "p",
            { class: "result-points" },
            result.gamePoints === 1 ? t("plusPoint") : t("plusPoints", { n: result.gamePoints }),
            " · ",
            reasons[result.reason] ?? "",
          ),
          result.reason === "forfeit"
            ? null
            : h(
                "p",
                { class: "muted" },
                t("pointsLine", { me: myPoints, name: oppLabel, opp: oppPoints }),
              ),
          footer,
        ),
      );
      overlay.hidden = false;
      return;
    }

    if (state.phase === "matchOver") {
      // Forfeit before any hand result (opponent left).
      mount(
        overlay,
        h(
          "div",
          { class: "dialog" },
          h("h2", null, state.matchWinner === me.seat ? t("matchWon") : t("matchLost")),
          opp?.left ? h("p", null, t("opponentLeft", { name: oppLabel })) : null,
          h(
            "button",
            {
              class: "btn primary",
              on: { click: () => leaveTable().then(() => navigate(home())) },
            },
            t("toLobby"),
          ),
        ),
      );
      overlay.hidden = false;
      return;
    }

    overlay.hidden = true;
    mount(overlay);
  }

  // Wire up the room.
  const onState = (state: State) => render(state);
  room.onStateChange(onState);
  const onDrop = () => (status.hidden = false);
  const onReconnect = () => (status.hidden = true);
  room.onDrop(onDrop);
  room.onReconnect(onReconnect);
  render(room.state);

  cleanup = () => {
    room.onStateChange.remove(onState);
    room.onDrop.remove(onDrop);
    room.onReconnect.remove(onReconnect);
    window.clearInterval(countdown);
    window.clearTimeout(bannerTimer);
    document.body.classList.remove("in-game");
    tricksDialog.hidden = true;
    setDeck("doppeldeutsch");
  };
}

/** Sort by suit (trumps last) and then by rank, like players hold cards. */
function sortHand(cards: CardData[], trump: string): CardData[] {
  const suitOrder = ["hearts", "spades", "diamonds", "clubs"].sort(
    (a, b) => Number(a === trump) - Number(b === trump),
  );
  const rankOrder = ["A", "10", "K", "Q", "J"];
  return [...cards].sort(
    (a, b) =>
      suitOrder.indexOf(a.suit) - suitOrder.indexOf(b.suit) ||
      rankOrder.indexOf(a.rank) - rankOrder.indexOf(b.rank),
  );
}

/** Open a table from an invite link. */
export function inviteView(_root: HTMLElement, roomId: string) {
  void joinTable({ roomId });
}
