import path from "node:path";

const env = process.env;

export const isProduction = env.NODE_ENV === "production";

/** Where the database and uploaded images live. */
export const dataDir = path.resolve(env.DATA_DIR ?? "data");
export const databasePath = env.DATABASE_PATH ?? path.join(dataDir, "schnapsen.db");
export const uploadsDir = path.join(dataDir, "uploads");

/** Public URL of the site, used for payment return links and QR codes. */
export const publicUrl = (env.PUBLIC_URL ?? "http://localhost:5173").replace(/\/$/, "");

export const stripe = {
  secretKey: env.STRIPE_SECRET_KEY ?? "",
  webhookSecret: env.STRIPE_WEBHOOK_SECRET ?? "",
  pricePro: env.STRIPE_PRICE_PRO ?? "",
  priceVenue: env.STRIPE_PRICE_VENUE ?? "",
};

export type PaymentMode = "stripe" | "demo" | "off";

/**
 * Stripe when configured. Otherwise a demo mode that activates plans without
 * payment, which is never allowed in production unless PAYMENTS_DEMO=1.
 */
export const paymentMode: PaymentMode =
  stripe.secretKey && stripe.pricePro && stripe.priceVenue
    ? "stripe"
    : !isProduction || env.PAYMENTS_DEMO === "1"
      ? "demo"
      : "off";

/** Price labels shown in the UI. The real prices are set in Stripe. */
export const priceLabels = {
  pro: env.PRICE_PRO_LABEL ?? "2,99 € / Monat",
  venue: env.PRICE_VENUE_LABEL ?? "9,90 € / Monat",
};

export const mail = {
  /** For example smtps://user:password@smtp.example.com:465 */
  smtpUrl: env.SMTP_URL ?? "",
  from: env.MAIL_FROM ?? "Schnapsen <noreply@localhost>",
};

export type MailMode = "smtp" | "log" | "off";

/**
 * SMTP when configured. Otherwise mails are written to the server log, which
 * is never done in production unless MAIL_DEMO=1.
 */
export const mailMode: MailMode = mail.smtpUrl
  ? "smtp"
  : !isProduction || env.MAIL_DEMO === "1"
    ? "log"
    : "off";

/** Max size of an uploaded image. */
export const maxUploadBytes = 2 * 1024 * 1024;
