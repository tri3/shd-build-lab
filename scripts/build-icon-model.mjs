/**
 * Builds the lightweight browser-ready pre-trained icon feature model:
 *   public/models/icon-model.json
 *
 * Key accuracy properties:
 *  - Aspect-ratio-preserving letterboxing into 32x32 (preserves wide logos like Grupo 1.68:1
 *    vs square logos like China Light 1.06:1 without geometric squishing).
 *  - Zero-mean L2-normalized (Pearson) descriptors for HOG, Edge, Silhouette, and Center-Cutout
 *    to eliminate positive-orthant "hubness" bias.
 *  - Alpha-channel contour masks for Gear Sets (green watermark matching).
 *  - Top/bottom 2-split HSV color histograms for Exotics (sameModelGroup masks).
 *
 * Run:
 *   node scripts/build-icon-model.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const workspaceRoot = path.resolve(__dirname, '..');
const iconsRoot = path.join(workspaceRoot, 'public', 'icons');

const require = createRequire(import.meta.url);
const { createJiti } = require(path.join(workspaceRoot, 'node_modules/jiti'));
const jiti = createJiti(import.meta.url, {
  alias: { '@': path.join(workspaceRoot, 'src') },
});

const gearMod = await jiti.import(path.join(workspaceRoot, 'src/data/gear.ts'));
const { BRANDS, EXOTIC_GEARS, GEAR_TALENTS } = gearMod;
const weaponsMod = await jiti.import(path.join(workspaceRoot, 'src/data/weapons.ts'));
const { WEAPON_TALENTS } = weaponsMod;
const exoticMetaById = new Map(
  EXOTIC_GEARS.map((e) => [
    e.id,
    { slot: e.slot, defaultCore: e.defaultCore, allThreeCores: Boolean(e.allThreeCores) },
  ])
);
const brandCoreById = new Map(BRANDS.map((b) => [b.id, b.defaultCore]));
const gearTalentMetaById = new Map(
  GEAR_TALENTS.map((t) => [t.id, { slot: t.slot, isPerfect: Boolean(t.isPerfect) }])
);
const weaponTalentMetaById = new Map(
  WEAPON_TALENTS.map((t) => [t.id, { isPerfect: Boolean(t.isPerfect) }])
);

/* =========================================================
 * Pure-Node Built-in PNG Decoder
 * ========================================================= */
