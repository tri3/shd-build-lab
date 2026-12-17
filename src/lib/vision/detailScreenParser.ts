import { BRANDS, EXOTIC_GEARS, GEAR_SETS, GEAR_TALENTS, NAMED_GEARS } from '@/data/gear';
import { CORE_META, GEAR_SLOT_META, STAT_META } from '@/data/stats';
import { WEAPON_MODS, WEAPON_TALENTS, WEAPONS } from '@/data/weapons';
import { resolveCanonicalEntry } from '@/lib/core/bilingualDictionary';
import { detectArmorGridAnchorFromRgba } from '@/lib/vision/gridAnchorDetector';
import {
  CoreAttributeType,
  DivisionBuild,
  EquippedGear,
  EquippedWeapon,
  GearRarity,
  GearSlot,
  StatBonus,
  StatKey,
  WeaponSlot,
} from '@/types/build';
import type { ColorblindMode } from '@/types/unifiedImport';

export type DetailTargetSlot = GearSlot | WeaponSlot;

export interface ParsedDetailSlotResult {
  screenKind: 'detail';
  targetSlot: DetailTargetSlot;
  itemKind: 'gear' | 'weapon';
  rarity?: GearRarity;
  itemId?: string;
  namedId?: string;
  weaponId?: string;
  rawName?: string;
  rawNameEn?: string;
  coreType?: CoreAttributeType;
  coreValue?: number;
  attributes: StatBonus[];
  mods: StatBonus[];
  talentId?: string | null;
  rawTalentName?: string;
  weaponAttachments?: Partial<Record<'optics' | 'underbarrel' | 'magazine' | 'muzzle', string | null>>;
  expertise?: number;
  confidence: number;
  detectedLines: string[];
}

const SLOT_TEXT_PATTERNS: { slot: DetailTargetSlot; re: RegExp }[] = [
  { slot: 'mask', re: /(?:^|[\s/:：])(?:mask|マスク)(?:[\s/:：]|$)/i },
  { slot: 'backpack', re: /(?:^|[\s/:：])(?:backpack|バックパック)(?:[\s/:：]|$)/i },
  { slot: 'chest', re: /(?:^|[\s/:：])(?:chest|body\s*armor|チェスト|ボディアーマー)(?:[\s/:：]|$)/i },
  { slot: 'gloves', re: /(?:^|[\s/:：])(?:gloves?|グローブ)(?:[\s/:：]|$)/i },
  { slot: 'holster', re: /(?:^|[\s/:：])(?:holster|ホルスター)(?:[\s/:：]|$)/i },
  { slot: 'kneepads', re: /(?:^|[\s/:：])(?:kneepads?|knee\s*pads?|ニーパッド)(?:[\s/:：]|$)/i },
  {
    slot: 'primary',
    re: /(?:^|[\s/:：])(?:assault\s*rifle|submachine\s*gun|light\s*machine\s*gun|rifle|marksman\s*rifle|shotgun|アサルトライフル|サブマシンガン|ライトマシンガン|ライフル|マークスマンライフル|ショットガン)(?:[\s/:：]|$)/i,
  },
  { slot: 'sidearm', re: /(?:^|[\s/:：])(?:pistol|sidearm|ピストル|サイドアーム)(?:[\s/:：]|$)/i },
];

