import { BRANDS, EXOTIC_GEARS, GEAR_SETS, GEAR_TALENTS, NAMED_GEARS } from '@/data/gear';
import {
  getAugmentValue,
  getEffectiveGearCoreValue,
  PROTOTYPE_AUGMENTS,
} from '@/data/prototypes';
import { getSchematicById } from '@/data/schematics';
import { SPECIALIZATIONS } from '@/data/skills';
import { GEAR_SLOT_META, GEAR_SLOTS_ORDER, WEAPON_CATEGORY_META } from '@/data/stats';
import { WEAPON_MODS, WEAPONS } from '@/data/weapons';
import {
  CombatSimulationConfig,
  DivisionBuild,
  EquippedGear,
  PrototypeAugmentId,
  PrototypeConfig,
  PrototypeSchematicTier,
  StatBonus,
  StatKey,
} from '@/types/build';

export interface ActivePrototypeAugmentSummary {
  augmentId: PrototypeAugmentId;
  nameJa: string;
  nameEn: string;
  count: number;
  totalValue: number;
  unit: '%';
  summaryJa: string;
  summaryEn: string;
}

export interface ActivePrototypeSchematicSummary {
  slotLabelJa: string;
  slotLabelEn: string;
  schematicId: string;
  nameJa: string;
  nameEn: string;
  tier: PrototypeSchematicTier;
  effectJa: string;
  effectEn: string;
}

export interface ActiveBrandSummary {
  brandId: string;
  nameJa: string;
  nameEn: string;
  equippedCount: number;
  effectiveCount: number;
  boostedByNinja: boolean;
  activeBonuses: StatBonus[];
}

export interface ActiveGearSetSummary {
  setId: string;
  nameJa: string;
  nameEn: string;
  equippedCount: number;
  effectiveCount: number;
  boostedByNinja: boolean;
  has2pc: boolean;
  has3pc: boolean;
  has4pc: boolean;
  hasChestTalent: boolean;
  hasBackpackTalent: boolean;
}

export interface HazardBreakdownItem {
  sourceJa: string;
  sourceEn: string;
  value: number;
}

export interface StatusResistancesSummary {
  hazardProt: number;
  hazardBreakdown: HazardBreakdownItem[];
  disruptRes: number;
  disruptResRaw: number;
  disruptModBonus: number;
  bleedRes: number;
  bleedResRaw: number;
  bleedModBonus: number;
  burnRes: number;
  shockRes: number;
  disorientRes: number;
  blindDeafRes: number;
  ensnareRes: number;
  pulseRes: number;
}

export interface BuildCalculationResult {
  cores: {
    red: number;
    blue: number;
    yellow: number;
    rawSkillTier: number;
    skillTier: number;
    shieldTier: number;
  };
  hasNinjaBike: boolean;
  hasCoyoteMask: boolean;
  hasMemento: boolean;
  activeBrands: ActiveBrandSummary[];
  activeGearSets: ActiveGearSetSummary[];
  prototypeCount: number;
  augmentEfficiencyPct: number;
  activePrototypeAugments: ActivePrototypeAugmentSummary[];
  activePrototypeSchematics: ActivePrototypeSchematicSummary[];
  stats: Record<StatKey, number>;
  rawChc: number;
  effectiveChc: number;
  chcOvercap: number;
  totalArmor: number;
  totalHealth: number;
  armorRegenPerSec: number;
  armorOnKillAmount: number;
  statusResistances: StatusResistancesSummary;
  dps: {
    weaponNameJa: string;
    weaponNameEn: string;
    effectiveRpm: number;
    effectiveMag: number;
    effectiveReload: number;
    allWeaponDamagePct: number;
    totalWeaponDamagePct: number;
    amplifiedMultiplier: number;
    effectiveChcWithBuffs: number;
    effectiveChdWithBuffs: number;
    bodyShot: number;
    critBodyShot: number;
    headshot: number;
    critHeadshot: number;
    averageShot: number;
    burstDps: number;
    sustainedDps: number;
    activeBuffLabels: string[];
    activeBuffLabelsEn: string[];
  };
}

export const DEFAULT_SIM_CONFIG: CombatSimulationConfig = {
  activeWeaponSlot: 'primary',
  targetOutOfCover: true,
  targetHasArmor: true,
  headshotRate: 25,
  strikerStacks: 100,
  obliterateStacks: 20,
  coyoteRange: 'mid',
  mementoStacks: 30,
  heartbreakerStacks: 50,
  vigilanceActive: true,
  glassCannonActive: true,
  spotterActive: true,
};

