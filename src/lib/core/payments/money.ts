/** Belopp i öre → "123.45" med punkt, som PayPal och Swish kräver. */
export function centsToDecimal(cents: number): string {
  if (!Number.isInteger(cents) || cents <= 0) {
    throw new Error("Ogiltigt belopp.");
  }
  const kronor = Math.floor(cents / 100);
  const ore = cents % 100;
  return `${kronor}.${ore.toString().padStart(2, "0")}`;
}
