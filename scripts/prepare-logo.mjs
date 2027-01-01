import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const SRC = process.env.LOGO_SOURCE || path.join(ROOT, "public", "logo.png");
const CREAM = "#FBF5E6";

function isBackground(r, g, b) {
  return r > 222 && g > 212 && b > 185;
}

/**
 * Isolate the rooster from the emblem lettering.
 * The lettering is made of separate connected components, so keeping only the
 * largest non-background component leaves the bird (and its ground line) clean.
 */
async function extractMark(source) {
  const { data, info } = await sharp(source).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H, channels } = info;
  const total = W * H;
  const fg = new Uint8Array(total);
  for (let i = 0; i < total; i++) {
    const o = i * channels;
    fg[i] = isBackground(data[o], data[o + 1], data[o + 2]) ? 0 : 1;
  }

  const label = new Int32Array(total).fill(-1);
  let bestLabel = -1;
  let bestCount = 0;
  let labelId = 0;
  const stack = new Int32Array(total);

  for (let start = 0; start < total; start++) {
    if (!fg[start] || label[start] !== -1) continue;
    let sp = 0;
    stack[sp++] = start;
    label[start] = labelId;
    let count = 0;
    while (sp > 0) {
      const p = stack[--sp];
      count++;
      const x = p % W;
      const y = (p - x) / W;
      if (x > 0 && fg[p - 1] && label[p - 1] === -1) { label[p - 1] = labelId; stack[sp++] = p - 1; }
      if (x < W - 1 && fg[p + 1] && label[p + 1] === -1) { label[p + 1] = labelId; stack[sp++] = p + 1; }
      if (y > 0 && fg[p - W] && label[p - W] === -1) { label[p - W] = labelId; stack[sp++] = p - W; }
      if (y < H - 1 && fg[p + W] && label[p + W] === -1) { label[p + W] = labelId; stack[sp++] = p + W; }
    }
    if (count > bestCount) { bestCount = count; bestLabel = labelId; }
    labelId++;
  }

  // Dilate the winning component by a few pixels so anti-aliased edges survive.
  const mask = new Uint8Array(total);
  for (let i = 0; i < total; i++) if (label[i] === bestLabel) mask[i] = 1;
  const radius = 3;
  let dilated = mask;
  for (let pass = 0; pass < radius; pass++) {
    const next = new Uint8Array(dilated);
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const p = y * W + x;
        if (dilated[p]) continue;
        if (dilated[p - 1] || dilated[p + 1] || dilated[p - W] || dilated[p + W]) next[p] = 1;
      }
    }
    dilated = next;
  }

  let minX = W, minY = H, maxX = 0, maxY = 0;
  const out = Buffer.alloc(total * 4);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const p = y * W + x;
      const o = p * 4;
      if (dilated[p]) {
        const s = p * channels;
        out[o] = data[s]; out[o + 1] = data[s + 1]; out[o + 2] = data[s + 2]; out[o + 3] = 255;
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      } else {
        out[o] = 0; out[o + 1] = 0; out[o + 2] = 0; out[o + 3] = 0;
      }
    }
  }

  const margin = Math.round(Math.min(W, H) * 0.018);
  const left = Math.max(0, minX - margin);
  const top = Math.max(0, minY - margin);
  const right = Math.min(W - 1, maxX + margin);
  const bottom = Math.min(H - 1, maxY + margin);
  const cropW = right - left + 1;
  const cropH = bottom - top + 1;
  const side = Math.max(cropW, cropH);
  const padLeft = Math.round((side - cropW) / 2);
  const padTop = Math.round((side - cropH) / 2);

  // Transparent square canvas so the mark can sit on any surface (header badge, icons, OG cover).
  const padded = Buffer.alloc(side * side * 4);
  for (let y = 0; y < cropH; y++) {
    for (let x = 0; x < cropW; x++) {
      const src = ((top + y) * W + (left + x)) * 4;
      const dst = ((padTop + y) * side + (padLeft + x)) * 4;
      padded[dst] = out[src]; padded[dst + 1] = out[src + 1]; padded[dst + 2] = out[src + 2]; padded[dst + 3] = out[src + 3];
    }
  }

  return sharp(padded, { raw: { width: side, height: side, channels: 4 } })
    .resize(512, 512, { fit: "cover" })
    .png({ compressionLevel: 9 })
    .toBuffer();
}

/**
 * Full emblem with the cream paper removed via a flood fill from the border,
 * so the lettering and rooster keep their enclosed cream details (eyes, highlights).
 */
