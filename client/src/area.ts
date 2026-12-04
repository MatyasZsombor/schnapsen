/**
 * The two areas of the site. The main area is ours: online play, games
 * against the computer, private tables and the overall ranking. Each
 * Wirtshaus has its own area, and the only way in is to scan its QR code in
 * the pub: the scan gives a check-in for one evening. There is no link from
 * the main area to a Wirtshaus. Accounts work in both.
 */
const CHECKINS = "checkins";
const CURRENT = "venueArea";

export interface Checkin {
  slug: string;
  name: string;
  token: string;
  expiresAt: number;
}

function load(): Record<string, Checkin> {
  try {
    const all = JSON.parse(localStorage.getItem(CHECKINS) ?? "{}") as Record<string, Checkin>;
    // Drop scans that have run out.
    for (const slug of Object.keys(all)) if (all[slug].expiresAt < Date.now()) delete all[slug];
    return all;
  } catch {
    return {};
  }
}

/** The valid check-in for a venue, if the guest scanned its QR code tonight. */
export function checkinFor(slug: string): Checkin | undefined {
  return load()[slug];
}

export function saveCheckin(checkin: Checkin) {
  const all = load();
  all[checkin.slug] = checkin;
  localStorage.setItem(CHECKINS, JSON.stringify(all));
}

export function dropCheckin(slug: string) {
  const all = load();
  delete all[slug];
  localStorage.setItem(CHECKINS, JSON.stringify(all));
  if (sessionStorage.getItem(CURRENT) === slug) leaveVenue();
}

/** The Wirtshaus area the page is in, or null for the main area. */
export let area: Checkin | null = null;

function refresh() {
  const slug = sessionStorage.getItem(CURRENT);
  area = slug ? (checkinFor(slug) ?? null) : null;
  if (slug && !area) sessionStorage.removeItem(CURRENT);
}
refresh();

/** Enter a venue's area; only works with a valid check-in. */
export function enterVenue(slug: string): boolean {
  if (!checkinFor(slug)) return false;
  sessionStorage.setItem(CURRENT, slug);
  refresh();
  return true;
}

export function leaveVenue() {
  sessionStorage.removeItem(CURRENT);
  area = null;
}

/** Start page of the current area. */
export const home = () => {
  refresh();
  return area ? `#/v/${area.slug}` : "#/";
};

/** Pages that belong to the main area only; visiting one leaves a Wirtshaus. */
export const MAIN_ONLY = ["/", "/rangliste", "/wirtshaus-registrieren"];