function paethPredictor(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function decodePng(buffer) {
  if (buffer.readUInt32BE(0) !== 0x89504e47 || buffer.readUInt32BE(4) !== 0x0d0a1a0a) {
    throw new Error('Not a valid PNG');
  }
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  let palette = null;
  let trns = null;
  const idatChunks = [];
  let offset = 8;

  while (offset < buffer.length) {
    const len = buffer.readUInt32BE(offset);
    const type = buffer.toString('ascii', offset + 4, offset + 8);
    const dataStart = offset + 8;
    const dataEnd = dataStart + len;
    if (type === 'IHDR') {
      width = buffer.readUInt32BE(dataStart);
      height = buffer.readUInt32BE(dataStart + 4);
      bitDepth = buffer[dataStart + 8];
      colorType = buffer[dataStart + 9];
      if (bitDepth !== 8) throw new Error(`Unsupported bitDepth: ${bitDepth}`);
    } else if (type === 'PLTE') {
      palette = buffer.subarray(dataStart, dataEnd);
    } else if (type === 'tRNS') {
      trns = buffer.subarray(dataStart, dataEnd);
    } else if (type === 'IDAT') {
      idatChunks.push(buffer.subarray(dataStart, dataEnd));
    } else if (type === 'IEND') {
      break;
    }
    offset = dataEnd + 4;
  }

  const raw = zlib.inflateSync(Buffer.concat(idatChunks));
  const bpp =
    colorType === 6 ? 4 : colorType === 2 ? 3 : colorType === 4 ? 2 : colorType === 3 || colorType === 0 ? 1 : 0;
  if (!bpp) throw new Error(`Unsupported colorType: ${colorType}`);

  const stride = width * bpp;
  const recon = new Uint8Array(height * stride);
  let inPos = 0;
  for (let y = 0; y < height; y++) {
    const filter = raw[inPos++];
    const rowStart = y * stride;
    for (let x = 0; x < stride; x++) {
      const val = raw[inPos++];
      const a = x >= bpp ? recon[rowStart + x - bpp] : 0;
      const b = y > 0 ? recon[rowStart - stride + x] : 0;
      const c = x >= bpp && y > 0 ? recon[rowStart - stride + x - bpp] : 0;
      let out = val;
      if (filter === 1) out = (val + a) & 0xff;
      else if (filter === 2) out = (val + b) & 0xff;
      else if (filter === 3) out = (val + ((a + b) >> 1)) & 0xff;
      else if (filter === 4) out = (val + paethPredictor(a, b, c)) & 0xff;
      recon[rowStart + x] = out;
    }
  }

  const rgba = new Uint8Array(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    if (colorType === 6) {
      rgba[i * 4] = recon[i * 4];
      rgba[i * 4 + 1] = recon[i * 4 + 1];
      rgba[i * 4 + 2] = recon[i * 4 + 2];
      rgba[i * 4 + 3] = recon[i * 4 + 3];
    } else if (colorType === 2) {
      rgba[i * 4] = recon[i * 3];
      rgba[i * 4 + 1] = recon[i * 3 + 1];
      rgba[i * 4 + 2] = recon[i * 3 + 2];
      rgba[i * 4 + 3] = 255;
    } else if (colorType === 4) {
      const g = recon[i * 2];
      rgba[i * 4] = g;
      rgba[i * 4 + 1] = g;
      rgba[i * 4 + 2] = g;
      rgba[i * 4 + 3] = recon[i * 2 + 1];
    } else if (colorType === 0) {
      const g = recon[i];
      rgba[i * 4] = g;
      rgba[i * 4 + 1] = g;
      rgba[i * 4 + 2] = g;
      rgba[i * 4 + 3] = 255;
    } else if (colorType === 3) {
      const idx = recon[i];
      rgba[i * 4] = palette[idx * 3] || 0;
      rgba[i * 4 + 1] = palette[idx * 3 + 1] || 0;
      rgba[i * 4 + 2] = palette[idx * 3 + 2] || 0;
      rgba[i * 4 + 3] = trns && idx < trns.length ? trns[idx] : 255;
    }
  }
  return { width, height, rgba };
}

/* =========================================================
 * Aspect-Preserving Letterbox + Zero-Mean Pearson Features
 * ========================================================= */
function trimAlphaBBox(rgba, w, h, alphaThresh = 24) {
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (rgba[(y * w + x) * 4 + 3] > alphaThresh) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX || maxY < minY) return { x: 0, y: 0, w, h };
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

/**
 * Letterbox trimmed bounding box into 32x32 preserving exact aspect ratio (2px margin -> 28px fit).
 * Prevents wide emblems like Grupo Sombra (1.68:1) from being distorted into square emblems.
 */
function letterboxGrayAndAlpha32(rgba, w, h, box, useAlphaOnly = false) {
  const size = 32;
  const inner = 28;
  const gray = new Float32Array(size * size);
  const alpha = new Float32Array(size * size);

  const scale = inner / Math.max(1, box.w, box.h);
  const dw = Math.max(1, box.w * scale);
  const dh = Math.max(1, box.h * scale);
  const offX = (size - dw) / 2;
  const offY = (size - dh) / 2;

  for (let dy = 0; dy < size; dy++) {
    const ry = dy - offY;
    if (ry < 0 || ry >= dh) continue;
    const sy = Math.min(h - 1, Math.max(0, Math.floor(box.y + (ry / dh) * box.h)));
    for (let dx = 0; dx < size; dx++) {
      const rx = dx - offX;
      if (rx < 0 || rx >= dw) continue;
      const sx = Math.min(w - 1, Math.max(0, Math.floor(box.x + (rx / dw) * box.w)));
      const idx = (sy * w + sx) * 4;
      const a = rgba[idx + 3] / 255;
      alpha[dy * size + dx] = a;
      if (useAlphaOnly) {
        gray[dy * size + dx] = a;
      } else {
        const lum = (0.299 * rgba[idx] + 0.587 * rgba[idx + 1] + 0.114 * rgba[idx + 2]) / 255;
        gray[dy * size + dx] = Math.max(lum * a, a * 0.65);
      }
    }
  }
  return { gray, alpha };
}

function zeroMeanNormalize(arr) {
  let mean = 0;
  for (let i = 0; i < arr.length; i++) mean += arr[i];
  mean /= arr.length || 1;
  let norm = 0;
  const out = new Float32Array(arr.length);
  for (let i = 0; i < arr.length; i++) {
    const v = arr[i] - mean;
    out[i] = v;
    norm += v * v;
  }
  norm = Math.sqrt(norm) || 1;
  return Array.from(out, (v) => Number((v / norm).toFixed(4)));
}

function computeSobelHog32(gray32) {
  const size = 32;
  const cells = 4;
  const bins = 8;
  const hog = new Float32Array(cells * cells * bins);
  const cellSize = size / cells;

  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const gx =
        -gray32[(y - 1) * size + (x - 1)] +
        gray32[(y - 1) * size + (x + 1)] -
        2 * gray32[y * size + (x - 1)] +
        2 * gray32[y * size + (x + 1)] -
        gray32[(y + 1) * size + (x - 1)] +
        gray32[(y + 1) * size + (x + 1)];
      const gy =
        -gray32[(y - 1) * size + (x - 1)] -
        2 * gray32[(y - 1) * size + x] -
        gray32[(y - 1) * size + (x + 1)] +
        gray32[(y + 1) * size + (x - 1)] +
        2 * gray32[(y + 1) * size + x] +
        gray32[(y + 1) * size + (x + 1)];
      const mag = Math.hypot(gx, gy);
      if (mag < 1e-4) continue;
      let ang = Math.atan2(gy, gx);
      if (ang < 0) ang += Math.PI;
      const bin = Math.min(bins - 1, Math.floor((ang / Math.PI) * bins));
      const cx = Math.min(cells - 1, Math.floor(x / cellSize));
      const cy = Math.min(cells - 1, Math.floor(y / cellSize));
      hog[(cy * cells + cx) * bins + bin] += mag;
    }
  }
  return zeroMeanNormalize(hog);
}

