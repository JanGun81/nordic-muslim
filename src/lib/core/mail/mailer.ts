export interface OutboundMail {
  to: string;
  subject: string;
  text: string;
}

export type MailDelivery = "delivered" | "outbox";

export interface IMailer {
  send(message: OutboundMail): Promise<MailDelivery>;
}