const STAT_LINE_RULES: { stat: StatKey; re: RegExp }[] = [
  { stat: 'chc', re: /(?:critical\s*hit\s*chance|crit\s*chance|クリティカル率|クリティカルヒット確率|chc)\s*[:：]?\s*\+?([\d.]+)\s*%?/i },
  { stat: 'chd', re: /(?:critical\s*hit\s*damage|crit\s*damage|クリティカルダメージ|クリティカルヒットダメージ|chd)\s*[:：]?\s*\+?([\d.]+)\s*%?/i },
  { stat: 'hsd', re: /(?:headshot\s*damage|ヘッドショットダメージ|hsd)\s*[:：]?\s*\+?([\d.]+)\s*%?/i },
  { stat: 'dtooc', re: /(?:damage\s*to\s*targets?\s*out\s*of\s*cover|dttooc|dtooc|カバー外のターゲットへのダメージ|カバー外ダメージ)\s*[:：]?\s*\+?([\d.]+)\s*%?/i },
  { stat: 'dta', re: /(?:damage\s*to\s*armor|dta|アーマーダメージ)\s*[:：]?\s*\+?([\d.]+)\s*%?/i },
  { stat: 'dth', re: /(?:damage\s*to\s*health|dth|hpダメージ|ヘルスダメージ)\s*[:：]?\s*\+?([\d.]+)\s*%?/i },
  { stat: 'weapon_handling', re: /(?:weapon\s*handling|武器ハンドリング)\s*[:：]?\s*\+?([\d.]+)\s*%?/i },
  { stat: 'armor_regen_flat', re: /(?:armor\s*regeneration|armor\s*regen|アーマー自動回復)\s*[:：]?\s*\+?([\d,]+)(?!\s*%)/i },
  { stat: 'hazard_prot', re: /(?:hazard\s*protection|状態異常耐性)\s*[:：]?\s*\+?([\d.]+)\s*%?/i },
  { stat: 'explosive_res', re: /(?:explosive\s*resistance|爆発耐性)\s*[:：]?\s*\+?([\d.]+)\s*%?/i },
  { stat: 'health_flat', re: /(?:health|hp|ヘルス)\s*[:：]?\s*\+?([\d,]+)/i },
  { stat: 'skill_damage', re: /(?:skill\s*damage|スキルダメージ)\s*[:：]?\s*\+?([\d.]+)\s*%?/i },
  { stat: 'skill_haste', re: /(?:skill\s*haste|スキルヘイスト)\s*[:：]?\s*\+?([\d.]+)\s*%?/i },
  { stat: 'skill_repair', re: /(?:repair\s*skills?|skill\s*repair|スキル修復)\s*[:：]?\s*\+?([\d.]+)\s*%?/i },
  { stat: 'status_effects', re: /(?:status\s*effects?|ステータス効果)\s*[:：]?\s*\+?([\d.]+)\s*%?/i },
  { stat: 'pfe', re: /(?:protection\s*from\s*elites|pfe|エリート防御)\s*[:：]?\s*\+?([\d.]+)\s*%?/i },
  { stat: 'incoming_repairs', re: /(?:incoming\s*repairs?|回復量増加)\s*[:：]?\s*\+?([\d.]+)\s*%?/i },
  { stat: 'armor_on_kill_flat', re: /(?:armor\s*on\s*kill|キル時アーマー回復)\s*[:：]?\s*\+?([\d,]{4,6})(?!\s*%)/i },
  { stat: 'disrupt_res', re: /(?:disrupt\s*resistance|電波妨害耐性|妨害耐性)\s*[:：]?\s*\+?([\d.]+)\s*%?/i },
  { stat: 'bleed_res', re: /(?:bleed\s*resistance|出血耐性)\s*[:：]?\s*\+?([\d.]+)\s*%?/i },
  { stat: 'burn_res', re: /(?:burn\s*resistance|炎上耐性)\s*[:：]?\s*\+?([\d.]+)\s*%?/i },
  { stat: 'shock_res', re: /(?:shock\s*resistance|ショック耐性)\s*[:：]?\s*\+?([\d.]+)\s*%?/i },
  { stat: 'disorient_res', re: /(?:disorient\s*resistance|混乱耐性)\s*[:：]?\s*\+?([\d.]+)\s*%?/i },
  { stat: 'blind_deaf_res', re: /(?:blind\/?deaf\s*resistance|視覚奪取耐性)\s*[:：]?\s*\+?([\d.]+)\s*%?/i },
  { stat: 'ensnare_res', re: /(?:ensnare\s*resistance|トラップ耐性)\s*[:：]?\s*\+?([\d.]+)\s*%?/i },
  { stat: 'pulse_res', re: /(?:pulse\s*resistance|パルス耐性)\s*[:：]?\s*\+?([\d.]+)\s*%?/i },
  { stat: 'skill_duration', re: /(?:skill\s*duration|スキル持続時間)\s*[:：]?\s*\+?([\d.]+)\s*%?/i },
];

