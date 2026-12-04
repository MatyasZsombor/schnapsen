import { createSession, hashPassword } from "../src/auth.js";
import { db, now } from "../src/db.js";

let counter = 0;

/** Create a user directly in the database and return a login token. */
export async function createUser(name = `user${++counter}`) {
  const result = db()
    .prepare("INSERT INTO users (username, password_hash, created_at) VALUES (?, ?, ?)")
    .run(name, await hashPassword("password123"), now());
  const id = Number(result.lastInsertRowid);
  return { id, name, token: createSession(id) };
}
