import { randomBytes } from "node:crypto";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { databasePath } from "./config.js";

export interface UserRow {
  id: number;
  username: string;
  password_hash: string;
  created_at: number;
  pro: number;
  pro_subscription: string | null;
  stripe_customer: string | null;
  wins: number;
  losses: number;
  /** Needed for password resets. Older accounts may not have one yet. */
  email: string | null;
  /** "player" plays; "venue" only manages Wirtshäuser and cannot play. */
  role: "player" | "venue";
}

export interface VenueRow {
  id: number;
  owner_id: number;
  slug: string;
  name: string;
  city: string;
  address: string;
  description: string;
  created_at: number;
  sponsor: number;
  sponsor_subscription: string | null;
  card_back: string | null;
  background: string | null;
  tagline: string;
  link: string;
  /** House rules and deck as JSON (see game/rules.ts); empty for the defaults. */
  settings: string;
  /** Secret in the QR code: only guests who scan it in the pub can play there. */
  access_key: string;
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY,
  username TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  pro INTEGER NOT NULL DEFAULT 0,
  pro_subscription TEXT,
  stripe_customer TEXT,
  wins INTEGER NOT NULL DEFAULT 0,
  losses INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS checkins (
  token_hash TEXT PRIMARY KEY,
  venue_id INTEGER NOT NULL REFERENCES venues(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS password_resets (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS venues (
  id INTEGER PRIMARY KEY,
  owner_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  sponsor INTEGER NOT NULL DEFAULT 0,
  sponsor_subscription TEXT,
  card_back TEXT,
  background TEXT,
  tagline TEXT NOT NULL DEFAULT '',
  link TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS matches (
  id INTEGER PRIMARY KEY,
  venue_id INTEGER REFERENCES venues(id) ON DELETE SET NULL,
  winner_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  loser_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  winner_points INTEGER NOT NULL,
  loser_points INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  kind TEXT NOT NULL DEFAULT 'online'
);
CREATE INDEX IF NOT EXISTS matches_venue ON matches(venue_id);
`;

export function openDatabase(file: string): DatabaseSync {
  if (file !== ":memory:") mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
  db.exec(SCHEMA);
  migrate(db);
  return db;
}

/** Columns added after the first release. */
function migrate(db: DatabaseSync) {
  const columns = (table: string) =>
    (db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[]).map((c) => c.name);
  if (!columns("venues").includes("settings")) {
    db.exec("ALTER TABLE venues ADD COLUMN settings TEXT NOT NULL DEFAULT ''");
  }
  if (!columns("matches").includes("kind")) {
    // Online and Wirtshaus games are counted apart from now on: the overall
    // ranking only holds online games.
    db.exec("ALTER TABLE matches ADD COLUMN kind TEXT NOT NULL DEFAULT 'online'");
    db.exec("UPDATE matches SET kind = 'venue' WHERE venue_id IS NOT NULL");
    db.exec(`UPDATE users SET
      wins = (SELECT COUNT(*) FROM matches WHERE winner_id = users.id AND kind = 'online'),
      losses = (SELECT COUNT(*) FROM matches WHERE loser_id = users.id AND kind = 'online')`);
  }
  if (!columns("users").includes("role")) {
    // Accounts that own a Wirtshaus become management accounts.
    db.exec("ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'player'");
    db.exec("UPDATE users SET role = 'venue' WHERE id IN (SELECT owner_id FROM venues)");
  }
  if (!columns("venues").includes("access_key")) {
    db.exec("ALTER TABLE venues ADD COLUMN access_key TEXT NOT NULL DEFAULT ''");
  }
  const keyless = db.prepare("SELECT id FROM venues WHERE access_key = ''").all() as {
    id: number;
  }[];
  for (const { id } of keyless) {
    db.prepare("UPDATE venues SET access_key = ? WHERE id = ?").run(newAccessKey(), id);
  }
  if (!columns("users").includes("email")) {
    db.exec("ALTER TABLE users ADD COLUMN email TEXT");
  }
  db.exec(
    "CREATE UNIQUE INDEX IF NOT EXISTS users_email ON users (email COLLATE NOCASE) WHERE email IS NOT NULL",
  );
}

/** The app's database, opened on first use. */
let instance: DatabaseSync | undefined;
export function db(): DatabaseSync {
  instance ??= openDatabase(databasePath);
  return instance;
}

export const now = () => Date.now();

/** A new secret for a venue's QR code. */
export const newAccessKey = () => randomBytes(12).toString("base64url");

export function findUserById(id: number): UserRow | undefined {
  return db().prepare("SELECT * FROM users WHERE id = ?").get(id) as UserRow | undefined;
}

export function findVenueBySlug(slug: string): VenueRow | undefined {
  return db().prepare("SELECT * FROM venues WHERE slug = ?").get(slug) as VenueRow | undefined;
}

export function findVenueById(id: number): VenueRow | undefined {
  return db().prepare("SELECT * FROM venues WHERE id = ?").get(id) as VenueRow | undefined;
}

/**
 * Store a finished match. Only online games count in the overall ranking
 * (wins and losses); Wirtshaus games count in that venue's regulars' list.
 */
export function recordMatch(m: {
  kind: "online" | "venue" | "private";
  venueId: number | null;
  winnerId: number;
  loserId: number;
  winnerPoints: number;
  loserPoints: number;
}) {
  const d = db();
  d.prepare(
    "INSERT INTO matches (kind, venue_id, winner_id, loser_id, winner_points, loser_points, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
  ).run(m.kind, m.venueId, m.winnerId, m.loserId, m.winnerPoints, m.loserPoints, now());
  if (m.kind !== "online") return;
  d.prepare("UPDATE users SET wins = wins + 1 WHERE id = ?").run(m.winnerId);
  d.prepare("UPDATE users SET losses = losses + 1 WHERE id = ?").run(m.loserId);
}
