import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import express from "express";
import { defineRoom, defineServer, monitor, playground } from "colyseus";
import { SchnapsenRoom } from "./rooms/SchnapsenRoom.js";

const isProduction = process.env.NODE_ENV === "production";

/** The built client, served by this server in production. */
const clientDist = fileURLToPath(new URL("../../client/dist", import.meta.url));

const server = defineServer({
  rooms: {
    schnapsen: defineRoom(SchnapsenRoom),
  },

  express: (app) => {
    app.get("/health", (_req, res) => {
      res.json({ ok: true });
    });

    if (!isProduction) {
      // Dev tools. Do not expose these in production without a password.
      app.use("/monitor", monitor());
      app.use("/playground", playground());
    }

    if (existsSync(clientDist)) {
      app.use(express.static(clientDist));
    }
  },
});

export default server;