function computeEdgeMap16(gray32) {
  const size = 32;
  const out = new Float32Array(16 * 16);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const gx = gray32[y * size + (x + 1)] - gray32[y * size + (x - 1)];
      const gy = gray32[(y + 1) * size + x] - gray32[(y - 1) * size + x];
      out[Math.floor(y / 2) * 16 + Math.floor(x / 2)] += Math.hypot(gx, gy);
    }
  }
  return zeroMeanNormalize(out);
}

function computeSilhouette16(gray32) {
  const out = new Float32Array(16 * 16);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      out[y * 16 + x] =
        (gray32[y * 2 * 32 + x * 2] +
          gray32[y * 2 * 32 + x * 2 + 1] +
          gray32[(y * 2 + 1) * 32 + x * 2] +
          gray32[(y * 2 + 1) * 32 + x * 2 + 1]) *
        0.25;
    }
  }
  return zeroMeanNormalize(out);
}

function computeCenterCutout12(alpha32) {
  const out = new Float32Array(12 * 12);
  for (let y = 0; y < 12; y++) {
    const sy = 8 + Math.floor((y * 16) / 12);
    for (let x = 0; x < 12; x++) {
      const sx = 8 + Math.floor((x * 16) / 12);
      out[y * 12 + x] = alpha32[sy * 32 + sx] > 0.35 ? 1 : 0;
    }
  }
  return zeroMeanNormalize(out);
}

