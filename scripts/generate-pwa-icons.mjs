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

await makeIcon(192, path.join(publicDir, "icon-192.png"));
await makeIcon(512, path.join(publicDir, "icon-512.png"));
