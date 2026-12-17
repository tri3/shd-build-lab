import { BRANDS, EXOTIC_GEARS, GEAR_SETS, GEAR_TALENTS, NAMED_GEARS } from '@/data/gear';
import { MAX_SHD_WATCH } from '@/data/presets';
import { PROTOTYPE_AUGMENTS } from '@/data/prototypes';
import { getDefaultGrenadeForSpec, GRENADES, SKILLS, SPECIALIZATIONS } from '@/data/skills';
import { CORE_META, GEAR_SLOT_META, GEAR_SLOTS_ORDER, STAT_META } from '@/data/stats';
import { WEAPON_MODS, WEAPON_TALENTS, WEAPONS } from '@/data/weapons';
import {
  buildDisambiguationCandidates,
  evaluateNamedPromotion,
  resolveCanonicalEntry,
} from '@/lib/core/bilingualDictionary';
import {
  CoreAttributeType,
  DivisionBuild,
  EquippedGear,
  EquippedWeapon,
  GearRarity,
  GearSlot,
  StatBonus,
  StatKey,
  WeaponCategory,
} from '@/types/build';
import {
  ImportResolutionMethod,
  ImportSourceKind,
  RawDraftGearSlot,
  RawDraftWeaponSlot,
  RawNormalizedBuildDraft,
  SlotCandidateOption,
  SlotResolutionMeta,
  UnifiedBuildImportResult,
} from '@/types/unifiedImport';

export interface NormalizeBuildOptions {
  source: ImportSourceKind;
  method: ImportResolutionMethod;
  /** When true (default), missing slots remain unconfirmed (`itemId: ''`) instead of being fabricated */
  allowUnconfirmed?: boolean;
  /** Supplementary JA/EN text used for Named gear Condition C auto-promotion */
  supplementaryText?: string;
  warning?: string;
  video?: UnifiedBuildImportResult['video'];
  diagnostics?: UnifiedBuildImportResult['diagnostics'];
}

function createUnconfirmedGear(slot: GearSlot, coreTypeHint?: CoreAttributeType): EquippedGear {
  const slotMeta = GEAR_SLOT_META[slot];
  const coreType: CoreAttributeType = coreTypeHint ?? 'weapon_damage';
  return {
    slot,
    rarity: 'brand',
    itemId: '',
    core: {
      type: coreType,
      // 0 indicates core itself is also unconfirmed; non-zero when core color was detected
      value: coreTypeHint ? CORE_META[coreTypeHint].max : 0,
    },
    attributes: [],
    mods: slotMeta.hasModSlot ? [null] : [],
    talentId: null,
    expertise: 0,
  };
}

function createUnconfirmedWeapon(slot: 'primary' | 'secondary' | 'sidearm'): EquippedWeapon {
  return {
    slot,
    weaponId: '',
    core1Value: 15,
    core2Value: 0,
    attribute3: { stat: 'dtooc', value: 10 },
    talentId: null,
    mods: { optics: null, underbarrel: null, magazine: null, muzzle: null },
    expertise: 0,
  };
}

function normalizeStatBonus(
  input: StatBonus | StatKey,
  mode: 'gearMinor' | 'gearMod' | 'weaponAttr3'
): StatBonus | null {
  const statKey = typeof input === 'string' ? input : input.stat;
  const canonical = resolveCanonicalEntry(statKey, ['stat']);
  const key = (canonical?.id ?? statKey) as StatKey;
  const meta = STAT_META[key];
  if (!meta) return null;

  const fallbackVal =
    mode === 'gearMinor'
      ? meta.gearMinorMax ?? 12
      : mode === 'gearMod'
      ? meta.gearModMax ?? 12
      : meta.weaponAttr3Max ?? 10;

  if (typeof input === 'string') {
    return { stat: key, value: fallbackVal };
  }
  const value = Number.isFinite(input.value) && input.value > 0 ? input.value : fallbackVal;
  return { stat: key, value };
}

