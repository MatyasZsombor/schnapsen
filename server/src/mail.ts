/**
 * Sending emails (password reset). With SMTP_URL set, mails go out over SMTP.
 * Otherwise, in development or with MAIL_DEMO=1, they are written to the
 * server log instead, so the flow can be tried without a mail provider.
 */
import nodemailer from "nodemailer";
import { mail, mailMode } from "./config.js";

export interface Mail {
  to: string;
  subject: string;
  text: string;
}

/** Mails written in log mode; tests read them from here. */
export const loggedMails: Mail[] = [];

const transport = mail.smtpUrl ? nodemailer.createTransport(mail.smtpUrl) : null;

export async function sendMail(message: Mail): Promise<void> {
  if (mailMode === "smtp" && transport) {
    await transport.sendMail({ from: mail.from, ...message });
    return;
  }
  if (mailMode === "log") {
    loggedMails.push(message);
    if (loggedMails.length > 50) loggedMails.shift();
    if (process.env.VITEST) return;
    console.log(
      `\n--- E-Mail (Testmodus, nicht versendet) ---\nAn: ${message.to}\nBetreff: ${message.subject}\n\n${message.text}\n---\n`,
    );
    return;
  }
  throw new Error("mail_unavailable");
}
