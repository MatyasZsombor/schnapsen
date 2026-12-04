/**
 * The path the site is served under: "" at the root of a domain, or for
 * example "/schnapsen" behind a reverse proxy. Set at build time with
 * BASE_PATH (see vite.config.ts); the proxy strips it before the server.
 */
export const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
