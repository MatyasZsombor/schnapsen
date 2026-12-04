import { createHash, randomBytes } from "node:crypto";
import { mkdirSync, unlinkSync, writeFileSync } from "node:fs";
import path from "node:path";
import express, { type NextFunction, type Request, type Response } from "express";
import { matchMaker } from "colyseus";
import {
  EMAIL_PATTERN,
  MIN_PASSWORD,
  USERNAME_PATTERN,
  consumeResetToken,
  createCheckin,
  createResetToken,
  endCheckins,
  hasCheckin,
  createSession,
  deleteSession,
  deleteUserSessions,
  hashPassword,
  ownUser,
  userFromToken,
  verifyPassword,
} from "../auth.js";
import { sendMail } from "../mail.js";
import {
  mailMode,
  maxUploadBytes,
  paymentMode,
  priceLabels,
  publicUrl,
  stripe,
  uploadsDir,
} from "../config.js";
import {
  db,
  findUserById,
  findVenueBySlug,
  newAccessKey,
  now,
  type UserRow,
  type VenueRow,
} from "../db.js";
import { parseDeck, parseRules, parseSettings, presetOf } from "../game/rules.js";
import { stripeRequest, verifyStripeSignature } from "./stripe.js";
import type { TableMetadata } from "../rooms/SchnapsenRoom.js";

declare module "express-serve-static-core" {
  interface Request {
    user?: UserRow;
    token?: string;
  }
}

class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

type Handler = (req: Request, res: Response) => unknown;
/** Wrap a handler so thrown errors (sync or async) become JSON responses. */
const route =
  (handler: Handler) =>
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await handler(req, res);
      if (result !== undefined && !res.headersSent) res.json(result);
    } catch (error) {
      next(error);
    }
  };

const text = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

function requireUser(req: Request): UserRow {
  if (!req.user) throw new HttpError(401, "login_required");
  return req.user;
}

/** Only management accounts own Wirtshäuser. */
function requireManager(req: Request): UserRow {
  const user = requireUser(req);
  if (user.role !== "venue") throw new HttpError(403, "player_account");
  return user;
}

function checkVenueCount(user: UserRow) {
  const owned = db()
    .prepare("SELECT COUNT(*) AS n FROM venues WHERE owner_id = ?")
    .get(user.id) as { n: number };
  if (owned.n >= 5) throw new HttpError(400, "too_many_venues");
}

function ownedVenue(req: Request): VenueRow {
  const user = requireUser(req);
  const venue = findVenueBySlug(String(req.params.slug));
  if (!venue) throw new HttpError(404, "venue_not_found");
  if (venue.owner_id !== user.id) throw new HttpError(403, "not_owner");
  return venue;
}

/** Turn "Gasthaus Zur Post, Wien" into "gasthaus-zur-post-wien". */
export function slugify(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return base || "wirtshaus";
}

function uniqueSlug(name: string): string {
  const base = slugify(name);
  let slug = base;
  for (let i = 2; findVenueBySlug(slug); i++) slug = `${base}-${i}`;
  return slug;
}

/** Branding is only applied while the venue's advertising plan is active. */
export function venueBranding(venue: VenueRow) {
  return {
    venueName: venue.name,
    venueSlug: venue.slug,
    cardBack: venue.card_back ?? "",
    background: venue.background ?? "",
    tagline: venue.tagline,
    link: venue.link,
  };
}

function venueSummary(venue: VenueRow) {
  return {
    slug: venue.slug,
    name: venue.name,
    city: venue.city,
    sponsor: venue.sponsor === 1,
  };
}

function venueDetails(venue: VenueRow, viewer?: UserRow) {
  const isOwner = viewer?.id === venue.owner_id;
  return {
    ...venueSummary(venue),
    address: venue.address,
    description: venue.description,
    tagline: venue.tagline,
    link: venue.link,
    // The secret for the QR code; only the owner gets it.
    accessKey: isOwner ? venue.access_key : "",
    // Owners always see their art (to preview it); guests only while the plan is active.
    cardBack: venue.sponsor === 1 || isOwner ? (venue.card_back ?? "") : "",
    background: venue.sponsor === 1 || isOwner ? (venue.background ?? "") : "",
    settings: venueSettings(venue),
    isOwner,
  };
}

/** House rules and deck, as the client shows and edits them. */
function venueSettings(venue: VenueRow) {
  const { rules, deck } = parseSettings(venue.settings);
  return { rules, preset: presetOf(rules), deck };
}