function resolveGearTalentId(
  rawTalentId: string | null | undefined,
  rawTalentName: string | undefined,
  slot: GearSlot
): string | null {
  if (slot !== 'chest' && slot !== 'backpack') return null;
  const candidate = rawTalentId || rawTalentName;
  if (!candidate) return null;

  const exact = GEAR_TALENTS.find((t) => t.id === candidate && t.slot === slot);
  if (exact) return exact.id;

  const resolved = resolveCanonicalEntry(candidate, ['gear_talent'], slot);
  if (resolved) return resolved.id;
  return null;
}

function resolveWeaponTalentId(
  rawTalentId: string | null | undefined,
  rawTalentName: string | undefined
): string | null {
  const candidate = rawTalentId || rawTalentName;
  if (!candidate) return null;
  const exact = WEAPON_TALENTS.find((t) => t.id === candidate);
  if (exact) return exact.id;
  const resolved = resolveCanonicalEntry(candidate, ['weapon_talent']);
  return resolved?.id ?? null;
}

function resolveWeaponSlot(
  slot: 'primary' | 'secondary' | 'sidearm',
  raw: RawDraftWeaponSlot | null | undefined,
  exoticWeaponUsed: { used: boolean },
  conflicts: { slot: SlotResolutionMeta['slot']; note: string }[],
  detectedItems: string[],
  assumedNotes: string[]
): { weapon: EquippedWeapon; meta: SlotResolutionMeta } {
  if (!raw || (!raw.weaponId && !raw.rawName && !raw.rawNameEn)) {
    return {
      weapon: createUnconfirmedWeapon(slot),
      meta: {
        slot,
        confirmed: false,
        confidence: 0,
        source: 'unconfirmed',
      },
    };
  }

  let catalogWeapon = raw.weaponId ? WEAPONS.find((w) => w.id === raw.weaponId) : undefined;
  if (!catalogWeapon && (raw.rawName || raw.rawNameEn)) {
    const hit = resolveCanonicalEntry(raw.rawName || raw.rawNameEn || '', ['weapon']);
    if (hit) {
      catalogWeapon = WEAPONS.find((w) => w.id === hit.id);
    }
  }

  let conflictNote = raw.conflictNote;

  // Enforce single Exotic weapon rule
  if (catalogWeapon?.rarity === 'exotic') {
    if (exoticWeaponUsed.used) {
      const note = `エキゾチック武器は1枠のみのため「${catalogWeapon.nameJa}」を未確定枠として保持しました / Only 1 Exotic weapon is allowed (${catalogWeapon.nameEn}).`;
      conflicts.push({ slot, note });
      return {
        weapon: createUnconfirmedWeapon(slot),
        meta: {
          slot,
          confirmed: false,
          confidence: 0,
          source: raw.source ?? 'text',
          conflictNote: note,
        },
      };
    }
    exoticWeaponUsed.used = true;
  }

  if (catalogWeapon) {
    const attr3 = raw.attribute3
      ? normalizeStatBonus(raw.attribute3, 'weaponAttr3')
      : { stat: 'dtooc' as const, value: 10 };

    const talentId =
      catalogWeapon.rarity === 'exotic'
        ? null
        : catalogWeapon.fixedTalentId ??
          resolveWeaponTalentId(raw.talentId, raw.rawTalentName);

    const mods = {
      optics:
        raw.mods?.optics && WEAPON_MODS.some((m) => m.id === raw.mods?.optics && m.slot === 'optics')
          ? raw.mods.optics
          : null,
      underbarrel:
        raw.mods?.underbarrel &&
        WEAPON_MODS.some((m) => m.id === raw.mods?.underbarrel && m.slot === 'underbarrel')
          ? raw.mods.underbarrel
          : null,
      magazine:
        raw.mods?.magazine &&
        WEAPON_MODS.some((m) => m.id === raw.mods?.magazine && m.slot === 'magazine')
          ? raw.mods.magazine
          : null,
      muzzle:
        raw.mods?.muzzle && WEAPON_MODS.some((m) => m.id === raw.mods?.muzzle && m.slot === 'muzzle')
          ? raw.mods.muzzle
          : null,
    };

    const weapon: EquippedWeapon = {
      slot,
      weaponId: catalogWeapon.id,
      core1Value: raw.core1Value ?? 15,
      core2Value: raw.core2Value ?? catalogWeapon.core2Max,
      attribute3: attr3 ?? { stat: 'dtooc', value: 10 },
      talentId,
      mods,
      expertise: raw.expertise != null ? Math.min(30, Math.max(0, Math.round(raw.expertise))) : 0,
    };

    if (conflictNote) conflicts.push({ slot, note: conflictNote });
    return {
      weapon,
      meta: {
        slot,
        confirmed: true,
        confidence: raw.confidence ?? 0.9,
        source: raw.source ?? 'text',
        conflictNote,
      },
    };
  }

  // Uncataloged weapon name preserved cleanly without fabricating a wrong weapon
  const labelJa = raw.rawName || raw.rawNameEn || '';
  const cat: WeaponCategory = raw.weaponCategory ?? (slot === 'sidearm' ? 'pistol' : 'ar');
  const fallbackTemplate = WEAPONS.find((w) => w.category === cat && w.rarity === 'highend') ?? WEAPONS[0];
  const weapon: EquippedWeapon = {
    slot,
    weaponId: '',
    customNameJa: labelJa,
    customNameEn: raw.rawNameEn && raw.rawNameEn !== labelJa ? raw.rawNameEn : undefined,
    core1Value: raw.core1Value ?? 15,
    core2Value: raw.core2Value ?? fallbackTemplate.core2Max,
    attribute3:
      (raw.attribute3 ? normalizeStatBonus(raw.attribute3, 'weaponAttr3') : null) ?? {
        stat: 'dtooc',
        value: 10,
      },
    talentId: resolveWeaponTalentId(raw.talentId, raw.rawTalentName),
    mods: { optics: null, underbarrel: null, magazine: null, muzzle: null },
    expertise: raw.expertise != null ? Math.min(30, Math.max(0, Math.round(raw.expertise))) : 0,
  };
  detectedItems.push(`${slot}: ${labelJa}`);
  assumedNotes.push(`カタログ外武器「${labelJa}」をカスタム名称で保持しました`);
  return {
    weapon,
    meta: {
      slot,
      confirmed: true,
      confidence: raw.confidence ?? 0.7,
      source: raw.source ?? 'text',
      conflictNote,
    },
  };
}

