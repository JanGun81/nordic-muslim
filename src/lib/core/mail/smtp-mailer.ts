import nodemailer from "nodemailer";
import type { IMailer, OutboundMail } from "./mailer";
import { OutboxMailer } from "./outbox-mailer";

export class SmtpMailer implements IMailer {
  async send(message: OutboundMail): Promise<"delivered"> {
    const host = process.env.SMTP_HOST?.trim();
    const from = process.env.MAIL_FROM?.trim();
    if (!host || !from) {
      throw new Error("SMTP är inte konfigurerat.");
    }
    const port = Number(process.env.SMTP_PORT ?? "587");
    const user = process.env.SMTP_USER?.trim();
    const pass = process.env.SMTP_PASS ?? "";
    const transport = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: user ? { user, pass } : undefined,
    });
    await transport.sendMail({
      from,
      to: message.to,
      subject: message.subject,
      text: message.text,
    });
    return "delivered";
  }
}

export function createMailer(): IMailer | null {
  if (process.env.SMTP_HOST?.trim() && process.env.MAIL_FROM?.trim()) {
    return new SmtpMailer();
  }
  if (process.env.NODE_ENV === "production") return null;
  return new OutboxMailer();
}
