import layoutConfig from '@/data/visualLayoutConfig.json';
import { CoreAttributeType, GearRarity, GearSlot } from '@/types/build';
import { ColorblindMode, ResolvedColorblindMode } from '@/types/unifiedImport';

export interface ColorblindPaletteDetection {
  mode: ResolvedColorblindMode;
  isColorblind: boolean;
  confidence: number;
  reasonJa: string;
  reasonEn: string;
}

export interface NormalizedRect {
  /** All values normalized 0..1 relative to full image width/height */
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PixelRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface DetectedGridAnchor {
  /** Detected 2x3 armor grid bounding box (normalized 0..1) */
  anchorRect: NormalizedRect;
  /** Detected horizontal gap ratio between column 0 and column 1 (e.g. 0.215 full-screen vs 0.05 cropped) */
  colGapRatio: number;
  /** Detected vertical gap ratio between rows */
  rowGapRatio: number;
  /** Confidence 0..1 that this image contains a 2x3 inventory overview grid */
  confidence: number;
  /** True when the image matches an inventory overview layout vs an item detail screen */
  isOverviewScreen: boolean;
  /** Derived 6 gear slot rectangles (exact + padded) */
  gearSlots: Record<GearSlot, { exact: NormalizedRect; padded: NormalizedRect }>;
  /** Derived weapon slot rectangles (padded) */
  weaponSlots: Record<'primary' | 'secondary' | 'sidearm', NormalizedRect>;
  /** Derived skill slot rectangles */
  skillSlots: Record<'skill0' | 'skill1', NormalizedRect>;
}

export function rgbToHsv(r: number, g: number, b: number): { h: number; s: number; v: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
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

/**
 * Colorblind-agnostic vivid tile pixel detector used by grid anchor search so 2x3 armor grids
 * lock reliably regardless of Protanopia / Deuteranopia / Tritanopia / Prototype purple backdrops.
 */
export function isVividTilePixel(r: number, g: number, b: number): boolean {
  const { s, v } = rgbToHsv(r, g, b);
  return s >= 0.22 && v >= 0.18;
}

export function classifyRarityPixel(
  r: number,
  g: number,
  b: number,
  paletteMode: ResolvedColorblindMode = 'default'
): 'gearset' | 'exotic' | 'brand' | null {
  const { h, s, v } = rgbToHsv(r, g, b);

  if (paletteMode === 'protanopia' || paletteMode === 'deuteranopia') {
    // In Division 2 Protanopia/Deuteranopia:
    // - Gear Sets shift from emerald green to bright cyan / sky-blue / teal (H ~ 155..238)
    // - Exotics shift to vibrant magenta / pink / rose / crimson (H ~ 292..360 or 0..20)
    // - High-End / Named stay warm gold / yellow / amber (H ~ 24..72)
    if (h >= 155 && h <= 238 && s >= 0.22 && v >= 0.18) {
      return 'gearset';
    }
    if (((h >= 292 && h <= 360) || (h >= 0 && h <= 20)) && s >= 0.30 && v >= 0.22) {
      return 'exotic';
    }
    if (h >= 24 && h <= 72 && s >= 0.22 && v >= 0.20) {
      return 'brand';
    }
    return null;
  }

  if (paletteMode === 'tritanopia') {
    // In Division 2 Tritanopia:
    // - Gear Sets shift to cyan / aqua / turquoise (H ~ 155..220)
    // - Exotics stay saturated crimson / deep red / hot pink (H ~ 332..360 or 0..16, high sat)
    // - High-End / Named shift to peach / salmon / pale coral-gold (H ~ 17..62, moderate sat)
    if (h >= 155 && h <= 220 && s >= 0.22 && v >= 0.18) {
      return 'gearset';
    }
    if (((h >= 332 && h <= 360) || (h >= 0 && h <= 16)) && s >= 0.46 && v >= 0.24) {
      return 'exotic';
    }
    if (h >= 17 && h <= 64 && s >= 0.18 && v >= 0.22) {
      return 'brand';
    }
    return null;
  }

  const rules = layoutConfig.rarityHsvRules;
  if (
    h >= rules.gearsetGreen.hMin &&
    h <= rules.gearsetGreen.hMax &&
    s >= rules.gearsetGreen.sMin &&
    v >= rules.gearsetGreen.vMin
  ) {
    return 'gearset';
  }
  if (
    ((h >= rules.exoticRed.hRanges[0][0] && h <= rules.exoticRed.hRanges[0][1]) ||
      (h >= rules.exoticRed.hRanges[1][0] && h <= rules.exoticRed.hRanges[1][1])) &&
    s >= rules.exoticRed.sMin &&
    v >= rules.exoticRed.vMin
  ) {
    return 'exotic';
  }
  if (
    h >= rules.brandYellow.hMin &&
    h <= rules.brandYellow.hMax &&
    s >= rules.brandYellow.sMin &&
    v >= rules.brandYellow.vMin
  ) {
    return 'brand';
  }
  return null;
}

export function classifyCorePixel(
  r: number,
  g: number,
  b: number,
  paletteMode: ResolvedColorblindMode = 'default'
): CoreAttributeType | null {
  const { h, s, v } = rgbToHsv(r, g, b);

  if (paletteMode === 'protanopia' || paletteMode === 'deuteranopia') {
    // Red core shifts toward pink/magenta/crimson or deep orange-red
    if (((h >= 295 && h <= 360) || (h >= 0 && h <= 22)) && s >= 0.30 && v >= 0.22) {
      return 'weapon_damage';
    }
    // Blue core shifts toward deep blue / cyan-blue / indigo
    if (h >= 180 && h <= 260 && s >= 0.28 && v >= 0.22) {
      return 'armor';
    }
    // Yellow core shifts toward bright yellow / chartreuse-gold
    if (h >= 34 && h <= 85 && s >= 0.30 && v >= 0.26) {
      return 'skill_tier';
    }
    return null;
  }

  if (paletteMode === 'tritanopia') {
    // Red core stays crimson/red/magenta-red
    if (((h >= 332 && h <= 360) || (h >= 0 && h <= 16)) && s >= 0.42 && v >= 0.24) {
      return 'weapon_damage';
    }
    // Blue core shifts toward teal / cyan
    if (h >= 160 && h <= 230 && s >= 0.25 && v >= 0.22) {
      return 'armor';
    }
    // Yellow core shifts toward light peach / pale gold / salmon
    if (h >= 18 && h <= 68 && s >= 0.18 && v >= 0.30) {
      return 'skill_tier';
    }
    return null;
  }

  const rules = layoutConfig.coreHsvRules;
  if (
    ((h >= rules.weapon_damage.hRanges[0][0] && h <= rules.weapon_damage.hRanges[0][1]) ||
      (h >= rules.weapon_damage.hRanges[1][0] && h <= rules.weapon_damage.hRanges[1][1])) &&
    s >= rules.weapon_damage.sMin &&
    v >= rules.weapon_damage.vMin
  ) {
    return 'weapon_damage';
  }
  if (
    h >= rules.armor.hMin &&
    h <= rules.armor.hMax &&
    s >= rules.armor.sMin &&
    v >= rules.armor.vMin
  ) {
    return 'armor';
  }
  if (
    h >= rules.skill_tier.hMin &&
    h <= rules.skill_tier.hMax &&
    s >= rules.skill_tier.sMin &&
    v >= rules.skill_tier.vMin
  ) {
    return 'skill_tier';
  }
  return null;
}

/**
 * Inspect saturated tile top-bars & backdrops across the 6 armor tiles to automatically
 * detect whether the screenshot uses Division 2 Colorblind Mode (Protanopia/Deuteranopia/Tritanopia).
 */
export function detectColorblindPaletteFromRgba(
  rgba: Uint8ClampedArray | Uint8Array,
  width: number,
  height: number,
  gearSlots: Record<GearSlot, { exact: NormalizedRect; padded: NormalizedRect }>,
  requestedMode: ColorblindMode = 'auto'
): ColorblindPaletteDetection {
  if (requestedMode !== 'auto') {
    return {
      mode: requestedMode,
      isColorblind: requestedMode !== 'default',
      confidence: 1.0,
      reasonJa: requestedMode === 'default' ? '手動指定: 標準色' : `手動指定: ${requestedMode}`,
      reasonEn: requestedMode === 'default' ? 'Manual: Default' : `Manual: ${requestedMode}`,
    };
  }

  let emeraldGreen = 0; // H 125..168 (classic default Gear Set)
  let cyanBlue = 0; // H 184..236 (colorblind Gear Set)
  let magentaPink = 0; // H 295..338 (Protan/Deutan Exotic)
  let coralRed = 0; // H 0..20 or 342..360 (Default/Tritan Exotic)
  let warmGold = 0; // H 32..62 (Default/Protan/Deutan Brand)
  let peachSalmon = 0; // H 16..31 with moderate S (Tritanopia Brand)
  let totalVivid = 0;

  for (const slot of Object.keys(gearSlots) as GearSlot[]) {
    const px = toPixelRect(gearSlots[slot].exact, width, height);
    const topH = Math.max(2, Math.floor(px.h * 0.24));
    for (let y = px.y; y < px.y + px.h; y += 2) {
      const weight = y - px.y < topH ? 3 : 1;
      for (let x = px.x; x < px.x + px.w; x += 2) {
        const idx = (y * width + x) * 4;
        const { h, s, v } = rgbToHsv(rgba[idx], rgba[idx + 1], rgba[idx + 2]);
        if (s < 0.20 || v < 0.18) continue;
        totalVivid += weight;
        if (h >= 125 && h <= 168) emeraldGreen += weight;
        else if (h >= 176 && h <= 236) cyanBlue += weight;
        else if (h >= 295 && h <= 338 && s >= 0.28) magentaPink += weight;
        else if ((h <= 15 || h >= 342) && s >= 0.38) coralRed += weight;
        else if (h >= 32 && h <= 62 && s >= 0.24) warmGold += weight;
        else if (h >= 16 && h <= 31 && s >= 0.18 && s <= 0.65 && v >= 0.35) peachSalmon += weight;
      }
    }
  }

  if (totalVivid < 40) {
    return {
      mode: 'default',
      isColorblind: false,
      confidence: 0.5,
      reasonJa: '標準色として解析（彩度サンプル少）',
      reasonEn: 'Default palette (low vivid sample)',
    };
  }

  const cyanRatio = cyanBlue / totalVivid;
  const emeraldRatio = emeraldGreen / totalVivid;
  const magentaRatio = magentaPink / totalVivid;
  const peachRatio = peachSalmon / totalVivid;
  const goldRatio = warmGold / totalVivid;
  const coralRatio = coralRed / totalVivid;

  // Strong Magenta/Pink tiles (never appear on standard armor tiles except Protan/Deutan exotics)
  // OR strong Cyan/Blue gearset tiles when emerald green is absent!
  if (magentaRatio >= 0.06 || (cyanRatio >= 0.14 && cyanRatio > emeraldRatio * 2.2)) {
    // Distinguish Tritanopia (peach brands, minimal warm gold, no magenta) vs Protanopia/Deuteranopia
    if (magentaRatio < 0.04 && peachRatio > goldRatio * 1.35 && coralRatio >= 0.04) {
      return {
        mode: 'tritanopia',
        isColorblind: true,
        confidence: Number(Math.min(0.95, 0.65 + cyanRatio + peachRatio).toFixed(3)),
        reasonJa: '3型色覚(Tritanopia)パレットを自動検出（シアン系セット / ピーチ系ハイエンド）',
        reasonEn: 'Auto-detected Tritanopia palette (cyan gearset / peach high-end)',
      };
    }
    return {
      mode: 'deuteranopia',
      isColorblind: true,
      confidence: Number(Math.min(0.96, 0.68 + cyanRatio + magentaRatio).toFixed(3)),
      reasonJa: '1型/2型色覚パレットを自動検出（シアン・青系セット / ピンク・マゼンタ系エキゾ）',
      reasonEn: 'Auto-detected Protanopia/Deuteranopia palette (cyan/blue gearset / pink-magenta exotic)',
    };
  }

  // Tritanopia without Gear Sets (only peach-tinted High-End + crimson Exotic)
  if (peachRatio >= 0.28 && goldRatio < 0.10 && emeraldRatio < 0.04) {
    return {
      mode: 'tritanopia',
      isColorblind: true,
      confidence: Number(Math.min(0.88, 0.6 + peachRatio).toFixed(3)),
      reasonJa: '3型色覚(Tritanopia)パレットを自動検出（ピーチ系ハイエンド背景）',
      reasonEn: 'Auto-detected Tritanopia palette (peach high-end tiles)',
    };
  }

  return {
    mode: 'default',
    isColorblind: false,
    confidence: Number(Math.min(0.96, 0.72 + emeraldRatio + goldRatio).toFixed(3)),
    reasonJa: '標準カラーパレットを検出',
    reasonEn: 'Standard color palette detected',
  };
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function toPixelRect(norm: NormalizedRect, imgW: number, imgH: number): PixelRect {
  const x = Math.max(0, Math.min(imgW - 1, Math.round(norm.x * imgW)));
  const y = Math.max(0, Math.min(imgH - 1, Math.round(norm.y * imgH)));
  const w = Math.max(1, Math.min(imgW - x, Math.round(norm.w * imgW)));
  const h = Math.max(1, Math.min(imgH - y, Math.round(norm.h * imgH)));
  return { x, y, w, h };
}

/**
 * Derive all 6 gear slots (exact + 12% padded), 3 weapon slots, and 2 skill slots
 * from a 2x3 armor grid anchor bounding box.
 */
export function buildSlotsFromAnchor(
  anchorRect: NormalizedRect,
  colGapRatioOverride?: number,
  rowGapRatioOverride?: number
): Omit<DetectedGridAnchor, 'confidence' | 'isOverviewScreen'> {
  const colGapRatio = colGapRatioOverride ?? layoutConfig.armorGridLayout.colGapRatio;
  const rowGapRatio = rowGapRatioOverride ?? layoutConfig.armorGridLayout.rowGapRatio;
  const { slotOrder } = layoutConfig.armorGridLayout;
  const padX = layoutConfig.slotPaddingRatio.x;
  const padY = layoutConfig.slotPaddingRatio.y;

  const tileW = (anchorRect.w * (1 - colGapRatio)) / 2;
  const tileH = (anchorRect.h * (1 - rowGapRatio * 2)) / 3;
  const gapX = anchorRect.w * colGapRatio;
  const gapY = anchorRect.h * rowGapRatio;

  const gearSlots = {} as Record<GearSlot, { exact: NormalizedRect; padded: NormalizedRect }>;
  for (const item of slotOrder) {
    const slot = item.slot as GearSlot;
    const ex = anchorRect.x + item.col * (tileW + gapX);
    const ey = anchorRect.y + item.row * (tileH + gapY);
    const exact: NormalizedRect = {
      x: clamp01(ex),
      y: clamp01(ey),
      w: clamp01(tileW),
      h: clamp01(tileH),
    };
    const px = tileW * padX;
    const py = tileH * padY;
    const padded: NormalizedRect = {
      x: clamp01(ex - px),
      y: clamp01(ey - py),
      w: clamp01(Math.min(1 - clamp01(ex - px), tileW + px * 2)),
      h: clamp01(Math.min(1 - clamp01(ey - py), tileH + py * 2)),
    };
    gearSlots[slot] = { exact, padded };
  }

  const weaponSlots = {} as Record<'primary' | 'secondary' | 'sidearm', NormalizedRect>;
  for (const [k, off] of Object.entries(layoutConfig.relativeWeaponOffsetsFromArmorGrid)) {
    const x = clamp01(anchorRect.x + off.dx * anchorRect.w);
    const y = clamp01(anchorRect.y + off.dy * anchorRect.h);
    weaponSlots[k as 'primary' | 'secondary' | 'sidearm'] = {
      x,
      y,
      w: clamp01(Math.min(1 - x, off.dw * anchorRect.w)),
      h: clamp01(Math.min(1 - y, off.dh * anchorRect.h)),
    };
  }

  const skillSlots = {} as Record<'skill0' | 'skill1', NormalizedRect>;
  for (const [k, off] of Object.entries(layoutConfig.relativeSkillOffsetsFromArmorGrid)) {
    const x = clamp01(anchorRect.x + off.dx * anchorRect.w);
    const y = clamp01(anchorRect.y + off.dy * anchorRect.h);
    skillSlots[k as 'skill0' | 'skill1'] = {
      x,
      y,
      w: clamp01(Math.min(1 - x, off.dw * anchorRect.w)),
      h: clamp01(Math.min(1 - y, off.dh * anchorRect.h)),
    };
  }

  return { anchorRect, colGapRatio, rowGapRatio, gearSlots, weaponSlots, skillSlots };
}

/**
 * Auto-detect the 2x3 green/yellow/red armor tile block bounding box AND column gap ratio
 * from raw RGBA pixel buffer.
 * Supports full-screen 16:9 / 21:9 (wide ~21.5% center gap) AND cropped grids (narrow ~5% gap).
 */
export function detectArmorGridAnchorFromRgba(
  rgba: Uint8ClampedArray | Uint8Array,
  width: number,
  height: number,
  manualAnchorOverride?: NormalizedRect,
  manualColGapOverride?: number
): DetectedGridAnchor {
  if (manualAnchorOverride) {
    return {
      ...buildSlotsFromAnchor(manualAnchorOverride, manualColGapOverride),
      confidence: 1.0,
      isOverviewScreen: true,
    };
  }

  const gw = 120;
  const gh = 80;
  const energy = new Float32Array(gw * gh);
  const darkGap = new Float32Array(gw * gh);

  for (let gy = 0; gy < gh; gy++) {
    const sy = Math.min(height - 1, Math.floor(((gy + 0.5) * height) / gh));
    for (let gx = 0; gx < gw; gx++) {
      const sx = Math.min(width - 1, Math.floor(((gx + 0.5) * width) / gw));
      const idx = (sy * width + sx) * 4;
      const r = rgba[idx];
      const g = rgba[idx + 1];
      const b = rgba[idx + 2];
      const kind = classifyRarityPixel(r, g, b, 'default');
      if (kind || isVividTilePixel(r, g, b)) {
        // Colorblind-agnostic tile energy: standard rarity pixels get 1.0, any other vivid
        // tile hue (cyan/blue gearsets, pink/magenta exotics, violet prototypes) gets 0.92.
        energy[gy * gw + gx] = kind ? 1.0 : 0.92;
      } else {
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        if (lum < 0.28) darkGap[gy * gw + gx] = 1.0;
      }
    }
  }

  const satE = new Float32Array((gw + 1) * (gh + 1));
  const satD = new Float32Array((gw + 1) * (gh + 1));
  for (let y = 0; y < gh; y++) {
    let rowE = 0;
    let rowD = 0;
    for (let x = 0; x < gw; x++) {
      rowE += energy[y * gw + x];
      rowD += darkGap[y * gw + x];
      satE[(y + 1) * (gw + 1) + (x + 1)] = satE[y * (gw + 1) + (x + 1)] + rowE;
      satD[(y + 1) * (gw + 1) + (x + 1)] = satD[y * (gw + 1) + (x + 1)] + rowD;
    }
  }

  const rectMean = (sat: Float32Array, x0: number, y0: number, x1: number, y1: number) => {
    const cx0 = Math.max(0, Math.min(gw, Math.round(x0)));
    const cy0 = Math.max(0, Math.min(gh, Math.round(y0)));
    const cx1 = Math.max(cx0 + 1, Math.min(gw, Math.round(x1)));
    const cy1 = Math.max(cy0 + 1, Math.min(gh, Math.round(y1)));
    const sum =
      sat[cy1 * (gw + 1) + cx1] -
      sat[cy0 * (gw + 1) + cx1] -
      sat[cy1 * (gw + 1) + cx0] +
      sat[cy0 * (gw + 1) + cx0];
    return sum / ((cx1 - cx0) * (cy1 - cy0));
  };

  const evaluateCandidate = (nx: number, ny: number, nw: number, nh: number, colGap: number) => {
    const bx = nx * gw;
    const by = ny * gh;
    const bw = nw * gw;
    const bh = nh * gh;
    const tileW = (bw * (1 - colGap)) / 2;
    const gapW = bw * colGap;
    const rowGap = 0.032;
    const tileH = (bh * (1 - rowGap * 2)) / 3;
    const gapH = bh * rowGap;

    let activeTiles = 0;
    let tileEnergySum = 0;
    let minTileEnergy = 1;
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 2; col++) {
        const tx0 = bx + col * (tileW + gapW);
        const ty0 = by + row * (tileH + gapH);
        const m = rectMean(satE, tx0, ty0, tx0 + tileW, ty0 + tileH);
        tileEnergySum += m;
        if (m < minTileEnergy) minTileEnergy = m;
        if (m >= 0.09) activeTiles++;
      }
    }
    if (activeTiles < 4) return { score: -1, activeTiles };

    // Middle gutter between col 0 and col 1 should have LOW rarity energy and HIGH dark/non-tile ratio
    const gutterX0 = bx + tileW;
    const gutterX1 = bx + tileW + gapW;
    const midRarity = rectMean(satE, gutterX0, by, gutterX1, by + bh);
    const midDark = rectMean(satD, gutterX0, by, gutterX1, by + bh);

    // Anti-slip-down rule: if there is STILL a split 2-column colored armor row immediately ABOVE `by`
    // (Mask & Backpack sitting above our candidate because the candidate slipped 1 row down onto Skills),
    // heavily penalize this candidate so ARMOR ANCHOR stays locked on Mask/Backpack -> Holster/Kneepads!
    const rowPitch = tileH + gapH;
    let aboveArmorRowPenalty = 0;
    if (by - rowPitch >= 0) {
      const aboveY0 = by - rowPitch;
      const aboveY1 = by - gapH;
      const aboveL = rectMean(satE, bx, aboveY0, bx + tileW, aboveY1);
      const aboveR = rectMean(satE, bx + tileW + gapW, aboveY0, bx + bw, aboveY1);
      const aboveGapE = rectMean(satE, gutterX0, aboveY0, gutterX1, aboveY1);
      const aboveGapD = rectMean(satD, gutterX0, aboveY0, gutterX1, aboveY1);
      if (
        aboveL >= 0.08 &&
        aboveR >= 0.08 &&
        aboveGapE < Math.min(aboveL, aboveR) * 0.72 &&
        aboveGapD >= 0.22
      ) {
        aboveArmorRowPenalty = 0.65;
      }
    }

    const avgTile = tileEnergySum / 6;
    const distFromDefault = Math.hypot(
      nx - layoutConfig.defaultArmorGridAnchor.x,
      ny - layoutConfig.defaultArmorGridAnchor.y
    );

    const score =
      avgTile * 1.45 +
      minTileEnergy * 0.8 +
      (activeTiles / 6) * 0.55 +
      midDark * 0.3 -
      midRarity * 0.65 -
      aboveArmorRowPenalty -
      distFromDefault * 0.08;
    return { score, activeTiles };
  };

  const candidateWidths = [0.22, 0.285, 0.34, 0.42, 0.54, 0.72, 0.88];
  const candidateHeights = [0.36, 0.44, 0.50, 0.58, 0.68, 0.82];
  // Lock auto-detection column gap to configured 10% (manual override still available in Debug Overlay)
  const fixedColGap = layoutConfig.armorGridLayout.colGapRatio;

  let bestScore = -1;
  let bestRect: NormalizedRect = { ...layoutConfig.defaultArmorGridAnchor };
  const bestColGap = fixedColGap;
  let bestActiveTiles = 0;

  for (const nw of candidateWidths) {
    for (const nh of candidateHeights) {
      const pxAspect = (nw * width) / Math.max(1, nh * height);
      if (pxAspect < 0.7 || pxAspect > 2.4) continue;

      const stepX = Math.max(0.025, nw * 0.12);
      const stepY = Math.max(0.025, nh * 0.12);

      for (let ny = 0.02; ny + nh <= 0.98; ny += stepY) {
        for (let nx = 0.02; nx + nw <= 0.98; nx += stepX) {
          const { score, activeTiles } = evaluateCandidate(nx, ny, nw, nh, fixedColGap);
          if (score > bestScore) {
            bestScore = score;
            bestRect = {
              x: Number(nx.toFixed(4)),
              y: Number(ny.toFixed(4)),
              w: Number(nw.toFixed(4)),
              h: Number(nh.toFixed(4)),
            };
            bestActiveTiles = activeTiles;
          }
        }
      }
    }
  }

  // Fine local refinement (+-4% position & +-3% height at fixed 10% colGap)
  if (bestScore > 0) {
    const base = { ...bestRect };
    for (const dh of [-0.03, 0, 0.03]) {
      const nh = Math.max(0.24, Math.min(0.92, Number((base.h + dh).toFixed(4))));
      for (let dy = -0.04; dy <= 0.041; dy += 0.01) {
        for (let dx = -0.04; dx <= 0.041; dx += 0.01) {
          const nx = clamp01(base.x + dx);
          const ny = clamp01(base.y + dy);
          if (nx + base.w > 0.99 || ny + nh > 0.99) continue;
          const { score, activeTiles } = evaluateCandidate(nx, ny, base.w, nh, fixedColGap);
          if (score > bestScore) {
            bestScore = score;
            bestRect = {
              x: Number(nx.toFixed(4)),
              y: Number(ny.toFixed(4)),
              w: base.w,
              h: nh,
            };
            bestActiveTiles = activeTiles;
          }
        }
      }
    }

    // Explicit 1-row-up verification: if shifting 1 full row up still lands on 6 active tiles
    // with no split armor row above it, prefer the upper 3 rows (Mask/Backpack -> Holster/Kneepads).
    const rowPitchNorm = bestRect.h / 3;
    const upY = Number((bestRect.y - rowPitchNorm).toFixed(4));
    if (upY >= 0.01) {
      const upEval = evaluateCandidate(bestRect.x, upY, bestRect.w, bestRect.h, fixedColGap);
      if (upEval.activeTiles >= 5 && upEval.score >= bestScore - 0.08) {
        bestScore = upEval.score;
        bestRect = { ...bestRect, y: upY };
        bestActiveTiles = upEval.activeTiles;
      }
    }
  }

  const confidence =
    bestScore < 0 ? 0.15 : Math.min(0.98, Math.max(0.2, bestScore * 0.72));
  const isOverviewScreen = bestActiveTiles >= 4 && confidence >= 0.42;

  return {
    ...buildSlotsFromAnchor(bestRect, bestColGap),
    confidence: Number(confidence.toFixed(3)),
    isOverviewScreen,
  };
}

/* =========================================================
 * Shared Mathematical Feature Descriptors (Matches icon-model.json)
 * ========================================================= */

export function cosineSimilarity(a: ArrayLike<number>, b: ArrayLike<number>): number {
  const len = Math.min(a.length, b.length);
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  return denom > 1e-8 ? dot / denom : 0;
}

export function zeroMeanNormalize(arr: Float32Array): Float32Array {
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
  for (let i = 0; i < out.length; i++) out[i] /= norm;
  return out;
}

export function pearsonSimilarity(a: ArrayLike<number>, b: ArrayLike<number>): number {
  const len = Math.min(a.length, b.length);
  if (len === 0) return 0;
  let ma = 0;
  let mb = 0;
  for (let i = 0; i < len; i++) {
    ma += a[i];
    mb += b[i];
  }
  ma /= len;
  mb /= len;
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < len; i++) {
    const da = a[i] - ma;
    const db = b[i] - mb;
    dot += da * db;
    na += da * da;
    nb += db * db;
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  return denom > 1e-8 ? dot / denom : 0;
}

/**
 * Integral-image local-mean background subtraction.
 * Strips smooth golden/green tile gradients and dark Vignettes to isolate crisp brand/gearset emblems.
 */
export function subtractLocalBackground(
  gray: Float32Array,
  w: number,
  h: number,
  radius = 6,
  forcePositive = false
): Float32Array {
  const sat = new Float32Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) {
    let rowSum = 0;
    for (let x = 0; x < w; x++) {
      rowSum += gray[y * w + x];
      sat[(y + 1) * (w + 1) + (x + 1)] = sat[y * (w + 1) + (x + 1)] + rowSum;
    }
  }

