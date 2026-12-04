import { defineConfig } from "vite";

const server = process.env.VITE_PROXY_TARGET ?? "http://localhost:2567";

export default defineConfig({
  server: {
    port: 5173,
    // In development the API and uploads come from the Colyseus server.
    proxy: {
      "/api": server,
      "/uploads": server,
    },
  },
});