/**
 * Language-independent common core engine.
 * Normalizes any RawNormalizedBuildDraft into a verified DivisionBuild + per-slot metadata,
 * enforcing Division 2 rules (single exotic armor/weapon, slot-locked named/exotics,
 * named auto-promotion & fixed-field locks, core reconciliation, unconfirmed slot preservation).
 */
export function normalizeUnifiedBuild(
  draft: RawNormalizedBuildDraft,
  options: NormalizeBuildOptions
): UnifiedBuildImportResult {
  const allowUnconfirmed = options.allowUnconfirmed ?? true;
  const detectedItems = [...(draft.detectedItems ?? [])];
  const assumedNotes = [...(draft.assumedNotes ?? [])];
  const conflicts: { slot: SlotResolutionMeta['slot']; note: string }[] = [];
  const slotMeta: Partial<Record<SlotResolutionMeta['slot'], SlotResolutionMeta>> = {};
  const unconfirmedSlots: SlotResolutionMeta['slot'][] = [];

  // 1. Specialization
  let specId = '';
  if (draft.specializationId) {
    const direct = SPECIALIZATIONS.find((s) => s.id === draft.specializationId);
    if (direct) {
      specId = direct.id;
    } else {
      const hit = resolveCanonicalEntry(draft.specializationId, ['specialization']);
      if (hit) specId = hit.id;
    }
  }
  const specConfirmed = Boolean(specId);
  if (!specId) {
    specId = draft.preferSkill
      ? 'technician'
      : draft.preferHeadshot
      ? 'sharpshooter'
      : 'gunner';
    if (allowUnconfirmed) {
      unconfirmedSlots.push('specialization');
    }
  }
  slotMeta.specialization = {
    slot: 'specialization',
    confirmed: specConfirmed,
    confidence: specConfirmed ? 0.95 : 0.3,
    source: specConfirmed ? (options.source === 'youtube' ? 'youtube' : 'text') : 'unconfirmed',
  };

  // 2. Grenade
  let grenadeId = getDefaultGrenadeForSpec(specId);
  if (draft.grenadeId) {
    const direct = GRENADES.find((g) => g.id === draft.grenadeId);
    if (direct) {
      grenadeId = direct.id;
    } else {
      const hit = resolveCanonicalEntry(draft.grenadeId, ['grenade']);
      if (hit) grenadeId = hit.id;
    }
  }

  // 3. Skills (never fabricate when allowUnconfirmed)
  const resolvedSkills: [string, string] = ['', ''];
  const rawSkills = (draft.skills ?? []).filter((s): s is string => Boolean(s));
  for (let i = 0; i < 2; i++) {
    const key = i === 0 ? 'skill0' : 'skill1';
    const rawSkill = rawSkills[i];
    if (rawSkill) {
      const direct = SKILLS.find((s) => s.id === rawSkill);
      const hit = direct ? direct.id : resolveCanonicalEntry(rawSkill, ['skill'])?.id ?? '';
      resolvedSkills[i] = hit;
      slotMeta[key] = {
        slot: key,
        confirmed: Boolean(hit),
        confidence: hit ? 0.9 : 0,
        source: hit ? (options.source === 'youtube' ? 'youtube' : 'text') : 'unconfirmed',
      };
      if (!hit) unconfirmedSlots.push(key);
    } else {
      slotMeta[key] = {
        slot: key,
        confirmed: false,
        confidence: 0,
        source: 'unconfirmed',
      };
      unconfirmedSlots.push(key);
    }
  }

  // 4. Weapons (enforce single exotic weapon)
  const exoticWeaponUsed = { used: false };
  const primaryRes = resolveWeaponSlot(
    'primary',
    draft.weapons?.primary,
    exoticWeaponUsed,
    conflicts,
    detectedItems,
    assumedNotes
  );
  const secondaryRes = resolveWeaponSlot(
    'secondary',
    draft.weapons?.secondary,
    exoticWeaponUsed,
    conflicts,
    detectedItems,
    assumedNotes
  );
  const sidearmRes = resolveWeaponSlot(
    'sidearm',
    draft.weapons?.sidearm,
    exoticWeaponUsed,
    conflicts,
    detectedItems,
    assumedNotes
  );
  slotMeta.primary = primaryRes.meta;
  slotMeta.secondary = secondaryRes.meta;
  slotMeta.sidearm = sidearmRes.meta;
  if (!primaryRes.meta.confirmed) unconfirmedSlots.push('primary');
  if (!secondaryRes.meta.confirmed) unconfirmedSlots.push('secondary');
  if (!sidearmRes.meta.confirmed) unconfirmedSlots.push('sidearm');

  // 5. Gear 6 slots — pre-pass to enforce single exotic armor & fixed slots for named/exotics
  const workingDraftGear: Partial<Record<GearSlot, RawDraftGearSlot>> = {};
  for (const slot of GEAR_SLOTS_ORDER) {
    const rg = draft.gear?.[slot];
    if (rg) workingDraftGear[slot] = { ...rg };
  }

  // Validate slot-locked Exotics and Named items (auto-relocate if placed in wrong slot and target slot is open)
  for (const slot of GEAR_SLOTS_ORDER) {
    const rg = workingDraftGear[slot];
    if (!rg) continue;

    // Resolve via dictionary if only rawName was provided
    if (!rg.itemId && !rg.namedId && (rg.rawName || rg.rawNameEn)) {
      const hit = resolveCanonicalEntry(
        rg.rawName || rg.rawNameEn || '',
        ['exotic_gear', 'named_gear', 'gearset', 'brand'],
        slot
      );
      if (hit) {
        if (hit.kind === 'exotic_gear') {
          rg.rarity = 'exotic';
          rg.itemId = hit.id;
        } else if (hit.kind === 'named_gear') {
          rg.rarity = 'named';
          rg.itemId = hit.brandId || '';
          rg.namedId = hit.id;
        } else if (hit.kind === 'gearset') {
          rg.rarity = 'gearset';
          rg.itemId = hit.id;
        } else if (hit.kind === 'brand') {
          rg.rarity = 'brand';
          rg.itemId = hit.id;
        }
      }
    }

    if (rg.rarity === 'exotic' && rg.itemId) {
      const exDef = EXOTIC_GEARS.find((e) => e.id === rg.itemId);
      if (exDef && exDef.slot !== slot) {
        if (!workingDraftGear[exDef.slot]) {
          workingDraftGear[exDef.slot] = rg;
          delete workingDraftGear[slot];
        } else {
          rg.conflictNote = `「${exDef.nameJa}」は${GEAR_SLOT_META[exDef.slot].nameJa}専用装備です / ${exDef.nameEn} belongs in ${GEAR_SLOT_META[exDef.slot].nameEn}.`;
        }
      }
    }

    if (rg.rarity === 'named' && rg.namedId) {
      const nmDef = NAMED_GEARS.find((n) => n.id === rg.namedId);
      if (nmDef && nmDef.slot !== slot) {
        if (!workingDraftGear[nmDef.slot]) {
          workingDraftGear[nmDef.slot] = rg;
          delete workingDraftGear[slot];
        } else {
          // Demote to its brand in current slot instead of placing a slot-illegal Named item
          rg.rarity = 'brand';
          rg.itemId = nmDef.brandId;
          rg.namedId = undefined;
        }
      }
    }
  }

  // Enforce single Exotic armor rule (keep highest confidence exotic)
  const exoticSlots = GEAR_SLOTS_ORDER.filter((s) => workingDraftGear[s]?.rarity === 'exotic');
  if (exoticSlots.length > 1) {
    exoticSlots.sort(
      (a, b) => (workingDraftGear[b]?.confidence ?? 0.5) - (workingDraftGear[a]?.confidence ?? 0.5)
    );
    const keeper = exoticSlots[0];
    for (const dropped of exoticSlots.slice(1)) {
      const droppedDef = EXOTIC_GEARS.find((e) => e.id === workingDraftGear[dropped]?.itemId);
      const keeperDef = EXOTIC_GEARS.find((e) => e.id === workingDraftGear[keeper]?.itemId);
      const note = `エキゾチック防具は1部位のみのため「${keeperDef?.nameJa ?? keeper}」を優先し、「${droppedDef?.nameJa ?? dropped}」を除外しました / Kept ${keeperDef?.nameEn ?? keeper}; only 1 exotic armor allowed.`;
      conflicts.push({ slot: dropped, note });
      delete workingDraftGear[dropped];
    }
  }

  // Default minor attributes based on build tendency
  const defaultSub1: StatKey =
    draft.preferredSubStats?.[0] ??
    (draft.preferHeadshot
      ? 'hsd'
      : draft.preferSkillRepair
      ? 'skill_repair'
      : draft.preferStatusEffects
      ? 'status_effects'
      : draft.preferSkill
      ? 'skill_damage'
      : draft.preferArmorRegen
      ? 'armor_regen_flat'
      : 'chc');

  const defaultSub2: StatKey =
    draft.preferredSubStats?.[1] ??
    (draft.preferHeadshot
      ? 'weapon_handling'
      : draft.preferSkillRepair
      ? 'skill_haste'
      : draft.preferStatusEffects
      ? 'skill_haste'
      : draft.preferSkill
      ? 'skill_haste'
      : draft.preferArmorRegen
      ? 'chc'
      : 'chd');

  const gearRecord = {} as Record<GearSlot, EquippedGear>;

  for (const slot of GEAR_SLOTS_ORDER) {
    const slotMetaDef = GEAR_SLOT_META[slot];
    const rg = workingDraftGear[slot];

    if (!rg || (!rg.itemId && !rg.namedId && !rg.rawName && !rg.rawNameEn)) {
      // Unconfirmed gear slot (preserve core color hint if present!)
      gearRecord[slot] = createUnconfirmedGear(slot, rg?.coreType);
      slotMeta[slot] = {
        slot,
        confirmed: false,
        confidence: rg?.coreType ? 0.3 : 0,
        source: 'unconfirmed',
        candidates: rg?.candidates,
        conflictNote: rg?.conflictNote,
      };
      unconfirmedSlots.push(slot);
      continue;
    }

    const parsedAttrs: StatBonus[] = (rg.attributes ?? [])
      .map((a) => normalizeStatBonus(a, 'gearMinor'))
      .filter((a): a is StatBonus => Boolean(a));

    let rarity: GearRarity = rg.rarity ?? 'brand';
    let itemId = rg.itemId ?? '';
    let namedId = rg.namedId;
    let coreType: CoreAttributeType = rg.coreType ?? 'weapon_damage';
    let talentId = resolveGearTalentId(rg.talentId, rg.rawTalentName, slot);
    let attributes: StatBonus[] = [];
    let extraModSlot = false;
    let customNameJa: string | undefined;
    let customNameEn: string | undefined;
    const lockedFixedFields: SlotResolutionMeta['lockedFixedFields'] = [];
    const candidates: SlotCandidateOption[] = [...(rg.candidates ?? [])];
    let conflictNote = rg.conflictNote;

    // Resolve catalog entity
    const exoticDef =
      rarity === 'exotic' || (!namedId && EXOTIC_GEARS.some((e) => e.id === itemId && e.slot === slot))
        ? EXOTIC_GEARS.find((e) => e.id === itemId && e.slot === slot)
        : undefined;

    let namedDef =
      rarity === 'named' || namedId
        ? NAMED_GEARS.find((n) => (n.id === namedId || n.id === itemId) && n.slot === slot)
        : undefined;

    const gearSetDef =
      !exoticDef && !namedDef && (rarity === 'gearset' || GEAR_SETS.some((g) => g.id === itemId))
        ? GEAR_SETS.find((g) => g.id === itemId)
        : undefined;

    const brandDef =
      !exoticDef && !namedDef && !gearSetDef
        ? BRANDS.find((b) => b.id === itemId)
        : undefined;

    // Check Brand -> Named Auto-Promotion (Conditions A, B, C) & 1-click upgrade candidates
    if (brandDef && !namedDef) {
      const promo = evaluateNamedPromotion({
        slot,
        brandId: brandDef.id,
        coreType: rg.coreType,
        subStats: parsedAttrs.map((a) => a.stat),
        talentId,
        supplementaryText: options.supplementaryText,
      });
      if (promo.promoted) {
        const promotedDef = NAMED_GEARS.find((n) => n.id === promo.promoted!.id);
        if (promotedDef) {
          namedDef = promotedDef;
          detectedItems.push(
            `ネームド自動昇格(${slotMetaDef.nameJa}): ${brandDef.nameJa} → ${promotedDef.nameJa}`
          );
        }
      }
      for (const c of promo.candidates) {
        if (!candidates.some((x) => x.namedId === c.namedId && x.itemId === c.itemId)) {
          candidates.push(c);
        }
      }
    }

    if (exoticDef) {
      rarity = 'exotic';
      itemId = exoticDef.id;
      namedId = undefined;
      coreType = exoticDef.defaultCore;
      attributes = [...exoticDef.fixedAttributes];
      talentId = null;
      lockedFixedFields.push('core', 'attribute0', 'talent');
    } else if (namedDef) {
      rarity = 'named';
      itemId = namedDef.brandId;
      namedId = namedDef.id;
      coreType = rg.coreType ?? namedDef.defaultCore;
      extraModSlot = Boolean(namedDef.extraModSlot);
      if (extraModSlot) lockedFixedFields.push('extraModSlot');
      if (namedDef.fixedAttribute) {
        const otherAttr =
          parsedAttrs.find((a) => a.stat !== namedDef!.fixedAttribute!.stat) ?? {
            stat: defaultSub2 !== namedDef.fixedAttribute.stat ? defaultSub2 : defaultSub1,
            value:
              STAT_META[defaultSub2 !== namedDef.fixedAttribute.stat ? defaultSub2 : defaultSub1]
                ?.gearMinorMax ?? 12,
          };
        attributes = [namedDef.fixedAttribute, otherAttr];
        lockedFixedFields.push('attribute0');
      } else {
        attributes = [
          parsedAttrs[0] ?? { stat: defaultSub1, value: STAT_META[defaultSub1]?.gearMinorMax ?? 6 },
          parsedAttrs[1] ?? { stat: defaultSub2, value: STAT_META[defaultSub2]?.gearMinorMax ?? 12 },
        ];
      }
      if (namedDef.fixedTalentId) {
        talentId = namedDef.fixedTalentId;
        lockedFixedFields.push('talent');
      }
    } else if (gearSetDef) {
      rarity = 'gearset';
      itemId = gearSetDef.id;
      namedId = undefined;
      coreType = rg.coreType ?? gearSetDef.defaultCore;
      // Gear sets have exactly 1 minor attribute
      const single = parsedAttrs[0] ?? {
        stat: defaultSub2,
        value: STAT_META[defaultSub2]?.gearMinorMax ?? 12,
      };
      attributes = [single];
      talentId = null;
    } else if (brandDef) {
      rarity = 'brand';
      itemId = brandDef.id;
      namedId = undefined;
      coreType = rg.coreType ?? brandDef.defaultCore;
      attributes = [
        parsedAttrs[0] ?? { stat: defaultSub1, value: STAT_META[defaultSub1]?.gearMinorMax ?? 6 },
        parsedAttrs[1] ?? { stat: defaultSub2, value: STAT_META[defaultSub2]?.gearMinorMax ?? 12 },
      ];
    } else {
      // Uncataloged item — keep custom name instead of fabricating a wrong brand
      rarity = rg.rarity ?? 'brand';
      itemId = '';
      namedId = undefined;
      customNameJa = rg.rawName || rg.rawNameEn;
      customNameEn = rg.rawNameEn && rg.rawNameEn !== customNameJa ? rg.rawNameEn : undefined;
      attributes =
        parsedAttrs.length > 0
          ? parsedAttrs.slice(0, rarity === 'gearset' ? 1 : 2)
          : [];
    }

    // Add disambiguation candidates (similar logo pairs / similar gearsets / same-model masks)
    const disambig = buildDisambiguationCandidates({ slot, rarity, itemId, namedId });
    for (const c of disambig) {
      if (!candidates.some((x) => x.itemId === c.itemId && x.namedId === c.namedId && x.rarity === c.rarity)) {
        candidates.push(c);
      }
    }

    // Mods
    const modSlotCount = slotMetaDef.hasModSlot ? (extraModSlot ? 2 : 1) : 0;
    const mods: (StatBonus | null)[] = [];
    const defaultModStat: StatKey | null = draft.preferPfeMods
      ? 'pfe'
      : draft.preferHeadshot
      ? 'hsd'
      : draft.preferSkillRepair
      ? 'skill_repair'
      : draft.preferSkill
      ? 'skill_haste'
      : null;

    for (let mi = 0; mi < modSlotCount; mi++) {
      const rawMod = rg.mods?.[mi];
      if (rawMod) {
        mods.push(normalizeStatBonus(rawMod, 'gearMod'));
      } else if (defaultModStat) {
        mods.push({
          stat: defaultModStat,
          value: STAT_META[defaultModStat]?.gearModMax ?? 12,
        });
      } else {
        mods.push(null);
      }
    }

    const validAug = rg.prototypeAugmentId
      ? PROTOTYPE_AUGMENTS.find((a) => a.id === rg.prototypeAugmentId)?.id
      : undefined;

    gearRecord[slot] = {
      slot,
      rarity,
      itemId,
      namedId,
      customNameJa,
      customNameEn,
      core: {
        type: coreType,
        value:
          rg.coreValue && rg.coreValue > 0 ? rg.coreValue : CORE_META[coreType].max,
      },
      attributes,
      mods,
      talentId,
      expertise: rg.expertise != null ? Math.min(30, Math.max(0, Math.round(rg.expertise))) : 0,
      prototype:
        rarity !== 'exotic' && rg.prototypeEnabled
          ? {
              enabled: true,
              augmentId: validAug ?? 'echo',
              augmentLevel: Math.min(10, Math.max(1, Math.round(rg.prototypeAugmentLevel ?? 10))),
              schematicId: rg.schematicId ?? undefined,
            }
          : undefined,
    };

    if (conflictNote) {
      conflicts.push({ slot, note: conflictNote });
    }

    slotMeta[slot] = {
      slot,
      confirmed: Boolean(itemId || customNameJa),
      confidence: rg.confidence ?? 0.9,
      source: rg.source ?? (options.source === 'youtube' ? 'youtube' : 'text'),
      candidates: candidates.length > 0 ? candidates : undefined,
      conflictNote,
      lockedFixedFields: lockedFixedFields.length > 0 ? lockedFixedFields : undefined,
    };
  }

  // 6. Core split reconciliation (respecting allThreeCores exotics like Memento / NinjaBike)
  if (draft.coreSplitHint) {
    let rNeed = draft.coreSplitHint.red ?? 0;
    let bNeed = draft.coreSplitHint.blue ?? 0;
    let yNeed = draft.coreSplitHint.yellow ?? 0;

    if (rNeed + bNeed + yNeed > 0) {
      // Subtract exotic fixed cores first
      for (const slot of GEAR_SLOTS_ORDER) {
        const g = gearRecord[slot];
        if (g.rarity === 'exotic' && g.itemId) {
          const ex = EXOTIC_GEARS.find((e) => e.id === g.itemId);
          if (ex?.allThreeCores) {
            rNeed = Math.max(0, rNeed - 1);
            bNeed = Math.max(0, bNeed - 1);
            yNeed = Math.max(0, yNeed - 1);
          } else if (ex?.defaultCore === 'weapon_damage') {
            rNeed = Math.max(0, rNeed - 1);
          } else if (ex?.defaultCore === 'armor') {
            bNeed = Math.max(0, bNeed - 1);
          } else if (ex?.defaultCore === 'skill_tier') {
            yNeed = Math.max(0, yNeed - 1);
          }
        }
      }

      // Apply remaining cores to non-exotic confirmed slots first, then open slots if needed
      const assignableSlots = GEAR_SLOTS_ORDER.filter((s) => gearRecord[s].rarity !== 'exotic');
      for (const slot of assignableSlots) {
        const g = gearRecord[slot];
        // Skip slots that already had an explicit per-slot core override in draft
        if (workingDraftGear[slot]?.coreType && workingDraftGear[slot]?.source === 'detail_screen') {
          continue;
        }
        if (bNeed > 0) {
          g.core = { type: 'armor', value: CORE_META.armor.max };
          bNeed--;
        } else if (yNeed > 0) {
          g.core = { type: 'skill_tier', value: CORE_META.skill_tier.max };
          yNeed--;
        } else if (rNeed > 0) {
          g.core = { type: 'weapon_damage', value: CORE_META.weapon_damage.max };
          rNeed--;
        }
      }
    }
  }

  const build: DivisionBuild = {
    id: `unified-${options.source}-${Date.now()}`,
    name: (draft.buildName || '統合インポートビルド').slice(0, 60),
    nameEn: (draft.buildNameEn || draft.buildName || 'Unified Imported Build').slice(0, 60),
    description: draft.summary || '',
    descriptionEn: draft.summaryEn || draft.summary || '',
    author: draft.author || 'Unified Import',
    updatedAt: new Date().toISOString().slice(0, 10),
    specializationId: specId,
    grenadeId,
    weapons: {
      primary: primaryRes.weapon,
      secondary: secondaryRes.weapon,
      sidearm: sidearmRes.weapon,
    },
    gear: gearRecord,
    skills: resolvedSkills,
    shdWatch: { ...MAX_SHD_WATCH },
  };

  return {
    source: options.source,
    method: options.method,
    build,
    slotMeta,
    unconfirmedSlots,
    detectedItems,
    assumedNotes,
    conflicts,
    observedStats: draft.observedStats,
    keyframeWindows: draft.keyframeWindows,
    warning: options.warning,
    video: options.video,
    diagnostics: options.diagnostics,
  };
}
