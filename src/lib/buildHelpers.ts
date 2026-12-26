import { MAX_SHD_WATCH } from '@/data/presets';
import { GEAR_SLOTS_ORDER } from '@/data/stats';
import { WEAPONS } from '@/data/weapons';
import type { calculateBuild } from '@/lib/calculator';
import {
  DivisionBuild,
  EquippedGear,
  EquippedWeapon,
  GearSlot,
  SpecializationDefinition,
  WeaponSlot,
} from '@/types/build';
import type { UnifiedBuildImportResult } from '@/types/unifiedImport';

function createEmptyWeapon(slot: WeaponSlot): EquippedWeapon {
  return {
    slot,
    weaponId: '',
    core1Value: 0,
    core2Value: 0,
    attribute3: { stat: 'dtooc', value: 0 },
    talentId: null,
    mods: { optics: null, underbarrel: null, magazine: null, muzzle: null },
    expertise: 0,
  };
}

function createEmptyGear(slot: GearSlot): EquippedGear {
  return {
    slot,
    rarity: 'brand',
    itemId: '',
    core: { type: 'weapon_damage', value: 0 },
    attributes: [],
    mods: [],
    talentId: null,
    expertise: 0,
  };
}

/**
 * Creates a clean blank DivisionBuild (all weapon/gear/skill slots cleared, SHD 1000 max).
 */
export function createEmptyBuild(author = 'Agent'): DivisionBuild {
  return {
    id: `custom-${Date.now()}`,
    name: '新規ビルド',
    nameEn: 'New Build',
    description: '',
    descriptionEn: '',
    playstyle: '',
    playstyleEn: '',
    author: author || 'Agent',
    updatedAt: new Date().toISOString().slice(0, 10),
    specializationId: 'gunner',
    grenadeId: 'concussion',
    weapons: {
      primary: createEmptyWeapon('primary'),
      secondary: createEmptyWeapon('secondary'),
      sidearm: createEmptyWeapon('sidearm'),
    },
    gear: {
      mask: createEmptyGear('mask'),
      backpack: createEmptyGear('backpack'),
      chest: createEmptyGear('chest'),
      gloves: createEmptyGear('gloves'),
      holster: createEmptyGear('holster'),
      kneepads: createEmptyGear('kneepads'),
    },
    skills: ['', ''],
    shdWatch: { ...MAX_SHD_WATCH },
  };
}

/**
 * Pure builder for `/api/og?...` query URL shared between SSR metadata and client preview.
 */
export function buildOgImageUrl(params: {
  build: DivisionBuild;
  calc: ReturnType<typeof calculateBuild>;
  spec: Pick<SpecializationDefinition, 'nameJa' | 'nameEn'>;
  isEn?: boolean;
}): string {
  const { build, calc, spec, isEn = false } = params;
  const primaryDef = WEAPONS.find((w) => w.id === build.weapons.primary.weaponId);
  const primaryWeapon =
    build.weapons.primary.customNameJa ||
    (primaryDef ? (isEn ? primaryDef.nameEn : primaryDef.nameJa) : '');
  const buildTitle = isEn && build.nameEn ? build.nameEn : build.name;

  const query = new URLSearchParams({
    name: buildTitle.slice(0, 48),
    spec: isEn ? spec.nameEn : spec.nameJa,
    weapon: primaryWeapon,
    r: String(calc.cores.red),
    b: String(calc.cores.blue),
    y: String(calc.cores.yellow),
    proto: String(calc.prototypeCount),
    armor: String(calc.totalArmor),
    chc: String(calc.effectiveChc),
    chd: String(Math.round(calc.stats.chd)),
    dps: String(calc.dps.burstDps),
    sets: [
      ...calc.activeGearSets.map((g) => `${isEn ? g.nameEn : g.nameJa}×${g.effectiveCount}`),
      ...calc.activeBrands.map((b) => `${isEn ? b.nameEn : b.nameJa}×${b.effectiveCount}`),
    ]
      .slice(0, 4)
      .join(' / '),
  });

  return `/api/og?${query.toString()}`;
}

/**
 * Purely merges only confirmed slots from a unified import result into an existing build.
 */
export function mergeConfirmedUnifiedBuild(
  prev: DivisionBuild,
  res: UnifiedBuildImportResult
): DivisionBuild {
  const next = structuredClone(prev);
  for (const s of GEAR_SLOTS_ORDER) {
    if (res.slotMeta[s]?.confirmed) {
      next.gear[s] = structuredClone(res.build.gear[s]);
    }
  }
  for (const ws of ['primary', 'secondary', 'sidearm'] as const) {
    if (res.slotMeta[ws]?.confirmed) {
      next.weapons[ws] = structuredClone(res.build.weapons[ws]);
    }
  }
  if (res.slotMeta.specialization?.confirmed) {
    next.specializationId = res.build.specializationId;
    next.grenadeId = res.build.grenadeId;
  }
  if (res.slotMeta.skill0?.confirmed) next.skills[0] = res.build.skills[0];
  if (res.slotMeta.skill1?.confirmed) next.skills[1] = res.build.skills[1];
  return next;
}