function createEmptyStats(): Record<StatKey, number> {
  return {
    weapon_damage: 0,
    ar_damage: 0,
    smg_damage: 0,
    lmg_damage: 0,
    rifle_damage: 0,
    mmr_damage: 0,
    shotgun_damage: 0,
    pistol_damage: 0,
    chc: 0,
    chd: 25, // Base Agent CHD is 25%
    hsd: 55, // Base Agent HSD (approx 55% for AR/SMG baseline, overridden slightly by weapon)
    weapon_handling: 0,
    rate_of_fire: 0,
    mag_size: 0,
    reload_speed: 0,
    dta: 0,
    dtooc: 0,
    dth: 0,
    armor_flat: 0,
    armor_pct: 0,
    armor_regen_flat: 0,
    armor_regen_pct: 0,
    armor_on_kill_pct: 0,
    armor_on_kill_flat: 0,
    health_flat: 0,
    health_pct: 0,
    explosive_res: 0,
    hazard_prot: 0,
    bleed_res: 0,
    blind_deaf_res: 0,
    burn_res: 0,
    disorient_res: 0,
    disrupt_res: 0,
    ensnare_res: 0,
    pulse_res: 0,
    shock_res: 0,
    pfe: 0,
    incoming_repairs: 0,
    skill_tier: 0,
    skill_damage: 0,
    skill_haste: 0,
    skill_repair: 0,
    status_effects: 0,
    skill_health: 0,
    skill_duration: 0,
    explosive_damage: 0,
    ammo_capacity: 0,
  };
}

export function getGearDisplayName(gear: EquippedGear): { nameJa: string; nameEn: string } {
  if (gear.customNameJa) {
    return {
      nameJa: gear.customNameJa,
      nameEn: gear.customNameEn || 'YouTube Imported Gear',
    };
  }
  if (gear.rarity === 'exotic') {
    const ex = EXOTIC_GEARS.find((e) => e.id === gear.itemId);
    if (ex) return { nameJa: ex.nameJa, nameEn: ex.nameEn };
  }
  if (gear.rarity === 'named' && gear.namedId) {
    const nm = NAMED_GEARS.find((n) => n.id === gear.namedId);
    if (nm) return { nameJa: nm.nameJa, nameEn: nm.nameEn };
  }
  if (gear.rarity === 'gearset') {
    const gs = GEAR_SETS.find((g) => g.id === gear.itemId);
    if (gs) return { nameJa: gs.nameJa, nameEn: gs.nameEn };
  }
  const br = BRANDS.find((b) => b.id === gear.itemId);
  if (br) return { nameJa: br.nameJa, nameEn: br.nameEn };
  return { nameJa: '未選択', nameEn: 'Unselected' };
}

