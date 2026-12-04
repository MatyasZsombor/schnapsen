import { defineConfig } from "vite";

const server = process.env.VITE_PROXY_TARGET ?? "http://localhost:2567";

/** Path the site is served under, e.g. "/schnapsen/" behind a proxy. Default: the root. */
const base = `/${(process.env.BASE_PATH ?? "").replace(/^\/+|\/+$/g, "")}/`.replace("//", "/");

export default defineConfig({
  base,
  server: {
    port: 5173,
    // In development the API and uploads come from the Colyseus server.
    proxy: {
      "/api": server,
      "/uploads": server,
    },
  },
});