/**
 * Pure JA/EN text parser for Item Detail Screen OCR or Vision extracted text.
 * Supports both Japanese UI (コア特性 / 特性 / タレント / MOD) and English UI
 * (Core Attribute / Attributes / Talent / Mod / Critical Hit Chance / Weapon Damage).
 */
export function parseDetailScreenText(
  rawText: string,
  forcedSlot?: DetailTargetSlot
): ParsedDetailSlotResult {
  const lines = rawText
    .normalize('NFKC')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  let targetSlot: DetailTargetSlot | undefined = forcedSlot;
  let rarity: GearRarity | undefined;
  let itemId: string | undefined;
  let namedId: string | undefined;
  let weaponId: string | undefined;
  let rawName: string | undefined;
  let rawNameEn: string | undefined;
  let coreType: CoreAttributeType | undefined;
  let coreValue: number | undefined;
  let talentId: string | null | undefined;
  let rawTalentName: string | undefined;
  let expertise: number | undefined;
  const attributes: StatBonus[] = [];
  const mods: StatBonus[] = [];
  const detectedLines: string[] = [];

  let section: 'header' | 'core' | 'attributes' | 'talent' | 'mod' = 'header';

  for (const line of lines) {
    // Section header switches (JA + EN — avoid ASCII \b on Japanese strings!)
    if (/^(?:core\s*attributes?|コア特性)(?:\s|[:：]|$)/i.test(line)) {
      section = 'core';
      continue;
    }
    if (/^(?:attributes?|特性)(?:\s|[:：]|$)/i.test(line)) {
      section = 'attributes';
      continue;
    }
    if (/^(?:talents?|タレント)(?:\s|[:：]|$)/i.test(line)) {
      section = 'talent';
      continue;
    }
    if (/^(?:mods?|gear\s*mod|modスロット|改造|モッド)(?:\s|[:：]|$)/i.test(line)) {
      section = 'mod';
      continue;
    }

    // Expertise grade
    const expMatch = line.match(/(?:grade|expertise|熟練度|グレード)\s*[:：]?\s*(\d{1,2})/i);
    if (expMatch) {
      expertise = Math.min(30, Math.max(0, Number(expMatch[1])));
      detectedLines.push(`Expertise: +${expertise}`);
    }

    // Detect slot type from text if not forced
    if (!targetSlot) {
      for (const sp of SLOT_TEXT_PATTERNS) {
        if (sp.re.test(line)) {
          targetSlot = sp.slot;
          break;
        }
      }
    }

    // Core values (JA + EN)
    const wdCore = line.match(/(?:weapon\s*damage|武器ダメージ)\s*[:：]?\s*\+?([\d.]+)\s*%/i);
    if (wdCore && (section === 'core' || !coreType)) {
      const val = Number(wdCore[1]);
      if (val > 0 && val <= 20) {
        coreType = 'weapon_damage';
        coreValue = val;
        detectedLines.push(`Core: Weapon Damage +${val}%`);
        continue;
      }
    }
    const armCore = line.match(/(?:^|\b)(?:armor|アーマー)\s*[:：]?\s*\+?([\d,]{5,7})(?!\s*%)/i);
    if (armCore && (section === 'core' || !coreType)) {
      const val = Number(armCore[1].replace(/,/g, ''));
      if (val >= 50000 && val <= 250000) {
        coreType = 'armor';
        coreValue = val;
        detectedLines.push(`Core: Armor +${val}`);
        continue;
      }
    }
    const stCore = line.match(/(?:skill\s*tier|スキルクラス)\s*[:：]?\s*\+?([1-2])/i);
    if (stCore && (section === 'core' || !coreType)) {
      coreType = 'skill_tier';
      coreValue = Number(stCore[1]);
      detectedLines.push(`Core: Skill Tier +${coreValue}`);
      continue;
    }

    // Stat lines (attributes or mods)
    let matchedStat = false;
    for (const rule of STAT_LINE_RULES) {
      const m = line.match(rule.re);
      if (m) {
        const val = Number(m[1].replace(/,/g, ''));
        if (Number.isFinite(val) && val > 0) {
          const bonus: StatBonus = { stat: rule.stat, value: val };
          if (section === 'mod' || /mod|モッド/i.test(line)) {
            mods.push(bonus);
            detectedLines.push(`Mod: ${rule.stat} +${val}`);
          } else {
            attributes.push(bonus);
            detectedLines.push(`Attr: ${rule.stat} +${val}`);
          }
          matchedStat = true;
          break;
        }
      }
    }
    if (matchedStat) continue;

    // Talent name resolution
    if (section === 'talent' && !talentId) {
      const tHit = resolveCanonicalEntry(line, ['gear_talent', 'weapon_talent']);
      if (tHit) {
        talentId = tHit.id;
        rawTalentName = tHit.name_ja;
        detectedLines.push(`Talent: ${tHit.name_ja} / ${tHit.name_en}`);
        continue;
      }
    }

    // Header / item identification (official name, named, exotic, gearset, brand, weapon)
    if (!itemId && !weaponId) {
      const hit = resolveCanonicalEntry(line, [
        'exotic_gear',
        'named_gear',
        'gearset',
        'brand',
        'weapon',
      ]);
      if (hit) {
        if (hit.kind === 'weapon') {
          weaponId = hit.id;
          rawName = hit.name_ja;
          rawNameEn = hit.name_en;
          if (!targetSlot) {
            const wDef = WEAPONS.find((w) => w.id === hit.id);
            targetSlot = wDef?.category === 'pistol' ? 'sidearm' : 'primary';
          }
          detectedLines.push(`Weapon: ${hit.name_ja} / ${hit.name_en}`);
        } else if (hit.kind === 'exotic_gear') {
          rarity = 'exotic';
          itemId = hit.id;
          rawName = hit.name_ja;
          rawNameEn = hit.name_en;
          if (!targetSlot && hit.slot) targetSlot = hit.slot;
          detectedLines.push(`Exotic: ${hit.name_ja} / ${hit.name_en}`);
        } else if (hit.kind === 'named_gear') {
          rarity = 'named';
          itemId = hit.brandId || '';
          namedId = hit.id;
          rawName = hit.name_ja;
          rawNameEn = hit.name_en;
          if (!targetSlot && hit.slot) targetSlot = hit.slot;
          if (hit.fixedTalentId && !talentId) talentId = hit.fixedTalentId;
          detectedLines.push(`Named: ${hit.name_ja} / ${hit.name_en}`);
        } else if (hit.kind === 'gearset') {
          rarity = 'gearset';
          itemId = hit.id;
          rawName = hit.name_ja;
          rawNameEn = hit.name_en;
          detectedLines.push(`GearSet: ${hit.name_ja} / ${hit.name_en}`);
        } else if (hit.kind === 'brand') {
          rarity = 'brand';
          itemId = hit.id;
          rawName = hit.name_ja;
          rawNameEn = hit.name_en;
          detectedLines.push(`Brand: ${hit.name_ja} / ${hit.name_en}`);
        }
      }
    }
  }

  const finalSlot: DetailTargetSlot = targetSlot ?? 'mask';
  const isWeapon = finalSlot === 'primary' || finalSlot === 'secondary' || finalSlot === 'sidearm';

  return {
    screenKind: 'detail',
    targetSlot: finalSlot,
    itemKind: isWeapon ? 'weapon' : 'gear',
    rarity,
    itemId,
    namedId,
    weaponId,
    rawName,
    rawNameEn,
    coreType,
    coreValue,
    attributes,
    mods,
    talentId,
    rawTalentName,
    expertise,
    confidence: detectedLines.length >= 2 ? 0.92 : detectedLines.length === 1 ? 0.72 : 0.35,
    detectedLines,
  };
}

