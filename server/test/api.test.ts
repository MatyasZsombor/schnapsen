import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import express from "express";
import { rmSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createHmac } from "node:crypto";
import { createApiRouter, slugify } from "../src/api/router.js";
import { verifyStripeSignature } from "../src/api/stripe.js";
import { db } from "../src/db.js";
import { loggedMails } from "../src/mail.js";

let server: Server;
let base = "";

beforeAll(async () => {
  const app = express();
  app.use("/api", createApiRouter());
  server = app.listen(0);
  await new Promise((r) => server.once("listening", r));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;
});

afterAll(() => {
  server.close();
  rmSync("test-data", { recursive: true, force: true });
});

async function call(path: string, init: { method?: string; body?: unknown; token?: string } = {}) {
  const response = await fetch(base + path, {
    method: init.method ?? (init.body ? "POST" : "GET"),
    headers: {
      "Content-Type": "application/json",
      ...(init.token ? { Authorization: `Bearer ${init.token}` } : {}),
    },
    body: init.body ? JSON.stringify(init.body) : undefined,
  });
  return { status: response.status, body: await response.json() };
}

/** A management account for a Wirtshaus (made with the Wirtshaus registration). */
async function registerOwner(username: string, venue = `${username} Haus`) {
  const res = await call("/venues/register", {
    body: {
      venue: { name: venue },
      account: {
        username,
        email: `${username.toLowerCase()}@example.at`,
        password: "geheim123",
      },
    },
  });
  return { token: res.body.token as string, slug: res.body.venue.slug as string };
}

async function register(username: string) {
  const res = await call("/auth/register", {
    body: { username, email: `${username.toLowerCase()}@example.at`, password: "geheim123" },
  });
  return res.body.token as string;
}

describe("accounts", () => {
  it("registers, logs in and out", async () => {
    const reg = await call("/auth/register", {
      body: { username: "Hansi", email: "Hansi@Example.at", password: "geheim123" },
    });
    expect(reg.status).toBe(200);
    expect(reg.body.user).toMatchObject({
      username: "Hansi",
      pro: false,
      email: "hansi@example.at",
    });

    const dup = await call("/auth/register", {
      body: { username: "hansi", email: "other@example.at", password: "geheim123" },
    });
    expect(dup.status).toBe(409);
    const dupMail = await call("/auth/register", {
      body: { username: "Hansi2", email: "HANSI@example.at", password: "geheim123" },
    });
    expect(dupMail.body.error).toBe("email_taken");

    // Login with the email address works too.
    const byMail = await call("/auth/login", {
      body: { username: "hansi@example.at", password: "geheim123" },
    });
    expect(byMail.status).toBe(200);

    const bad = await call("/auth/login", { body: { username: "Hansi", password: "falsch!!" } });
    expect(bad.status).toBe(401);

    const login = await call("/auth/login", { body: { username: "Hansi", password: "geheim123" } });
    const me = await call("/me", { token: login.body.token });
    expect(me.body.user.username).toBe("Hansi");

    await call("/auth/logout", { method: "POST", token: login.body.token, body: {} });
    expect((await call("/me", { token: login.body.token })).status).toBe(401);
  });

  it("rejects short passwords and odd usernames", async () => {
    expect(
      (await call("/auth/register", { body: { username: "ab", password: "geheim123" } })).status,
    ).toBe(400);
    expect(
      (await call("/auth/register", { body: { username: "Franz", password: "kurz" } })).status,
    ).toBe(400);
    const noMail = await call("/auth/register", {
      body: { username: "Franz", email: "keine-adresse", password: "geheim123" },
    });
    expect(noMail.body.error).toBe("invalid_email");
  });

  it("resets a forgotten password with a one-time link", async () => {
    const old = await register("Vergesslich");
    loggedMails.length = 0;

    // Unknown addresses get the same answer and no mail.
    expect((await call("/auth/forgot", { body: { email: "niemand@example.at" } })).body).toEqual({
      ok: true,
    });
    expect(loggedMails).toHaveLength(0);

    await call("/auth/forgot", { body: { email: "VERGESSLICH@example.at" } });
    expect(loggedMails).toHaveLength(1);
    expect(loggedMails[0].to).toBe("vergesslich@example.at");
    const token = /token=([\w-]+)/.exec(loggedMails[0].text)![1];

    const tooShort = await call("/auth/reset", { body: { token, password: "kurz" } });
    expect(tooShort.body.error).toBe("invalid_password");

    const reset = await call("/auth/reset", { body: { token, password: "neuesPasswort" } });
    expect(reset.status).toBe(200);
    expect(reset.body.user.username).toBe("Vergesslich");
    // Old sessions end; the new password works; the link works only once.
    expect((await call("/me", { token: old })).status).toBe(401);
    const login = await call("/auth/login", {
      body: { username: "Vergesslich", password: "neuesPasswort" },
    });
    expect(login.status).toBe(200);
    const again = await call("/auth/reset", { body: { token, password: "nochmalNeu1" } });
    expect(again.body.error).toBe("invalid_token");
  });

  it("does not accept expired reset links", async () => {
    await register("Spaet");
    loggedMails.length = 0;
    await call("/auth/forgot", { body: { email: "spaet@example.at" } });
    const token = /token=([\w-]+)/.exec(loggedMails[0].text)![1];
    db().prepare("UPDATE password_resets SET expires_at = 0").run();
    const reset = await call("/auth/reset", { body: { token, password: "neuesPasswort" } });
    expect(reset.body.error).toBe("invalid_token");
  });

  it("changes email and password with the current password", async () => {
    const token = await register("Umzug");
    const wrong = await call("/me", {
      method: "PATCH",
      token,
      body: { currentPassword: "falsch123", email: "neu@example.at" },
    });
    expect(wrong.status).toBe(401);
    const ok = await call("/me", {
      method: "PATCH",
      token,
      body: { currentPassword: "geheim123", email: "neu@example.at", newPassword: "nochGeheimer" },
    });
    expect(ok.body.user.email).toBe("neu@example.at");
    expect((await call("/me", { token })).status).toBe(200);
    const login = await call("/auth/login", {
      body: { username: "neu@example.at", password: "nochGeheimer" },
    });
    expect(login.status).toBe(200);
  });
});

