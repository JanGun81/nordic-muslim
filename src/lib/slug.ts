/**
 * Bygger en webbvänlig slug från ett namn (produkt, kategori m.m.).
 * Används i admin så användaren slipper fylla i slug manuellt.
 */

export function slugFromName(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/å/g, "a")
    .replace(/ä/g, "a")
    .replace(/ö/g, "o")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