/** A random venue with an active advertising plan, for ad slots. */
export function randomSponsor(): VenueRow | undefined {
  return db()
    .prepare(
      "SELECT * FROM venues WHERE sponsor = 1 AND (card_back IS NOT NULL OR background IS NOT NULL OR tagline != '') ORDER BY random() LIMIT 1",
    )
    .get() as VenueRow | undefined;
}

const IMAGE_TYPES: Record<string, { ext: string; magic: (b: Buffer) => boolean }> = {
  "image/png": {
    ext: "png",
    magic: (b) => b.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex")),
  },
  "image/jpeg": { ext: "jpg", magic: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  "image/webp": {
    ext: "webp",
    magic: (b) => b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP",
  },
};

function removeUpload(url: string | null) {
  if (!url?.startsWith("/uploads/")) return;
  try {
    unlinkSync(path.join(uploadsDir, path.basename(url)));
  } catch {
    // Already gone.
  }
}

interface NewAccount {
  username: string;
  email: string;
  hash: string;
}

/** Check a registration form; throws the first problem. */
async function readAccount(body: unknown): Promise<NewAccount> {
  const data = (body ?? {}) as Record<string, unknown>;
  const username = text(data.username, 40);
  const email = readEmail(data.email);
  const password = readPassword(data.password);
  if (!USERNAME_PATTERN.test(username)) throw new HttpError(400, "invalid_username");
  const exists = db().prepare("SELECT 1 FROM users WHERE username = ?").get(username);
  if (exists) throw new HttpError(409, "username_taken");
  if (emailTaken(email)) throw new HttpError(409, "email_taken");
  return { username, email, hash: await hashPassword(password) };
}

function insertAccount(account: NewAccount, role: UserRow["role"] = "player"): UserRow {
  const result = db()
    .prepare(
      "INSERT INTO users (username, email, password_hash, created_at, role) VALUES (?, ?, ?, ?, ?)",
    )
    .run(account.username, account.email, account.hash, now(), role);
  return findUserById(Number(result.lastInsertRowid))!;
}

interface NewVenue {
  name: string;
  city: string;
  address: string;
  description: string;
}

function readVenue(body: unknown): NewVenue {
  const data = (body ?? {}) as Record<string, unknown>;
  const name = text(data.name, 60);
  if (name.length < 2) throw new HttpError(400, "invalid_name");
  return {
    name,
    city: text(data.city, 60),
    address: text(data.address, 120),
    description: text(data.description, 500),
  };
}

function insertVenue(ownerId: number, venue: NewVenue): VenueRow {
  const slug = uniqueSlug(venue.name);
  db()
    .prepare(
      "INSERT INTO venues (owner_id, slug, name, city, address, description, created_at, access_key) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    )
    .run(
      ownerId,
      slug,
      venue.name,
      venue.city,
      venue.address,
      venue.description,
      now(),
      newAccessKey(),
    );
  return findVenueBySlug(slug)!;
}

function readEmail(value: unknown): string {
  const email = text(value, 254).toLowerCase();
  if (!EMAIL_PATTERN.test(email)) throw new HttpError(400, "invalid_email");
  return email;
}

function readPassword(value: unknown): string {
  const password = typeof value === "string" ? value : "";
  if (password.length < MIN_PASSWORD || password.length > 200) {
    throw new HttpError(400, "invalid_password");
  }
  return password;
}

function emailTaken(email: string, exceptUserId = 0): boolean {
  return !!db()
    .prepare("SELECT 1 FROM users WHERE email = ? COLLATE NOCASE AND id != ?")
    .get(email, exceptUserId);
}

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

/** Simple in-memory limit for login and registration attempts per IP. */
const attempts = new Map<string, { count: number; reset: number }>();
function rateLimit(req: Request, max = 20, windowMs = 15 * 60_000, scope = "auth") {
  // The test suite registers many accounts from one address.
  if (process.env.VITEST) return;
  const key = `${scope}:${req.ip ?? "unknown"}`;
  const entry = attempts.get(key);
  const t = now();
  if (!entry || entry.reset < t) {
    attempts.set(key, { count: 1, reset: t + windowMs });
    return;
  }
  if (++entry.count > max) throw new HttpError(429, "too_many_attempts");
}

function setPlan(plan: "pro" | "venue", id: number, active: boolean, subscription?: string) {
  if (plan === "pro") {
    db()
      .prepare(
        "UPDATE users SET pro = ?, pro_subscription = COALESCE(?, pro_subscription) WHERE id = ?",
      )
      .run(active ? 1 : 0, subscription ?? null, id);
  } else {
    db()
      .prepare(
        "UPDATE venues SET sponsor = ?, sponsor_subscription = COALESCE(?, sponsor_subscription) WHERE id = ?",
      )
      .run(active ? 1 : 0, subscription ?? null, id);
  }
}

/** Stripe events that turn plans on and off. */
interface StripeObject {
  id?: string;
  status?: string;
  customer?: string;
  subscription?: string;
  metadata?: Record<string, string>;
}

export function handleStripeEvent(event: { type: string; data: { object: StripeObject } }) {
  const object = event.data.object;
  switch (event.type) {
    case "checkout.session.completed": {
      const { plan, userId, venueId } = object.metadata ?? {};
      if (object.customer && userId) {
        db()
          .prepare("UPDATE users SET stripe_customer = ? WHERE id = ?")
          .run(String(object.customer), Number(userId));
      }
      if (plan === "pro" && userId) setPlan("pro", Number(userId), true, object.subscription);
      if (plan === "venue" && venueId) setPlan("venue", Number(venueId), true, object.subscription);
      break;
    }
    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      const active =
        event.type === "customer.subscription.updated" &&
        ["active", "trialing", "past_due"].includes(object.status ?? "");
      const id = String(object.id);
      db()
        .prepare("UPDATE users SET pro = ? WHERE pro_subscription = ?")
        .run(active ? 1 : 0, id);
      db()
        .prepare("UPDATE venues SET sponsor = ? WHERE sponsor_subscription = ?")
        .run(active ? 1 : 0, id);
      break;
    }
  }
}

export function createApiRouter() {
  const api = express.Router();

  // Stripe needs the raw body to check the signature, so this comes before express.json().
  api.post(
    "/billing/webhook",
    express.raw({ type: "application/json", limit: "1mb" }),
    route((req, res) => {
      const payload = Buffer.isBuffer(req.body) ? req.body.toString("utf8") : "";
      if (!verifyStripeSignature(payload, req.header("stripe-signature"), stripe.webhookSecret)) {
        throw new HttpError(400, "bad_signature");
      }
      handleStripeEvent(JSON.parse(payload));
      res.json({ received: true });
    }),
  );

  api.use(express.json({ limit: "64kb" }));

  // Who is calling.
  api.use((req, _res, next) => {
    const header = req.header("authorization");
    const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;
    req.token = token;
    req.user = userFromToken(token);
    next();
  });

  api.get(
    "/config",
    route(() => ({ payments: paymentMode, prices: priceLabels, mail: mailMode })),
  );

  // Accounts.

  api.post(
    "/auth/register",
    route(async (req) => {
      rateLimit(req);
      const account = await readAccount(req.body);
      const user = insertAccount(account);
      return { token: createSession(user.id), user: ownUser(user) };
    }),
  );

  api.post(
    "/auth/login",
    route(async (req) => {
      rateLimit(req);
      // Username or email address.
      const login = text(req.body?.username, 254);
      const password = typeof req.body?.password === "string" ? req.body.password : "";
      const user = db()
        .prepare("SELECT * FROM users WHERE username = ? OR email = ? COLLATE NOCASE")
        .get(login, login) as UserRow | undefined;
      if (!user || !(await verifyPassword(password, user.password_hash))) {
        throw new HttpError(401, "wrong_credentials");
      }
      return { token: createSession(user.id), user: ownUser(user) };
    }),
  );

  // Password reset: a one-time link by email, valid for an hour.
  api.post(
    "/auth/forgot",
    route(async (req) => {
      rateLimit(req, 5, 15 * 60_000, "forgot");
      if (mailMode === "off") throw new HttpError(503, "mail_unavailable");
      const email = readEmail(req.body?.email);
      const user = db().prepare("SELECT * FROM users WHERE email = ? COLLATE NOCASE").get(email) as
        UserRow | undefined;
      // Same answer whether or not the address is known, so nobody can probe for accounts.
      if (user?.email) {
        const token = createResetToken(user.id);
        const link = `${publicUrl}/#/passwort-neu?token=${token}`;
        const en = req.body?.lang === "en";
        await sendMail({
          to: user.email,
          subject: en ? "Schnapsen: reset your password" : "Schnapsen: Passwort zurücksetzen",
          text: en
            ? `Hello ${user.username},\n\nto choose a new password, open this link within an hour:\n${link}\n\nIf you did not ask for this, ignore this email. Your password stays the same.`
            : `Servus ${user.username},\n\num ein neues Passwort zu wählen, öffne diesen Link innerhalb einer Stunde:\n${link}\n\nWenn du das nicht angefordert hast, ignoriere diese E-Mail. Dein Passwort bleibt gleich.`,
        }).catch((e: unknown) => console.error("Mail failed:", (e as Error).message));
      }
      return { ok: true };
    }),
  );

  api.post(
    "/auth/reset",
    route(async (req) => {
      rateLimit(req, 20, 15 * 60_000, "reset");
      const token = text(req.body?.token, 100);
      const password = readPassword(req.body?.password);
      const user = token ? consumeResetToken(token) : undefined;
      if (!user) throw new HttpError(400, "invalid_token");
      db()
        .prepare("UPDATE users SET password_hash = ? WHERE id = ?")
        .run(await hashPassword(password), user.id);
      // Everyone logged in with the old password is logged out.
      deleteUserSessions(user.id);
      return { token: createSession(user.id), user: ownUser(findUserById(user.id)!) };
    }),
  );

  api.post(
    "/auth/logout",
    route((req) => {
      if (req.token) deleteSession(req.token);
      return { ok: true };
    }),
  );

  api.get(
    "/me",
    route((req) => {
      const user = requireUser(req);
      const venues = db()
        .prepare("SELECT * FROM venues WHERE owner_id = ? ORDER BY name")
        .all(user.id) as unknown as VenueRow[];
      return { user: ownUser(user), venues: venues.map(venueSummary) };
    }),
  );

  // Change email or password; needs the current password.
  api.patch(
    "/me",
    route(async (req) => {
      const user = requireUser(req);
      const current = typeof req.body?.currentPassword === "string" ? req.body.currentPassword : "";
      if (!(await verifyPassword(current, user.password_hash))) {
        throw new HttpError(401, "wrong_password");
      }
      if (req.body?.email !== undefined) {
        const email = readEmail(req.body.email);
        if (emailTaken(email, user.id)) throw new HttpError(409, "email_taken");
        db().prepare("UPDATE users SET email = ? WHERE id = ?").run(email, user.id);
      }
      if (req.body?.newPassword !== undefined) {
        const password = readPassword(req.body.newPassword);
        db()
          .prepare("UPDATE users SET password_hash = ? WHERE id = ?")
          .run(await hashPassword(password), user.id);
        // Other devices are logged out; this one stays logged in.
        db()
          .prepare("DELETE FROM sessions WHERE user_id = ? AND token_hash != ?")
          .run(user.id, req.token ? sha256(req.token) : "");
      }
      return { user: ownUser(findUserById(user.id)!) };
    }),
  );

  // Venues (Wirtshäuser).

  api.post(
    "/venues",
    route((req) => {
      const user = requireManager(req);
      const venue = readVenue(req.body);
      checkVenueCount(user);
      return venueDetails(insertVenue(user.id, venue), user);
    }),
  );

  // Registration for a Wirtshaus: the venue and, without a login, a new
  // management account in one step. Management accounts cannot play, and
  // player accounts cannot own a Wirtshaus.
  api.post(
    "/venues/register",
    route(async (req) => {
      const venue = readVenue(req.body?.venue);
      if (req.user) {
        const user = requireManager(req);
        checkVenueCount(user);
        return { venue: venueDetails(insertVenue(user.id, venue), user) };
      }
      rateLimit(req);
      const account = await readAccount(req.body?.account);
      db().exec("BEGIN");
      try {
        const user = insertAccount(account, "venue");
        const created = insertVenue(user.id, venue);
        db().exec("COMMIT");
        return {
          token: createSession(user.id),
          user: ownUser(user),
          venue: venueDetails(created, user),
        };
      } catch (e) {
        db().exec("ROLLBACK");
        throw e;
      }
    }),
  );

  api.get(
    "/venues/:slug",
    route((req) => {
      const venue = findVenueBySlug(String(req.params.slug));
      if (!venue) throw new HttpError(404, "venue_not_found");
      // Only the owner and guests who scanned the QR code in the pub see the
      // venue's own area.
      const isOwner = req.user?.id === venue.owner_id;
      if (!isOwner && !hasCheckin(req.header("x-checkin"), venue.id)) {
        throw new HttpError(403, "checkin_required");
      }
      const leaderboard = db()
        .prepare(
          `SELECT u.username, COUNT(*) AS wins FROM matches m JOIN users u ON u.id = m.winner_id
           WHERE m.venue_id = ? GROUP BY m.winner_id ORDER BY wins DESC, u.username LIMIT 10`,
        )
        .all(venue.id);
      return { venue: venueDetails(venue, req.user), leaderboard };
    }),
  );

  // Scanning the QR code in the pub: the key from the code gives a check-in
  // for one evening.
  api.post(
    "/venues/:slug/checkin",
    route((req) => {
      rateLimit(req, 30, 15 * 60_000, "checkin");
      const venue = findVenueBySlug(String(req.params.slug));
      const key = text(req.body?.key, 100);
      if (!venue || !key || key !== venue.access_key) throw new HttpError(403, "invalid_qr");
      const { token, expiresAt } = createCheckin(venue.id);
      return { checkin: token, expiresAt, name: venue.name };
    }),
  );

  // A new QR code, for example when the old one was shared outside the pub.
  api.post(
    "/venues/:slug/key",
    route((req) => {
      const venue = ownedVenue(req);
      db().prepare("UPDATE venues SET access_key = ? WHERE id = ?").run(newAccessKey(), venue.id);
      endCheckins(venue.id);
      return venueDetails(findVenueBySlug(venue.slug)!, req.user);
    }),
  );

  api.patch(
    "/venues/:slug",
    route((req) => {
      const venue = ownedVenue(req);
      const body = req.body ?? {};
      const name = body.name === undefined ? venue.name : text(body.name, 60);
      if (name.length < 2) throw new HttpError(400, "invalid_name");
      let link = body.link === undefined ? venue.link : text(body.link, 200);
      if (link && !/^https?:\/\//i.test(link)) link = `https://${link}`;
      if (link) {
        try {
          new URL(link);
        } catch {
          throw new HttpError(400, "invalid_link");
        }
      }
      // House rules and deck.
      let settings = venue.settings;
      if (body.settings !== undefined) {
        const input = (body.settings ?? {}) as Record<string, unknown>;
        const current = parseSettings(venue.settings);
        settings = JSON.stringify({
          rules: input.rules === undefined ? current.rules : parseRules(input.rules),
          deck: input.deck === undefined ? current.deck : parseDeck(input.deck),
        });
      }
      const pick = (key: string, max: number) =>
        body[key] === undefined
          ? (venue as unknown as Record<string, string>)[key]
          : text(body[key], max);
      db()
        .prepare(
          "UPDATE venues SET name = ?, city = ?, address = ?, description = ?, tagline = ?, link = ?, settings = ? WHERE id = ?",
        )
        .run(
          name,
          pick("city", 60),
          pick("address", 120),
          pick("description", 500),
          pick("tagline", 80),
          link,
          settings,
          venue.id,
        );
      return venueDetails(findVenueBySlug(venue.slug)!, req.user);
    }),
  );

  api.put(
    "/venues/:slug/images/:kind",
    express.raw({ type: Object.keys(IMAGE_TYPES), limit: maxUploadBytes }),
    route((req) => {
      const venue = ownedVenue(req);
      const kind = String(req.params.kind);
      if (kind !== "card-back" && kind !== "background") throw new HttpError(404, "unknown_image");
      const type = IMAGE_TYPES[String(req.header("content-type")).split(";")[0]];
      const body = req.body as Buffer;
      if (!type || !Buffer.isBuffer(body) || !type.magic(body)) {
        throw new HttpError(400, "invalid_image");
      }

      mkdirSync(uploadsDir, { recursive: true });
      const file = `${venue.id}-${kind}-${randomBytes(6).toString("hex")}.${type.ext}`;
      writeFileSync(path.join(uploadsDir, file), body);
      const url = `/uploads/${file}`;

      const column = kind === "card-back" ? "card_back" : "background";
      removeUpload(venue[column]);
      db().prepare(`UPDATE venues SET ${column} = ? WHERE id = ?`).run(url, venue.id);
      return venueDetails(findVenueBySlug(venue.slug)!, req.user);
    }),
  );

  api.delete(
    "/venues/:slug/images/:kind",
    route((req) => {
      const venue = ownedVenue(req);
      const kind = String(req.params.kind);
      if (kind !== "card-back" && kind !== "background") throw new HttpError(404, "unknown_image");
      const column = kind === "card-back" ? "card_back" : "background";
      removeUpload(venue[column]);
      db().prepare(`UPDATE venues SET ${column} = NULL WHERE id = ?`).run(venue.id);
      return venueDetails(findVenueBySlug(venue.slug)!, req.user);
    }),
  );

  // Open tables and rankings.

  api.get(
    "/tables",
    route(async (req) => {
      const venue = text(req.query.venue, 60);
      if (venue) {
        const row = findVenueBySlug(venue);
        if (!row || !hasCheckin(req.header("x-checkin"), row.id)) {
          throw new HttpError(403, "checkin_required");
        }
      }
      const rooms = await matchMaker.query({ name: "schnapsen" });
      return rooms
        .filter((room) => {
          const meta = room.metadata as TableMetadata | undefined;
          return meta && !meta.private && !meta.bot && meta.venue === venue;
        })
        .map((room) => {
          const meta = room.metadata as TableMetadata;
          return {
            roomId: room.roomId,
            players: meta.players,
            venueName: meta.venueName,
            preset: meta.preset,
            deck: meta.deck,
            full: room.clients >= room.maxClients || room.locked,
          };
        });
    }),
  );

  api.get(
    "/leaderboard",
    route(() =>
      db()
        .prepare(
          "SELECT username, wins, losses FROM users WHERE wins + losses > 0 ORDER BY wins DESC, losses ASC LIMIT 20",
        )
        .all(),
    ),
  );

  api.get(
    "/sponsor",
    route(() => {
      const venue = randomSponsor();
      return { sponsor: venue ? venueBranding(venue) : null };
    }),
  );

  // Plans: Pro for players, advertising for venues.

  api.post(
    "/billing/checkout",
    route(async (req) => {
      const user = requireUser(req);
      const plan = req.body?.plan;
      if (plan !== "pro" && plan !== "venue") throw new HttpError(400, "unknown_plan");

      let venue: VenueRow | undefined;
      if (plan === "venue") {
        venue = findVenueBySlug(text(req.body?.venue, 60));
        if (!venue || venue.owner_id !== user.id) throw new HttpError(403, "not_owner");
        if (venue.sponsor) throw new HttpError(400, "already_active");
      } else if (user.role === "venue") {
        throw new HttpError(403, "owner_account");
      } else if (user.pro) {
        throw new HttpError(400, "already_active");
      }

      if (paymentMode === "off") throw new HttpError(503, "payments_unavailable");

      if (paymentMode === "demo") {
        setPlan(
          plan,
          plan === "pro" ? user.id : venue!.id,
          true,
          `demo_${randomBytes(6).toString("hex")}`,
        );
        return { activated: true };
      }

      const back =
        plan === "pro" ? `${publicUrl}/#/account` : `${publicUrl}/#/manage/${venue!.slug}`;
      const metadata = { plan, userId: String(user.id), venueId: venue ? String(venue.id) : "" };
      const session = await stripeRequest<{ url: string }>("checkout/sessions", {
        mode: "subscription",
        line_items: {
          0: { price: plan === "pro" ? stripe.pricePro : stripe.priceVenue, quantity: 1 },
        },
        success_url: `${back}?paid=1`,
        cancel_url: back,
        client_reference_id: String(user.id),
        customer: user.stripe_customer ?? undefined,
        metadata,
        subscription_data: { metadata },
        allow_promotion_codes: true,
      });
      return { url: session.url };
    }),
  );

  api.post(
    "/billing/manage",
    route(async (req) => {
      const user = requireUser(req);
      const plan = req.body?.plan;

      if (paymentMode === "demo") {
        if (plan === "pro") setPlan("pro", user.id, false);
        else if (plan === "venue") {
          const venue = findVenueBySlug(text(req.body?.venue, 60));
          if (!venue || venue.owner_id !== user.id) throw new HttpError(403, "not_owner");
          setPlan("venue", venue.id, false);
        } else throw new HttpError(400, "unknown_plan");
        return { cancelled: true };
      }

      if (paymentMode === "off" || !user.stripe_customer) {
        throw new HttpError(400, "no_subscription");
      }
      const portal = await stripeRequest<{ url: string }>("billing_portal/sessions", {
        customer: user.stripe_customer,
        return_url: `${publicUrl}/#/account`,
      });
      return { url: portal.url };
    }),
  );

  api.use((_req, _res, next) => next(new HttpError(404, "not_found")));

  // Errors as JSON: { error: "code" }.
  api.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (error instanceof HttpError) {
      res.status(error.status).json({ error: error.message });
      return;
    }
    const status = (error as { status?: number; type?: string })?.status;
    if (status === 413) {
      res.status(413).json({ error: "too_large" });
      return;
    }
    if (status === 400) {
      res.status(400).json({ error: "bad_request" });
      return;
    }
    console.error(error);
    res.status(500).json({ error: "server_error" });
  });

  return api;
}