describe("Wirtshaus registration", () => {
  it("creates the owner's account and the venue in one step", async () => {
    const res = await call("/venues/register", {
      body: {
        venue: { name: "Gasthaus Zur Linde", city: "Graz" },
        account: { username: "LindenWirt", email: "linde@example.at", password: "geheim123" },
      },
    });
    expect(res.status).toBe(200);
    expect(res.body.venue).toMatchObject({
      name: "Gasthaus Zur Linde",
      slug: "gasthaus-zur-linde",
    });
    const me = await call("/me", { token: res.body.token });
    expect(me.body.venues.map((v: { slug: string }) => v.slug)).toEqual(["gasthaus-zur-linde"]);
    // The same account logs in normally.
    const login = await call("/auth/login", {
      body: { username: "LindenWirt", password: "geheim123" },
    });
    expect(login.status).toBe(200);
  });

  it("creates nothing when the account is invalid", async () => {
    const res = await call("/venues/register", {
      body: {
        venue: { name: "Halbes Haus" },
        account: { username: "Halb", email: "kaputt", password: "geheim123" },
      },
    });
    expect(res.body.error).toBe("invalid_email");
    expect((await call("/venues/halbes-haus")).status).toBe(404);
  });

  it("adds more venues to a management account, never to a player", async () => {
    const { token } = await registerOwner("Zweitwirt");
    const res = await call("/venues/register", {
      token,
      body: { venue: { name: "Zweites Haus" } },
    });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeUndefined();

    const player = await register("Nurspieler");
    const refused = await call("/venues/register", {
      token: player,
      body: { venue: { name: "Spielerhaus" } },
    });
    expect(refused.body.error).toBe("player_account");
  });

  it("keeps management accounts away from playing and Pro", async () => {
    const { token } = await registerOwner("Verwalter");
    expect((await call("/me", { token })).body.user.owner).toBe(true);
    const pro = await call("/billing/checkout", { token, body: { plan: "pro" } });
    expect(pro.body.error).toBe("owner_account");
  });

  it("opens the Wirtshaus area only with the key from the QR code", async () => {
    const { token: owner, slug } = await registerOwner("QrWirt", "Gasthaus Qr");
    const guest = await register("QrGast");
    expect((await call(`/venues/${slug}`, { token: guest })).body.error).toBe("checkin_required");
    expect((await call(`/tables?venue=${slug}`, { token: guest })).status).toBe(403);

    const key = (await call(`/venues/${slug}`, { token: owner })).body.venue.accessKey;
    expect(key).toBeTruthy();
    const wrong = await call(`/venues/${slug}/checkin`, { body: { key: "falsch" } });
    expect(wrong.body.error).toBe("invalid_qr");
    const scan = await call(`/venues/${slug}/checkin`, { body: { key } });
    expect(scan.body.name).toBe("Gasthaus Qr");

    const withCheckin = (path: string) =>
      fetch(base + path, {
        headers: { Authorization: `Bearer ${guest}`, "X-Checkin": scan.body.checkin },
      });
    const details = await withCheckin(`/venues/${slug}`);
    expect(details.status).toBe(200);
    expect((await details.json()).venue.accessKey).toBe("");
    // (The table list itself needs the game server, which this test does not start.)
    expect((await withCheckin(`/tables?venue=${slug}`)).status).not.toBe(403);

    // A new QR code ends every earlier scan.
    await call(`/venues/${slug}/key`, { token: owner, body: {} });
    expect((await withCheckin(`/venues/${slug}`)).status).toBe(403);
  });
});