/** Left-right asymmetry (0 = perfectly symmetric like Ongoing, >0.25 = strongly asymmetric like Core Strength) */
function computeLrAsymmetry32(gray32) {
  let diffSum = 0;
  let energySum = 0;
  for (let y = 2; y < 30; y++) {
    for (let x = 2; x < 16; x++) {
      const l = gray32[y * 32 + x];
      const r = gray32[y * 32 + (31 - x)];
      diffSum += Math.abs(l - r);
      energySum += l + r;
    }
  }
  return Number((energySum > 1e-4 ? diffSum / energySum : 0).toFixed(4));
}

/** Center 6x6 fill density (distinguishes solid-center Core Strength from hollow-center Ongoing) */
function computeCenterFill32(gray32) {
  let sum = 0;
  for (let y = 13; y < 19; y++) {
    for (let x = 13; x < 19; x++) sum += gray32[y * 32 + x];
  }
  return Number((sum / 36).toFixed(4));
}

function rgbToHsv(r, g, b) {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  if (d > 1e-5) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : d / max;
  return { h, s, v: max };
}

function computeHalfHsvHist(rgba, w, h, box, half) {
  const hist = new Float32Array(18);
  const yStart = half === 'top' ? box.y : box.y + Math.floor(box.h / 2);
  const yEnd = half === 'top' ? box.y + Math.floor(box.h / 2) : box.y + box.h;
  let count = 0;
  for (let y = yStart; y < yEnd; y++) {
    for (let x = box.x; x < box.x + box.w; x++) {
      const idx = (y * w + x) * 4;
      if (rgba[idx + 3] < 40) continue;
      const { h: hue, s, v } = rgbToHsv(rgba[idx], rgba[idx + 1], rgba[idx + 2]);
      if (s > 0.12 && v > 0.12) {
        const hb = Math.min(11, Math.floor((hue / 360) * 12));
        hist[hb] += 1;
      }
      hist[12 + Math.min(2, Math.floor(s * 3))] += 0.5;
      hist[15 + Math.min(2, Math.floor(v * 3))] += 0.5;
      count++;
    }
  }
  let norm = 0;
  for (let i = 0; i < hist.length; i++) norm += hist[i] * hist[i];
  norm = Math.sqrt(norm) || 1;
  return Array.from(hist, (v) => Number((count > 0 ? v / norm : 0).toFixed(4)));
}

function processCategory(folderName, builder) {
  const dir = path.join(iconsRoot, folderName);
  if (!fs.existsSync(dir)) return [];
  const files = fs.readdirSync(dir).filter((f) => f.toLowerCase().endsWith('.png')).sort();
  const items = [];
  for (const file of files) {
    const id = path.basename(file, '.png');
    const buf = fs.readFileSync(path.join(dir, file));
    try {
      const png = decodePng(buf);
      const box = trimAlphaBBox(png.rgba, png.width, png.height);
      const aspectRatio = Number((box.w / Math.max(1, box.h)).toFixed(3));
      items.push(builder({ id, file: `/icons/${folderName}/${file}`, png, box, aspectRatio }));
    } catch (e) {
      console.warn(`Skipped ${folderName}/${file}: ${e.message}`);
    }
  }
  return items;
}

const brands = processCategory('brands', ({ id, file, png, box, aspectRatio }) => {
  const { gray, alpha } = letterboxGrayAndAlpha32(png.rgba, png.width, png.height, box, true);
  return {
    id,
    file,
    defaultCore: brandCoreById.get(id) ?? null,
    aspectRatio,
    hog: computeSobelHog32(gray),
    edge: computeEdgeMap16(gray),
    sil: computeSilhouette16(gray),
    centerMask: computeCenterCutout12(alpha),
  };
});

