import { ColyseusSDK, type Room } from "@colyseus/sdk";
import type server from "../../server/src/app.config";
import type { SchnapsenRoom } from "../../server/src/rooms/SchnapsenRoom";
import type { GameState } from "../../server/src/rooms/schema/GameState";
import { POINTS, cardId, type CardData, type Rank, type Suit } from "../../server/src/game/cards";

const SUIT_SYMBOLS: Record<Suit, string> = {
  hearts: "♥",
  diamonds: "♦",
  clubs: "♣",
  spades: "♠",
};

/** The server URL: same host in production, port 2567 in development. */
function serverUrl(): string {
  const configured = import.meta.env.VITE_SERVER_URL as string | undefined;
  if (configured) return configured;
  const protocol = location.protocol === "https:" ? "wss" : "ws";
  const host = import.meta.env.DEV ? `${location.hostname}:2567` : location.host;
  return `${protocol}://${host}`;
}

const client = new ColyseusSDK<typeof server>(serverUrl());

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const joinForm = $<HTMLFormElement>("join");
const nameInput = $<HTMLInputElement>("name");
const table = $("table");
const statusEl = $("status");

let room: Room<SchnapsenRoom, GameState> | undefined;

nameInput.value = localStorage.getItem("name") ?? "";

joinForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const name = nameInput.value.trim();
  localStorage.setItem("name", name);
  let joined: Room<SchnapsenRoom, GameState>;
  try {
    joined = await client.joinOrCreate("schnapsen", { name });
  } catch (error) {
    console.error(error);
    alert("Could not connect to the server.");
    return;
  }
  room = joined;

  joinForm.hidden = true;
  table.hidden = false;

  joined.onStateChange((state) => render(state));
  joined.onLeave(() => {
    room = undefined;
    table.hidden = true;
    joinForm.hidden = false;
  });
});

$("leave").addEventListener("click", () => {
  void room?.leave();
});

function render(state: GameState) {
  if (!room) return;
  const myId = room.sessionId;
  const me = state.players.get(myId);
  const [opponentId, opponent] = [...state.players.entries()].find(([id]) => id !== myId) ?? [];

  $("my-name").textContent = me ? `${me.name} (you)` : "You";
  $("my-info").textContent = me ? `${me.points} points, ${me.tricks} tricks` : "";
  $("opponent-name").textContent = opponent?.name ?? "Waiting for an opponent";
  $("opponent-info").textContent = opponent
    ? `${opponent.points} points, ${opponent.tricks} tricks, ${opponent.handCount} cards` +
      (opponent.connected ? "" : " (reconnecting)")
    : "";

  $("trump").replaceChildren(...(state.trumpCard ? [cardElement(state.trumpCard)] : []));
  $("stock").textContent = state.trumpSuit ? `${state.stockCount} cards in stock` : "";

  $("trick").replaceChildren(
    ...[...state.trick].map((played) =>
      cardElement(played, played.by === myId ? "you" : (opponent?.name ?? "")),
    ),
  );

  const myTurn = state.phase === "playing" && state.currentTurn === myId;
  $("hand").replaceChildren(
    ...[...(me?.hand ?? [])].map((card) => {
      const button = cardElement(card, undefined, "button") as HTMLButtonElement;
      button.disabled = !myTurn;
      button.title = `${card.rank} of ${card.suit}`;
      button.addEventListener("click", () => {
        room?.send("play", { card: cardId(card as CardData) });
      });
      return button;
    }),
  );

  statusEl.textContent = statusText(state, myId, opponentId);
}

function statusText(state: GameState, myId: string, opponentId?: string): string {
  switch (state.phase) {
    case "waiting":
      return "Waiting for a second player to join.";
    case "finished":
      if (!state.winner) return "Game over.";
      return state.winner === myId ? "You won." : "You lost.";
    default:
      if (state.currentTurn === myId) return "Your turn.";
      if (state.currentTurn === opponentId) return "Opponent's turn.";
      return "Trick finished.";
  }
}

function cardElement(
  card: { suit: string; rank: string },
  by?: string,
  tag: "div" | "button" = "div",
): HTMLElement {
  const suit = card.suit as Suit;
  const el = document.createElement(tag);
  el.className = `card${suit === "hearts" || suit === "diamonds" ? " red" : ""}`;
  const face = document.createElement("span");
  face.textContent = `${card.rank}${SUIT_SYMBOLS[suit]}`;
  const info = document.createElement("span");
  info.className = "by";
  info.textContent = by ?? `${POINTS[card.rank as Rank]} pts`;
  el.append(face, info);
  return el;
}
