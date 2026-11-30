/**
 * Svenskt mobilnummer → Swish payerAlias (46XXXXXXXXX, utan plus).
 * Returnerar null om numret inte är ett svenskt mobilnummer.
 */
export function toSwishPayerAlias(phone: string | null | undefined): string | null {
  if (!phone) return null;
  let digits = phone.replace(/[^\d]/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("0")) digits = `46${digits.slice(1)}`;
  if (!/^467\d{7,9}$/.test(digits)) return null;
  return digits;
}
