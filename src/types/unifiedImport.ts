import {
  CoreAttributeType,
  DivisionBuild,
  GearRarity,
  GearSlot,
  PrototypeAugmentId,
  StatBonus,
  StatKey,
  WeaponCategory,
} from '@/types/build';
import { GearModStatKey, ObservedStatsScreen, PredictedGearMod } from '@/lib/youtubeImporter';

export type ColorblindMode = 'auto' | 'default' | 'protanopia' | 'deuteranopia' | 'tritanopia';
export type ResolvedColorblindMode = Exclude<ColorblindMode, 'auto'>;

export const COLORBLIND_MODE_LABELS: Record<
  ColorblindMode,
  { ja: string; en: string; shortJa: string; shortEn: string }
> = {
  auto: {
    ja: '色覚設定: 自動判定',
    en: 'Colorblind: Auto',
    shortJa: '自動判定',
    shortEn: 'Auto',
  },
  default: {
    ja: '標準色 (オフ)',
    en: 'Default (Off)',
    shortJa: '標準',
    shortEn: 'Default',
  },
  protanopia: {
    ja: '1型色覚 (Protanopia)',
    en: 'Protanopia (1st)',
    shortJa: '1型(P)',
    shortEn: 'Protan',
  },
  deuteranopia: {
    ja: '2型色覚 (Deuteranopia)',
    en: 'Deuteranopia (2nd)',
    shortJa: '2型(D)',
    shortEn: 'Deutan',
  },
  tritanopia: {
    ja: '3型色覚 (Tritanopia)',
    en: 'Tritanopia (3rd)',
    shortJa: '3型(T)',
    shortEn: 'Tritan',
  },
};

export type ImportSourceKind =
  | 'youtube'
  | 'screenshot_overview'
  | 'screenshot_detail'
  | 'text'
  | 'voice'
  | 'multimodal';

export type ImportResolutionMethod =
  | 'local_dictionary'
  | 'local_vision'
  | 'local_vision_with_gemini_fallback'
  | 'gemini_text'
  | 'gemini_video'
  | 'gemini_vision'
  | 'multimodal_merged';

export type DictionaryEntityKind =
  | 'brand'
  | 'gearset'
  | 'named_gear'
  | 'exotic_gear'
  | 'gear_talent'
  | 'weapon'
  | 'weapon_talent'
  | 'specialization'
  | 'skill'
  | 'grenade'
  | 'stat'
  | 'augment';

export type SimilarLogoGroupId =
  | 'circle_crest' // ceska vs grupo
  | 'ampersand_init' // walker vs douglas vs richter
  | 'beast_emblem'; // providence vs fenris vs wyvern

export type SameModelGroupId = 'fullface_tactical_mask';

export type SimilarGearSetGroupId =
  | 'striker_vs_heartbreaker'
  | 'foundry_vs_true_patriot'
  | 'core_strength_vs_ongoing';

export interface BilingualDictionaryEntry {
  id: string;
  kind: DictionaryEntityKind;
  name_ja: string;
  name_en: string;
  aliases: string[];
  /** Lowercased, whitespace/symbol normalized alias tokens for fast matching */
  normalizedAliases?: string[];
  slot?: GearSlot | 'chest' | 'backpack';
  rarity?: GearRarity | 'highend' | 'named' | 'exotic';
  brandId?: string;
  weaponCategory?: WeaponCategory;
  defaultCore?: CoreAttributeType;
  allThreeCores?: boolean;
  isNinjaBike?: boolean;
  extraModSlot?: boolean;
  fixedAttribute?: StatBonus;
  fixedAttributes?: StatBonus[];
  fixedTalentId?: string | null;
  exoticTalentNameJa?: string;
  exoticTalentNameEn?: string;
  isPerfect?: boolean;
  /** Group ID for visually similar brand logos (Phase 2 differential scoring + 1-click UI) */
  similarLogoGroup?: SimilarLogoGroupId;
  /** Group ID for shared 3D armor models (Phase 2 strict rarity + top/bottom color disambiguation) */
  sameModelGroup?: SameModelGroupId;
  /** Group ID for visually similar gearset watermarks */
  similarGearSetGroup?: SimilarGearSetGroupId;
  /** Unique attribute/color signature for Named item auto-promotion (Condition A) */
  namedSignature?: {
    requiredSlot: GearSlot;
    brandId: string;
    uniqueStat?: StatKey;
    specialCoreCombo?: { core: CoreAttributeType; subStat: StatKey };
    perfectTalentId?: string;
  };
}

export interface BilingualDictionaryData {
  version: string;
  generatedAt: string;
  counts: Record<DictionaryEntityKind, number>;
  entries: BilingualDictionaryEntry[];
  similarLogoGroups: Record<SimilarLogoGroupId, string[]>;
  sameModelGroups: Record<SameModelGroupId, string[]>;
  similarGearSetGroups: Record<SimilarGearSetGroupId, string[]>;
  /** Reverse lookup: talentId / exoticTalentName -> itemId */
  talentReverseLookup: Record<
    string,
    { kind: 'named_gear' | 'exotic_gear' | 'weapon'; id: string; slot?: GearSlot }
  >;
}

/** Timed caption segment from YouTube captions (json3 / srv3 / XML) */
export interface TranscriptSegment {
  startSec: number;
  durationSec: number;
  text: string;
}

