import fs from "node:fs";
import path from "node:path";
import type { IMailer, OutboundMail } from "./mailer";

/** Sparar bekräftelsen som fil när ingen SMTP-server är kopplad. */
export class OutboxMailer implements IMailer {
  async send(message: OutboundMail): Promise<"outbox"> {
    const dir = path.join(process.cwd(), "mail-outbox");
    fs.mkdirSync(dir, { recursive: true });
    const safeTo = message.to.replace(/[^\w.@+-]/g, "_");
    const file = path.join(dir, `${Date.now()}-${safeTo}.txt`);
    fs.writeFileSync(file, `To: ${message.to}\nSubject: ${message.subject}\n\n${message.text}`, "utf8");
    return "outbox";
  }
}