async function extractTransparentEmblem(source) {
  const { data, info } = await sharp(source).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H, channels } = info;
  const total = W * H;
  const bg = new Uint8Array(total);
  const stack = new Int32Array(total);
  let sp = 0;

  const push = (p) => {
    if (bg[p]) return;
    const o = p * channels;
    if (!isBackground(data[o], data[o + 1], data[o + 2])) return;
    bg[p] = 1;
    stack[sp++] = p;
  };

  for (let x = 0; x < W; x++) { push(x); push((H - 1) * W + x); }
  for (let y = 0; y < H; y++) { push(y * W); push(y * W + W - 1); }

  while (sp > 0) {
    const p = stack[--sp];
    const x = p % W;
    const y = (p - x) / W;
    if (x > 0) push(p - 1);
    if (x < W - 1) push(p + 1);
    if (y > 0) push(p - W);
    if (y < H - 1) push(p + W);
  }

  // Soften the 2px rim next to the removed background so edges do not look cut out.
  const nearBg = new Uint8Array(total);
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const p = y * W + x;
      if (bg[p]) continue;
      if (bg[p - 1] || bg[p + 1] || bg[p - W] || bg[p + W]) nearBg[p] = 1;
    }
  }

  const out = Buffer.alloc(total * 4);
  for (let p = 0; p < total; p++) {
    const o = p * 4;
    if (bg[p]) {
      out[o] = 0; out[o + 1] = 0; out[o + 2] = 0; out[o + 3] = 0;
      continue;
    }
    const s = p * channels;
    const r = data[s], g = data[s + 1], b = data[s + 2];
    let alpha = 255;
    if (nearBg[p]) {
      const creamness = Math.min((r - 200) / 50, (g - 190) / 50, (b - 160) / 60);
      const c = Math.max(0, Math.min(1, creamness));
      alpha = Math.round(255 * (1 - c));
    }
    out[o] = r; out[o + 1] = g; out[o + 2] = b; out[o + 3] = alpha;
  }

  return sharp(out, { raw: { width: W, height: H, channels: 4 } })
    .trim({ threshold: 1 })
    .resize(1024, 1024, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9 })
    .toBuffer();
}

async function main() {
  const source = await readFile(SRC);

  // 1. Full emblem — optimised 1024px PNG used in the footer, login and OG cover.
  const full = await sharp(source).resize(1024, 1024, { fit: "contain", background: CREAM }).png({ compressionLevel: 9 }).toBuffer();
  await writeFile(path.join(ROOT, "public", "logo.png"), full);
  await writeFile(path.join(ROOT, "public", "logo.webp"), await sharp(full).resize(1024, 1024).webp({ quality: 86 }).toBuffer());

  // 1b. Full emblem with transparent background — used in the hero.
  const transparent = await extractTransparentEmblem(source);
  await writeFile(path.join(ROOT, "public", "logo-transparent.png"), transparent);
  await writeFile(path.join(ROOT, "public", "logo-transparent.webp"), await sharp(transparent).resize(1024, 1024).webp({ quality: 86 }).toBuffer());

  // 2. Rooster mark (no lettering) — used in the header badge and app icons.
  const mark = await extractMark(source);
  await writeFile(path.join(ROOT, "public", "logo-mark.png"), mark);
  await writeFile(path.join(ROOT, "public", "logo-mark.webp"), await sharp(mark).resize(256, 256).webp({ quality: 88 }).toBuffer());

  // 3. App icons — rooster mark on the logo cream, with a subtle forest-green ring.
  async function icon(sizePx) {
    const inner = Math.round(sizePx * 0.84);
    const pad = Math.round((sizePx - inner) / 2);
    const ring = Math.max(2, Math.round(sizePx * 0.022));
    const markResized = await sharp(mark).resize(inner, inner).png().toBuffer();
    const ringSvg = Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" width="' + sizePx + '" height="' + sizePx + '">' +
        '<rect width="' + sizePx + '" height="' + sizePx + '" fill="' + CREAM + '"/>' +
        '<circle cx="' + sizePx / 2 + '" cy="' + sizePx / 2 + '" r="' + (sizePx / 2 - ring) + '" fill="none" stroke="#0E4A2B" stroke-width="' + ring + '"/>' +
      '</svg>',
    );
    return sharp(ringSvg)
      .composite([{ input: markResized, left: pad, top: pad }])
      .png({ compressionLevel: 9 })
      .toBuffer();
  }
  await writeFile(path.join(ROOT, "app", "icon.png"), await icon(512));
  await writeFile(path.join(ROOT, "app", "apple-icon.png"), await icon(180));

  console.log("Logo assets written: public/logo.{png,webp}, public/logo-transparent.{png,webp}, public/logo-mark.{png,webp}, app/icon.png, app/apple-icon.png");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
