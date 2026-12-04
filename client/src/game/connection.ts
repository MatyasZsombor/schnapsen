import { area, checkinFor, enterVenue, home, leaveVenue } from "../area";
import type { Room } from "@colyseus/sdk";
import type { SchnapsenRoom } from "../../../server/src/rooms/SchnapsenRoom";
import type { GameState } from "../../../server/src/rooms/schema/GameState";
import { colyseus, session } from "../api";
import { toast } from "../dom";
import { errorText } from "../i18n";
import { currentPath, navigate } from "../router";

export type GameRoom = Room<SchnapsenRoom, GameState>;

const RECONNECT_KEY = "reconnect";

/** The table the player sits at, if any. */
export let current: GameRoom | null = null;

function setRoom(room: GameRoom) {
  current = room;
  sessionStorage.setItem(RECONNECT_KEY, room.reconnectionToken);
  room.onLeave(() => {
    if (current !== room) return;
    current = null;
    sessionStorage.removeItem(RECONNECT_KEY);
    document.dispatchEvent(new Event("table"));
    if (currentPath() === "/game") navigate(home());
  });
  document.dispatchEvent(new Event("table"));
}

export interface JoinOptions {
  bot?: boolean;
  private?: boolean;
  venue?: string;
  roomId?: string;
  /** Rules for a new table: preset name or switches. Venue tables use the house rules. */
  rules?: unknown;
  deck?: string;
}

/** Sit down at a table and open the game view. */
export async function joinTable(options: JoinOptions) {
  if (!session.user) {
    sessionStorage.setItem("afterLogin", location.hash || "#/");
    navigate("#/login");
    return;
  }
  if (current) {
    if (options.roomId && current.roomId === options.roomId) {
      navigate("#/game");
      return;
    }
    await current.leave(true).catch(() => {});
    current = null;
  }
  try {
    let room: GameRoom;
    if (options.roomId) {
      // An invitation to a private table in a Wirtshaus needs the scan there too.
      room = (await colyseus.joinById(options.roomId, { checkin: area?.token })) as GameRoom;
    } else if (options.bot || options.private) {
      room = (await colyseus.create("schnapsen", {
        bot: options.bot,
        private: options.private,
        venue: options.venue ?? "",
        checkin: options.venue ? checkinFor(options.venue)?.token : undefined,
        rules: options.rules,
        deck: options.deck,
      })) as GameRoom;
    } else {
      // Matchmaking: at a venue everyone plays the house rules, online
      // everyone plays the fixed online rules (each sees their own deck).
      const venue = options.venue ?? "";
      room = (await colyseus.joinOrCreate("schnapsen", {
        venue,
        checkin: venue ? checkinFor(venue)?.token : undefined,
        settings: venue ? "haus" : "online",
      })) as GameRoom;
    }
    // The area follows the table: a Wirtshaus table keeps the guest in the
    // pub's area, a table of the main site leaves it.
    if (options.venue) enterVenue(options.venue);
    else if (!options.roomId) leaveVenue();
    setRoom(room);
    navigate("#/game");
  } catch (e) {
    const message = (e as Error).message;
    const code = /not found|locked|full/i.test(message) ? "table_gone" : message;
    toast(errorText(code), "error");
    if (currentPath() !== "/") navigate(home());
  }
}

/** After a page reload: go back to the table we were sitting at. */
export async function restoreTable(): Promise<boolean> {
  const token = sessionStorage.getItem(RECONNECT_KEY);
  if (!token || !session.user) return false;
  try {
    setRoom((await colyseus.reconnect(token)) as GameRoom);
    return true;
  } catch {
    sessionStorage.removeItem(RECONNECT_KEY);
    return false;
  }
}

export async function leaveTable() {
  const room = current;
  current = null;
  sessionStorage.removeItem(RECONNECT_KEY);
  await room?.leave(true).catch(() => {});
  document.dispatchEvent(new Event("table"));
}
