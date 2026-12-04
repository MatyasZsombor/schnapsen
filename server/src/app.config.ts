import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import express from "express";
import { defineRoom, defineServer, monitor, playground } from "colyseus";
import { createApiRouter } from "./api/router.js";
import { isProduction, uploadsDir } from "./config.js";
import { SchnapsenRoom } from "./rooms/SchnapsenRoom.js";

/** The built client, served by this server in production. */
const clientDist = fileURLToPath(new URL("../../client/dist", import.meta.url));

const server = defineServer({
  rooms: {
    // Matchmaking keeps venue tables and online tables apart, and online
    // players only meet players who chose the same rules and deck.
    schnapsen: defineRoom(SchnapsenRoom).filterBy(["venue", "settings"]),
  },

  express: (app) => {
    app.disable("x-powered-by");
    app.set("trust proxy", "loopback");

    app.get("/health", (_req, res) => {
      res.json({ ok: true });
    });

    app.use("/api", createApiRouter());

    app.use(
      "/uploads",
      express.static(uploadsDir, {
        maxAge: "7d",
        setHeaders: (res) => res.setHeader("X-Content-Type-Options", "nosniff"),
      }),
    );

    if (!isProduction) {
      // Dev tools. Do not expose these in production without a password.
      app.use("/monitor", monitor());
      app.use("/playground", playground());
    }

    if (existsSync(clientDist)) {
      app.use(express.static(clientDist, { index: "index.html" }));
    }
  },
});

export default server;