export function calculateBuild(
  build: DivisionBuild,
  sim: CombatSimulationConfig = DEFAULT_SIM_CONFIG
): BuildCalculationResult {
  const stats = createEmptyStats();

  const addStat = (stat: StatKey, value: number) => {
    stats[stat] = (stats[stat] || 0) + value;
  };
  const hazardBreakdown: HazardBreakdownItem[] = [];
  const addHazardSource = (sourceJa: string, sourceEn: string, value: number) => {
    if (value <= 0) return;
    hazardBreakdown.push({
      sourceJa,
      sourceEn,
      value: Number(value.toFixed(1)),
    });
  };

  let redCores = 0;
  let blueCores = 0;
  let yellowCores = 0;
  let baseGearArmor = 0;
  let expertiseBonusArmor = 0;

  // Detect special exotics
  const bpExotic =
    build.gear.backpack.rarity === 'exotic'
      ? EXOTIC_GEARS.find((e) => e.id === build.gear.backpack.itemId)
      : undefined;
  const maskExotic =
    build.gear.mask.rarity === 'exotic'
      ? EXOTIC_GEARS.find((e) => e.id === build.gear.mask.itemId)
      : undefined;

  const hasNinjaBike = Boolean(bpExotic?.isNinjaBike);
  const hasMemento = bpExotic?.id === 'memento';
  const hasCoyoteMask = maskExotic?.id === 'coyotes_mask';

  // Count brands & gearsets & prototypes
  const brandCounts: Record<string, number> = {};
  const gearSetCounts: Record<string, number> = {};
  const augmentMap: Partial<Record<PrototypeAugmentId, { count: number; totalValue: number }>> = {};
  const activePrototypeSchematics: ActivePrototypeSchematicSummary[] = [];
  let prototypeCount = 0;
  let augmentEfficiencyPct = 0;

  const registerPrototype = (
    proto: PrototypeConfig | undefined,
    isExotic: boolean,
    slotLabelJa: string,
    slotLabelEn: string
  ) => {
    if (isExotic || !proto?.enabled) return;
    prototypeCount += 1;
    const val = getAugmentValue(proto.augmentId, proto.augmentLevel);
    const prev = augmentMap[proto.augmentId] ?? { count: 0, totalValue: 0 };
    augmentMap[proto.augmentId] = {
      count: prev.count + 1,
      totalValue: Number((prev.totalValue + val).toFixed(1)),
    };
    const sch = getSchematicById(proto.schematicId);
    if (sch) {
      if (sch.addedBonuses) {
        for (const b of sch.addedBonuses) {
          addStat(b.stat, b.value);
          if (b.stat === 'hazard_prot') {
            addHazardSource(`スケマティック (${sch.nameJa})`, `Schematic (${sch.nameEn})`, b.value);
          }
        }
      }
      if (sch.augmentEfficiencyPct) {
        augmentEfficiencyPct = Number((augmentEfficiencyPct + sch.augmentEfficiencyPct).toFixed(1));
      }
      activePrototypeSchematics.push({
        slotLabelJa,
        slotLabelEn,
        schematicId: sch.id,
        nameJa: sch.nameJa,
        nameEn: sch.nameEn,
        tier: sch.tier,
        effectJa: sch.effectJa,
        effectEn: sch.effectEn,
      });
    } else if (proto.schematicBonus) {
      addStat(proto.schematicBonus.stat, proto.schematicBonus.value);
    }
  };

  for (const slot of GEAR_SLOTS_ORDER) {
    const g = build.gear[slot];
    const slotMeta = GEAR_SLOT_META[slot];
    baseGearArmor += slotMeta.baseArmor;
    expertiseBonusArmor += slotMeta.baseArmor * ((g.expertise || 0) * 0.01);

    // Core attributes
    const exoticDef =
      g.rarity === 'exotic' ? EXOTIC_GEARS.find((e) => e.id === g.itemId) : undefined;

    if (exoticDef?.allThreeCores) {
      redCores += 1;
      blueCores += 1;
      yellowCores += 1;
      addStat('weapon_damage', 15);
      addStat('armor_flat', 170000);
      addStat('skill_tier', 1);
    } else if (g.core.value > 0) {
      if (g.core.type === 'weapon_damage') {
        redCores += 1;
        addStat('weapon_damage', g.core.value);
      } else if (g.core.type === 'armor') {
        blueCores += 1;
        addStat('armor_flat', g.core.value);
      } else if (g.core.type === 'skill_tier') {
        const effectiveTier = getEffectiveGearCoreValue(g);
        yellowCores = Number((yellowCores + effectiveTier).toFixed(1));
        addStat('skill_tier', effectiveTier);
      }
    }

    // Exotic passive bonuses (e.g. Nurse's Kneepads +40% Hazard Protection)
    if (exoticDef?.passiveBonuses) {
      for (const pb of exoticDef.passiveBonuses) {
        addStat(pb.stat, pb.value);
        if (pb.stat === 'hazard_prot') {
          addHazardSource(exoticDef.nameJa, exoticDef.nameEn, pb.value);
        }
      }
    }

    // Minor attributes
    for (const attr of g.attributes) {
      addStat(attr.stat, attr.value);
      if (attr.stat === 'hazard_prot' && attr.value > 0) {
        addHazardSource(
          `${slotMeta.nameJa}（特性）`,
          `${slotMeta.nameEn} (Attr)`,
          attr.value
        );
      }
    }

    // Gear mods (skip for Exotics without a mod slot such as Investor)
    if (!exoticDef?.noModSlot) {
      for (const mod of g.mods) {
        if (mod) addStat(mod.stat, mod.value);
      }
    }

    // Gear Prototype (non-exotic only)
    registerPrototype(g.prototype, g.rarity === 'exotic', slotMeta.nameJa, slotMeta.nameEn);

    // Count sets (ignore empty unconfirmed slots)
    if (g.itemId) {
      if (g.rarity === 'brand' || g.rarity === 'named') {
        brandCounts[g.itemId] = (brandCounts[g.itemId] || 0) + 1;
      } else if (g.rarity === 'gearset') {
        gearSetCounts[g.itemId] = (gearSetCounts[g.itemId] || 0) + 1;
      }
    }
  }

  // Active Brands
  const activeBrands: ActiveBrandSummary[] = [];
  for (const [brandId, count] of Object.entries(brandCounts)) {
    const def = BRANDS.find((b) => b.id === brandId);
    if (!def) continue;
    const effectiveCount = Math.min(3, count + (hasNinjaBike ? 1 : 0));
    const activeBonuses: StatBonus[] = [];
    for (let i = 0; i < effectiveCount; i++) {
      const b = def.bonuses[i];
      if (b) {
        activeBonuses.push(b);
        addStat(b.stat, b.value);
        if (b.stat === 'skill_tier') yellowCores += b.value;
        if (b.stat === 'hazard_prot') {
          addHazardSource(
            `${def.nameJa} (${i + 1}部位)`,
            `${def.nameEn} (${i + 1}pc)`,
            b.value
          );
        }
      }
    }
    activeBrands.push({
      brandId,
      nameJa: def.nameJa,
      nameEn: def.nameEn,
      equippedCount: count,
      effectiveCount,
      boostedByNinja: hasNinjaBike && effectiveCount > count,
      activeBonuses,
    });
  }
  activeBrands.sort((a, b) => b.effectiveCount - a.effectiveCount);

  // Active Gear Sets
  const activeGearSets: ActiveGearSetSummary[] = [];
  for (const [setId, count] of Object.entries(gearSetCounts)) {
    const def = GEAR_SETS.find((gs) => gs.id === setId);
    if (!def) continue;
    const effectiveCount = Math.min(4, count + (hasNinjaBike ? 1 : 0));
    const has2pc = effectiveCount >= 2;
    const has3pc = effectiveCount >= 3;
    const has4pc = effectiveCount >= 4;
    if (has2pc) {
      addStat(def.bonus2pc.stat, def.bonus2pc.value);
      if (def.bonus2pc.stat === 'hazard_prot') {
        addHazardSource(`${def.nameJa} (2部位)`, `${def.nameEn} (2pc)`, def.bonus2pc.value);
      }
    }
    if (has3pc) {
      addStat(def.bonus3pc.stat, def.bonus3pc.value);
      if (def.bonus3pc.stat === 'hazard_prot') {
        addHazardSource(`${def.nameJa} (3部位)`, `${def.nameEn} (3pc)`, def.bonus3pc.value);
      }
    }
    if (setId === 'hunters_fury' && has2pc) {
      // Hunter's Fury 2pc gives both +15% Shotgun AND +15% SMG damage
      addStat('smg_damage', 15);
    }
    if (setId === 'heartbreaker' && has2pc) {
      // Heartbreaker 2pc gives both +15% AR AND +15% LMG damage
      addStat('lmg_damage', 15);
    }
    if (setId === 'field_general' && has3pc) {
      // Field General 3pc gives +10% Total Armor AND +1 Skill Tier
      addStat('skill_tier', 1);
      yellowCores += 1;
    }
    if (setId === 'apex_protocol' && has2pc) {
      // Apex Protocol 2pc gives +10% WD AND +10% Skill Damage
      addStat('skill_damage', 10);
    }
    if (setId === 'apex_protocol' && has3pc) {
      // Apex Protocol 3pc gives +15% Weapon Handling AND +15% Hazard Protection
      addStat('hazard_prot', 15);
      addHazardSource(`${def.nameJa} (3部位)`, `${def.nameEn} (3pc)`, 15);
    }
    activeGearSets.push({
      setId,
      nameJa: def.nameJa,
      nameEn: def.nameEn,
      equippedCount: count,
      effectiveCount,
      boostedByNinja: hasNinjaBike && effectiveCount > count,
      has2pc,
      has3pc,
      has4pc,
      hasChestTalent:
        has4pc && build.gear.chest.rarity === 'gearset' && build.gear.chest.itemId === setId,
      hasBackpackTalent:
        has4pc &&
        build.gear.backpack.rarity === 'gearset' &&
        build.gear.backpack.itemId === setId,
    });
  }
  activeGearSets.sort((a, b) => b.effectiveCount - a.effectiveCount);

  // Specialization passives
  const spec = SPECIALIZATIONS.find((s) => s.id === build.specializationId);
  if (spec) {
    for (const pb of spec.passiveBonuses) {
      addStat(pb.stat, pb.value);
    }
  }

  // SHD Watch (0-50 points per node)
  const w = build.shdWatch;
  addStat('weapon_damage', w.weaponDamage * 0.2);
  addStat('chc', w.chc * 0.2);
  addStat('chd', w.chd * 0.4);
  addStat('hsd', w.hsd * 0.4);
  addStat('armor_pct', w.armor * 0.2);
  addStat('health_pct', w.health * 0.2);
  addStat('explosive_res', w.explosiveRes * 0.2);
  addStat('hazard_prot', w.hazardProt * 0.2);
  if (w.hazardProt > 0) {
    addHazardSource('SHDウォッチ', 'SHD Watch', w.hazardProt * 0.2);
  }
  addStat('skill_damage', w.skillDamage * 0.2);
  addStat('skill_haste', w.skillHaste * 0.2);
  addStat('skill_repair', w.skillRepair * 0.2);
  addStat('skill_duration', w.skillDuration * 0.4);
  addStat('reload_speed', w.reloadSpeed * 0.2);
  addStat('ammo_capacity', w.ammoCapacity * 0.4);

  // Active Weapon Stats
  const activeEquippedWeapon = build.weapons[sim.activeWeaponSlot] || build.weapons.primary;
  const weaponDef = activeEquippedWeapon.weaponId
    ? WEAPONS.find((wp) => wp.id === activeEquippedWeapon.weaponId)
    : undefined;

  const catMeta = weaponDef ? WEAPON_CATEGORY_META[weaponDef.category] : undefined;
  if (weaponDef && catMeta) {
    // Base weapon headshot multiplier adjustment
    const baseHsdByCategory: Record<string, number> = {
      ar: 55,
      smg: 50,
      lmg: 65,
      rifle: 60,
      mmr: 0, // MMR carries its HSD in core2 (111% - 137%)
      shotgun: 45,
      pistol: 100,
    };
    stats.hsd = stats.hsd - 55 + (baseHsdByCategory[weaponDef.category] ?? 55);

    // Weapon Core 1 (weapon type damage), Core 2, Attr 3, Expertise
    addStat(catMeta.damageStat, activeEquippedWeapon.core1Value);
    addStat(weaponDef.core2Stat, activeEquippedWeapon.core2Value);
    addStat(activeEquippedWeapon.attribute3.stat, activeEquippedWeapon.attribute3.value);
    addStat('weapon_damage', activeEquippedWeapon.expertise); // 1% WD per expertise level

    // Weapon Mods (Exotics use fixed exoticModBonuses; others use selected mods)
    if (weaponDef.rarity === 'exotic' && weaponDef.exoticModBonuses) {
      for (const b of weaponDef.exoticModBonuses) {
        addStat(b.stat, b.value);
      }
    } else {
      const modIds = [
        activeEquippedWeapon.mods.optics,
        activeEquippedWeapon.mods.underbarrel,
        activeEquippedWeapon.mods.magazine,
        activeEquippedWeapon.mods.muzzle,
      ];
      for (const mId of modIds) {
        if (!mId) continue;
        const modDef = WEAPON_MODS.find((m) => m.id === mId);
        if (modDef) {
          for (const b of modDef.bonuses) {
            addStat(b.stat, b.value);
          }
        }
      }
    }

    // Active Weapon Prototype (non-exotic only)
    const weaponSlotLabelJa =
      sim.activeWeaponSlot === 'primary'
        ? 'プライマリ'
        : sim.activeWeaponSlot === 'secondary'
          ? 'セカンダリ'
          : 'サイドアーム';
    const weaponSlotLabelEn =
      sim.activeWeaponSlot === 'primary'
        ? 'Primary'
        : sim.activeWeaponSlot === 'secondary'
          ? 'Secondary'
          : 'Sidearm';
    registerPrototype(
      activeEquippedWeapon.prototype,
      weaponDef.rarity === 'exotic',
      weaponSlotLabelJa,
      weaponSlotLabelEn
    );
  }

  // Apply Augment Efficiency from Prototype Schematics (e.g. Optimizer +6%, Tuner +12%)
  if (augmentEfficiencyPct > 0) {
    const effMult = 1 + augmentEfficiencyPct / 100;
    for (const data of Object.values(augmentMap)) {
      if (data) {
        data.totalValue = Number((data.totalValue * effMult).toFixed(1));
      }
    }
  }

  // Build Active Prototype Augments Summary
  const activePrototypeAugments: ActivePrototypeAugmentSummary[] = [];
  for (const [augId, data] of Object.entries(augmentMap) as [
    PrototypeAugmentId,
    { count: number; totalValue: number }
  ][]) {
    const def = PROTOTYPE_AUGMENTS.find((a) => a.id === augId);
    if (!def) continue;
    activePrototypeAugments.push({
      augmentId: augId,
      nameJa: def.nameJa,
      nameEn: def.nameEn,
      count: data.count,
      totalValue: data.totalValue,
      unit: def.unit,
      summaryJa: def.summaryJa,
      summaryEn: def.summaryEn || def.summaryJa,
    });
  }
  activePrototypeAugments.sort((a, b) => b.totalValue - a.totalValue);

  // Apply Trapper augment directly to Status Effects
  const trapperAug = augmentMap.trapper;
  if (trapperAug) {
    addStat('status_effects', trapperAug.totalValue);
  }

  // Final Skill Tier & Shield Tier
  // Prototype yellow cores contribute +1.5 each; active Skill Tier floors fractional totals (max 6)
  const rawSkillTier = Number(stats.skill_tier.toFixed(1));
  const finalSkillTier = Math.min(6, Math.floor(rawSkillTier + 1e-9));
  const shieldTier = Math.min(6, blueCores + finalSkillTier);

  // Capacitor passive: +7.5% weapon damage per skill tier
  if (weaponDef?.id === 'capacitor') {
    addStat('weapon_damage', finalSkillTier * 7.5);
  }

  // Armor & Health Calculations
  const totalArmor = Math.round(
    (baseGearArmor + expertiseBonusArmor + stats.armor_flat) * (1 + stats.armor_pct / 100)
  );
  const entropyBonusHealth = augmentMap.entropy
    ? Math.round(totalArmor * (augmentMap.entropy.totalValue / 100))
    : 0;
  const baseHealth = 330000;
  const totalHealth =
    Math.round((baseHealth + stats.health_flat) * (1 + stats.health_pct / 100)) +
    entropyBonusHealth;

  const armorRegenPerSec = Math.round(
    stats.armor_regen_flat + totalArmor * (stats.armor_regen_pct / 100)
  );
  const armorOnKillAmount = Math.round(
    totalArmor * (stats.armor_on_kill_pct / 100) + stats.armor_on_kill_flat
  );

  const hazardProt = Number(stats.hazard_prot.toFixed(1));
  const disruptModBonus = Number(stats.disrupt_res.toFixed(1));
  const bleedModBonus = Number(stats.bleed_res.toFixed(1));
  const disruptResRaw = Number((hazardProt + disruptModBonus).toFixed(1));
  const bleedResRaw = Number((hazardProt + bleedModBonus).toFixed(1));
  const statusResistances: StatusResistancesSummary = {
    hazardProt,
    hazardBreakdown,
    disruptRes: Math.min(100, disruptResRaw),
    disruptResRaw,
    disruptModBonus,
    bleedRes: Math.min(100, bleedResRaw),
    bleedResRaw,
    bleedModBonus,
    burnRes: Math.min(100, Number((hazardProt + stats.burn_res).toFixed(1))),
    shockRes: Math.min(100, Number((hazardProt + stats.shock_res).toFixed(1))),
    disorientRes: Math.min(100, Number((hazardProt + stats.disorient_res).toFixed(1))),
    blindDeafRes: Math.min(100, Number((hazardProt + stats.blind_deaf_res).toFixed(1))),
    ensnareRes: Math.min(100, Number((hazardProt + stats.ensnare_res).toFixed(1))),
    pulseRes: Math.min(100, Number((hazardProt + stats.pulse_res).toFixed(1))),
  };

  const rawChc = Number(stats.chc.toFixed(1));
  const effectiveChc = Math.min(60, rawChc);
  const chcOvercap = Math.max(0, Number((rawChc - 60).toFixed(1)));

  // ---- Combat DPS Simulation ----
  const activeBuffLabels: string[] = [];
  const activeBuffLabelsEn: string[] = [];
  const pushBuff = (ja: string, en: string) => {
    activeBuffLabels.push(ja);
    activeBuffLabelsEn.push(en);
  };
  let allWeaponDamagePct = stats.weapon_damage + (catMeta ? stats[catMeta.damageStat] || 0 : 0);
  let totalWeaponDamagePct = 0;
  let amplifiedMultiplier = 1;
  let simChc = rawChc;
  let simChd = stats.chd;

  // Coyote's Mask
  if (hasCoyoteMask && sim.coyoteRange !== 'none') {
    if (sim.coyoteRange === 'close') {
      simChd += 25;
      pushBuff('コヨーテマスク (0-15m: CHD+25%)', "Coyote's Mask (0-15m: CHD+25%)");
    } else if (sim.coyoteRange === 'mid') {
      simChc += 10;
      simChd += 10;
      pushBuff('コヨーテマスク (15-25m: CHC+10%/CHD+10%)', "Coyote's Mask (15-25m: CHC+10%/CHD+10%)");
    } else if (sim.coyoteRange === 'far') {
      simChc += 25;
      pushBuff('コヨーテマスク (25m+: CHC+25%)', "Coyote's Mask (25m+: CHC+25%)");
    }
  }

  // Memento Long-term stacks
  if (hasMemento && sim.mementoStacks > 0) {
    const stacks = Math.min(30, sim.mementoStacks);
    allWeaponDamagePct += stacks * 1;
    pushBuff(`メメント (${stacks}スタック: WD+${stacks}%)`, `Memento (${stacks} stacks: WD+${stacks}%)`);
  }

  // Chest Talent
  const chestTalentId = build.gear.chest.talentId;
  if (
    (chestTalentId === 'obliterate' || chestTalentId === 'perfect_obliterate') &&
    sim.obliterateStacks > 0
  ) {
    const maxOb = chestTalentId === 'perfect_obliterate' ? 24 : 20;
    const stacks = Math.min(maxOb, sim.obliterateStacks);
    totalWeaponDamagePct += stacks;
    pushBuff(
      `${chestTalentId === 'perfect_obliterate' ? 'P.オブリテレイト' : 'オブリテレイト'} (+${stacks}% TWD)`,
      `${chestTalentId === 'perfect_obliterate' ? 'Perfect Obliterate' : 'Obliterate'} (+${stacks}% TWD)`
    );
  } else if (chestTalentId === 'glass_cannon' && sim.glassCannonActive) {
    amplifiedMultiplier *= 1.25;
    pushBuff('グラスキャノン (×1.25)', 'Glass Cannon (×1.25)');
  } else if (chestTalentId === 'perfect_glass_cannon' && sim.glassCannonActive) {
    amplifiedMultiplier *= 1.3;
    pushBuff('P.グラスキャノン (×1.30)', 'Perfect Glass Cannon (×1.30)');
  } else if (chestTalentId === 'spotter' && sim.spotterActive) {
    amplifiedMultiplier *= 1.15;
    pushBuff('スポッター (×1.15)', 'Spotter (×1.15)');
  } else if (chestTalentId === 'perfect_spotter' && sim.spotterActive) {
    amplifiedMultiplier *= 1.2;
    pushBuff('P.スポッター (×1.20)', 'Perfect Spotter (×1.20)');
  }

  // Backpack Talent
  const bpTalentId = build.gear.backpack.talentId;
  if ((bpTalentId === 'vigilance' || bpTalentId === 'perfect_vigilance') && sim.vigilanceActive) {
    totalWeaponDamagePct += 25;
    pushBuff('ヴィジランス (+25% TWD)', 'Vigilance (+25% TWD)');
  } else if (bpTalentId === 'composure' && sim.vigilanceActive) {
    totalWeaponDamagePct += 15;
    pushBuff('コンポージャー (+15% TWD)', 'Composure (+15% TWD)');
  }

  // Weapon Talent (Flatline)
  if (activeEquippedWeapon.talentId === 'flatline' && sim.spotterActive) {
    amplifiedMultiplier *= 1.15;
    pushBuff('フラットライン (×1.15)', 'Flatline (×1.15)');
  } else if (activeEquippedWeapon.talentId === 'perfect_flatline' && sim.spotterActive) {
    amplifiedMultiplier *= 1.2;
    pushBuff('P.フラットライン (×1.20)', 'Perfect Flatline (×1.20)');
  }

  // Gear Set 4pc Buffs
  const strikerSet = activeGearSets.find((g) => g.setId === 'striker' && g.has4pc);
  if (strikerSet && sim.strikerStacks > 0) {
    const maxStacks = strikerSet.hasChestTalent ? 200 : 100;
    const stacks = Math.min(maxStacks, sim.strikerStacks);
    const perStack = strikerSet.hasBackpackTalent ? 0.0085 : 0.0065;
    const mult = 1 + stacks * perStack;
    amplifiedMultiplier *= mult;
    pushBuff(
      `ストライカー (${stacks}st: ×${mult.toFixed(2)})`,
      `Striker's Gamble (${stacks}st: ×${mult.toFixed(2)})`
    );
  }

  const hbSet = activeGearSets.find((g) => g.setId === 'heartbreaker' && g.has4pc);
  if (hbSet && sim.heartbreakerStacks > 0) {
    const maxStacks = hbSet.hasChestTalent ? 100 : 50;
    const stacks = Math.min(maxStacks, sim.heartbreakerStacks);
    const mult = 1 + stacks * 0.01;
    amplifiedMultiplier *= mult;
    pushBuff(
      `ハートブレイカー (${stacks}st: ×${mult.toFixed(2)})`,
      `Heartbreaker (${stacks}st: ×${mult.toFixed(2)})`
    );
  }

  const hfSet = activeGearSets.find((g) => g.setId === 'hunters_fury' && g.has4pc);
  if (hfSet) {
    amplifiedMultiplier *= 1.2;
    pushBuff('ハンターズフューリー15m (×1.20)', "Hunter's Fury 15m (×1.20)");
  }

  // Y8S4 Field General 4pc (+40% Amplified Damage vs marked target)
  const fgSet = activeGearSets.find((g) => g.setId === 'field_general' && g.has4pc);
  if (fgSet) {
    amplifiedMultiplier *= 1.4;
    pushBuff('フィールドジェネラル マーク (×1.40)', 'Field General Mark (×1.40)');
  }

  // Y8S4 Forward Observer Exotic Mask (+10% Amplified Damage vs marked target)
  if (maskExotic?.id === 'forward_observer') {
    amplifiedMultiplier *= 1.1;
    pushBuff('フォワード・オブザーバー (×1.10)', 'Forward Observer (×1.10)');
  }

  // Tipping Scales 4pc (Throttle Control max stacks CHD burst)
  const tsSet = activeGearSets.find((g) => g.setId === 'tipping_scales' && g.has4pc);
  if (tsSet) {
    const chdBonus = tsSet.hasBackpackTalent ? 400 : 200;
    simChd += chdBonus;
    pushBuff(
      `ティッピングスケール最大 (CHD+${chdBonus}%)`,
      `Tipping Scales Max (CHD+${chdBonus}%)`
    );
  }

  // Apex Protocol 4pc (Apex Engine 3 stacks = +195% WD)
  const apSet = activeGearSets.find((g) => g.setId === 'apex_protocol' && g.has4pc);
  if (apSet) {
    allWeaponDamagePct += 195;
    pushBuff('エーペックスエンジン 3段階 (WD+195%)', 'Apex Engine 3 Stacks (WD+195%)');
  }

  // Y8S4 August Exotic AR (Convergent reload buff: +150% HSD)
  if (weaponDef?.id === 'august') {
    stats.hsd += 150;
    pushBuff('オーガスト コンバージェント (HSD+150%)', 'August Convergent (HSD+150%)');
  }

  // Ensure talent metadata reference doesn't get tree-shaken away if needed
  void GEAR_TALENTS;

  const effectiveChcWithBuffs = Math.min(60, Math.max(0, Number(simChc.toFixed(1))));
  const effectiveChdWithBuffs = Number(simChd.toFixed(1));

  const wdMult = 1 + allWeaponDamagePct / 100;
  const twdMult = 1 + totalWeaponDamagePct / 100;
  const dtoocMult = sim.targetOutOfCover ? 1 + stats.dtooc / 100 : 1;
  const dtaDthMult = sim.targetHasArmor ? 1 + stats.dta / 100 : 1 + stats.dth / 100;

  const bodyShot = weaponDef
    ? Math.round(
        weaponDef.baseDamage * wdMult * twdMult * amplifiedMultiplier * dtoocMult * dtaDthMult
      )
    : 0;
  const critBodyShot = Math.round(bodyShot * (1 + effectiveChdWithBuffs / 100));
  const headshot = Math.round(bodyShot * (1 + stats.hsd / 100));
  const critHeadshot = Math.round(
    bodyShot * (1 + (effectiveChdWithBuffs + stats.hsd) / 100)
  );

  const chcRatio = effectiveChcWithBuffs / 100;
  const hsRatio = Math.min(100, Math.max(0, sim.headshotRate)) / 100;

  const averageShot = Math.round(
    bodyShot * (1 - chcRatio) * (1 - hsRatio) +
      critBodyShot * chcRatio * (1 - hsRatio) +
      headshot * (1 - chcRatio) * hsRatio +
      critHeadshot * chcRatio * hsRatio
  );

  const effectiveRpm = weaponDef ? Math.round(weaponDef.rpm * (1 + stats.rate_of_fire / 100)) : 0;
  const effectiveMag = weaponDef
    ? Math.max(1, Math.round(weaponDef.magSize * (1 + stats.mag_size / 100)))
    : 0;
  const reloadSpeedBonus = Math.max(-50, stats.reload_speed + stats.weapon_handling);
  const effectiveReload = weaponDef
    ? Number((weaponDef.reloadTime / (1 + reloadSpeedBonus / 100)).toFixed(2))
    : 0;

  // Prototype Augment: Echo (expected extra hit multiplier)
  const echoChancePct = Math.min(100, augmentMap.echo?.totalValue ?? 0);
  if (echoChancePct > 0) {
    pushBuff(`プロトタイプ・エコー (+${echoChancePct}% 期待値)`, `Prototype Echo (+${echoChancePct}% Avg)`);
  }
  const echoMult = 1 + echoChancePct / 100;

  // Prototype Augment: Paradox (magazine refill extends effective magazine for sustained DPS)
  const paradoxChancePct = Math.min(75, augmentMap.paradox?.totalValue ?? 0);
  if (paradoxChancePct > 0) {
    pushBuff(`プロトタイプ・パラドックス (${paradoxChancePct}% 補充)`, `Prototype Paradox (${paradoxChancePct}% Refill)`);
  }
  if (augmentEfficiencyPct > 0 && activePrototypeAugments.length > 0) {
    pushBuff(`スケマティック: オーグメント効率 +${augmentEfficiencyPct}%`, `Schematic: Augment Eff. +${augmentEfficiencyPct}%`);
  }

  const shotsPerSec = effectiveRpm / 60;
  const burstDps = weaponDef ? Math.round(averageShot * echoMult * shotsPerSec) : 0;
  const effectiveMagWithParadox =
    paradoxChancePct > 0 ? effectiveMag / (1 - paradoxChancePct / 100) : effectiveMag;
  const magDuration = shotsPerSec > 0 ? effectiveMagWithParadox / shotsPerSec : 0;
  const sustainedDps =
    weaponDef && magDuration + effectiveReload > 0
      ? Math.round((averageShot * echoMult * effectiveMagWithParadox) / (magDuration + effectiveReload))
      : 0;

  return {
    cores: {
      red: redCores,
      blue: blueCores,
      yellow: Number(yellowCores.toFixed(1)),
      rawSkillTier,
      skillTier: finalSkillTier,
      shieldTier,
    },
    hasNinjaBike,
    hasCoyoteMask,
    hasMemento,
    activeBrands,
    activeGearSets,
    prototypeCount,
    augmentEfficiencyPct,
    activePrototypeAugments,
    activePrototypeSchematics,
    stats,
    rawChc,
    effectiveChc,
    chcOvercap,
    totalArmor,
    totalHealth,
    armorRegenPerSec,
    armorOnKillAmount,
    statusResistances,
    dps: {
      weaponNameJa: activeEquippedWeapon.customNameJa || weaponDef?.nameJa || '未選択',
      weaponNameEn: activeEquippedWeapon.customNameEn || weaponDef?.nameEn || 'Unselected',
      effectiveRpm,
      effectiveMag,
      effectiveReload,
      allWeaponDamagePct: Number(allWeaponDamagePct.toFixed(1)),
      totalWeaponDamagePct: Number(totalWeaponDamagePct.toFixed(1)),
      amplifiedMultiplier: Number(amplifiedMultiplier.toFixed(2)),
      effectiveChcWithBuffs,
      effectiveChdWithBuffs,
      bodyShot,
      critBodyShot,
      headshot,
      critHeadshot,
      averageShot,
      burstDps,
      sustainedDps,
      activeBuffLabels,
      activeBuffLabelsEn,
    },
  };
}
