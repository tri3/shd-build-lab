import { deflateSync, inflateSync } from 'fflate';
import { PRESET_BUILDS } from '@/data/presets';
import {
  CoreAttributeType,
  DivisionBuild,
  EquippedGear,
  EquippedWeapon,
  GearRarity,
  GearSlot,
  PresetCategory,
  PrototypeAugmentId,
  PrototypeConfig,
  ShdWatchState,
  StatKey,
  WeaponSlot,
} from '@/types/build';

const PRESET_PREFIX = 'p.';
const COMPRESSED_PREFIX = 'z2.';

const GEAR_SLOTS: GearSlot[] = ['mask', 'backpack', 'chest', 'gloves', 'holster', 'kneepads'];
const WEAPON_SLOTS: WeaponSlot[] = ['primary', 'secondary', 'sidearm'];
const RARITY_LIST: GearRarity[] = ['brand', 'gearset', 'named', 'exotic'];
const CORE_LIST: CoreAttributeType[] = ['weapon_damage', 'armor', 'skill_tier'];
const SHD_KEYS: (keyof ShdWatchState)[] = [
  'weaponDamage',
  'chc',
  'chd',
  'hsd',
  'armor',
  'health',
  'explosiveRes',
  'hazardProt',
  'skillDamage',
  'skillHaste',
  'skillRepair',
  'skillDuration',
  'accuracy',
  'stability',
  'reloadSpeed',
  'ammoCapacity',
];

type CompactStat = [StatKey, number];
type CompactProto = [
  0 | 1,
  PrototypeAugmentId,
  number,
  string | 0,
  CompactStat | 0,
];

interface CompactGearExtra {
  n?: string; // namedId
  cj?: string; // customNameJa
  ce?: string; // customNameEn
  ct?: string; // customTalentNameJa
  p?: CompactProto; // prototype
}

type CompactGear = [
  number, // rarity index
  string, // itemId
  number, // core type index
  number, // core value
  CompactStat[], // attributes
  (CompactStat | 0)[], // mods
  string | 0, // talentId
  number, // expertise
  CompactGearExtra?,
];

interface CompactWeaponExtra {
  cj?: string; // customNameJa
  ce?: string; // customNameEn
  ct?: string; // customTalentNameJa
  p?: CompactProto; // prototype
}

type CompactWeapon = [
  string, // weaponId
  number, // core1Value
  number, // core2Value
  CompactStat, // attribute3
  string | 0, // talentId
  [string | 0, string | 0, string | 0, string | 0] | 0, // mods
  number, // expertise
  CompactWeaponExtra?,
];

interface CompactMetaExtra {
  rp?: 1; // inherit omitted/null text fields from built-in preset matching id
  ne?: string | null; // nameEn
  de?: string | null; // descriptionEn
  ps?: string | null; // playstyle
  pe?: string | null; // playstyleEn
  pc?: PresetCategory | null; // presetCategory
  pt?: string[] | null; // presetTags
}

type CompactBuildV2 = [
  string, // id
  string | 0, // name (0 = inherit from preset when rp=1)
  string | 0, // description (0 = inherit from preset when rp=1)
  string | 0, // author (0 = inherit from preset when rp=1)
  string | 0, // updatedAt (0 = inherit from preset when rp=1)
  string, // specializationId
  string | 0, // grenadeId
  [string, string], // skills
  0 | 1 | number[], // shdWatch (1 = all 50, 0 = all 0, or 16 numbers)
  CompactWeapon[], // weapons [primary, secondary, sidearm]
  CompactGear[], // gear [mask, backpack, chest, gloves, holster, kneepads]
  CompactMetaExtra?,
];

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    for (let j = 0; j < slice.length; j++) {
      binary += String.fromCharCode(slice[j]);
    }
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(input: string): Uint8Array {
  let base64 = input.trim().replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4) {
    base64 += '=';
  }
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function normalizeNullishForPresetCompare(build: DivisionBuild): string {
  return JSON.stringify(build, (k, v) => {
    if ((k === 'schematicBonus' || k === 'schematicId') && v === null) return undefined;
    return v;
  });
}

