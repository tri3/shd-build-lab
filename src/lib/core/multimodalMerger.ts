import { BRANDS, EXOTIC_GEARS, GEAR_SETS, GEAR_TALENTS, NAMED_GEARS } from '@/data/gear';
import { GEAR_SLOT_META, GEAR_SLOTS_ORDER } from '@/data/stats';
import { evaluateNamedPromotion } from '@/lib/core/bilingualDictionary';
import { normalizeUnifiedBuild } from '@/lib/core/buildNormalizer';
import { parseTextLocallyToDraft } from '@/lib/importers/textBuildParser';
import { GearSlot } from '@/types/build';
import {
  ImportResolutionMethod,
  InventoryKeyframeWindow,
  RawDraftGearSlot,
  RawDraftWeaponSlot,
  RawNormalizedBuildDraft,
  UnifiedBuildImportResult,
} from '@/types/unifiedImport';

export interface MultimodalMergeInput {
  /** Authoritative visual baseline from 2-stage overview crop / detail screen */
  visualDraft: RawNormalizedBuildDraft;
  /** Optional oral / text / subtitle draft (or raw text parsed automatically) */
  oralDraft?: RawNormalizedBuildDraft;
  /** Optional raw supplementary text / voice transcript */
  oralText?: string;
  /** Optional YouTube keyframe time-windows (prioritized around inventory timestamp t!) */
  keyframeWindows?: InventoryKeyframeWindow[];
  /** Whether Gemini Vision fallback was used on any visual slot */
  usedGeminiVisionFallback?: boolean;
  warning?: string;
  video?: UnifiedBuildImportResult['video'];
  diagnostics?: UnifiedBuildImportResult['diagnostics'];
}

function describeGearDraftItem(g: RawDraftGearSlot | null | undefined): { ja: string; en: string } {
  if (!g) return { ja: '不明', en: 'Unknown' };
  if (g.rarity === 'exotic' && g.itemId) {
    const e = EXOTIC_GEARS.find((x) => x.id === g.itemId);
    if (e) return { ja: e.nameJa, en: e.nameEn };
  }
  if (g.rarity === 'named' && g.namedId) {
    const n = NAMED_GEARS.find((x) => x.id === g.namedId);
    if (n) return { ja: n.nameJa, en: n.nameEn };
  }
  if (g.rarity === 'gearset' && g.itemId) {
    const gs = GEAR_SETS.find((x) => x.id === g.itemId);
    if (gs) return { ja: gs.nameJa, en: gs.nameEn };
  }
  if (g.itemId) {
    const b = BRANDS.find((x) => x.id === g.itemId);
    if (b) return { ja: b.nameJa, en: b.nameEn };
  }
  return { ja: g.rawName || g.itemId || '不明', en: g.rawNameEn || g.rawName || g.itemId || 'Unknown' };
}

function describeTalent(talentId: string | null | undefined): { ja: string; en: string } | null {
  if (!talentId) return null;
  const t = GEAR_TALENTS.find((x) => x.id === talentId);
  return t ? { ja: t.nameJa, en: t.nameEn } : { ja: talentId, en: talentId };
}

/**
 * Multimodal Merger (Common Core Gatekeeper):
 *  1. Visual Priority Rule: Gear brand/gearset/exotic, talent, core/sub colors from visual
 *     slot parsing form the authoritative baseline.
 *  2. Time-Window Priority: For YouTube videos, transcript text inside `keyframeWindows`
 *     around timestamp t is parsed with higher priority than global oral text.
 *  3. Blind-Spot Auto-Fill: Automatically fills visual blind spots (MODs, weapon attachments,
 *     specialization, skills, grenade, unconfirmed slots, and Named Condition C upgrades)
 *     from oral/text data when visual is null/unconfirmed.
 *  4. Conflict Flagging: When visual and oral disagree on an item or talent in the same slot,
 *     keeps the visual choice and records a bilingual `conflictNote`.
 */
