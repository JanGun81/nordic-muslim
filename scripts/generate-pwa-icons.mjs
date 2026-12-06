/**
 * Genererar PWA-ikoner (EA-009) i espresso/guld-paletten.
 * Kör: node scripts/generate-pwa-icons.mjs
 */
import sharp from "sharp";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(__dirname, "..", "public");

async function makeIcon(size, outPath) {
  const fontSize = Math.round(size * 0.36);
  const stroke = Math.max(2, Math.round(size * 0.012));
  const ringInset = Math.round(size * 0.08);
  const ringR = Math.round(size / 2 - ringInset);
  const cx = size / 2;
  const cy = size / 2;
  const subtitleSize = Math.round(fontSize * 0.18);
  const subtitleY = cy + Math.round(fontSize * 0.55);
  const letterSpacing = Math.round(size * 0.008);

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#3f3530"/>
      <stop offset="100%" stop-color="#342c28"/>
    </linearGradient>
  </defs>
  <rect width="${size}" height="${size}" fill="url(#bg)"/>
  <circle cx="${cx}" cy="${cy}" r="${ringR}" fill="none" stroke="#c9ab6e" stroke-width="${stroke}" opacity="0.85"/>
  <text x="${cx}" y="${cy - Math.round(fontSize * 0.06)}" text-anchor="middle" dominant-baseline="central"
        font-family="Georgia, 'Times New Roman', serif" font-size="${fontSize}" font-weight="700"
        fill="#f5f0e8">NM</text>
  <text x="${cx}" y="${subtitleY}" text-anchor="middle" dominant-baseline="central"
        font-family="Georgia, 'Times New Roman', serif" font-size="${subtitleSize}"
        fill="#c9ab6e" letter-spacing="${letterSpacing}">NORDIC MUSLIM</text>
</svg>`;

  await sharp(Buffer.from(svg)).png().toFile(outPath);
  const meta = await sharp(outPath).metadata();
  const bytes = fs.statSync(outPath).size;
  console.log(`${path.basename(outPath)}: ${meta.width}x${meta.height}, ${bytes} bytes`);
}

/** Bygger en enkel .ico med en inbäddad PNG (stöds av moderna webbläsare). */
function pngToIco(pngBuffer) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // ICO
  header.writeUInt16LE(1, 4); // one image

  const entry = Buffer.alloc(16);
  entry.writeUInt8(0, 0); // width 0 => 256 (vi använder 32, skrivs nedan)
  entry.writeUInt8(0, 1); // height 0 => 256
  // Sätt 32x32 när källan är 32
  entry.writeUInt8(32, 0);
  entry.writeUInt8(32, 1);
  entry.writeUInt8(0, 2); // colors
  entry.writeUInt8(0, 3); // reserved
  entry.writeUInt16LE(1, 4); // planes
  entry.writeUInt16LE(32, 6); // bit count
  entry.writeUInt32LE(pngBuffer.length, 8);
  entry.writeUInt32LE(6 + 16, 12); // offset to image data

  return Buffer.concat([header, entry, pngBuffer]);
}

await makeIcon(192, path.join(publicDir, "icon-192.png"));
await makeIcon(512, path.join(publicDir, "icon-512.png"));

const faviconPngPath = path.join(publicDir, "favicon-32.png");
await makeIcon(32, faviconPngPath);
const faviconPng = await sharp(faviconPngPath)
  .resize(32, 32)
  .png()
  .toBuffer();
const faviconIcoPath = path.join(publicDir, "favicon.ico");
fs.writeFileSync(faviconIcoPath, pngToIco(faviconPng));
fs.unlinkSync(faviconPngPath);
console.log(`favicon.ico: ${fs.statSync(faviconIcoPath).size} bytes`);