/**
 * Auto-detect whether an uploaded screenshot is an Inventory Overview (2x3 gear block)
 * or an Item Detail Screen (single item status panel).
 */
export async function detectScreenshotScreenType(
  imageDataUrl: string
): Promise<'overview' | 'detail'> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const w = Math.min(480, img.naturalWidth || img.width);
      const h = Math.round(((img.naturalHeight || img.height) * w) / Math.max(1, img.naturalWidth || img.width));
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      if (!ctx) return resolve('overview');
      ctx.drawImage(img, 0, 0, w, h);
      const data = ctx.getImageData(0, 0, w, h);
      // Tall/portrait crops are almost always item detail panels
      if (h > w * 1.15) return resolve('detail');
      const anchor = detectArmorGridAnchorFromRgba(data.data, w, h);
      resolve(anchor.isOverviewScreen ? 'overview' : 'detail');
    };
    img.onerror = () => resolve('overview');
    img.src = imageDataUrl;
  });
}

/**
 * Analyze a JA/EN item detail screenshot via `/api/import-unified` (`action: 'vision_detail'`)
 * with optional supplementary text fallback if no Gemini API key is configured.
 */
export async function analyzeDetailScreenshot(params: {
  imageDataUrl: string;
  forcedSlot?: DetailTargetSlot;
  supplementaryText?: string;
  apiKey?: string;
  colorblindMode?: ColorblindMode;
}): Promise<ParsedDetailSlotResult> {
  const res = await fetch('/api/import-unified', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'vision_detail',
      colorblindMode: params.colorblindMode,
      imageDataUrl: params.imageDataUrl,
      forcedSlot: params.forcedSlot,
      extraNotes: params.supplementaryText || undefined,
      apiKey: params.apiKey?.trim() || undefined,
    }),
  });

  const data = (await res.json()) as ParsedDetailSlotResult & { error?: string };
  if (!res.ok) {
    // Graceful fallback to supplementary text if API key is missing
    if (params.supplementaryText?.trim()) {
      return parseDetailScreenText(params.supplementaryText, params.forcedSlot);
    }
    throw new Error(data.error || `Detail screenshot parse failed (${res.status})`);
  }
  return data;
}