describe("venues", () => {
  it("creates a venue, edits it, and only the owner may", async () => {
    const { token: owner } = await registerOwner("Wirtin");
    const guest = await register("Gast");
    const created = await call("/venues", {
      token: owner,
      body: { name: "Gasthaus Zur Größe", city: "Wien" },
    });
    expect(created.body.slug).toBe("gasthaus-zur-groesse");

    const edit = await call(`/venues/${created.body.slug}`, {
      method: "PATCH",
      token: owner,
      body: { tagline: "Bestes Schnitzel", link: "example.at" },
    });
    expect(edit.body).toMatchObject({ tagline: "Bestes Schnitzel", link: "https://example.at" });

    expect(edit.body.settings).toMatchObject({ preset: "weich", deck: "doppeldeutsch" });
    const rules = await call(`/venues/${created.body.slug}`, {
      method: "PATCH",
      token: owner,
      body: { settings: { rules: { preset: "scharf", lookAtTricks: true }, deck: "franzoesisch" } },
    });
    expect(rules.body.settings).toMatchObject({ preset: "eigene", deck: "franzoesisch" });
    expect(rules.body.settings.rules).toMatchObject({
      lookAtTricks: true,
      marriageEitherCard: false,
    });

    const forbidden = await call(`/venues/${created.body.slug}`, {
      method: "PATCH",
      token: guest,
      body: { name: "Meins" },
    });
    expect(forbidden.status).toBe(403);
  });

  it("accepts real images only, from the owner", async () => {
    const { token: owner } = await registerOwner("Wirt2");
    const { body: venue } = await call("/venues", { token: owner, body: { name: "Beisl" } });
    const png = Buffer.from(
      "89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c6360000002000154a24f5d0000000049454e44ae426082",
      "hex",
    );
    const upload = (body: Buffer, type: string) =>
      fetch(`${base}/venues/${venue.slug}/images/card-back`, {
        method: "PUT",
        headers: { "Content-Type": type, Authorization: `Bearer ${owner}` },
        body: new Uint8Array(body),
      });

    const ok = await upload(png, "image/png");
    expect(ok.status).toBe(200);
    expect((await ok.json()).cardBack).toMatch(/^\/uploads\/.+\.png$/);

    const fake = await upload(Buffer.from("<svg onload=alert(1)>"), "image/png");
    expect(fake.status).toBe(400);
  });

  it("activates the advertising plan in demo mode and shows the venue as sponsor", async () => {
    const { token: owner } = await registerOwner("Wirt3");
    const { body: venue } = await call("/venues", {
      token: owner,
      body: { name: "Kaffeehaus" },
    });
    await call(`/venues/${venue.slug}`, {
      method: "PATCH",
      token: owner,
      body: { tagline: "Melange!" },
    });
    const checkout = await call("/billing/checkout", {
      token: owner,
      body: { plan: "venue", venue: venue.slug },
    });
    expect(checkout.body).toEqual({ activated: true });

    const details = await call(`/venues/${venue.slug}`, { token: owner });
    expect(details.body.venue.sponsor).toBe(true);
    const sponsor = await call("/sponsor");
    expect(sponsor.body.sponsor.venueName).toBe("Kaffeehaus");
  });

  it("activates Pro for a player in demo mode", async () => {
    const token = await register("Profi");
    await call("/billing/checkout", { token, body: { plan: "pro" } });
    expect((await call("/me", { token })).body.user.pro).toBe(true);
    await call("/billing/manage", { token, body: { plan: "pro" } });
    expect((await call("/me", { token })).body.user.pro).toBe(false);
  });
});

describe("stripe webhooks", () => {
  it("checks signatures", () => {
    const secret = "whsec_test";
    const payload = '{"id":"evt_1"}';
    const t = 1_700_000_000;
    const sig = createHmac("sha256", secret).update(`${t}.${payload}`).digest("hex");
    expect(verifyStripeSignature(payload, `t=${t},v1=${sig}`, secret, 300, t)).toBe(true);
    expect(verifyStripeSignature(payload + " ", `t=${t},v1=${sig}`, secret, 300, t)).toBe(false);
    expect(verifyStripeSignature(payload, `t=${t},v1=${sig}`, secret, 300, t + 1000)).toBe(false);
  });

  it("refuses unsigned webhook calls", async () => {
    const res = await fetch(`${base}/billing/webhook`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "checkout.session.completed", data: { object: {} } }),
    });
    expect(res.status).toBe(400);
  });
});

describe("slugify", () => {
  it("handles umlauts and punctuation", () => {
    expect(slugify("Café Ölmühle & Bräu!")).toBe("cafe-oelmuehle-braeu");
  });
});