  const diff = new Float32Array(w * h);
  let maxPos = 0;
  let maxNeg = 0;
  for (let y = 0; y < h; y++) {
    const y0 = Math.max(0, y - radius);
    const y1 = Math.min(h, y + radius + 1);
    for (let x = 0; x < w; x++) {
      const x0 = Math.max(0, x - radius);
      const x1 = Math.min(w, x + radius + 1);
      const area = (x1 - x0) * (y1 - y0);
      const mean =
        (sat[y1 * (w + 1) + x1] -
          sat[y0 * (w + 1) + x1] -
          sat[y1 * (w + 1) + x0] +
          sat[y0 * (w + 1) + x0]) /
        Math.max(1, area);
      const d = gray[y * w + x] - mean;
      diff[y * w + x] = d;
      if (d > maxPos) maxPos = d;
      if (-d > maxNeg) maxNeg = -d;
    }
  }

  const usePositive = forcePositive ? true : maxPos >= maxNeg * 0.85;
  const out = new Float32Array(w * h);
  const scale = Math.max(0.05, usePositive ? maxPos : maxNeg);
  for (let i = 0; i < out.length; i++) {
    const v = usePositive ? diff[i] : -diff[i];
    out[i] = Math.max(0, Math.min(1, v / scale));
  }
  return out;
}

