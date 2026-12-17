import { BRANDS, EXOTIC_GEARS, GEAR_SETS, GEAR_TALENTS } from '@/data/gear';
import layoutConfig from '@/data/visualLayoutConfig.json';
import { GEAR_SLOTS_ORDER } from '@/data/stats';
import {
  buildDisambiguationCandidates,
  evaluateNamedPromotion,
  findSameModelPeers,
  findSimilarGearSetPeers,
  findSimilarLogoPeers,
  resolveCanonicalEntry,
} from '@/lib/core/bilingualDictionary';
import {
  computeCenterCutout12FromGray,
  computeCenterFill32,
  computeEdgeMap16,
  computeLrAsymmetry32,
  computeSilhouette16,
  computeSobelHog32,
  cosineSimilarity,
  ColorblindPaletteDetection,
  detectArmorGridAnchorFromRgba,
  detectColorblindPaletteFromRgba,
  detectCoreColorFromRgba,
  detectTileRarityFromRgba,
  DetectedGridAnchor,
  letterboxResample32,
  NormalizedRect,
  pearsonSimilarity,
  subtractLocalBackground,
  toPixelRect,
} from '@/lib/vision/gridAnchorDetector';
import { CoreAttributeType, GearRarity, GearSlot, StatKey } from '@/types/build';
import {
  ColorblindMode,
  DEFAULT_LOCAL_FALLBACK_POLICY,
  LocalFallbackPolicy,
  ResolvedColorblindMode,
  RawDraftGearSlot,
  RawDraftWeaponSlot,
  RawNormalizedBuildDraft,
  SlotCandidateOption,
} from '@/types/unifiedImport';

export interface BrandFeatureTemplate {
  id: string;
  file: string;
  defaultCore?: CoreAttributeType | null;
  aspectRatio: number;
  hog: number[];
  edge: number[];
  sil?: number[];
  centerMask: number[];
}

export interface GearSetFeatureTemplate {
  id: string;
  file: string;
  aspectRatio: number;
  lrAsym?: number;
  centerFill?: number;
  hog: number[];
  alphaEdge: number[];
  sil?: number[];
}

export interface ExoticFeatureTemplate {
  id: string;
  file: string;
  slot: GearSlot | null;
  defaultCore?: CoreAttributeType | null;
  allThreeCores?: boolean;
  aspectRatio: number;
  lrAsym?: number;
  centerFill?: number;
  hog: number[];
  edge?: number[];
  sil?: number[];
  topHsv: number[];
  bottomHsv: number[];
}

export interface WeaponFeatureTemplate {
  id: string;
  file: string;
  aspectRatio: number;
  hog: number[];
}

export interface GearTalentFeatureTemplate {
  id: string;
  file: string;
  slot: 'chest' | 'backpack' | null;
  isPerfect?: boolean;
  aspectRatio: number;
  lrAsym?: number;
  centerFill?: number;
  hog: number[];
  edge: number[];
  sil: number[];
}

export interface WeaponTalentFeatureTemplate {
  id: string;
  file: string;
  isPerfect?: boolean;
  aspectRatio: number;
  lrAsym?: number;
  centerFill?: number;
  hog: number[];
  edge: number[];
  sil: number[];
}

export interface IconFeatureModel {
  version: string;
  brands: BrandFeatureTemplate[];
  gearsets: GearSetFeatureTemplate[];
  exotics: ExoticFeatureTemplate[];
  weapons: WeaponFeatureTemplate[];
  talents?: GearTalentFeatureTemplate[];
  weaponTalents?: WeaponTalentFeatureTemplate[];
}

export interface SlotVisualDebugInfo {
  slot: GearSlot | 'primary' | 'secondary' | 'sidearm';
  rarity?: GearRarity;
  core?: CoreAttributeType;
  matchedId: string;
  matchedLabelJa: string;
  matchedLabelEn: string;
  localConfidence: number;
  escalatedToGemini: boolean;
  tileCropDataUrl?: string;
  featureCropDataUrl?: string; // Right-top logo, green-enhanced watermark, or exotic talent
  featureLabel?: string;
  talentCropDataUrl?: string;
  matchedTalentId?: string | null;
  matchedTalentLabelJa?: string;
  matchedTalentLabelEn?: string;
  talentConfidence?: number;
  candidates: SlotCandidateOption[];
}

export interface OverviewVisualAnalysisResult {
  anchor: DetectedGridAnchor;
  draft: RawNormalizedBuildDraft;
  slotDebug: SlotVisualDebugInfo[];
  escalatedSlots: (GearSlot | 'primary' | 'secondary' | 'sidearm')[];
  localResolvedCount: number;
  geminiEscalatedCount: number;
  usedGeminiFallback: boolean;
  /** Detected / applied in-game colorblind palette */
  colorblind: ColorblindPaletteDetection;
  /** Slots whose rarity was decided by shape-first cross-rarity matching instead of tile color */
  crossRarityResolvedSlots: GearSlot[];
  warning?: string;
}

let cachedModel: IconFeatureModel | null = null;
let modelCacheVersion = 0;

export function invalidateIconFeatureModelCache(): void {
  cachedModel = null;
  modelCacheVersion++;
}

