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
  created_at INTEGER NOT NULL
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
  const columns = (db.prepare("PRAGMA table_info(venues)").all() as { name: string }[]).map(
    (c) => c.name,
  );
  if (!columns.includes("settings")) {
    db.exec("ALTER TABLE venues ADD COLUMN settings TEXT NOT NULL DEFAULT ''");
  }
}

/** The app's database, opened on first use. */
let instance: DatabaseSync | undefined;
export function db(): DatabaseSync {
  instance ??= openDatabase(databasePath);
  return instance;
}

export const now = () => Date.now();

export function findUserById(id: number): UserRow | undefined {
  return db().prepare("SELECT * FROM users WHERE id = ?").get(id) as UserRow | undefined;
}

export function findVenueBySlug(slug: string): VenueRow | undefined {
  return db().prepare("SELECT * FROM venues WHERE slug = ?").get(slug) as VenueRow | undefined;
}

export function findVenueById(id: number): VenueRow | undefined {
  return db().prepare("SELECT * FROM venues WHERE id = ?").get(id) as VenueRow | undefined;
}

/** Store a finished match and update both players' totals. */
export function recordMatch(m: {
  venueId: number | null;
  winnerId: number;
  loserId: number;
  winnerPoints: number;
  loserPoints: number;
}) {
  const d = db();
  d.prepare(
    "INSERT INTO matches (venue_id, winner_id, loser_id, winner_points, loser_points, created_at) VALUES (?, ?, ?, ?, ?, ?)",
  ).run(m.venueId, m.winnerId, m.loserId, m.winnerPoints, m.loserPoints, now());
  d.prepare("UPDATE users SET wins = wins + 1 WHERE id = ?").run(m.winnerId);
  d.prepare("UPDATE users SET losses = losses + 1 WHERE id = ?").run(m.loserId);
}