/**
 * Aspect-preserving letterbox resample into 32x32 (2px margin -> 28px fit),
 * matching `scripts/build-icon-model.mjs` identically.
 */
export function letterboxResample32(
  src: Float32Array,
  sw: number,
  sh: number,
  trimForeground = true
): { gray32: Float32Array; aspectRatio: number } {
  let minX = 0;
  let minY = 0;
  let maxX = sw - 1;
  let maxY = sh - 1;

  if (trimForeground && sw >= 6 && sh >= 6) {
    let fMinX = sw;
    let fMinY = sh;
    let fMaxX = -1;
    let fMaxY = -1;
    // Ignore 1px outer border noise when finding foreground emblem bbox
    for (let y = 1; y < sh - 1; y++) {
      for (let x = 1; x < sw - 1; x++) {
        if (src[y * sw + x] > 0.28) {
          if (x < fMinX) fMinX = x;
          if (x > fMaxX) fMaxX = x;
          if (y < fMinY) fMinY = y;
          if (y > fMaxY) fMaxY = y;
        }
      }
    }
    if (fMaxX - fMinX >= 4 && fMaxY - fMinY >= 4) {
      minX = fMinX;
      minY = fMinY;
      maxX = fMaxX;
      maxY = fMaxY;
    }
  }

  const bw = Math.max(1, maxX - minX + 1);
  const bh = Math.max(1, maxY - minY + 1);
  const aspectRatio = bw / bh;

  const size = 32;
  const inner = 28;
  const out = new Float32Array(size * size);
  const scale = inner / Math.max(1, bw, bh);
  const dw = Math.max(1, bw * scale);
  const dh = Math.max(1, bh * scale);
  const offX = (size - dw) / 2;
  const offY = (size - dh) / 2;

  for (let dy = 0; dy < size; dy++) {
    const ry = dy - offY;
    if (ry < 0 || ry >= dh) continue;
    const sy = Math.min(sh - 1, Math.max(0, Math.floor(minY + (ry / dh) * bh)));
    for (let dx = 0; dx < size; dx++) {
      const rx = dx - offX;
      if (rx < 0 || rx >= dw) continue;
      const sx = Math.min(sw - 1, Math.max(0, Math.floor(minX + (rx / dw) * bw)));
      out[dy * size + dx] = src[sy * sw + sx];
    }
  }
  return { gray32: out, aspectRatio };
}