const gearsets = processCategory('gearsets', ({ id, file, png, box, aspectRatio }) => {
  const { gray: alphaContour } = letterboxGrayAndAlpha32(png.rgba, png.width, png.height, box, true);
  return {
    id,
    file,
    aspectRatio,
    lrAsym: computeLrAsymmetry32(alphaContour),
    centerFill: computeCenterFill32(alphaContour),
    hog: computeSobelHog32(alphaContour),
    alphaEdge: computeEdgeMap16(alphaContour),
    sil: computeSilhouette16(alphaContour),
  };
});

const exotics = processCategory('exotics', ({ id, file, png, box, aspectRatio }) => {
  // All 36 public/icons/exotics/*.png are monochrome white Exotic Talent icons -> extract alpha-contour descriptors!
  const { gray } = letterboxGrayAndAlpha32(png.rgba, png.width, png.height, box, true);
  const meta = exoticMetaById.get(id);
  return {
    id,
    file,
    slot: meta?.slot ?? null,
    defaultCore: meta?.defaultCore ?? null,
    allThreeCores: meta?.allThreeCores ?? false,
    aspectRatio,
    lrAsym: computeLrAsymmetry32(gray),
    centerFill: computeCenterFill32(gray),
    hog: computeSobelHog32(gray),
    edge: computeEdgeMap16(gray),
    sil: computeSilhouette16(gray),
    topHsv: computeHalfHsvHist(png.rgba, png.width, png.height, box, 'top'),
    bottomHsv: computeHalfHsvHist(png.rgba, png.width, png.height, box, 'bottom'),
  };
});

const weapons = processCategory('weapons', ({ id, file, png, box, aspectRatio }) => {
  const { gray } = letterboxGrayAndAlpha32(png.rgba, png.width, png.height, box, true);
  return {
    id,
    file,
    aspectRatio,
    hog: computeSobelHog32(gray),
  };
});

const talents = processCategory('talents', ({ id, file, png, box, aspectRatio }) => {
  const { gray } = letterboxGrayAndAlpha32(png.rgba, png.width, png.height, box, true);
  const meta = gearTalentMetaById.get(id);
  return {
    id,
    file,
    slot: meta?.slot ?? null,
    isPerfect: meta?.isPerfect ?? false,
    aspectRatio,
    lrAsym: computeLrAsymmetry32(gray),
    centerFill: computeCenterFill32(gray),
    hog: computeSobelHog32(gray),
    edge: computeEdgeMap16(gray),
    sil: computeSilhouette16(gray),
  };
});

const weaponTalents = processCategory('weapon_talents', ({ id, file, png, box, aspectRatio }) => {
  const { gray } = letterboxGrayAndAlpha32(png.rgba, png.width, png.height, box, true);
  const meta = weaponTalentMetaById.get(id);
  return {
    id,
    file,
    isPerfect: meta?.isPerfect ?? false,
    aspectRatio,
    lrAsym: computeLrAsymmetry32(gray),
    centerFill: computeCenterFill32(gray),
    hog: computeSobelHog32(gray),
    edge: computeEdgeMap16(gray),
    sil: computeSilhouette16(gray),
  };
});

const outDir = path.join(workspaceRoot, 'public', 'models');
fs.mkdirSync(outDir, { recursive: true });
const outPath = path.join(outDir, 'icon-model.json');
const payload = {
  version: '2.3.0',
  generatedAt: new Date().toISOString(),
  counts: {
    brands: brands.length,
    gearsets: gearsets.length,
    exotics: exotics.length,
    weapons: weapons.length,
    talents: talents.length,
    weaponTalents: weaponTalents.length,
  },
  brands,
  gearsets,
  exotics,
  weapons,
  talents,
  weaponTalents,
};

fs.writeFileSync(outPath, JSON.stringify(payload), 'utf8');
const kb = (fs.statSync(outPath).size / 1024).toFixed(1);
console.log(`Generated ${path.relative(workspaceRoot, outPath)} (${kb} KB):`, payload.counts);
