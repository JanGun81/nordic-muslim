import fs from "node:fs";
import https from "node:https";
import { appBaseUrl, swishApiHost } from "./config";
import { centsToDecimal } from "./money";

export interface SwishPaymentBody {
  payeePaymentReference: string;
  callbackUrl: string;
  payerAlias: string;
  payeeAlias: string;
  amount: string;
  currency: "SEK";
  message: string;
}

export function buildSwishPaymentBody(args: {
  orderId: string;
  totalCents: number;
  payerAlias: string;
  payeeAlias: string;
  callbackUrl: string;
  message: string;
}): SwishPaymentBody {
  return {
    payeePaymentReference: args.orderId.slice(0, 35),
    callbackUrl: args.callbackUrl,
    payerAlias: args.payerAlias,
    payeeAlias: args.payeeAlias,
    amount: centsToDecimal(args.totalCents),
    currency: "SEK",
    message: args.message.slice(0, 50),
  };
}

interface SwishHttpResult {
  status: number;
  headers: Record<string, string | string[] | undefined>;
  body: string;
}

function tlsOptions(): https.RequestOptions {
  const certPath = process.env.SWISH_CERT_PATH?.trim();
  if (!certPath) {
    throw new Error("Swish-certifikat saknas. Lägg in SWISH_CERT_PATH.");
  }
  const passphrase = process.env.SWISH_CERT_PASSPHRASE ?? "";
  const keyPath = process.env.SWISH_KEY_PATH?.trim();
  if (keyPath) {
    return {
      cert: fs.readFileSync(certPath),
      key: fs.readFileSync(keyPath),
      passphrase,
    };
  }
  return { pfx: fs.readFileSync(certPath), passphrase };
}

function swishRequest(method: string, path: string, body?: unknown): Promise<SwishHttpResult> {
  const payload = body === undefined ? undefined : JSON.stringify(body);
  const options = tlsOptions();
  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        ...options,
        host: swishApiHost(),
        method,
        path,
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          ...(payload ? { "Content-Length": Buffer.byteLength(payload) } : {}),
        },
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on("data", (chunk: Buffer) => chunks.push(chunk));
        res.on("end", () => {
          resolve({
            status: res.statusCode ?? 0,
            headers: res.headers,
            body: Buffer.concat(chunks).toString("utf8"),
          });
        });
      },
    );
    req.setTimeout(15_000, () => {
      req.destroy(new Error("Swish svarade inte i tid."));
    });
    req.on("error", reject);
    if (payload) req.write(payload);
    req.end();
  });
}

function swishFailure(status: number, body: string): Error {
  try {
    const parsed = JSON.parse(body) as Array<{ errorMessage?: string }> | { errorMessage?: string; message?: string };
    const message = Array.isArray(parsed) ? parsed[0]?.errorMessage : parsed.errorMessage || parsed.message;
    if (message && message.length < 180) return new Error(`Swish: ${message}`);
  } catch {
    /* Swish svarade inte med JSON */
  }
  return new Error(`Swish kunde inte starta betalningen (${status}).`);
}

export async function createSwishPayment(args: {
  orderId: string;
  totalCents: number;
  payerAlias: string;
}): Promise<{ instructionId: string; token: string | null }> {
  const payee = process.env.SWISH_PAYEE_ALIAS?.trim();
  if (!payee) throw new Error("Swish är inte konfigurerat. Lägg in SWISH_PAYEE_ALIAS.");
  if (!appBaseUrl().startsWith("https://")) {
    throw new Error("Swish kräver en publik https-adress i APP_URL.");
  }
  const instructionId = crypto.randomUUID().toUpperCase();
  const response = await swishRequest(
    "PUT",
    `/swish-cpcapi/api/v2/paymentrequests/${instructionId}`,
    buildSwishPaymentBody({
      orderId: args.orderId,
      totalCents: args.totalCents,
      payerAlias: args.payerAlias,
      payeeAlias: payee,
      callbackUrl: `${appBaseUrl()}/api/payments/swish/callback`,
      message: "Nordic Muslim",
    }),
  );
  if (response.status !== 201) throw swishFailure(response.status, response.body);
  const header = response.headers.paymentrequesttoken;
  const token = Array.isArray(header) ? header[0] : header ?? null;
  return { instructionId, token };
}

export type SwishPaymentStatus = "PAID" | "DECLINED" | "ERROR" | "CANCELLED" | "CREATED";

export async function getSwishPaymentStatus(instructionId: string): Promise<SwishPaymentStatus> {
  const response = await swishRequest(
    "GET",
    `/swish-cpcapi/api/v1/paymentrequests/${encodeURIComponent(instructionId)}`,
  );
  if (response.status === 404) return "CREATED";
  if (response.status < 200 || response.status >= 300) {
    throw swishFailure(response.status, response.body);
  }
  try {
    const parsed = JSON.parse(response.body) as { status?: string };
    if (
      parsed.status === "PAID" ||
      parsed.status === "DECLINED" ||
      parsed.status === "ERROR" ||
      parsed.status === "CANCELLED"
    ) {
      return parsed.status;
    }
  } catch {
    /* okänd kropp */
  }
  return "CREATED";
}
