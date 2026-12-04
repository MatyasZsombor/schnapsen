import type { Deck, Rules } from "../../server/src/game/rules";
import { ColyseusSDK } from "@colyseus/sdk";
import { checkinFor } from "./area";
import { BASE } from "./base";
import type server from "../../server/src/app.config";

export interface User {
  id: number;
  username: string;
  pro: boolean;
  wins: number;
  losses: number;
  /** Empty for older accounts that have not added one yet. */
  email: string;
  /** Management account of a Wirtshaus: manages, never plays. */
  owner: boolean;
}

export interface VenueSummary {
  slug: string;
  name: string;
  city: string;
  sponsor: boolean;
}

export interface Venue extends VenueSummary {
  address: string;
  description: string;
  tagline: string;
  link: string;
  cardBack: string;
  background: string;
  /** House rules and deck for every table at the venue. */
  settings: { rules: Rules; preset: string; deck: Deck };
  isOwner: boolean;
  /** Secret for the QR code; only the owner gets it. */
  accessKey: string;
}

export interface Sponsor {
  venueName: string;
  venueSlug: string;
  cardBack: string;
  background: string;
  tagline: string;
  link: string;
}

export interface Config {
  payments: "stripe" | "demo" | "off";
  prices: { pro: string; venue: string };
  /** "log": test mode, reset mails go to the server log. "off": no password reset. */
  mail: "smtp" | "log" | "off";
}

export class ApiError extends Error {
  constructor(
    readonly code: string,
    readonly status: number,
  ) {
    super(code);
  }
}

const TOKEN_KEY = "token";

export const session = {
  token: localStorage.getItem(TOKEN_KEY) ?? "",
  user: null as User | null,
  venues: [] as VenueSummary[],
  config: { payments: "demo", prices: { pro: "", venue: "" }, mail: "log" } as Config,
};

/** The Colyseus client: same host in production, port 2567 in development. */
function serverUrl(): string {
  const configured = import.meta.env.VITE_SERVER_URL as string | undefined;
  if (configured) return configured;
  const protocol = location.protocol === "https:" ? "wss" : "ws";
  const host = import.meta.env.DEV ? `${location.hostname}:2567` : location.host;
  return `${protocol}://${host}${import.meta.env.DEV ? "" : BASE}`;
}

export const colyseus = new ColyseusSDK<typeof server>(serverUrl());
colyseus.auth.token = session.token;

export function setToken(token: string) {
  session.token = token;
  colyseus.auth.token = token;
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export async function api<T>(
  path: string,
  init: { method?: string; body?: unknown; raw?: Blob } = {},
): Promise<T> {
  const headers: Record<string, string> = {};
  if (session.token) headers.Authorization = `Bearer ${session.token}`;
  // Proof of the QR scan in the pub, for the Wirtshaus area.
  const venue = /^\/(?:venues\/([^/?]+)|tables\?venue=([^&]+))/.exec(path);
  const slug = venue ? decodeURIComponent(venue[1] ?? venue[2]) : "";
  const checkin = slug ? checkinFor(slug) : undefined;
  if (checkin) headers["X-Checkin"] = checkin.token;
  let body: BodyInit | undefined;
  if (init.raw) {
    headers["Content-Type"] = init.raw.type;
    body = init.raw;
  } else if (init.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(init.body);
  }

  let response: Response;
  try {
    response = await fetch(`${BASE}/api${path}`, {
      method: init.method ?? (body ? "POST" : "GET"),
      headers,
      body,
    });
  } catch {
    throw new ApiError("connection", 0);
  }
  const data = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok) {
    if (response.status === 401 && session.token && path === "/me") setToken("");
    throw new ApiError(data.error ?? "unknown", response.status);
  }
  return data;
}

/** Load the logged-in user, their venues and the site config. */
export async function refreshSession() {
  session.config = await api<Config>("/config").catch(() => session.config);
  if (!session.token) {
    session.user = null;
    session.venues = [];
    return;
  }
  try {
    const me = await api<{ user: User; venues: VenueSummary[] }>("/me");
    session.user = me.user;
    session.venues = me.venues;
  } catch {
    session.user = null;
    session.venues = [];
  }
}

export async function logout() {
  await api("/auth/logout", { method: "POST", body: {} }).catch(() => {});
  setToken("");
  session.user = null;
  session.venues = [];
}

/** Start a payment for a plan. Stripe redirects; demo mode activates at once. */
export async function checkout(plan: "pro" | "venue", venue?: string): Promise<boolean> {
  const result = await api<{ url?: string; activated?: boolean }>("/billing/checkout", {
    body: { plan, venue },
  });
  if (result.url) {
    location.href = result.url;
    return false;
  }
  return result.activated === true;
}

export async function manageSubscription(plan: "pro" | "venue", venue?: string): Promise<boolean> {
  const result = await api<{ url?: string; cancelled?: boolean }>("/billing/manage", {
    body: { plan, venue },
  });
  if (result.url) {
    location.href = result.url;
    return false;
  }
  return result.cancelled === true;
}
