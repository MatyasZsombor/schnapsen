/**
 * The two areas of the site. The main area is ours: online play, games
 * against the computer, private tables and the overall ranking. Each
 * Wirtshaus has its own area, reached by its link or QR code: only its
 * tables, its house rules and its regulars. Accounts work in both.
 */
const KEY = "venueArea";

export interface Area {
  slug: string;
  name: string;
}

function read(): Area | null {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? "null") as Area | null;
  } catch {
    return null;
  }
}

export let area: Area | null = read();

export function enterVenue(slug: string, name?: string) {
  const known = area?.slug === slug ? area.name : "";
  area = { slug, name: name ?? known };
  sessionStorage.setItem(KEY, JSON.stringify(area));
}

export function leaveVenue() {
  area = null;
  sessionStorage.removeItem(KEY);
}

/** Start page of the current area. */
export const home = () => (area ? `#/v/${area.slug}` : "#/");

/** Pages that belong to the main area only; visiting one leaves a Wirtshaus. */
export const MAIN_ONLY = ["/", "/wirtshaeuser", "/rangliste", "/wirtshaus-registrieren"];