export async function loadIconFeatureModel(): Promise<IconFeatureModel> {
  if (cachedModel) return cachedModel;
  const suffix = modelCacheVersion > 0 ? `?v=${modelCacheVersion}` : '';
  const res = await fetch(`/models/icon-model.json${suffix}`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Failed to load /models/icon-model.json (${res.status})`);
  cachedModel = (await res.json()) as IconFeatureModel;
  return cachedModel;
}

/* =========================================================
 * Pure Pixel / Feature Extraction & Matching Kernels
 * ========================================================= */

export function rgbaSubCrop(
  rgba: Uint8ClampedArray | Uint8Array,
  imgW: number,
  imgH: number,
  x: number,
  y: number,
  w: number,
  h: number
): { rgba: Uint8ClampedArray; w: number; h: number } {
  const cx = Math.max(0, Math.min(imgW - 1, Math.round(x)));
  const cy = Math.max(0, Math.min(imgH - 1, Math.round(y)));
  const cw = Math.max(1, Math.min(imgW - cx, Math.round(w)));
  const ch = Math.max(1, Math.min(imgH - cy, Math.round(h)));
  const out = new Uint8ClampedArray(cw * ch * 4);
  for (let row = 0; row < ch; row++) {
    const srcOff = ((cy + row) * imgW + cx) * 4;
    out.set(rgba.subarray(srcOff, srcOff + cw * 4), row * cw * 4);
  }
  return { rgba: out, w: cw, h: ch };
}

/**
 * Green-chroma isolation (g - 0.95*r) + contrast/brightness stretching for Gear Set watermarks.
 * Strongly suppresses neutral gray/white 3D armor silhouettes while amplifying emerald watermarks!
 */
export function extractGreenWatermarkGray(
  rgba: Uint8ClampedArray | Uint8Array,
  w: number,
  h: number
): { gray: Float32Array; enhancedRgba: Uint8ClampedArray } {
  const raw = new Float32Array(w * h);
  let minV = 255;
  let maxV = 0;

  for (let i = 0; i < w * h; i++) {
    const r = rgba[i * 4];
    const g = rgba[i * 4 + 1];
    // Pure green chroma excess: neutral armor (r≈g) collapses near 0, emerald watermark stays high!
    const val = Math.max(0, g - r * 0.95);
    raw[i] = val;
    if (val < minV) minV = val;
    if (val > maxV) maxV = val;
  }

  const span = Math.max(10, maxV - minV);
  const gray = new Float32Array(w * h);
  const enhancedRgba = new Uint8ClampedArray(w * h * 4);

  for (let i = 0; i < w * h; i++) {
    const norm = Math.max(0, Math.min(1, (raw[i] - minV) / span));
    const boosted = Math.pow(norm, 0.82);
    gray[i] = boosted;
    const c = Math.round(boosted * 255);
    enhancedRgba[i * 4] = Math.round(c * 0.18);
    enhancedRgba[i * 4 + 1] = c;
    enhancedRgba[i * 4 + 2] = Math.round(c * 0.68);
    enhancedRgba[i * 4 + 3] = 255;
  }

  return { gray, enhancedRgba };
}

/**
 * Hue-agnostic watermark isolation for Colorblind Modes.
 * Projects each pixel's chroma vector (rgb - luminance) onto the tile's dominant tint direction,
 * so Gear Set watermarks are isolated whether the tile is emerald, cyan, teal, sky-blue or violet.
 * Neutral gray/white 3D armor silhouettes (zero chroma) collapse to ~0.
 */
export function extractDominantChromaWatermarkGray(
  rgba: Uint8ClampedArray | Uint8Array,
  w: number,
  h: number
): { gray: Float32Array; enhancedRgba: Uint8ClampedArray } {
  const n = w * h;
  let tr = 0;
  let tg = 0;
  let tb = 0;
  for (let i = 0; i < n; i++) {
    const r = rgba[i * 4];
    const g = rgba[i * 4 + 1];
    const b = rgba[i * 4 + 2];
    const l = 0.299 * r + 0.587 * g + 0.114 * b;
    tr += r - l;
    tg += g - l;
    tb += b - l;
  }
  let norm = Math.hypot(tr, tg, tb);
  if (norm < 1e-3) {
    tr = -0.5;
    tg = 1;
    tb = 0.3;
    norm = Math.hypot(tr, tg, tb);
  }
  const ux = tr / norm;
  const uy = tg / norm;
  const uz = tb / norm;

  const raw = new Float32Array(n);
  let minV = Infinity;
  let maxV = -Infinity;
  for (let i = 0; i < n; i++) {
    const r = rgba[i * 4];
    const g = rgba[i * 4 + 1];
    const b = rgba[i * 4 + 2];
    const l = 0.299 * r + 0.587 * g + 0.114 * b;
    const proj = (r - l) * ux + (g - l) * uy + (b - l) * uz;
    // Brighter tinted watermark strokes = high projection AND high luminance
    const val = Math.max(0, proj) * (0.55 + 0.45 * (l / 255));
    raw[i] = val;
    if (val < minV) minV = val;
    if (val > maxV) maxV = val;
  }

  const span = Math.max(6, maxV - minV);
  const gray = new Float32Array(n);
  const enhancedRgba = new Uint8ClampedArray(n * 4);
  for (let i = 0; i < n; i++) {
    const v = Math.pow(Math.max(0, Math.min(1, (raw[i] - minV) / span)), 0.82);
    gray[i] = v;
    const c = Math.round(v * 255);
    enhancedRgba[i * 4] = Math.round(c * 0.3);
    enhancedRgba[i * 4 + 1] = Math.round(c * 0.85);
    enhancedRgba[i * 4 + 2] = c;
    enhancedRgba[i * 4 + 3] = 255;
  }
  return { gray, enhancedRgba };
}

function resampleTo32(src: Float32Array, sw: number, sh: number): Float32Array {
  const out = new Float32Array(32 * 32);
  for (let y = 0; y < 32; y++) {
    const sy = Math.min(sh - 1, Math.floor(((y + 0.5) * sh) / 32));
    for (let x = 0; x < 32; x++) {
      const sx = Math.min(sw - 1, Math.floor(((x + 0.5) * sw) / 32));
      out[y * 32 + x] = src[sy * sw + sx];
    }
  }
  return out;
}

function rgbaToNormalizedGray(rgba: Uint8ClampedArray | Uint8Array, w: number, h: number): Float32Array {
  const raw = new Float32Array(w * h);
  let minV = 1;
  let maxV = 0;
  for (let i = 0; i < w * h; i++) {
    const lum = (0.299 * rgba[i * 4] + 0.587 * rgba[i * 4 + 1] + 0.114 * rgba[i * 4 + 2]) / 255;
    raw[i] = lum;
    if (lum < minV) minV = lum;
    if (lum > maxV) maxV = lum;
  }
  const span = Math.max(0.08, maxV - minV);
  for (let i = 0; i < raw.length; i++) {
    raw[i] = (raw[i] - minV) / span;
  }
  return raw;
}

/**
 * Match Brand emblem from an EXACT tile crop using:
 *  - Local-mean background subtraction (strips golden tile gradient/border)
 *  - Dual-window search (top-right logo + center-right background watermark) with +-px sliding offsets
 *  - Aspect-preserving letterboxing + zero-mean Pearson correlation (eliminates hubness bias!)
 *  - similarLogoGroup differential scoring + honest Top-3 candidates for 1-click correction
 * Strictly ignores 3D armor silhouettes on the left side.
 */
export function matchBrandLogoFromCrop(
  tileRgba: Uint8ClampedArray | Uint8Array,
  tileW: number,
  tileH: number,
  model: IconFeatureModel,
  detectedCore?: { core: CoreAttributeType; confidence: number }
): {
  bestId: string;
  confidence: number;
  topRanked: { id: string; score: number }[];
  similarLogoCandidates: SlotCandidateOption[];
  featureRgba: Uint8ClampedArray;
  featureW: number;
  featureH: number;
} {
  const tr = layoutConfig.tileSubRegions.brandLogoTopRight;
  const candidateWindows = [
    // Primary: Top-right brand logo region (inside exact tile)
    {
      x: Math.round(tileW * tr.x),
      y: Math.round(tileH * tr.y),
      w: Math.max(10, Math.round(tileW * tr.w)),
      h: Math.max(10, Math.round(tileH * tr.h)),
      weight: 1.0,
    },
    // Secondary: Wider right-half / background watermark region (in case logo is centered/large)
    {
      x: Math.round(tileW * 0.48),
      y: Math.round(tileH * 0.14),
      w: Math.max(12, Math.round(tileW * 0.46)),
      h: Math.max(12, Math.round(tileH * 0.62)),
      weight: 0.96,
    },
  ];

  const maxOff = layoutConfig.slidingSearch.maxOffsetPx;
  const step = layoutConfig.slidingSearch.stepPx;
  const bestScoreByBrand = new Map<string, number>();

  let bestFeatureGray: Float32Array | null = null;
  let bestFeatureW = candidateWindows[0].w;
  let bestFeatureH = candidateWindows[0].h;
  let bestOverallScore = -2;

  for (const win of candidateWindows) {
    for (let dy = -maxOff; dy <= maxOff; dy += step) {
      for (let dx = -maxOff; dx <= maxOff; dx += step) {
        const crop = rgbaSubCrop(tileRgba, tileW, tileH, win.x + dx, win.y + dy, win.w, win.h);
        const rawGray = rgbaToNormalizedGray(crop.rgba, crop.w, crop.h);
        const bgSub = subtractLocalBackground(rawGray, crop.w, crop.h, Math.max(3, Math.round(Math.min(crop.w, crop.h) * 0.22)));
        const { gray32, aspectRatio } = letterboxResample32(bgSub, crop.w, crop.h, true);
        const hog = computeSobelHog32(gray32);
        const edge = computeEdgeMap16(gray32);
        const sil = computeSilhouette16(gray32);
        const center = computeCenterCutout12FromGray(gray32);

        for (const tpl of model.brands) {
          const hogSim = pearsonSimilarity(hog, tpl.hog);
          const edgeSim = pearsonSimilarity(edge, tpl.edge);
          const silSim = tpl.sil ? pearsonSimilarity(sil, tpl.sil) : 0;
          const centerSim = pearsonSimilarity(center, tpl.centerMask);
          // Mild aspect-ratio agreement bonus (prevents 1.68:1 Grupo matching 1:1 square icons)
          const arRatio = Math.min(aspectRatio, tpl.aspectRatio) / Math.max(aspectRatio, tpl.aspectRatio, 0.1);
          const arBonus = (arRatio - 0.72) * 0.12;
          // Gentle default-core tie-breaker (+0.03 only, never overrides a clear recalibrated logo!)
          const coreBonus =
            detectedCore &&
            detectedCore.confidence >= 0.6 &&
            tpl.defaultCore === detectedCore.core
              ? 0.03
              : 0;

          const combined =
            (hogSim * 0.42 + edgeSim * 0.24 + silSim * 0.24 + centerSim * 0.1 + arBonus) *
              win.weight +
            coreBonus;

          const prev = bestScoreByBrand.get(tpl.id) ?? -2;
          if (combined > prev) bestScoreByBrand.set(tpl.id, combined);
          if (combined > bestOverallScore) {
            bestOverallScore = combined;
            bestFeatureGray = bgSub;
            bestFeatureW = crop.w;
            bestFeatureH = crop.h;
          }
        }
      }
    }
  }

  // Render debug preview of the extracted background-subtracted logo
  const featureRgba = new Uint8ClampedArray(bestFeatureW * bestFeatureH * 4);
  if (bestFeatureGray) {
    for (let i = 0; i < bestFeatureW * bestFeatureH; i++) {
      const c = Math.round(Math.max(0, Math.min(1, bestFeatureGray[i])) * 255);
      featureRgba[i * 4] = c;
      featureRgba[i * 4 + 1] = Math.round(c * 0.9);
      featureRgba[i * 4 + 2] = Math.round(c * 0.55);
      featureRgba[i * 4 + 3] = 255;
    }
  }

  const ranked = [...bestScoreByBrand.entries()]
    .map(([id, score]) => ({ id, score }))
    .sort((a, b) => b.score - a.score);

  const top = ranked[0] ?? { id: '', score: 0 };
  const second = ranked[1] ?? { id: '', score: 0 };
  const margin = Math.max(0, top.score - second.score);

  // Build 1-click candidates: similarLogoGroup peers + top alternative visual matches
  const similarLogoCandidates: SlotCandidateOption[] = [];
  let chosenId = top.id;
  let closeSimilarPenalty = 0;

  const peers = findSimilarLogoPeers(top.id);
  if (peers.length > 0 && bestFeatureGray) {
    const { gray32 } = letterboxResample32(bestFeatureGray, bestFeatureW, bestFeatureH, true);
    const edge = computeEdgeMap16(gray32);
    const center = computeCenterCutout12FromGray(gray32);
    const groupIds = [top.id, ...peers.map((p) => p.id)];
    const diffScores = groupIds.map((gid) => {
      const tpl = model.brands.find((b) => b.id === gid);
      if (!tpl) return { id: gid, diffScore: -2 };
      const cSim = pearsonSimilarity(center, tpl.centerMask);
      const eSim = pearsonSimilarity(edge, tpl.edge);
      const base = bestScoreByBrand.get(gid) ?? 0;
      return { id: gid, diffScore: base * 0.5 + cSim * 0.3 + eSim * 0.2 };
    });
    diffScores.sort((a, b) => b.diffScore - a.diffScore);
    chosenId = diffScores[0]?.id ?? top.id;
    const gap = (diffScores[0]?.diffScore ?? 0) - (diffScores[1]?.diffScore ?? 0);
    if (gap < 0.06) closeSimilarPenalty = 0.08;

    for (const peer of findSimilarLogoPeers(chosenId)) {
      similarLogoCandidates.push({
        labelJa: peer.name_ja,
        labelEn: peer.name_en,
        rarity: 'brand',
        itemId: peer.id,
        confidence: Number(Math.max(0.35, Math.min(0.85, 0.35 + (bestScoreByBrand.get(peer.id) ?? 0) * 0.65)).toFixed(3)),
        reason: 'similar_logo',
      });
    }
  }

  // Always attach top visual runner-ups (up to 2) so users can 1-click switch if local visual was ambiguous
  for (const alt of ranked.slice(0, 4)) {
    if (alt.id === chosenId) continue;
    if (similarLogoCandidates.some((c) => c.itemId === alt.id)) continue;
    if (similarLogoCandidates.length >= 3) break;
    const brDef = BRANDS.find((b) => b.id === alt.id);
    if (!brDef) continue;
    similarLogoCandidates.push({
      labelJa: brDef.nameJa,
      labelEn: brDef.nameEn,
      rarity: 'brand',
      itemId: brDef.id,
      confidence: Number(Math.max(0.2, Math.min(0.85, 0.3 + alt.score * 0.65)).toFixed(3)),
      reason: 'ambiguous',
    });
  }

  // Honest confidence calibration from zero-mean Pearson correlation + Top-1/Top-2 separation
  const calibratedConf = Math.min(
    0.96,
    Math.max(0.15, 0.18 + top.score * 0.78 + Math.min(0.14, margin * 1.2) - closeSimilarPenalty)
  );

  return {
    bestId: chosenId,
    confidence: Number(calibratedConf.toFixed(3)),
    topRanked: ranked.slice(0, 5),
    similarLogoCandidates,
    featureRgba,
    featureW: bestFeatureW,
    featureH: bestFeatureH,
  };
}

/**
 * Subtract smooth vertical emerald tile gradient using per-row median baseline.
 * Preserves 100% of solid large watermark interiors (like Core Strength's thick crescent)
 * while erasing both the emerald background gradient AND neutral 3D armor pixels (which fall below baseline -> 0)!
 */
function subtractVerticalEmeraldBaseline(
  gray: Float32Array,
  w: number,
  h: number
): Float32Array {
  // Compute robust row baseline (45th percentile of non-zero pixels per row), then fit linear trend y -> a + b*y
  const rowBases = new Float32Array(h);
  const tmp = new Float32Array(w);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) tmp[x] = gray[y * w + x];
    tmp.sort();
    // 45th percentile sits right on the dark emerald tile background (above neutral armor, below bright watermark)
    rowBases[y] = tmp[Math.floor(w * 0.45)];
  }

  // Linear regression on rowBases vs y for smooth noise-free vertical gradient estimate
  let sumY = 0;
  let sumB = 0;
  let sumYY = 0;
  let sumYB = 0;
  for (let y = 0; y < h; y++) {
    sumY += y;
    sumB += rowBases[y];
    sumYY += y * y;
    sumYB += y * rowBases[y];
  }
  const denom = h * sumYY - sumY * sumY || 1;
  const slope = (h * sumYB - sumY * sumB) / denom;
  const intercept = (sumB - slope * sumY) / Math.max(1, h);

  const out = new Float32Array(w * h);
  let maxVal = 0;
  for (let y = 0; y < h; y++) {
    const base = intercept + slope * y;
    for (let x = 0; x < w; x++) {
      const v = Math.max(0, gray[y * w + x] - base);
      out[y * w + x] = v;
      if (v > maxVal) maxVal = v;
    }
  }
  const scale = Math.max(0.04, maxVal);
  for (let i = 0; i < out.length; i++) {
    out[i] = Math.min(1, out[i] / scale);
  }
  return out;
}

/**
 * Match Green GearSet emblem/watermark using:
 *  - Dual-window search: unobstructed top-right gearset emblem + center-right watermark
 *    (avoids left-side 3D armor silhouette occluding asymmetric icons like Core Strength!)
 *  - Green-chroma isolation (g - 0.95*r) + vertical emerald baseline subtraction
 *    (preserves solid interiors while erasing both tile gradient & neutral 3D armor!)
 *  - Zero-mean Pearson correlation + left-right asymmetry & center-fill discrimination
 *    (cleanly separates Core Strength from symmetric hollow-center Ongoing Directive!)
 */
export function matchGearSetWatermarkFromCrop(
  tileRgba: Uint8ClampedArray | Uint8Array,
  tileW: number,
  tileH: number,
  model: IconFeatureModel,
  paletteMode: ResolvedColorblindMode = 'default'
): {
  bestId: string;
  confidence: number;
  topRanked: { id: string; score: number }[];
  enhancedRgba: Uint8ClampedArray;
  enhancedW: number;
  enhancedH: number;
} {
  const tr = layoutConfig.tileSubRegions.brandLogoTopRight;
  const candidateWindows = [
    // Primary: Unobstructed top-right GearSet emblem
    {
      x: Math.round(tileW * tr.x),
      y: Math.round(tileH * tr.y),
      w: Math.max(10, Math.round(tileW * tr.w)),
      h: Math.max(10, Math.round(tileH * tr.h)),
      weight: 1.0,
    },
    // Secondary: Center-right background watermark (avoids left-side 3D armor thumbnail)
    {
      x: Math.round(tileW * 0.24),
      y: Math.round(tileH * 0.12),
      w: Math.max(12, Math.round(tileW * 0.64)),
      h: Math.max(12, Math.round(tileH * 0.74)),
      weight: 0.99,
    },
  ];

  const maxOff = layoutConfig.slidingSearch.maxOffsetPx;
  const step = layoutConfig.slidingSearch.stepPx;
  const bestScoreByGs = new Map<string, number>();

  let bestEnhancedRgba: Uint8ClampedArray | null = null;
  let bestEnhancedW = candidateWindows[0].w;
  let bestEnhancedH = candidateWindows[0].h;
  let bestOverallScore = -2;

  for (const win of candidateWindows) {
    for (let dy = -maxOff; dy <= maxOff; dy += step) {
      for (let dx = -maxOff; dx <= maxOff; dx += step) {
        const crop = rgbaSubCrop(tileRgba, tileW, tileH, win.x + dx, win.y + dy, win.w, win.h);
        const { gray } =
          paletteMode === 'default'
            ? extractGreenWatermarkGray(crop.rgba, crop.w, crop.h)
            : extractDominantChromaWatermarkGray(crop.rgba, crop.w, crop.h);
        const bgSub = subtractVerticalEmeraldBaseline(gray, crop.w, crop.h);
        const { gray32 } = letterboxResample32(bgSub, crop.w, crop.h, true);
        const hog = computeSobelHog32(gray32);
        const edge = computeEdgeMap16(gray32);
        const sil = computeSilhouette16(gray32);
        const lrAsym = computeLrAsymmetry32(gray32);
        const centerFill = computeCenterFill32(gray32);

        for (const tpl of model.gearsets) {
          const hogSim = pearsonSimilarity(hog, tpl.hog);
          const edgeSim = pearsonSimilarity(edge, tpl.alphaEdge);
          const silSim = tpl.sil ? pearsonSimilarity(sil, tpl.sil) : 0;
          const asymPenalty =
            tpl.lrAsym !== undefined ? Math.abs(lrAsym - tpl.lrAsym) * 0.22 : 0;
          const centerPenalty =
            tpl.centerFill !== undefined ? Math.abs(centerFill - tpl.centerFill) * 0.14 : 0;

          const score =
            (hogSim * 0.38 + edgeSim * 0.26 + silSim * 0.36 - asymPenalty - centerPenalty) *
            win.weight;
          const prev = bestScoreByGs.get(tpl.id) ?? -2;
          if (score > prev) bestScoreByGs.set(tpl.id, score);
          if (score > bestOverallScore) {
            bestOverallScore = score;
            const vis = new Uint8ClampedArray(crop.w * crop.h * 4);
            for (let i = 0; i < crop.w * crop.h; i++) {
              const c = Math.round(bgSub[i] * 255);
              vis[i * 4] = Math.round(c * 0.2);
              vis[i * 4 + 1] = c;
              vis[i * 4 + 2] = Math.round(c * 0.7);
              vis[i * 4 + 3] = 255;
            }
            bestEnhancedRgba = vis;
            bestEnhancedW = crop.w;
            bestEnhancedH = crop.h;
          }
        }
      }
    }
  }

  const ranked = [...bestScoreByGs.entries()]
    .map(([id, score]) => ({ id, score }))
    .sort((a, b) => b.score - a.score);
  const top = ranked[0] ?? { id: '', score: 0 };
  const second = ranked[1] ?? { id: '', score: 0 };
  const margin = Math.max(0, top.score - second.score);
  const conf = Math.min(
    0.95,
    Math.max(0.15, 0.18 + top.score * 0.78 + Math.min(0.14, margin * 1.2))
  );

  const fallbackCrop = rgbaSubCrop(
    tileRgba,
    tileW,
    tileH,
    candidateWindows[0].x,
    candidateWindows[0].y,
    candidateWindows[0].w,
    candidateWindows[0].h
  );
  const enhancedRgba =
    bestEnhancedRgba ??
    (paletteMode === 'default'
      ? extractGreenWatermarkGray(fallbackCrop.rgba, fallbackCrop.w, fallbackCrop.h).enhancedRgba
      : extractDominantChromaWatermarkGray(fallbackCrop.rgba, fallbackCrop.w, fallbackCrop.h)
          .enhancedRgba);

  return {
    bestId: top.id,
    confidence: Number(conf.toFixed(3)),
    topRanked: ranked.slice(0, 5),
    enhancedRgba,
    enhancedW: bestEnhancedRgba ? bestEnhancedW : fallbackCrop.w,
    enhancedH: bestEnhancedRgba ? bestEnhancedH : fallbackCrop.h,
  };
}

/**
 * Multi-slot majority consensus for green Gear Set tiles:
 * If other green slots resolved a Gear Set with high confidence, boost ambiguous green slots
 * (including Striker vs Heartbreaker, Foundry vs True Patriot) toward the consensus set ID.
 */
export function applyGearSetMajorityConsensus(
  greenResults: {
    slot: GearSlot;
    bestId: string;
    confidence: number;
    topRanked: { id: string; score: number }[];
  }[]
): void {
  if (greenResults.length < 2) return;

  const votes = new Map<string, number>();
  for (const r of greenResults) {
    if (!r.bestId) continue;
    const weight = r.confidence >= 0.72 ? 2.0 : r.confidence >= 0.55 ? 1.0 : 0.4;
    votes.set(r.bestId, (votes.get(r.bestId) ?? 0) + weight);
  }
  const topVote = [...votes.entries()].sort((a, b) => b[1] - a[1])[0];
  if (!topVote || topVote[1] < 2.0) return;

  const consensusId = topVote[0];
  for (const r of greenResults) {
    if (r.bestId === consensusId) {
      r.confidence = Number(Math.min(0.95, r.confidence + 0.08).toFixed(3));
      continue;
    }
    // If this slot is ambiguous and consensusId is in its top-4 or similarGearSetGroup, adopt consensus!
    const inTop = r.topRanked.some((t) => t.id === consensusId);
    const isSimilarPeer = findSimilarGearSetPeers(r.bestId).some((p) => p.id === consensusId);
    if (r.confidence < 0.75 && (inTop || isSimilarPeer)) {
      r.bestId = consensusId;
      r.confidence = Number(Math.max(r.confidence, 0.74).toFixed(3));
    }
  }
}

/**
 * Match Exotic Armor (red/coral border) using:
 *  1. Strict slot filter (only the 5-7 exotics belonging to this exact slot!)
 *  2. White Exotic Talent Icon extraction on right/bottom-right of tile (suppressing coral-red backdrop
 *     via min-channel white isolation `min(r, g, b)` + vertical baseline subtraction!)
 *  3. Zero-mean Pearson correlation (HOG + Edge + Silhouette + symmetry/centerFill) against the
 *     pre-trained white exotic talent icon templates (`public/icons/exotics/*.png`)
 *  4. Immutable Fixed-Core Consistency Rule (Exotic armor cores in Division 2 cannot be recalibrated!
 *     e.g., Blacklister = RED core vs Sawyer's Kneepads = BLUE core)
 *  5. Top-3 slot-matching candidates + `sameModelGroup` peers on Mask for 1-click correction
 */
export function matchExoticSlotFromCrop(
  slot: GearSlot,
  tileRgba: Uint8ClampedArray | Uint8Array,
  tileW: number,
  tileH: number,
  avgBorderRgb: [number, number, number],
  model: IconFeatureModel,
  detectedCore?: { core: CoreAttributeType; confidence: number }
): {
  bestId: string;
  confidence: number;
  topRanked: { id: string; score: number }[];
  sameModelCandidates: SlotCandidateOption[];
  cropRgba: Uint8ClampedArray;
  cropW: number;
  cropH: number;
} {
  void avgBorderRgb;
  const slotExotics = model.exotics.filter((e) => e.slot === slot);

  // Exotic talent icon sits on bottom-right or right side of the red tile
  const candidateWindows = [
    {
      x: Math.round(tileW * 0.58),
      y: Math.round(tileH * 0.44),
      w: Math.max(10, Math.round(tileW * 0.38)),
      h: Math.max(10, Math.round(tileH * 0.50)),
      weight: 1.0,
    },
    {
      x: Math.round(tileW * 0.58),
      y: Math.round(tileH * 0.10),
      w: Math.max(10, Math.round(tileW * 0.38)),
      h: Math.max(10, Math.round(tileH * 0.48)),
      weight: 0.96,
    },
  ];

  // Isolate bright white/neutral talent icon pixels against dark coral-red exotic tile background:
  // On coral-red tiles, R is high while G and B are low; on WHITE talent icons, R, G, and B are ALL high!
  // So min(G, B) cleanly suppresses coral-red backgrounds and isolates white exotic talent glyphs!
  const extractWhiteIconGray = (rgba: Uint8ClampedArray, w: number, h: number): Float32Array => {
    const raw = new Float32Array(w * h);
    let minV = 255;
    let maxV = 0;
    for (let i = 0; i < w * h; i++) {
      const val = Math.min(rgba[i * 4 + 1], rgba[i * 4 + 2]);
      raw[i] = val;
      if (val < minV) minV = val;
      if (val > maxV) maxV = val;
    }
    const span = Math.max(12, maxV - minV);
    for (let i = 0; i < raw.length; i++) {
      raw[i] = Math.max(0, Math.min(1, (raw[i] - minV) / span));
    }
    return subtractVerticalEmeraldBaseline(raw, w, h);
  };

  const maxOff = layoutConfig.slidingSearch.maxOffsetPx;
  const step = layoutConfig.slidingSearch.stepPx;
  const bestScoreByExotic = new Map<string, number>();

  let bestFeatureGray: Float32Array | null = null;
  let bestFeatureW = candidateWindows[0].w;
  let bestFeatureH = candidateWindows[0].h;
  let bestOverallScore = -2;

  for (const win of candidateWindows) {
    for (let dy = -maxOff; dy <= maxOff; dy += step) {
      for (let dx = -maxOff; dx <= maxOff; dx += step) {
        const crop = rgbaSubCrop(tileRgba, tileW, tileH, win.x + dx, win.y + dy, win.w, win.h);
        const whiteIcon = extractWhiteIconGray(crop.rgba, crop.w, crop.h);
        const { gray32 } = letterboxResample32(whiteIcon, crop.w, crop.h, true);
        const hog = computeSobelHog32(gray32);
        const edge = computeEdgeMap16(gray32);
        const sil = computeSilhouette16(gray32);
        const lrAsym = computeLrAsymmetry32(gray32);
        const centerFill = computeCenterFill32(gray32);

        for (const tpl of slotExotics) {
          const hogSim = pearsonSimilarity(hog, tpl.hog);
          const edgeSim = tpl.edge ? pearsonSimilarity(edge, tpl.edge) : 0;
          const silSim = tpl.sil ? pearsonSimilarity(sil, tpl.sil) : 0;
          const asymPenalty =
            tpl.lrAsym !== undefined ? Math.abs(lrAsym - tpl.lrAsym) * 0.14 : 0;
          const centerPenalty =
            tpl.centerFill !== undefined ? Math.abs(centerFill - tpl.centerFill) * 0.1 : 0;

          // Immutable Fixed-Core Consistency Rule (Exotic armor cores cannot be recalibrated!)
          let coreAdjust = 0;
          if (detectedCore && detectedCore.confidence >= 0.55 && tpl.defaultCore && !tpl.allThreeCores) {
            coreAdjust = detectedCore.core === tpl.defaultCore ? 0.16 : -0.24;
          }

          const score =
            (hogSim * 0.38 + edgeSim * 0.26 + silSim * 0.36 - asymPenalty - centerPenalty) *
              win.weight +
            coreAdjust;

          const prev = bestScoreByExotic.get(tpl.id) ?? -2;
          if (score > prev) bestScoreByExotic.set(tpl.id, score);
          if (score > bestOverallScore) {
            bestOverallScore = score;
            bestFeatureGray = whiteIcon;
            bestFeatureW = crop.w;
            bestFeatureH = crop.h;
          }
        }
      }
    }
  }

  const ranked = [...bestScoreByExotic.entries()]
    .map(([id, score]) => ({ id, score }))
    .sort((a, b) => b.score - a.score);

  const top = ranked[0] ?? { id: '', score: 0 };
  const second = ranked[1] ?? { id: '', score: 0 };
  const margin = Math.max(0, top.score - second.score);
  const confidence = Math.min(
    0.96,
    Math.max(0.18, 0.18 + top.score * 0.75 + Math.min(0.14, margin * 1.2))
  );

  // Render debug preview of isolated white exotic talent icon
  const cropRgba = new Uint8ClampedArray(bestFeatureW * bestFeatureH * 4);
  if (bestFeatureGray) {
    for (let i = 0; i < bestFeatureW * bestFeatureH; i++) {
      const c = Math.round(bestFeatureGray[i] * 255);
      cropRgba[i * 4] = c;
      cropRgba[i * 4 + 1] = Math.round(c * 0.62);
      cropRgba[i * 4 + 2] = Math.round(c * 0.45);
      cropRgba[i * 4 + 3] = 255;
    }
  }

  // Expose sameModelGroup peers (on mask) + top slot-matching exotic alternatives (all 6 slots!)
  const sameModelCandidates: SlotCandidateOption[] = [];
  if (slot === 'mask' && top.id) {
    for (const peer of findSameModelPeers(top.id, 'exotic')) {
      sameModelCandidates.push({
        labelJa: peer.name_ja,
        labelEn: peer.name_en,
        rarity: 'exotic',
        itemId: peer.id,
        confidence: Number(
          Math.max(0.35, Math.min(0.85, 0.25 + (bestScoreByExotic.get(peer.id) ?? 0) * 0.7)).toFixed(3)
        ),
        reason: 'same_model',
      });
    }
  }
  for (const alt of ranked.slice(0, 4)) {
    if (alt.id === top.id || sameModelCandidates.some((c) => c.itemId === alt.id)) continue;
    if (sameModelCandidates.length >= 3) break;
    const exDef = EXOTIC_GEARS.find((e) => e.id === alt.id);
    if (!exDef) continue;
    sameModelCandidates.push({
      labelJa: exDef.nameJa,
      labelEn: exDef.nameEn,
      rarity: 'exotic',
      itemId: exDef.id,
      confidence: Number(Math.max(0.2, Math.min(0.85, 0.22 + alt.score * 0.7)).toFixed(3)),
      reason: 'ambiguous',
    });
  }

  return {
    bestId: top.id,
    confidence: Number(confidence.toFixed(3)),
    topRanked: ranked.slice(0, 5),
    sameModelCandidates,
    cropRgba,
    cropW: bestFeatureW,
    cropH: bestFeatureH,
  };
}

/**
 * Match Chest / Backpack Gear Talent icon (bottom-right of yellow Brand / Named tile)
 * against user-saved transparent PNG templates in `public/icons/talents/` (`model.talents`).
 */
export function matchGearTalentFromCrop(
  slot: 'chest' | 'backpack',
  tileRgba: Uint8ClampedArray | Uint8Array,
  tileW: number,
  tileH: number,
  model: IconFeatureModel
): {
  bestId: string | null;
  confidence: number;
  topRanked: { id: string; score: number }[];
  cropRgba: Uint8ClampedArray;
  cropW: number;
  cropH: number;
} {
  const tr = layoutConfig.tileSubRegions.talentIcon;
  const baseCrop = rgbaSubCrop(
    tileRgba,
    tileW,
    tileH,
    Math.round(tileW * tr.x),
    Math.round(tileH * tr.y),
    Math.max(10, Math.round(tileW * tr.w)),
    Math.max(10, Math.round(tileH * tr.h))
  );

  const slotTalents = (model.talents ?? []).filter((t) => !t.slot || t.slot === slot);
  if (slotTalents.length === 0) {
    return {
      bestId: null,
      confidence: 0,
      topRanked: [],
      cropRgba: baseCrop.rgba,
      cropW: baseCrop.w,
      cropH: baseCrop.h,
    };
  }

  const candidateWindows = [
    {
      x: Math.round(tileW * tr.x),
      y: Math.round(tileH * tr.y),
      w: Math.max(10, Math.round(tileW * tr.w)),
      h: Math.max(10, Math.round(tileH * tr.h)),
      weight: 1.0,
    },
    {
      x: Math.round(tileW * 0.58),
      y: Math.round(tileH * 0.46),
      w: Math.max(10, Math.round(tileW * 0.36)),
      h: Math.max(10, Math.round(tileH * 0.46)),
      weight: 0.96,
    },
  ];

  const maxOff = layoutConfig.slidingSearch.maxOffsetPx;
  const step = layoutConfig.slidingSearch.stepPx;
  const bestScoreByTalent = new Map<string, number>();

  let bestFeatureGray: Float32Array | null = null;
  let bestFeatureW = baseCrop.w;
  let bestFeatureH = baseCrop.h;
  let bestOverallScore = -2;

  for (const win of candidateWindows) {
    for (let dy = -maxOff; dy <= maxOff; dy += step) {
      for (let dx = -maxOff; dx <= maxOff; dx += step) {
        const crop = rgbaSubCrop(tileRgba, tileW, tileH, win.x + dx, win.y + dy, win.w, win.h);
        const rawGray = rgbaToNormalizedGray(crop.rgba, crop.w, crop.h);
        const bgSub = subtractVerticalEmeraldBaseline(rawGray, crop.w, crop.h);
        const { gray32 } = letterboxResample32(bgSub, crop.w, crop.h, true);
        const hog = computeSobelHog32(gray32);
        const edge = computeEdgeMap16(gray32);
        const sil = computeSilhouette16(gray32);
        const lrAsym = computeLrAsymmetry32(gray32);
        const centerFill = computeCenterFill32(gray32);

        for (const tpl of slotTalents) {
          const hogSim = pearsonSimilarity(hog, tpl.hog);
          const edgeSim = pearsonSimilarity(edge, tpl.edge);
          const silSim = pearsonSimilarity(sil, tpl.sil);
          const asymPenalty =
            tpl.lrAsym !== undefined ? Math.abs(lrAsym - tpl.lrAsym) * 0.14 : 0;
          const centerPenalty =
            tpl.centerFill !== undefined ? Math.abs(centerFill - tpl.centerFill) * 0.1 : 0;
          const score =
            (hogSim * 0.38 + edgeSim * 0.26 + silSim * 0.36 - asymPenalty - centerPenalty) *
            win.weight;
          const prev = bestScoreByTalent.get(tpl.id) ?? -2;
          if (score > prev) bestScoreByTalent.set(tpl.id, score);
          if (score > bestOverallScore) {
            bestOverallScore = score;
            bestFeatureGray = bgSub;
            bestFeatureW = crop.w;
            bestFeatureH = crop.h;
          }
        }
      }
    }
  }

  const ranked = [...bestScoreByTalent.entries()]
    .map(([id, score]) => ({ id, score }))
    .sort((a, b) => b.score - a.score);

  const top = ranked[0];
  const second = ranked[1];
  const margin = top ? Math.max(0, top.score - (second?.score ?? 0)) : 0;
  const confidence = top
    ? Math.min(0.96, Math.max(0.15, 0.18 + top.score * 0.78 + Math.min(0.14, margin * 1.2)))
    : 0;

  const cropRgba = new Uint8ClampedArray(bestFeatureW * bestFeatureH * 4);
  if (bestFeatureGray) {
    for (let i = 0; i < bestFeatureW * bestFeatureH; i++) {
      const c = Math.round(bestFeatureGray[i] * 255);
      cropRgba[i * 4] = c;
      cropRgba[i * 4 + 1] = Math.round(c * 0.92);
      cropRgba[i * 4 + 2] = Math.round(c * 0.7);
      cropRgba[i * 4 + 3] = 255;
    }
  } else {
    cropRgba.set(baseCrop.rgba);
  }

  return {
    bestId: top && confidence >= 0.62 ? top.id : null,
    confidence: Number(confidence.toFixed(3)),
    topRanked: ranked.slice(0, 5),
    cropRgba,
    cropW: bestFeatureW,
    cropH: bestFeatureH,
  };
}

/**
 * Match Weapon Talent icon (bottom-right of a weapon tile) against `public/icons/weapon_talents/` (`model.weaponTalents`).
 */
export function matchWeaponTalentFromCrop(
  tileRgba: Uint8ClampedArray | Uint8Array,
  tileW: number,
  tileH: number,
  model: IconFeatureModel
): {
  bestId: string | null;
  confidence: number;
  topRanked: { id: string; score: number }[];
  cropRgba: Uint8ClampedArray;
  cropW: number;
  cropH: number;
} {
  const tr = layoutConfig.tileSubRegions.weaponTalentIcon;
  const baseCrop = rgbaSubCrop(
    tileRgba,
    tileW,
    tileH,
    Math.round(tileW * tr.x),
    Math.round(tileH * tr.y),
    Math.max(10, Math.round(tileW * tr.w)),
    Math.max(10, Math.round(tileH * tr.h))
  );

  const wTalents = model.weaponTalents ?? [];
  if (wTalents.length === 0) {
    return {
      bestId: null,
      confidence: 0,
      topRanked: [],
      cropRgba: baseCrop.rgba,
      cropW: baseCrop.w,
      cropH: baseCrop.h,
    };
  }

  const candidateWindows = [
    {
      x: Math.round(tileW * tr.x),
      y: Math.round(tileH * tr.y),
      w: Math.max(10, Math.round(tileW * tr.w)),
      h: Math.max(10, Math.round(tileH * tr.h)),
      weight: 1.0,
    },
    {
      x: Math.round(tileW * 0.72),
      y: Math.round(tileH * 0.48),
      w: Math.max(10, Math.round(tileW * 0.24)),
      h: Math.max(10, Math.round(tileH * 0.44)),
      weight: 0.96,
    },
  ];

  const maxOff = layoutConfig.slidingSearch.maxOffsetPx;
  const step = layoutConfig.slidingSearch.stepPx;
  const bestScoreByTalent = new Map<string, number>();

  let bestFeatureGray: Float32Array | null = null;
  let bestFeatureW = baseCrop.w;
  let bestFeatureH = baseCrop.h;
  let bestOverallScore = -2;

  for (const win of candidateWindows) {
    for (let dy = -maxOff; dy <= maxOff; dy += step) {
      for (let dx = -maxOff; dx <= maxOff; dx += step) {
        const crop = rgbaSubCrop(tileRgba, tileW, tileH, win.x + dx, win.y + dy, win.w, win.h);
        const rawGray = rgbaToNormalizedGray(crop.rgba, crop.w, crop.h);
        const bgSub = subtractVerticalEmeraldBaseline(rawGray, crop.w, crop.h);
        const { gray32 } = letterboxResample32(bgSub, crop.w, crop.h, true);
        const hog = computeSobelHog32(gray32);
        const edge = computeEdgeMap16(gray32);
        const sil = computeSilhouette16(gray32);
        const lrAsym = computeLrAsymmetry32(gray32);
        const centerFill = computeCenterFill32(gray32);

        for (const tpl of wTalents) {
          const hogSim = pearsonSimilarity(hog, tpl.hog);
          const edgeSim = pearsonSimilarity(edge, tpl.edge);
          const silSim = pearsonSimilarity(sil, tpl.sil);
          const asymPenalty =
            tpl.lrAsym !== undefined ? Math.abs(lrAsym - tpl.lrAsym) * 0.14 : 0;
          const centerPenalty =
            tpl.centerFill !== undefined ? Math.abs(centerFill - tpl.centerFill) * 0.1 : 0;
          const score =
            (hogSim * 0.38 + edgeSim * 0.26 + silSim * 0.36 - asymPenalty - centerPenalty) *
            win.weight;
          const prev = bestScoreByTalent.get(tpl.id) ?? -2;
          if (score > prev) bestScoreByTalent.set(tpl.id, score);
          if (score > bestOverallScore) {
            bestOverallScore = score;
            bestFeatureGray = bgSub;
            bestFeatureW = crop.w;
            bestFeatureH = crop.h;
          }
        }
      }
    }
  }

  const ranked = [...bestScoreByTalent.entries()]
    .map(([id, score]) => ({ id, score }))
    .sort((a, b) => b.score - a.score);

  const top = ranked[0];
  const second = ranked[1];
  const margin = top ? Math.max(0, top.score - (second?.score ?? 0)) : 0;
  const confidence = top
    ? Math.min(0.96, Math.max(0.15, 0.18 + top.score * 0.78 + Math.min(0.14, margin * 1.2)))
    : 0;

  const cropRgba = new Uint8ClampedArray(bestFeatureW * bestFeatureH * 4);
  if (bestFeatureGray) {
    for (let i = 0; i < bestFeatureW * bestFeatureH; i++) {
      const c = Math.round(bestFeatureGray[i] * 255);
      cropRgba[i * 4] = c;
      cropRgba[i * 4 + 1] = Math.round(c * 0.92);
      cropRgba[i * 4 + 2] = Math.round(c * 0.7);
      cropRgba[i * 4 + 3] = 255;
    }
  } else {
    cropRgba.set(baseCrop.rgba);
  }

  return {
    bestId: top && confidence >= 0.62 ? top.id : null,
    confidence: Number(confidence.toFixed(3)),
    topRanked: ranked.slice(0, 5),
    cropRgba,
    cropW: bestFeatureW,
    cropH: bestFeatureH,
  };
}

/**
 * Match logo-less Weapon slot body crop against the 56 pre-trained weapon silhouettes.
 */
export function matchWeaponBodyFromCrop(
  tileRgba: Uint8ClampedArray | Uint8Array,
  tileW: number,
  tileH: number,
  model: IconFeatureModel
): { bestId: string; confidence: number } {
  const region = layoutConfig.tileSubRegions.weaponBody;
  const crop = rgbaSubCrop(
    tileRgba,
    tileW,
    tileH,
    tileW * region.x,
    tileH * region.y,
    tileW * region.w,
    tileH * region.h
  );
  const gray32 = resampleTo32(rgbaToNormalizedGray(crop.rgba, crop.w, crop.h), crop.w, crop.h);
  const hog = computeSobelHog32(gray32);

  const ranked = model.weapons
    .map((tpl) => ({ id: tpl.id, score: cosineSimilarity(hog, tpl.hog) }))
    .sort((a, b) => b.score - a.score);

  const top = ranked[0] ?? { id: '', score: 0 };
  const second = ranked[1] ?? { id: '', score: 0 };
  const margin = Math.max(0, top.score - second.score);
  return {
    bestId: top.id,
    confidence: Number(Math.min(0.92, Math.max(0.2, top.score * 0.78 + margin * 1.5)).toFixed(3)),
  };
}

/**
 * Classify sub-attribute colors (1 slot for green GearSet, 2 slots for yellow Brand/Named).
 */
function detectSubAttributeStats(
  tileRgba: Uint8ClampedArray | Uint8Array,
  tileW: number,
  tileH: number,
  rarity: GearRarity
): StatKey[] {
  if (rarity === 'exotic') return [];
  const count = rarity === 'gearset' ? 1 : 2;
  const region = layoutConfig.tileSubRegions.subAttributesRow;
  const stats: StatKey[] = [];

  for (let i = 0; i < count; i++) {
    const subX = tileW * (region.x + (i * region.w) / count);
    const subW = (tileW * region.w) / count;
    const crop = rgbaSubCrop(
      tileRgba,
      tileW,
      tileH,
      subX,
      tileH * region.y,
      subW,
      tileH * region.h
    );
    const det = detectCoreColorFromRgba(crop.rgba, crop.w, crop.h);
    if (det.confidence < 0.45) continue;
    if (det.core === 'weapon_damage') {
      stats.push(i === 0 ? 'chc' : 'chd');
    } else if (det.core === 'armor') {
      stats.push(i === 0 ? 'armor_regen_flat' : 'hazard_prot');
    } else {
      stats.push(i === 0 ? 'skill_damage' : 'skill_haste');
    }
  }
  return stats;
}

/* =========================================================
 * Browser Canvas Helpers & Comparison Sheet Generator
 * ========================================================= */

function rgbaToDataUrl(rgba: Uint8ClampedArray, w: number, h: number): string {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  const imgData = new ImageData(new Uint8ClampedArray(rgba), w, h);
  ctx.putImageData(imgData, 0, 0);
  return c.toDataURL('image/png');
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${src.slice(0, 64)}`));
    img.src = src;
  });
}

/**
 * Generates a game-accurate comparison sheet PNG for Gemini Vision fallback ONLY when
 * local matching falls below threshold:
 *  - For gearset: renders PNG icons at opacity 0.30 on real Division 2 green tile backdrop!
 *  - For brand: renders named brand logo grid on dark gold tile backdrop.
 *  - For exotic: renders only slot-filtered exotics on coral/red exotic backdrop.
 */
async function buildComparisonSheetDataUrl(
  kind: 'brand' | 'gearset' | 'exotic',
  items: { id: string; label: string; file: string }[]
): Promise<string> {
  const cols = kind === 'exotic' ? Math.min(4, items.length) : 5;
  const rows = Math.max(1, Math.ceil(items.length / cols));
  const cellW = kind === 'gearset' ? 156 : 124;
  const cellH = 98;

  const canvas = document.createElement('canvas');
  canvas.width = cols * cellW;
  canvas.height = rows * cellH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.fillStyle = '#0d1117';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const loaded = await Promise.all(
    items.map(async (item) => {
      try {
        const img = await loadHtmlImage(item.file);
        return { item, img };
      } catch {
        return { item, img: null };
      }
    })
  );

  loaded.forEach(({ item, img }, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = col * cellW;
    const y = row * cellH;

    if (kind === 'gearset') {
      // Left half: crisp high-contrast emblem on dark green; Right half: game-accurate 0.34 watermark preview
      ctx.fillStyle = '#0b2b24';
      ctx.fillRect(x + 4, y + 4, (cellW - 10) / 2, cellH - 22);
      ctx.fillStyle = '#12463a';
      ctx.fillRect(x + 6 + (cellW - 10) / 2, y + 4, (cellW - 10) / 2, cellH - 22);
      ctx.fillStyle = '#14c990';
      ctx.fillRect(x + 4, y + 4, cellW - 8, 4);
    } else if (kind === 'exotic') {
      ctx.fillStyle = '#4a1f16';
      ctx.fillRect(x + 4, y + 4, cellW - 8, cellH - 22);
      ctx.fillStyle = '#f05d38';
      ctx.fillRect(x + 4, y + 4, cellW - 8, 4);
    } else {
      ctx.fillStyle = '#241e12';
      ctx.fillRect(x + 4, y + 4, cellW - 8, cellH - 22);
      ctx.fillStyle = '#d9a441';
      ctx.fillRect(x + 4, y + 4, cellW - 8, 4);
    }

    if (img) {
      if (kind === 'gearset') {
        const halfW = (cellW - 10) / 2;
        const maxDim = 56;
        const scale = Math.min(maxDim / Math.max(1, img.width), maxDim / Math.max(1, img.height));
        const dw = img.width * scale;
        const dh = img.height * scale;
        // Left: crisp white emblem for unambiguous shape recognition
        ctx.save();
        ctx.globalAlpha = 0.96;
        ctx.drawImage(img, x + 4 + (halfW - dw) / 2, y + 12 + (60 - dh) / 2, dw, dh);
        ctx.restore();
        // Right: game-accurate semi-transparent green watermark preview
        ctx.save();
        ctx.globalAlpha = 0.34;
        ctx.drawImage(img, x + 6 + halfW + (halfW - dw) / 2, y + 12 + (60 - dh) / 2, dw, dh);
        ctx.restore();
      } else {
        ctx.save();
        ctx.globalAlpha = 0.96;
        const maxDim = 60;
        const scale = Math.min(maxDim / Math.max(1, img.width), maxDim / Math.max(1, img.height));
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.drawImage(img, x + (cellW - dw) / 2, y + 12 + (60 - dh) / 2, dw, dh);
        ctx.restore();
      }
    }

    ctx.fillStyle = '#f1f5f9';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(item.id.slice(0, 20), x + cellW / 2, y + cellH - 5);
  });

  return canvas.toDataURL('image/png');
}

/* =========================================================
 * Main Browser Entry Point: Local-First 2-Stage Overview Analyzer
 * ========================================================= */

export async function analyzeOverviewScreenshot(params: {
  imageDataUrl: string;
  supplementaryText?: string;
  manualAnchorOverride?: NormalizedRect;
  manualColGapOverride?: number;
  apiKey?: string;
  serverGeminiConfigured?: boolean;
  policy?: LocalFallbackPolicy;
  includeWeapons?: boolean;
  /** In-game Colorblind Mode of the screenshot ('auto' = detect from tile hues) */
  colorblindMode?: ColorblindMode;
}): Promise<OverviewVisualAnalysisResult> {
  const basePolicy = params.policy ?? DEFAULT_LOCAL_FALLBACK_POLICY;
  const [img, model] = await Promise.all([
    loadHtmlImage(params.imageDataUrl),
    loadIconFeatureModel(),
  ]);

  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth || img.width;
  canvas.height = img.naturalHeight || img.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Canvas 2D context unavailable');
  ctx.drawImage(img, 0, 0);
  const fullData = ctx.getImageData(0, 0, canvas.width, canvas.height);

  // Stage 1: Anchor detection + 1-slot-at-a-time full-res cropping (with 12% padding)
  const anchor = detectArmorGridAnchorFromRgba(
    fullData.data,
    canvas.width,
    canvas.height,
    params.manualAnchorOverride,
    params.manualColGapOverride
  );

  // Stage 1.5: Colorblind palette detection (Protanopia / Deuteranopia / Tritanopia)
  const colorblind = detectColorblindPaletteFromRgba(
    fullData.data,
    canvas.width,
    canvas.height,
    anchor.gearSlots,
    params.colorblindMode ?? 'auto'
  );
  const paletteMode = colorblind.mode;
  // Under colorblind palettes, color evidence is weaker -> escalate ambiguous slots a bit more eagerly
  const policy: LocalFallbackPolicy = colorblind.isColorblind
    ? { ...basePolicy, confidenceThreshold: Math.min(0.85, basePolicy.confidenceThreshold + 0.05) }
    : basePolicy;
  const crossRarityResolvedSlots: GearSlot[] = [];

  const gearDraft: Partial<Record<GearSlot, RawDraftGearSlot>> = {};
  const weaponDraft: Partial<Record<'primary' | 'secondary' | 'sidearm', RawDraftWeaponSlot>> = {};
  const slotDebug: SlotVisualDebugInfo[] = [];

  const greenSlotBuffer: {
    slot: GearSlot;
    bestId: string;
    confidence: number;
    topRanked: { id: string; score: number }[];
    core: CoreAttributeType;
    subStats: StatKey[];
    tileCropDataUrl: string;
    featureCropDataUrl: string;
  }[] = [];

  const cropPayloadsForFallback: {
    slot: GearSlot | 'primary' | 'secondary' | 'sidearm';
    rarity: GearRarity | 'weapon';
    cropDataUrl: string;
    featureDataUrl?: string;
    talentCropDataUrl?: string;
  }[] = [];

  // Stage 2: Per-slot LOCAL-FIRST visual analysis
  // IMPORTANT: Use EXACT tile bounds for tile-internal sub-regions (so 12% padding never drags
  // dark gutters or top borders into the top-right logo crop!), and PADDED tile bounds for context/Gemini.
  for (const slot of GEAR_SLOTS_ORDER) {
    const exactPx = toPixelRect(anchor.gearSlots[slot].exact, canvas.width, canvas.height);
    const paddedPx = toPixelRect(anchor.gearSlots[slot].padded, canvas.width, canvas.height);
    const tile = rgbaSubCrop(
      fullData.data,
      canvas.width,
      canvas.height,
      exactPx.x,
      exactPx.y,
      exactPx.w,
      exactPx.h
    );
    const paddedTile = rgbaSubCrop(
      fullData.data,
      canvas.width,
      canvas.height,
      paddedPx.x,
      paddedPx.y,
      paddedPx.w,
      paddedPx.h
    );
    const tileCropDataUrl = rgbaToDataUrl(paddedTile.rgba, paddedTile.w, paddedTile.h);

    const rarityDet = detectTileRarityFromRgba(tile.rgba, tile.w, tile.h, paletteMode);
    const coreRegion = layoutConfig.tileSubRegions.coreIcon;
    const coreCrop = rgbaSubCrop(
      tile.rgba,
      tile.w,
      tile.h,
      tile.w * coreRegion.x,
      tile.h * coreRegion.y,
      tile.w * coreRegion.w,
      tile.h * coreRegion.h
    );
    const coreDet = detectCoreColorFromRgba(coreCrop.rgba, coreCrop.w, coreCrop.h, paletteMode);

    // Shape-first cross-rarity verification: when tile color is ambiguous (colorblind palette,
    // GearSet <-> Prototype color inversion, or low hue margin), compare Gear Set watermark
    // vs Brand logo vs Exotic talent icon shape scores instead of trusting background color alone.
    let effectiveRarity: GearRarity = rarityDet.rarity;
    let inferredPrototypeFromSwap = false;
    if (
      colorblind.isColorblind ||
      rarityDet.prototypeSwapSuspect ||
      (rarityDet.ambiguousColor && rarityDet.confidence < 0.7)
    ) {
      const colorBonus = (r: GearRarity) => {
        if (rarityDet.prototypeSwapSuspect) return 0; // Do NOT trust color when GearSet/Prototype hues invert!
        return r === rarityDet.rarity ? (colorblind.isColorblind ? 0.04 : 0.08) : 0;
      };
      const gsProbe = matchGearSetWatermarkFromCrop(tile.rgba, tile.w, tile.h, model, paletteMode);
      const brProbe = matchBrandLogoFromCrop(tile.rgba, tile.w, tile.h, model, coreDet);
      const hasSlotExotics = model.exotics.some((e) => e.slot === slot);
      const exProbe = hasSlotExotics
        ? matchExoticSlotFromCrop(slot, tile.rgba, tile.w, tile.h, rarityDet.avgBorderRgb, model, coreDet)
        : null;
      const scored: { rarity: GearRarity; score: number }[] = [
        { rarity: 'gearset', score: gsProbe.confidence + colorBonus('gearset') },
        { rarity: 'brand', score: brProbe.confidence + colorBonus('brand') },
      ];
      if (exProbe) scored.push({ rarity: 'exotic', score: exProbe.confidence + colorBonus('exotic') });
      scored.sort((a, b) => b.score - a.score);
      if (scored[0].rarity !== rarityDet.rarity && scored[0].score - (scored[1]?.score ?? 0) >= 0.03) {
        effectiveRarity = scored[0].rarity;
        crossRarityResolvedSlots.push(slot);
      }
      // If tile had a Prototype/inverted-green/purple hue AND resolved to non-exotic Brand or GearSet, mark prototype hint
      if (rarityDet.prototypeSwapSuspect && effectiveRarity !== 'exotic') {
        inferredPrototypeFromSwap = true;
      }
    }

    const subStats = detectSubAttributeStats(tile.rgba, tile.w, tile.h, effectiveRarity);

    if (effectiveRarity === 'gearset') {
      const gsMatch = matchGearSetWatermarkFromCrop(tile.rgba, tile.w, tile.h, model, paletteMode);
      const featureCropDataUrl = rgbaToDataUrl(
        gsMatch.enhancedRgba,
        gsMatch.enhancedW,
        gsMatch.enhancedH
      );
      greenSlotBuffer.push({
        slot,
        bestId: gsMatch.bestId,
        confidence: gsMatch.confidence,
        topRanked: gsMatch.topRanked,
        core: coreDet.core,
        subStats,
        tileCropDataUrl,
        featureCropDataUrl,
      });
    } else if (effectiveRarity === 'exotic') {
      const exMatch = matchExoticSlotFromCrop(
        slot,
        tile.rgba,
        tile.w,
        tile.h,
        rarityDet.avgBorderRgb,
        model,
        coreDet
      );
      const featureCropDataUrl = rgbaToDataUrl(exMatch.cropRgba, exMatch.cropW, exMatch.cropH);
      const def = EXOTIC_GEARS.find((e) => e.id === exMatch.bestId);

      gearDraft[slot] = {
        rarity: 'exotic',
        itemId: exMatch.bestId,
        coreType: def?.defaultCore ?? coreDet.core,
        confidence: exMatch.confidence,
        source: 'visual',
        candidates: exMatch.sameModelCandidates,
      };

      slotDebug.push({
        slot,
        rarity: 'exotic',
        core: def?.defaultCore ?? coreDet.core,
        matchedId: exMatch.bestId,
        matchedLabelJa: def?.nameJa ?? exMatch.bestId,
        matchedLabelEn: def?.nameEn ?? exMatch.bestId,
        localConfidence: exMatch.confidence,
        escalatedToGemini: false,
        tileCropDataUrl,
        featureCropDataUrl,
        featureLabel: 'Exotic Talent Icon + Fixed Core',
        candidates: exMatch.sameModelCandidates,
      });

      if (exMatch.confidence < policy.confidenceThreshold) {
        cropPayloadsForFallback.push({
          slot,
          rarity: 'exotic',
          cropDataUrl: tileCropDataUrl,
          featureDataUrl: featureCropDataUrl,
        });
      }
    } else {
      // Yellow Brand / Named — strictly logo/watermark only (NO 3D armor silhouette!)
      const brMatch = matchBrandLogoFromCrop(tile.rgba, tile.w, tile.h, model, coreDet);
      const featureCropDataUrl = rgbaToDataUrl(
        brMatch.featureRgba,
        brMatch.featureW,
        brMatch.featureH
      );

      // Chest / Backpack Talent Icon Matching (local PNG templates first -> Gemini Vision fallback)
      let matchedTalentId: string | null = null;
      let talentConfidence = 0;
      let talentCropDataUrl: string | undefined;
      if (slot === 'chest' || slot === 'backpack') {
        const tlMatch = matchGearTalentFromCrop(slot, tile.rgba, tile.w, tile.h, model);
        talentCropDataUrl = rgbaToDataUrl(tlMatch.cropRgba, tlMatch.cropW, tlMatch.cropH);
        matchedTalentId = tlMatch.bestId;
        talentConfidence = tlMatch.confidence;
      }

      // Evaluate Brand -> Named 3-condition auto-promotion (including Condition B if talent matched!)
      const promo = evaluateNamedPromotion({
        slot,
        brandId: brMatch.bestId,
        coreType: coreDet.core,
        subStats,
        talentId: matchedTalentId,
        supplementaryText: params.supplementaryText,
      });

      const mergedCandidates = [
        ...brMatch.similarLogoCandidates,
        ...promo.candidates,
        ...buildDisambiguationCandidates({
          slot,
          rarity: promo.promoted ? 'named' : 'brand',
          itemId: brMatch.bestId,
          namedId: promo.promoted?.id,
        }),
      ].filter(
        (c, idx, arr) =>
          arr.findIndex(
            (x) => x.itemId === c.itemId && x.namedId === c.namedId && x.rarity === c.rarity
          ) === idx
      );

      const brandDef = BRANDS.find((b) => b.id === brMatch.bestId);
      const finalTalentId = promo.promoted?.fixedTalentId ?? matchedTalentId;
      const talentDef = finalTalentId
        ? GEAR_TALENTS.find((t) => t.id === finalTalentId)
        : undefined;

      gearDraft[slot] = promo.promoted
        ? {
            rarity: 'named',
            itemId: promo.promoted.brandId || brMatch.bestId,
            namedId: promo.promoted.id,
            coreType: coreDet.core,
            attributes: subStats,
            talentId: finalTalentId,
            prototypeEnabled: inferredPrototypeFromSwap || undefined,
            confidence: brMatch.confidence,
            source: 'visual',
            candidates: mergedCandidates,
          }
        : {
            rarity: 'brand',
            itemId: brMatch.bestId,
            coreType: coreDet.core,
            attributes: subStats,
            talentId: finalTalentId,
            prototypeEnabled: inferredPrototypeFromSwap || undefined,
            confidence: brMatch.confidence,
            source: 'visual',
            candidates: mergedCandidates,
          };

      slotDebug.push({
        slot,
        rarity: promo.promoted ? 'named' : 'brand',
        core: coreDet.core,
        matchedId: promo.promoted ? promo.promoted.id : brMatch.bestId,
        matchedLabelJa: promo.promoted?.name_ja ?? brandDef?.nameJa ?? brMatch.bestId,
        matchedLabelEn: promo.promoted?.name_en ?? brandDef?.nameEn ?? brMatch.bestId,
        localConfidence: brMatch.confidence,
        escalatedToGemini: false,
        tileCropDataUrl,
        featureCropDataUrl,
        featureLabel: 'Brand Logo Top-Right Crop',
        talentCropDataUrl,
        matchedTalentId: finalTalentId,
        matchedTalentLabelJa: talentDef?.nameJa,
        matchedTalentLabelEn: talentDef?.nameEn,
        talentConfidence,
        candidates: mergedCandidates,
      });

      const needsTalentFallback =
        (slot === 'chest' || slot === 'backpack') &&
        !promo.promoted?.fixedTalentId &&
        (!matchedTalentId || talentConfidence < policy.confidenceThreshold);

      if (
        brMatch.confidence < policy.confidenceThreshold ||
        needsTalentFallback ||
        rarityDet.prototypeSwapSuspect
      ) {
        cropPayloadsForFallback.push({
          slot,
          rarity: 'brand',
          cropDataUrl: tileCropDataUrl,
          featureDataUrl: featureCropDataUrl,
          talentCropDataUrl,
        });
      }
    }
  }

  // Apply multi-slot majority consensus across all green Gear Set tiles
  applyGearSetMajorityConsensus(greenSlotBuffer);
  for (const gs of greenSlotBuffer) {
    const def = GEAR_SETS.find((g) => g.id === gs.bestId);
    const candidates: SlotCandidateOption[] = [
      ...buildDisambiguationCandidates({
        slot: gs.slot,
        rarity: 'gearset',
        itemId: gs.bestId,
      }),
    ];
    for (const alt of gs.topRanked.slice(0, 4)) {
      if (alt.id === gs.bestId || candidates.some((c) => c.itemId === alt.id)) continue;
      if (candidates.length >= 3) break;
      const altDef = GEAR_SETS.find((g) => g.id === alt.id);
      if (!altDef) continue;
      candidates.push({
        labelJa: altDef.nameJa,
        labelEn: altDef.nameEn,
        rarity: 'gearset',
        itemId: altDef.id,
        confidence: Number(Math.max(0.2, Math.min(0.85, 0.18 + alt.score * 0.78)).toFixed(3)),
        reason: 'ambiguous',
      });
    }
    gearDraft[gs.slot] = {
      rarity: 'gearset',
      itemId: gs.bestId,
      coreType: gs.core,
      attributes: gs.subStats.slice(0, 1),
      confidence: gs.confidence,
      source: 'visual',
      candidates,
    };
    slotDebug.push({
      slot: gs.slot,
      rarity: 'gearset',
      core: gs.core,
      matchedId: gs.bestId,
      matchedLabelJa: def?.nameJa ?? gs.bestId,
      matchedLabelEn: def?.nameEn ?? gs.bestId,
      localConfidence: gs.confidence,
      escalatedToGemini: false,
      tileCropDataUrl: gs.tileCropDataUrl,
      featureCropDataUrl: gs.featureCropDataUrl,
      featureLabel: 'Green-Channel Enhanced Watermark',
      candidates,
    });
    if (gs.confidence < policy.confidenceThreshold) {
      cropPayloadsForFallback.push({
        slot: gs.slot,
        rarity: 'gearset',
        cropDataUrl: gs.tileCropDataUrl,
        featureDataUrl: gs.featureCropDataUrl,
      });
    }
  }

  // Optional Weapon body + weapon talent matching (logo-less weapons)
  if (params.includeWeapons) {
    for (const wSlot of ['primary', 'secondary'] as const) {
      const wRect = anchor.weaponSlots[wSlot];
      if (wRect.w < 0.05 || wRect.h < 0.04) continue;
      const px = toPixelRect(wRect, canvas.width, canvas.height);
      const tile = rgbaSubCrop(fullData.data, canvas.width, canvas.height, px.x, px.y, px.w, px.h);
      const wMatch = matchWeaponBodyFromCrop(tile.rgba, tile.w, tile.h, model);
      const wtMatch =
        (model.weaponTalents?.length ?? 0) > 0
          ? matchWeaponTalentFromCrop(tile.rgba, tile.w, tile.h, model)
          : null;
      if ((wMatch.bestId && wMatch.confidence >= 0.55) || wtMatch?.bestId) {
        weaponDraft[wSlot] = {
          weaponId: wMatch.confidence >= 0.55 ? wMatch.bestId : undefined,
          talentId: wtMatch?.bestId ?? undefined,
          confidence: Math.max(wMatch.confidence, wtMatch?.confidence ?? 0),
          source: 'visual',
        };
      }
    }
  }

  // Keep slotDebug ordered cleanly mask -> kneepads
  slotDebug.sort(
    (a, b) =>
      GEAR_SLOTS_ORDER.indexOf(a.slot as GearSlot) - GEAR_SLOTS_ORDER.indexOf(b.slot as GearSlot)
  );

  // Local-First Gemini Vision Fallback ONLY for ambiguous slots below confidence threshold
  const canCallGemini = Boolean(params.apiKey?.trim() || params.serverGeminiConfigured);
  const escalatedSlots: (GearSlot | 'primary' | 'secondary' | 'sidearm')[] = [];
  let usedGeminiFallback = false;
  let warning: string | undefined;

  if (canCallGemini && cropPayloadsForFallback.length > 0) {
    const capped = cropPayloadsForFallback.slice(0, policy.maxEscalatedSlots ?? 6);
    try {
      // Build comparison sheets (include BOTH brand & gearset when colorblind mode is active so
      // Gemini can disambiguate GearSet <-> Prototype color inversions by emblem shape!)
      const sheets: Partial<Record<'brand' | 'gearset' | 'exotic', string>> = {};
      if (colorblind.isColorblind || capped.some((c) => c.rarity === 'gearset')) {
        sheets.gearset = await buildComparisonSheetDataUrl(
          'gearset',
          model.gearsets.map((g) => ({ id: g.id, label: g.id, file: g.file }))
        );
      }
      if (colorblind.isColorblind || capped.some((c) => c.rarity === 'brand')) {
        sheets.brand = await buildComparisonSheetDataUrl(
          'brand',
          model.brands.map((b) => ({ id: b.id, label: b.id, file: b.file }))
        );
      }
      const exoticFallbackSlots = capped.filter((c) => c.rarity === 'exotic');
      if (exoticFallbackSlots.length > 0) {
        const neededSlotSet = new Set(exoticFallbackSlots.map((c) => c.slot));
        sheets.exotic = await buildComparisonSheetDataUrl(
          'exotic',
          model.exotics
            .filter((e) => e.slot && neededSlotSet.has(e.slot))
            .map((e) => ({ id: e.id, label: e.id, file: e.file }))
        );
      }

      const res = await fetch('/api/import-unified', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'vision_overview',
          apiKey: params.apiKey?.trim() || undefined,
          extraNotes: params.supplementaryText || undefined,
          colorblindMode: paletteMode,
          escalatedCrops: capped,
          comparisonSheets: sheets,
        }),
      });

      if (res.ok) {
        const aiData = (await res.json()) as {
          slots?: Partial<
            Record<
              GearSlot,
              {
                rarity?: GearRarity;
                itemId?: string;
                namedId?: string;
                rawName?: string;
                coreType?: CoreAttributeType;
                talentId?: string | null;
                rawTalentName?: string;
                attributes?: StatKey[];
                confidence?: number;
              }
            >
          >;
        };
        if (aiData.slots) {
          usedGeminiFallback = true;
          for (const item of capped) {
            const gSlot = item.slot as GearSlot;
            const aiSlot = aiData.slots[gSlot];
            if (!aiSlot) continue;
            escalatedSlots.push(gSlot);

            // Normalize AI result back through bilingualDictionary
            const canonical =
              aiSlot.itemId || aiSlot.rawName
                ? resolveCanonicalEntry(
                    aiSlot.namedId || aiSlot.itemId || aiSlot.rawName || '',
                    ['exotic_gear', 'named_gear', 'gearset', 'brand'],
                    gSlot
                  )
                : null;

            const prev = gearDraft[gSlot] ?? {};
            if (canonical) {
              gearDraft[gSlot] = {
                ...prev,
                rarity:
                  canonical.kind === 'exotic_gear'
                    ? 'exotic'
                    : canonical.kind === 'named_gear'
                    ? 'named'
                    : canonical.kind === 'gearset'
                    ? 'gearset'
                    : 'brand',
                itemId: canonical.kind === 'named_gear' ? canonical.brandId || '' : canonical.id,
                namedId: canonical.kind === 'named_gear' ? canonical.id : undefined,
                coreType: aiSlot.coreType ?? prev.coreType,
                talentId: aiSlot.talentId ?? prev.talentId,
                rawTalentName: aiSlot.rawTalentName ?? prev.rawTalentName,
                attributes:
                  aiSlot.attributes && aiSlot.attributes.length > 0
                    ? aiSlot.attributes
                    : prev.attributes,
                confidence: Math.max(prev.confidence ?? 0, aiSlot.confidence ?? 0.85),
                source: 'visual',
              };
              const dbg = slotDebug.find((d) => d.slot === gSlot);
              if (dbg) {
                dbg.escalatedToGemini = true;
                dbg.matchedId = canonical.id;
                dbg.matchedLabelJa = canonical.name_ja;
                dbg.matchedLabelEn = canonical.name_en;
                dbg.localConfidence = Math.max(dbg.localConfidence, aiSlot.confidence ?? 0.85);
                if (aiSlot.talentId) {
                  const tDef = GEAR_TALENTS.find((t) => t.id === aiSlot.talentId);
                  if (tDef) {
                    dbg.matchedTalentId = tDef.id;
                    dbg.matchedTalentLabelJa = tDef.nameJa;
                    dbg.matchedTalentLabelEn = tDef.nameEn;
                    dbg.talentConfidence = Math.max(dbg.talentConfidence ?? 0, 0.85);
                  }
                }
              }
            }
          }
        }
      } else {
        warning = `Gemini Vision フォールバックがスキップされたためローカル照合結果を採用しました (HTTP ${res.status})`;
      }
    } catch (e) {
      warning = `Gemini Vision フォールバック失敗のためローカル照合結果を採用しました (${
        e instanceof Error ? e.message : 'Network error'
      })`;
    }
  }

  const localResolvedCount = slotDebug.filter((d) => !d.escalatedToGemini).length;
  const geminiEscalatedCount = escalatedSlots.length;

  const draft: RawNormalizedBuildDraft = {
    buildName: 'スクショ視覚解析ビルド',
    buildNameEn: 'Visual Screenshot Build',
    gear: gearDraft,
    weapons: weaponDraft,
    detectedItems: slotDebug.map(
      (d) =>
        `${d.slot}: ${d.matchedLabelJa} (${Math.round(d.localConfidence * 100)}%${
          d.escalatedToGemini ? ' / Gemini補完' : ' / Local'
        })`
    ),
    assumedNotes: colorblind.isColorblind
      ? [
          `${colorblind.reasonJa} — 背景色ではなくロゴ／透かし／タレントアイコン形状を優先して照合しました`,
          ...(crossRarityResolvedSlots.length > 0
            ? [`形状優先でレアリティを補正した部位: ${crossRarityResolvedSlots.join(', ')}`]
            : []),
        ]
      : crossRarityResolvedSlots.length > 0
      ? [`形状優先でレアリティを補正した部位: ${crossRarityResolvedSlots.join(', ')}`]
      : [],
  };

  return {
    anchor,
    draft,
    slotDebug,
    escalatedSlots,
    localResolvedCount,
    geminiEscalatedCount,
    usedGeminiFallback,
    colorblind,
    crossRarityResolvedSlots,
    warning,
  };
}