function sameStringArray(a?: string[], b?: string[]): boolean {
  if (!a && !b) return true;
  if (!a || !b || a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function packProto(proto?: PrototypeConfig): CompactProto | undefined {
  if (!proto) return undefined;
  if (!proto.enabled && !proto.schematicId && !proto.schematicBonus) return undefined;
  return [
    proto.enabled ? 1 : 0,
    proto.augmentId,
    proto.augmentLevel,
    proto.schematicId || 0,
    proto.schematicBonus ? [proto.schematicBonus.stat, proto.schematicBonus.value] : 0,
  ];
}

function unpackProto(compact?: CompactProto): PrototypeConfig | undefined {
  if (!compact) return undefined;
  const proto: PrototypeConfig = {
    enabled: compact[0] === 1,
    augmentId: compact[1],
    augmentLevel: compact[2],
  };
  if (compact[3] !== 0) {
    proto.schematicId = compact[3];
  }
  if (compact[4] !== 0) {
    proto.schematicBonus = { stat: compact[4][0], value: compact[4][1] };
  }
  return proto;
}

function packShdWatch(shd: ShdWatchState): 0 | 1 | number[] {
  const vals = SHD_KEYS.map((k) => shd[k] ?? 0);
  if (vals.every((v) => v === 50)) return 1;
  if (vals.every((v) => v === 0)) return 0;
  return vals;
}

function unpackShdWatch(compact: 0 | 1 | number[]): ShdWatchState {
  const out = {} as ShdWatchState;
  for (let i = 0; i < SHD_KEYS.length; i++) {
    const key = SHD_KEYS[i];
    out[key] = compact === 1 ? 50 : compact === 0 ? 0 : (compact[i] ?? 0);
  }
  return out;
}

function packBuildV2(build: DivisionBuild, basePreset?: DivisionBuild): CompactBuildV2 {
  const weapons: CompactWeapon[] = WEAPON_SLOTS.map((slot) => {
    const w = build.weapons[slot];
    const modsArr: [string | 0, string | 0, string | 0, string | 0] = [
      w.mods.optics || 0,
      w.mods.underbarrel || 0,
      w.mods.magazine || 0,
      w.mods.muzzle || 0,
    ];
    const hasMods = modsArr.some((m) => m !== 0);
    const extra: CompactWeaponExtra = {};
    if (w.customNameJa) extra.cj = w.customNameJa;
    if (w.customNameEn) extra.ce = w.customNameEn;
    if (w.customTalentNameJa) extra.ct = w.customTalentNameJa;
    const proto = packProto(w.prototype);
    if (proto) extra.p = proto;
    const row: CompactWeapon = [
      w.weaponId,
      w.core1Value,
      w.core2Value,
      [w.attribute3.stat, w.attribute3.value],
      w.talentId || 0,
      hasMods ? modsArr : 0,
      w.expertise,
    ];
    if (Object.keys(extra).length > 0) row.push(extra);
    return row;
  });

  const gear: CompactGear[] = GEAR_SLOTS.map((slot) => {
    const g = build.gear[slot];
    const extra: CompactGearExtra = {};
    if (g.namedId) extra.n = g.namedId;
    if (g.customNameJa) extra.cj = g.customNameJa;
    if (g.customNameEn) extra.ce = g.customNameEn;
    if (g.customTalentNameJa) extra.ct = g.customTalentNameJa;
    const proto = packProto(g.prototype);
    if (proto) extra.p = proto;
    const row: CompactGear = [
      Math.max(0, RARITY_LIST.indexOf(g.rarity)),
      g.itemId,
      Math.max(0, CORE_LIST.indexOf(g.core.type)),
      g.core.value,
      g.attributes.map((a) => [a.stat, a.value]),
      g.mods.map((m) => (m ? [m.stat, m.value] : 0)),
      g.talentId || 0,
      g.expertise,
    ];
    if (Object.keys(extra).length > 0) row.push(extra);
    return row;
  });

  const metaExtra: CompactMetaExtra = {};
  if (basePreset) {
    metaExtra.rp = 1;
    if (build.nameEn !== basePreset.nameEn) metaExtra.ne = build.nameEn ?? null;
    if (build.descriptionEn !== basePreset.descriptionEn) metaExtra.de = build.descriptionEn ?? null;
    if (build.playstyle !== basePreset.playstyle) metaExtra.ps = build.playstyle ?? null;
    if (build.playstyleEn !== basePreset.playstyleEn) metaExtra.pe = build.playstyleEn ?? null;
    if (build.presetCategory !== basePreset.presetCategory) metaExtra.pc = build.presetCategory ?? null;
    if (!sameStringArray(build.presetTags, basePreset.presetTags)) {
      metaExtra.pt = build.presetTags ?? null;
    }
  } else {
    if (build.nameEn) metaExtra.ne = build.nameEn;
    if (build.descriptionEn) metaExtra.de = build.descriptionEn;
    if (build.playstyle) metaExtra.ps = build.playstyle;
    if (build.playstyleEn) metaExtra.pe = build.playstyleEn;
    if (build.presetCategory) metaExtra.pc = build.presetCategory;
    if (build.presetTags && build.presetTags.length > 0) metaExtra.pt = build.presetTags;
  }

  const packed: CompactBuildV2 = [
    build.id,
    basePreset && build.name === basePreset.name ? 0 : build.name,
    basePreset && build.description === basePreset.description ? 0 : build.description,
    basePreset && build.author === basePreset.author ? 0 : build.author,
    basePreset && build.updatedAt === basePreset.updatedAt ? 0 : build.updatedAt,
    build.specializationId,
    build.grenadeId || 0,
    build.skills,
    packShdWatch(build.shdWatch),
    weapons,
    gear,
  ];
  if (Object.keys(metaExtra).length > 0) {
    packed.push(metaExtra);
  }
  return packed;
}

function unpackBuildV2(packed: CompactBuildV2): DivisionBuild | null {
  if (!Array.isArray(packed) || packed.length < 11) return null;
  const [
    id,
    nameRaw,
    descriptionRaw,
    authorRaw,
    updatedAtRaw,
    specializationId,
    grenadeId,
    skills,
    shdCompact,
    weaponsCompact,
    gearCompact,
    metaExtra,
  ] = packed;

  if (!Array.isArray(weaponsCompact) || weaponsCompact.length !== 3) return null;
  if (!Array.isArray(gearCompact) || gearCompact.length !== 6) return null;

  const basePreset =
    metaExtra?.rp === 1 ? PRESET_BUILDS.find((p) => p.id === id) : undefined;

  const weapons = {} as Record<WeaponSlot, EquippedWeapon>;
  WEAPON_SLOTS.forEach((slot, idx) => {
    const row = weaponsCompact[idx];
    const modsRaw = row[5];
    const extra = row[7];
    const weapon: EquippedWeapon = {
      slot,
      weaponId: row[0],
      core1Value: row[1],
      core2Value: row[2],
      attribute3: { stat: row[3][0], value: row[3][1] },
      talentId: row[4] === 0 ? null : row[4],
      mods:
        modsRaw === 0
          ? { optics: null, underbarrel: null, magazine: null, muzzle: null }
          : {
              optics: modsRaw[0] === 0 ? null : modsRaw[0],
              underbarrel: modsRaw[1] === 0 ? null : modsRaw[1],
              magazine: modsRaw[2] === 0 ? null : modsRaw[2],
              muzzle: modsRaw[3] === 0 ? null : modsRaw[3],
            },
      expertise: row[6],
    };
    if (extra?.cj) weapon.customNameJa = extra.cj;
    if (extra?.ce) weapon.customNameEn = extra.ce;
    if (extra?.ct) weapon.customTalentNameJa = extra.ct;
    const proto = unpackProto(extra?.p);
    if (proto) weapon.prototype = proto;
    weapons[slot] = weapon;
  });

  const gear = {} as Record<GearSlot, EquippedGear>;
  GEAR_SLOTS.forEach((slot, idx) => {
    const row = gearCompact[idx];
    const extra = row[8];
    const item: EquippedGear = {
      slot,
      rarity: RARITY_LIST[row[0]] ?? 'brand',
      itemId: row[1],
      core: {
        type: CORE_LIST[row[2]] ?? 'weapon_damage',
        value: row[3],
      },
      attributes: row[4].map(([stat, value]) => ({ stat, value })),
      mods: row[5].map((m) => (m === 0 ? null : { stat: m[0], value: m[1] })),
      talentId: row[6] === 0 ? null : row[6],
      expertise: row[7],
    };
    if (extra?.n) item.namedId = extra.n;
    if (extra?.cj) item.customNameJa = extra.cj;
    if (extra?.ce) item.customNameEn = extra.ce;
    if (extra?.ct) item.customTalentNameJa = extra.ct;
    const proto = unpackProto(extra?.p);
    if (proto) item.prototype = proto;
    gear[slot] = item;
  });

  const build: DivisionBuild = {
    id,
    name: nameRaw === 0 ? (basePreset?.name ?? '') : nameRaw,
    description: descriptionRaw === 0 ? (basePreset?.description ?? '') : descriptionRaw,
    author: authorRaw === 0 ? (basePreset?.author ?? '') : authorRaw,
    updatedAt: updatedAtRaw === 0 ? (basePreset?.updatedAt ?? '') : updatedAtRaw,
    specializationId,
    weapons,
    gear,
    skills,
    shdWatch: unpackShdWatch(shdCompact),
  };
  if (grenadeId !== 0) build.grenadeId = grenadeId;

  if (basePreset) {
    const nameEn = metaExtra && 'ne' in metaExtra ? metaExtra.ne : basePreset.nameEn;
    const descriptionEn = metaExtra && 'de' in metaExtra ? metaExtra.de : basePreset.descriptionEn;
    const playstyle = metaExtra && 'ps' in metaExtra ? metaExtra.ps : basePreset.playstyle;
    const playstyleEn = metaExtra && 'pe' in metaExtra ? metaExtra.pe : basePreset.playstyleEn;
    const presetCategory = metaExtra && 'pc' in metaExtra ? metaExtra.pc : basePreset.presetCategory;
    const presetTags = metaExtra && 'pt' in metaExtra ? metaExtra.pt : basePreset.presetTags;
    if (nameEn) build.nameEn = nameEn;
    if (descriptionEn) build.descriptionEn = descriptionEn;
    if (playstyle) build.playstyle = playstyle;
    if (playstyleEn) build.playstyleEn = playstyleEn;
    if (presetCategory) build.presetCategory = presetCategory;
    if (presetTags && presetTags.length > 0) build.presetTags = [...presetTags];
  } else {
    if (metaExtra?.ne) build.nameEn = metaExtra.ne;
    if (metaExtra?.de) build.descriptionEn = metaExtra.de;
    if (metaExtra?.ps) build.playstyle = metaExtra.ps;
    if (metaExtra?.pe) build.playstyleEn = metaExtra.pe;
    if (metaExtra?.pc) build.presetCategory = metaExtra.pc;
    if (metaExtra?.pt) build.presetTags = metaExtra.pt;
  }

  return build;
}

/**
 * Encodes a build into a compact URL parameter:
 * - Unmodified built-in presets -> `p.<presetId>` (~25-40 chars)
 * - Edited presets & custom builds -> `z2.<deflate+base64url>` (~450-850 chars)
 * Always well under X (Twitter) t.co URL length limits so links & OGP cards work reliably.
 */
export function encodeBuildToParam(build: DivisionBuild): string {
  try {
    const basePreset = PRESET_BUILDS.find((p) => p.id === build.id);
    if (
      basePreset &&
      normalizeNullishForPresetCompare(build) === normalizeNullishForPresetCompare(basePreset)
    ) {
      return `${PRESET_PREFIX}${basePreset.id}`;
    }

    const compact = packBuildV2(build, basePreset);
    const json = JSON.stringify(compact);
    const utf8 = new TextEncoder().encode(json);
    const deflated = deflateSync(utf8, { level: 9 });
    return `${COMPRESSED_PREFIX}${bytesToBase64Url(deflated)}`;
  } catch {
    return '';
  }
}

/**
 * Decodes `p.<presetId>`, compressed `z2.` build params, and legacy raw Base64url JSON params.
 */
export function decodeBuildFromParam(param: string): DivisionBuild | null {
  try {
    const trimmed = param.trim();
    if (!trimmed) return null;

    if (trimmed.startsWith(PRESET_PREFIX)) {
      const presetId = trimmed.slice(PRESET_PREFIX.length);
      const found = PRESET_BUILDS.find((p) => p.id === presetId);
      return found ? structuredClone(found) : null;
    }

    if (trimmed.startsWith(COMPRESSED_PREFIX)) {
      const payload = trimmed.slice(COMPRESSED_PREFIX.length);
      const compressedBytes = base64UrlToBytes(payload);
      const utf8 = inflateSync(compressedBytes);
      const json = new TextDecoder().decode(utf8);
      const packed = JSON.parse(json) as CompactBuildV2;
      return unpackBuildV2(packed);
    }

    // Legacy v1 raw Base64url JSON fallback
    const bytes = base64UrlToBytes(trimmed);
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as DivisionBuild;
    if (parsed && parsed.gear && parsed.weapons && parsed.shdWatch) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

const STORAGE_KEY = 'shd_division2_saved_builds_v1';

export function loadSavedBuilds(): DivisionBuild[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveBuildToStorage(build: DivisionBuild): DivisionBuild[] {
  const existing = loadSavedBuilds();
  const nextBuild: DivisionBuild = {
    ...build,
    updatedAt: new Date().toISOString().slice(0, 10),
  };
  const idx = existing.findIndex((b) => b.id === nextBuild.id);
  const updated =
    idx >= 0
      ? existing.map((b, i) => (i === idx ? nextBuild : b))
      : [nextBuild, ...existing];
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }
  return updated;
}

export function deleteBuildFromStorage(id: string): DivisionBuild[] {
  const existing = loadSavedBuilds().filter((b) => b.id !== id);
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
  }
  return existing;
}