export function computeSilhouette16(gray32: Float32Array): Float32Array {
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

/** Left-right asymmetry (0 = symmetric like Ongoing, >0.25 = asymmetric like Core Strength) */
export function computeLrAsymmetry32(gray32: Float32Array): number {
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
  return energySum > 1e-4 ? diffSum / energySum : 0;
}

/** Center 6x6 fill density (solid-center Core Strength vs hollow-center Ongoing) */
export function computeCenterFill32(gray32: Float32Array): number {
  let sum = 0;
  for (let y = 13; y < 19; y++) {
    for (let x = 13; x < 19; x++) sum += gray32[y * 32 + x];
  }
  return sum / 36;
}

export function computeSobelHog32(gray32: Float32Array): Float32Array {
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

export function computeEdgeMap16(gray32: Float32Array): Float32Array {
  const size = 32;
  const out = new Float32Array(16 * 16);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const gx = gray32[y * size + (x + 1)] - gray32[y * size + (x - 1)];
      const gy = gray32[(y + 1) * size + x] - gray32[(y - 1) * size + x];
      const mag = Math.hypot(gx, gy);
      out[Math.floor(y / 2) * 16 + Math.floor(x / 2)] += mag;
    }
  }
  return zeroMeanNormalize(out);
}

export function computeCenterCutout12FromGray(gray32: Float32Array): Float32Array {
  let mean = 0;
  for (let y = 8; y < 24; y++) {
    for (let x = 8; x < 24; x++) mean += gray32[y * 32 + x];
  }
  mean /= 256;
  const out = new Float32Array(12 * 12);
  for (let y = 0; y < 12; y++) {
    const sy = 8 + Math.floor((y * 16) / 12);
    for (let x = 0; x < 12; x++) {
      const sx = 8 + Math.floor((x * 16) / 12);
      out[y * 12 + x] = gray32[sy * 32 + sx] > mean ? 1 : 0;
    }
  }
  return zeroMeanNormalize(out);
}