export function mergeMultimodalBuild(input: MultimodalMergeInput): UnifiedBuildImportResult {
  const windowTranscript = (input.keyframeWindows ?? [])
    .map((w) => w.nearbyTranscript)
    .filter(Boolean)
    .join('\n');

  // Build prioritized oral draft: Keyframe time-window transcript > explicit oralDraft > oralText
  const combinedOralText = [windowTranscript, input.oralText ?? ''].filter(Boolean).join('\n').trim();
  const parsedFromWindow = windowTranscript ? parseTextLocallyToDraft(windowTranscript).draft : null;
  const parsedFromOralText = input.oralText?.trim()
    ? parseTextLocallyToDraft(input.oralText).draft
    : null;

  const oralSources: RawNormalizedBuildDraft[] = [
    ...(parsedFromWindow ? [parsedFromWindow] : []),
    ...(input.oralDraft ? [input.oralDraft] : []),
    ...(parsedFromOralText ? [parsedFromOralText] : []),
  ];

  const visual = input.visualDraft;
  const mergedGear: Partial<Record<GearSlot, RawDraftGearSlot | null>> = {};
  const mergedWeapons: Partial<Record<'primary' | 'secondary' | 'sidearm', RawDraftWeaponSlot | null>> = {};
  const detectedItems = [...(visual.detectedItems ?? [])];
  const assumedNotes = [...(visual.assumedNotes ?? [])];

  if (windowTranscript) {
    detectedItems.push(
      `時間窓字幕連動: キーフレーム前後(${input.keyframeWindows?.length ?? 0}箇所)の発話を優先補完に適用`
    );
  }

  // Helper to get first non-null oral value for a gear slot
  const getOralGear = (slot: GearSlot): RawDraftGearSlot | null => {
    for (const src of oralSources) {
      const g = src.gear?.[slot];
      if (g && (g.itemId || g.namedId || g.rawName || g.talentId || g.mods?.length)) {
        return g;
      }
    }
    return null;
  };

  // Merge 6 Gear slots (Visual Baseline > Oral Blind-Spot Fill + Conflict Detection)
  for (const slot of GEAR_SLOTS_ORDER) {
    const vSlot = visual.gear?.[slot];
    const oSlot = getOralGear(slot);
    const hasVisualItem = Boolean(vSlot && (vSlot.itemId || vSlot.namedId || vSlot.rawName));
    const hasOralItem = Boolean(oSlot && (oSlot.itemId || oSlot.namedId || oSlot.rawName));

    if (hasVisualItem && vSlot) {
      const nextSlot: RawDraftGearSlot = { ...vSlot };
      const notes: string[] = [];

      // Check Named Condition C upgrade when visual detected Brand and oral mentions the matching Named item
      if (nextSlot.rarity === 'brand' && nextSlot.itemId && combinedOralText) {
        const promo = evaluateNamedPromotion({
          slot,
          brandId: nextSlot.itemId,
          coreType: nextSlot.coreType,
          talentId: nextSlot.talentId,
          supplementaryText: combinedOralText,
        });
        if (promo.promoted) {
          nextSlot.rarity = 'named';
          nextSlot.namedId = promo.promoted.id;
          if (promo.promoted.fixedTalentId) nextSlot.talentId = promo.promoted.fixedTalentId;
          detectedItems.push(
            `口頭補足でネームド昇格(${GEAR_SLOT_META[slot].nameJa}): ${promo.promoted.name_ja}`
          );
        }
      }

      // Visual blind-spot fill: MODs, talent (if visual didn't read talent), expertise
      if ((!nextSlot.mods || nextSlot.mods.every((m) => !m)) && oSlot?.mods?.length) {
        nextSlot.mods = oSlot.mods;
        nextSlot.source = 'merged';
      }
      if (!nextSlot.talentId && oSlot?.talentId && (slot === 'chest' || slot === 'backpack')) {
        nextSlot.talentId = oSlot.talentId;
        nextSlot.source = 'merged';
      }

      // Conflict detection: visual vs oral item mismatch (ignoring brand->named same-brand match)
      if (hasOralItem && oSlot) {
        const sameBrandNamed =
          (nextSlot.rarity === 'named' || nextSlot.rarity === 'brand') &&
          (oSlot.rarity === 'named' || oSlot.rarity === 'brand') &&
          nextSlot.itemId === oSlot.itemId;
        const exactSame =
          nextSlot.rarity === oSlot.rarity &&
          nextSlot.itemId === oSlot.itemId &&
          (nextSlot.namedId ?? '') === (oSlot.namedId ?? '');

        if (!exactSame && !sameBrandNamed) {
          const oDesc = describeGearDraftItem(oSlot);
          const vDesc = describeGearDraftItem(nextSlot);
          notes.push(
            `音声・テキストでは「${oDesc.ja}」と言及されましたが、画面のアイコンから「${vDesc.ja}」を採用しました / Oral mentioned "${oDesc.en}", kept visual "${vDesc.en}".`
          );
        }

        // Conflict detection on chest/backpack talent
        if (
          nextSlot.talentId &&
          oSlot.talentId &&
          nextSlot.talentId !== oSlot.talentId
        ) {
          const ot = describeTalent(oSlot.talentId);
          const vt = describeTalent(nextSlot.talentId);
          if (ot && vt) {
            notes.push(
              `タレント不一致: 音声は「${ot.ja}」ですが画面の「${vt.ja}」を優先しました / Talent mismatch: oral "${ot.en}" vs visual "${vt.en}".`
            );
          }
        }
      }

      if (notes.length > 0) {
        nextSlot.conflictNote = [nextSlot.conflictNote, ...notes].filter(Boolean).join(' ');
      }
      mergedGear[slot] = nextSlot;
    } else if (hasOralItem && oSlot) {
      // Visual slot was unconfirmed -> auto-fill from oral/time-window data!
      mergedGear[slot] = { ...oSlot, source: 'merged' };
      const oDesc = describeGearDraftItem(oSlot);
      detectedItems.push(`口頭補完(${GEAR_SLOT_META[slot].nameJa}): ${oDesc.ja}`);
    } else if (vSlot) {
      mergedGear[slot] = vSlot;
    }
  }

  // Merge Weapons (Visual > Oral blind-spot fill for weapon attachments/talents/missing slots)
  for (const wSlot of ['primary', 'secondary', 'sidearm'] as const) {
    const vWep = visual.weapons?.[wSlot];
    const oWep = oralSources.find((s) => s.weapons?.[wSlot])?.weapons?.[wSlot] ?? null;
    if (vWep && (vWep.weaponId || vWep.rawName)) {
      mergedWeapons[wSlot] = {
        ...vWep,
        talentId: vWep.talentId ?? oWep?.talentId ?? null,
        attribute3: vWep.attribute3 ?? oWep?.attribute3,
        mods: {
          optics: vWep.mods?.optics ?? oWep?.mods?.optics ?? null,
          underbarrel: vWep.mods?.underbarrel ?? oWep?.mods?.underbarrel ?? null,
          magazine: vWep.mods?.magazine ?? oWep?.mods?.magazine ?? null,
          muzzle: vWep.mods?.muzzle ?? oWep?.mods?.muzzle ?? null,
        },
        source: oWep ? 'merged' : vWep.source ?? 'visual',
      };
    } else if (oWep && (oWep.weaponId || oWep.rawName)) {
      mergedWeapons[wSlot] = { ...oWep, source: 'merged' };
    }
  }

  // Blind-spot auto-fill for Specialization, Grenade, Skills, MOD tendencies, and Stats
  const firstOral = <K extends keyof RawNormalizedBuildDraft>(
    key: K
  ): RawNormalizedBuildDraft[K] | undefined => {
    for (const src of oralSources) {
      const val = src[key];
      if (val !== undefined && val !== null && (!Array.isArray(val) || val.length > 0)) {
        return val;
      }
    }
    return undefined;
  };

  const mergedDraft: RawNormalizedBuildDraft = {
    buildName: firstOral('buildName') || visual.buildName || 'マルチモーダル解析ビルド',
    buildNameEn: firstOral('buildNameEn') || visual.buildNameEn || 'Multimodal Imported Build',
    summary: visual.summary || firstOral('summary') || combinedOralText.slice(0, 140),
    specializationId: visual.specializationId ?? firstOral('specializationId') ?? null,
    grenadeId: visual.grenadeId ?? firstOral('grenadeId') ?? null,
    skills:
      visual.skills && visual.skills.some(Boolean)
        ? visual.skills
        : firstOral('skills') ?? [],
    weapons: mergedWeapons,
    gear: mergedGear,
    coreSplitHint: visual.coreSplitHint ?? firstOral('coreSplitHint'),
    preferPfeMods: visual.preferPfeMods ?? firstOral('preferPfeMods'),
    preferHeadshot: visual.preferHeadshot ?? firstOral('preferHeadshot'),
    preferSkill: visual.preferSkill ?? firstOral('preferSkill'),
    preferSkillRepair: visual.preferSkillRepair ?? firstOral('preferSkillRepair'),
    preferArmorRegen: visual.preferArmorRegen ?? firstOral('preferArmorRegen'),
    preferStatusEffects: visual.preferStatusEffects ?? firstOral('preferStatusEffects'),
    preferredSubStats: visual.preferredSubStats ?? firstOral('preferredSubStats'),
    observedStats: visual.observedStats ?? firstOral('observedStats'),
    detectedItems,
    assumedNotes,
    keyframeWindows: input.keyframeWindows,
  };

  const method: ImportResolutionMethod =
    oralSources.length > 0
      ? 'multimodal_merged'
      : input.usedGeminiVisionFallback
      ? 'local_vision_with_gemini_fallback'
      : 'local_vision';

  return normalizeUnifiedBuild(mergedDraft, {
    source: oralSources.length > 0 ? 'multimodal' : 'screenshot_overview',
    method,
    allowUnconfirmed: true,
    supplementaryText: combinedOralText,
    warning: input.warning,
    video: input.video,
    diagnostics: input.diagnostics,
  });
}
