export function appBaseUrl(): string {
  const raw = process.env.APP_URL?.trim() || "http://localhost:3000";
  return raw.replace(/\/$/, "");
}

/** Lokal testbetalning. Ingen riktig dragning mot PayPal eller Swish. */
export function paymentTestMode(): boolean {
  return process.env.PAYMENT_MODE === "test";
}

export function paypalConfigured(): boolean {
  return Boolean(process.env.PAYPAL_CLIENT_ID?.trim() && process.env.PAYPAL_CLIENT_SECRET?.trim());
}

export function swishConfigured(): boolean {
  return Boolean(
    process.env.SWISH_PAYEE_ALIAS?.trim() &&
      process.env.SWISH_CERT_PATH?.trim() &&
      appBaseUrl().startsWith("https://"),
  );
}

export function paypalApiBase(): string {
  return process.env.PAYPAL_ENV === "live"
    ? "https://api-m.paypal.com"
    : "https://api-m.sandbox.paypal.com";
}

export function swishApiHost(): string {
  return process.env.SWISH_ENV === "prod" ? "cpc.getswish.net" : "mss.cpc.getswish.net";
}
