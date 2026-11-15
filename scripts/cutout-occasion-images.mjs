/**
 * Tar bort den vita studiobakgrunden (från kanterna) men lämnar vit dockhy i ansiktet.
 */
import sharp from "sharp";
import path from "node:path";
import fs from "node:fs";

const assets = path.resolve(
  process.env.USERPROFILE || "",
  ".cursor/projects/c-Users-jangu-east-african-shop/assets",
);
const outDir = path.resolve("public/images");
fs.mkdirSync(outDir, { recursive: true });

const files = process.argv.slice(2).length
  ? process.argv.slice(2)
  : ["occasion-vardag", "occasion-festligt", "occasion-natt", "occasion-bon"];

function isBackdrop(r, g, b, loose = false) {
  const min = Math.min(r, g, b);
  const max = Math.max(r, g, b);
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  if (loose) return lum > 210 && max - min < 48;
  return min > 238 && max - min < 22;
}

for (const name of files) {
  const inputJpg = path.join(assets, `${name}.jpg`);
  const inputPng = path.join(assets, `${name}.png`);
  const input = fs.existsSync(inputPng) ? inputPng : inputJpg;
  const output = path.join(outDir, `${name}.png`);

  const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const seen = new Uint8Array(w * h);
  const stack = [];

  let loose = false;
  const tryPush = (x, y) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const i = y * w + x;
    if (seen[i]) return;
    const p = i * 4;
    if (!isBackdrop(data[p], data[p + 1], data[p + 2], loose)) return;
    seen[i] = 1;
    stack.push(i);
  };

  for (let x = 0; x < w; x++) {
    tryPush(x, 0);
    tryPush(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    tryPush(0, y);
    tryPush(w - 1, y);
  }

  while (stack.length) {
    const i = stack.pop();
    const x = i % w;
    const y = Math.floor(i / w);
    data[i * 4 + 3] = 0;
    tryPush(x - 1, y);
    tryPush(x + 1, y);
    tryPush(x, y - 1);
    tryPush(x, y + 1);
  }

  loose = true;
  const floorY = Math.floor(h * 0.72);
  for (let y = floorY; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (data[i * 4 + 3] === 0) {
        tryPush(x - 1, y);
        tryPush(x + 1, y);
        tryPush(x, y - 1);
        tryPush(x, y + 1);
      }
    }
  }
  while (stack.length) {
    const i = stack.pop();
    const x = i % w;
    const y = Math.floor(i / w);
    data[i * 4 + 3] = 0;
    tryPush(x - 1, y);
    tryPush(x + 1, y);
    tryPush(x, y - 1);
    tryPush(x, y + 1);
  }

  await sharp(data, { raw: { width: w, height: h, channels: 4 } }).png().toFile(output);
  console.log("skrev", output);
}