/** Inventory screen keyframe timestamp and surrounding transcript time-window */
export interface InventoryKeyframeWindow {
  timestampSec: number;
  windowBeforeSec: number;
  windowAfterSec: number;
  frameDataUrl?: string;
  nearbyTranscript: string;
  matchedSegments: TranscriptSegment[];
}

/** Local-first visual analysis policy (only ambiguous slots escalate to Gemini Vision) */
export interface LocalFallbackPolicy {
  /** Slots with local confidence below this threshold escalate to Gemini Vision (default: 0.72) */
  confidenceThreshold: number;
  /** When true, only low-confidence slots are sent to Gemini Vision instead of the entire build */
  fallbackToGeminiSlotsOnly: boolean;
  /** Maximum slots allowed to escalate in a single request */
  maxEscalatedSlots?: number;
}

export const DEFAULT_LOCAL_FALLBACK_POLICY: LocalFallbackPolicy = {
  confidenceThreshold: 0.72,
  fallbackToGeminiSlotsOnly: true,
  maxEscalatedSlots: 6,
};

export interface SlotCandidateOption {
  labelJa: string;
  labelEn: string;
  rarity: GearRarity;
  itemId: string;
  namedId?: string;
  talentId?: string | null;
  confidence: number;
  reason: 'similar_logo' | 'same_model' | 'named_upgrade' | 'similar_gearset' | 'ambiguous';
}

export interface SlotResolutionMeta {
  slot: GearSlot | 'primary' | 'secondary' | 'sidearm' | 'skill0' | 'skill1' | 'specialization';
  confirmed: boolean;
  confidence: number;
  source: 'visual' | 'detail_screen' | 'text' | 'voice' | 'youtube' | 'merged' | 'unconfirmed';
  usedGeminiFallback?: boolean;
  candidates?: SlotCandidateOption[];
  conflictNote?: string;
  lockedFixedFields?: ('core' | 'attribute0' | 'talent' | 'extraModSlot')[];
}

export interface RawDraftGearSlot {
  rarity?: GearRarity;
  itemId?: string;
  namedId?: string;
  rawName?: string;
  rawNameEn?: string;
  coreType?: CoreAttributeType;
  coreValue?: number;
  attributes?: (StatBonus | StatKey)[];
  mods?: (StatBonus | StatKey | null)[];
  talentId?: string | null;
  rawTalentName?: string;
  expertise?: number;
  prototypeEnabled?: boolean;
  prototypeAugmentId?: PrototypeAugmentId;
  prototypeAugmentLevel?: number;
  schematicId?: string | null;
  confidence?: number;
  source?: SlotResolutionMeta['source'];
  candidates?: SlotCandidateOption[];
  conflictNote?: string;
}

export interface RawDraftWeaponSlot {
  weaponId?: string;
  rawName?: string;
  rawNameEn?: string;
  weaponCategory?: WeaponCategory;
  core1Value?: number;
  core2Value?: number;
  attribute3?: StatBonus | StatKey | null;
  talentId?: string | null;
  rawTalentName?: string;
  mods?: Partial<Record<'optics' | 'underbarrel' | 'magazine' | 'muzzle', string | null>>;
  expertise?: number;
  confidence?: number;
  source?: SlotResolutionMeta['source'];
  conflictNote?: string;
}

export interface RawNormalizedBuildDraft {
  buildName?: string;
  buildNameEn?: string;
  summary?: string;
  summaryEn?: string;
  author?: string;
  specializationId?: string | null;
  grenadeId?: string | null;
  skills?: (string | null)[];
  weapons?: Partial<Record<'primary' | 'secondary' | 'sidearm', RawDraftWeaponSlot | null>>;
  gear?: Partial<Record<GearSlot, RawDraftGearSlot | null>>;
  coreSplitHint?: { red?: number; blue?: number; yellow?: number };
  preferPfeMods?: boolean;
  preferHeadshot?: boolean;
  preferSkill?: boolean;
  preferSkillRepair?: boolean;
  preferArmorRegen?: boolean;
  preferStatusEffects?: boolean;
  preferredSubStats?: StatKey[];
  observedStats?: ObservedStatsScreen;
  detectedItems?: string[];
  assumedNotes?: string[];
  keyframeWindows?: InventoryKeyframeWindow[];
}

export interface UnifiedBuildImportResult {
  source: ImportSourceKind;
  method: ImportResolutionMethod;
  build: DivisionBuild;
  slotMeta: Partial<Record<SlotResolutionMeta['slot'], SlotResolutionMeta>>;
  unconfirmedSlots: SlotResolutionMeta['slot'][];
  detectedItems: string[];
  assumedNotes: string[];
  conflicts: { slot: SlotResolutionMeta['slot']; note: string }[];
  observedStats?: ObservedStatsScreen;
  predictedMods?: PredictedGearMod[];
  keyframeWindows?: InventoryKeyframeWindow[];
  warning?: string;
  /** Optional metadata when imported from YouTube */
  video?: {
    videoId: string;
    url: string;
    title: string;
    channel: string;
    thumbnailUrl: string;
    hasTranscript: boolean;
    transcriptLang?: string;
    transcriptSegmentsCount: number;
  };
  /** Number of slots resolved locally vs escalated to Gemini */
  diagnostics?: {
    localHitCount: number;
    geminiEscalatedCount: number;
    elapsedMs: number;
    detectedColorblindMode?: ResolvedColorblindMode;
  };
}