/**
 * Pinpoint-overwrite ONLY the target slot in an existing DivisionBuild using
 * exact rolls (%), mods, weapon attachments, and talent from a Detail Screen parse.
 */
export function applyDetailOverwriteToBuild(
  currentBuild: DivisionBuild,
  detail: ParsedDetailSlotResult
): { nextBuild: DivisionBuild; overwrittenSlot: DetailTargetSlot; summary: string } {
  const next = structuredClone(currentBuild);
  const slot = detail.targetSlot;

  if (detail.itemKind === 'weapon' && (slot === 'primary' || slot === 'secondary' || slot === 'sidearm')) {
    const cur: EquippedWeapon = next.weapons[slot];
    const wDef = detail.weaponId ? WEAPONS.find((w) => w.id === detail.weaponId) : undefined;
    if (wDef) {
      cur.weaponId = wDef.id;
      cur.customNameJa = undefined;
      cur.customNameEn = undefined;
      cur.core2Value = wDef.core2Max;
      if (wDef.fixedTalentId) cur.talentId = wDef.fixedTalentId;
      if (wDef.rarity === 'exotic') cur.talentId = null;
    } else if (detail.rawName) {
      cur.customNameJa = detail.rawName;
      cur.customNameEn = detail.rawNameEn;
    }
    if (detail.coreValue && detail.coreValue > 0 && detail.coreValue <= 20) {
      cur.core1Value = detail.coreValue;
    }
    if (detail.attributes[0]) {
      cur.attribute3 = detail.attributes[0];
    }
    if (detail.talentId && (!wDef || (wDef.rarity !== 'exotic' && !wDef.fixedTalentId))) {
      const wt = WEAPON_TALENTS.find((t) => t.id === detail.talentId);
      if (wt) cur.talentId = wt.id;
    }
    if (detail.weaponAttachments) {
      for (const modSlot of ['optics', 'underbarrel', 'magazine', 'muzzle'] as const) {
        const modId = detail.weaponAttachments[modSlot];
        if (modId && WEAPON_MODS.some((m) => m.id === modId && m.slot === modSlot)) {
          cur.mods[modSlot] = modId;
        }
      }
    }
    if (detail.expertise !== undefined) cur.expertise = detail.expertise;

    return {
      nextBuild: next,
      overwrittenSlot: slot,
      summary: `${slot}: ${wDef?.nameJa ?? detail.rawName ?? 'Updated'}`,
    };
  }

  const gSlot = slot as GearSlot;
  const cur: EquippedGear = next.gear[gSlot];
  const slotMeta = GEAR_SLOT_META[gSlot];

  if (detail.rarity === 'exotic' && detail.itemId) {
    const ex = EXOTIC_GEARS.find((e) => e.id === detail.itemId);
    if (ex) {
      cur.rarity = 'exotic';
      cur.itemId = ex.id;
      cur.namedId = undefined;
      cur.customNameJa = undefined;
      cur.customNameEn = undefined;
      cur.core = { type: ex.defaultCore, value: detail.coreValue ?? CORE_META[ex.defaultCore].max };
      cur.attributes = detail.attributes.length > 0 ? detail.attributes : [...ex.fixedAttributes];
      cur.talentId = null;
    }
  } else if (detail.rarity === 'named' && detail.namedId) {
    const nm = NAMED_GEARS.find((n) => n.id === detail.namedId);
    if (nm) {
      cur.rarity = 'named';
      cur.itemId = nm.brandId;
      cur.namedId = nm.id;
      cur.customNameJa = undefined;
      cur.customNameEn = undefined;
      const cType = detail.coreType ?? nm.defaultCore;
      cur.core = { type: cType, value: detail.coreValue ?? CORE_META[cType].max };
      if (detail.attributes.length > 0) cur.attributes = detail.attributes.slice(0, 2);
      else if (nm.fixedAttribute) cur.attributes = [nm.fixedAttribute, ...(cur.attributes.slice(1))];
      cur.talentId = nm.fixedTalentId ?? detail.talentId ?? cur.talentId;
      if (nm.extraModSlot && cur.mods.length < 2) cur.mods.push(null);
    }
  } else if (detail.rarity === 'gearset' && detail.itemId) {
    const gs = GEAR_SETS.find((g) => g.id === detail.itemId);
    if (gs) {
      cur.rarity = 'gearset';
      cur.itemId = gs.id;
      cur.namedId = undefined;
      cur.customNameJa = undefined;
      cur.customNameEn = undefined;
      const cType = detail.coreType ?? gs.defaultCore;
      cur.core = { type: cType, value: detail.coreValue ?? CORE_META[cType].max };
      if (detail.attributes.length > 0) cur.attributes = detail.attributes.slice(0, 1);
      cur.talentId = null;
    }
  } else if (detail.itemId) {
    const br = BRANDS.find((b) => b.id === detail.itemId);
    if (br) {
      cur.rarity = 'brand';
      cur.itemId = br.id;
      cur.namedId = undefined;
      cur.customNameJa = undefined;
      cur.customNameEn = undefined;
      const cType = detail.coreType ?? br.defaultCore;
      cur.core = { type: cType, value: detail.coreValue ?? CORE_META[cType].max };
      if (detail.attributes.length > 0) cur.attributes = detail.attributes.slice(0, 2);
      if (detail.talentId && slotMeta.hasTalent) {
        const gt = GEAR_TALENTS.find((t) => t.id === detail.talentId && t.slot === gSlot);
        if (gt) cur.talentId = gt.id;
      }
    }
  } else {
    // Only update rolls/mods/talent when item name wasn't changed
    if (detail.coreType) {
      cur.core = {
        type: detail.coreType,
        value: detail.coreValue ?? CORE_META[detail.coreType].max,
      };
    }
    if (detail.attributes.length > 0) {
      cur.attributes = detail.attributes.slice(0, cur.rarity === 'gearset' ? 1 : 2);
    }
    if (detail.talentId && slotMeta.hasTalent) {
      const gt = GEAR_TALENTS.find((t) => t.id === detail.talentId && t.slot === gSlot);
      if (gt) cur.talentId = gt.id;
    }
  }

  // Exact MOD overwrite
  if (detail.mods.length > 0 && slotMeta.hasModSlot) {
    const validMods = detail.mods.filter((m) => Boolean(STAT_META[m.stat]?.gearModMax));
    if (validMods.length > 0) {
      const targetLen = Math.max(cur.mods.length, validMods.length);
      cur.mods = Array.from({ length: targetLen }, (_, i) => validMods[i] ?? cur.mods[i] ?? null);
    }
  }

  if (detail.expertise !== undefined) cur.expertise = detail.expertise;

  return {
    nextBuild: next,
    overwrittenSlot: gSlot,
    summary: `${slotMeta.nameJa}: ${detail.rawName ?? cur.itemId} (${detail.detectedLines.length}項目上書き)`,
  };
}
