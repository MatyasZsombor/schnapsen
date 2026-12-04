import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { db, findUserById, now, type UserRow } from "./db.js";

const scryptAsync = promisify(scrypt) as (
  password: string,
  salt: Buffer,
  keylen: number,
) => Promise<Buffer>;

const SESSION_DAYS = 60;

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scryptAsync(password, salt, 64);
  return `scrypt$${salt.toString("base64")}$${hash.toString("base64")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, salt, hash] = stored.split("$");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  const expected = Buffer.from(hash, "base64");
  const actual = await scryptAsync(password, Buffer.from(salt, "base64"), expected.length);
  return timingSafeEqual(actual, expected);
}

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

/** Create a login session. Only a hash of the token is stored. */
export function createSession(userId: number): string {
  const token = randomBytes(32).toString("base64url");
  db()
    .prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)")
    .run(sha256(token), userId, now() + SESSION_DAYS * 86_400_000);
  return token;
}

export function userFromToken(token: string | undefined | null): UserRow | undefined {
  if (!token) return undefined;
  const row = db()
    .prepare("SELECT user_id, expires_at FROM sessions WHERE token_hash = ?")
    .get(sha256(token)) as { user_id: number; expires_at: number } | undefined;
  if (!row || row.expires_at < now()) return undefined;
  return findUserById(row.user_id);
}

export function deleteSession(token: string) {
  db().prepare("DELETE FROM sessions WHERE token_hash = ?").run(sha256(token));
}

export const USERNAME_PATTERN = /^[\p{L}\p{N}_.-]{3,20}$/u;
export const MIN_PASSWORD = 8;

/** What the client may see about a user. */
export function publicUser(user: UserRow) {
  return {
    id: user.id,
    username: user.username,
    pro: user.pro === 1,
    wins: user.wins,
    losses: user.losses,
  };
}
export type PublicUser = ReturnType<typeof publicUser>;