export function computeHalfHsvHistFromRgba(
  rgba: Uint8ClampedArray | Uint8Array,
  w: number,
  h: number,
  half: 'top' | 'bottom',
  subtractBorderRgb?: [number, number, number]
): Float32Array {
  const hist = new Float32Array(18);
  const yStart = half === 'top' ? 0 : Math.floor(h / 2);
  const yEnd = half === 'top' ? Math.floor(h / 2) : h;
  let count = 0;
  for (let y = yStart; y < yEnd; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      let r = rgba[idx];
      let g = rgba[idx + 1];
      let b = rgba[idx + 2];
      if (subtractBorderRgb) {
        // Suppress pixels very close to the slot background/border color
        const dist =
          Math.abs(r - subtractBorderRgb[0]) +
          Math.abs(g - subtractBorderRgb[1]) +
          Math.abs(b - subtractBorderRgb[2]);
        if (dist < 48) continue;
      }
      const { h: hue, s, v } = rgbToHsv(r, g, b);
      if (v < 0.08) continue;
      if (s > 0.12) {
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
  if (count > 0) {
    for (let i = 0; i < hist.length; i++) hist[i] /= norm;
  }
  return hist;
}

/**
 * Detects purple/violet/indigo Prototype backdrop pixels (default mode) or green/teal
 * inverted Prototype backdrop pixels under Colorblind Modes where Gear Set and Prototype colors swap.
 */
export function isPrototypeSwapHuePixel(
  r: number,
  g: number,
  b: number,
  paletteMode: ResolvedColorblindMode = 'default'
): boolean {
  const { h, s, v } = rgbToHsv(r, g, b);
  if (s < 0.22 || v < 0.18) return false;
  // Standard Prototype purple/indigo/violet band (also Gear Set inverted band under some colorblind modes)
  if (h >= 238 && h <= 295) return true;
  // Under colorblind modes, Prototype can invert into green/teal while Gear Set shifts into cyan/blue/purple
  if (paletteMode !== 'default' && h >= 115 && h <= 178) return true;
  return false;
}

export function detectTileRarityFromRgba(
  rgba: Uint8ClampedArray | Uint8Array,
  w: number,
  h: number,
  paletteMode: ResolvedColorblindMode = 'default'
): {
  rarity: GearRarity;
  confidence: number;
  avgBorderRgb: [number, number, number];
  ambiguousColor: boolean;
  prototypeSwapSuspect: boolean;
} {
  const counts = { gearset: 0, exotic: 0, brand: 0 };
  let protoSwapWeight = 0;
  let totalSampleWeight = 0;
  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  let borderCount = 0;

  // Sample top bar (higher weight) + background area
  const topH = Math.max(2, Math.floor(h * 0.16));
  for (let y = 0; y < h; y += 2) {
    const weight = y < topH ? 3 : 1;
    for (let x = 0; x < w; x += 2) {
      const idx = (y * w + x) * 4;
      const r = rgba[idx];
      const g = rgba[idx + 1];
      const b = rgba[idx + 2];
      totalSampleWeight += weight;
      if (y < topH) {
        rSum += r;
        gSum += g;
        bSum += b;
        borderCount++;
      }
      if (isPrototypeSwapHuePixel(r, g, b, paletteMode)) {
        protoSwapWeight += weight;
      }
      const cls = classifyRarityPixel(r, g, b, paletteMode);
      if (cls) counts[cls] += weight;
    }
  }

  const total = counts.gearset + counts.exotic + counts.brand;
  const protoSwapRatio = totalSampleWeight > 0 ? protoSwapWeight / totalSampleWeight : 0;
  const prototypeSwapSuspect = protoSwapRatio >= 0.14;
  const avgBorderRgb: [number, number, number] =
    borderCount > 0
      ? [Math.round(rSum / borderCount), Math.round(gSum / borderCount), Math.round(bSum / borderCount)]
      : [40, 40, 40];

  if (total === 0) {
    return {
      rarity: 'brand',
      confidence: 0.35,
      avgBorderRgb,
      ambiguousColor: true,
      prototypeSwapSuspect,
    };
  }

  const sorted = (Object.entries(counts) as ['gearset' | 'exotic' | 'brand', number][]).sort(
    (a, b) => b[1] - a[1]
  );
  const topRarity = sorted[0][0];
  const ratio = sorted[0][1] / total;
  const runnerUpRatio = sorted[1] ? sorted[1][1] / total : 0;
  const confidence = Number(Math.min(0.98, 0.45 + ratio * 0.53).toFixed(3));
  const ambiguousColor =
    ratio < 0.62 ||
    ratio - runnerUpRatio < 0.24 ||
    paletteMode !== 'default' ||
    prototypeSwapSuspect;
  return {
    rarity: topRarity,
    confidence,
    avgBorderRgb,
    ambiguousColor,
    prototypeSwapSuspect,
  };
}

export function detectCoreColorFromRgba(
  rgba: Uint8ClampedArray | Uint8Array,
  w: number,
  h: number,
  paletteMode: ResolvedColorblindMode = 'default'
): { core: CoreAttributeType; confidence: number } {
  const counts: Record<CoreAttributeType, number> = {
    weapon_damage: 0,
    armor: 0,
    skill_tier: 0,
  };
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const cls = classifyCorePixel(rgba[idx], rgba[idx + 1], rgba[idx + 2], paletteMode);
      if (cls) counts[cls]++;
    }
  }
  const total = counts.weapon_damage + counts.armor + counts.skill_tier;
  if (total < 3) {
    return { core: 'weapon_damage', confidence: 0.3 };
  }
  const sorted = (Object.entries(counts) as [CoreAttributeType, number][]).sort(
    (a, b) => b[1] - a[1]
  );
  return {
    core: sorted[0][0],
    confidence: Number(Math.min(0.97, 0.45 + (sorted[0][1] / total) * 0.52).toFixed(3)),
  };
}
