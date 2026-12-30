export type CoreAttributeType = 'weapon_damage' | 'armor' | 'skill_tier';

export type GearSlot = 'mask' | 'backpack' | 'chest' | 'gloves' | 'holster' | 'kneepads';

export type WeaponSlot = 'primary' | 'secondary' | 'sidearm';

export type WeaponCategory =
  | 'ar'
  | 'smg'
  | 'lmg'
  | 'rifle'
  | 'mmr'
  | 'shotgun'
  | 'pistol';

export type GearRarity = 'brand' | 'gearset' | 'named' | 'exotic';

export type StatKey =
  | 'weapon_damage'
  | 'ar_damage'
  | 'smg_damage'
  | 'lmg_damage'
  | 'rifle_damage'
  | 'mmr_damage'
  | 'shotgun_damage'
  | 'pistol_damage'
  | 'chc'
  | 'chd'
  | 'hsd'
  | 'weapon_handling'
  | 'rate_of_fire'
  | 'mag_size'
  | 'reload_speed'
  | 'dta'
  | 'dtooc'
  | 'dth'
  | 'armor_flat'
  | 'armor_pct'
  | 'armor_regen_flat'
  | 'armor_regen_pct'
  | 'armor_on_kill_pct'
  | 'armor_on_kill_flat'
  | 'health_flat'
  | 'health_pct'
  | 'explosive_res'
  | 'hazard_prot'
  | 'bleed_res'
  | 'blind_deaf_res'
  | 'burn_res'
  | 'disorient_res'
  | 'disrupt_res'
  | 'ensnare_res'
  | 'pulse_res'
  | 'shock_res'
  | 'pfe'
  | 'incoming_repairs'
  | 'skill_tier'
  | 'skill_damage'
  | 'skill_haste'
  | 'skill_repair'
  | 'status_effects'
  | 'skill_health'
  | 'skill_duration'
  | 'explosive_damage'
  | 'ammo_capacity';

export interface StatBonus {
  stat: StatKey;
  value: number;
}

export interface BrandDefinition {
  id: string;
  nameJa: string;
  nameEn: string;
  defaultCore: CoreAttributeType;
  bonuses: [StatBonus, StatBonus, StatBonus];
}

export interface GearSetDefinition {
  id: string;
  nameJa: string;
  nameEn: string;
  defaultCore: CoreAttributeType;
  bonus2pc: StatBonus;
  bonus3pc: StatBonus;
  bonus4pcNameJa: string;
  bonus4pcNameEn: string;
  bonus4pcDescJa: string;
  chestTalentNameJa: string;
  chestTalentDescJa: string;
  backpackTalentNameJa: string;
  backpackTalentDescJa: string;
}

export interface NamedGearDefinition {
  id: string;
  nameJa: string;
  nameEn: string;
  slot: GearSlot;
  brandId: string;
  defaultCore: CoreAttributeType;
  fixedAttribute?: StatBonus;
  fixedTalentId?: string;
  extraModSlot?: boolean;
  noteJa?: string;
}

export interface ExoticGearDefinition {
  id: string;
  nameJa: string;
  nameEn: string;
  slot: GearSlot;
  defaultCore: CoreAttributeType;
  allThreeCores?: boolean;
  isNinjaBike?: boolean;
  /** Cannot equip gear mods (e.g. Investor mask) */
  noModSlot?: boolean;
  /** Core attribute type can be freely chosen (e.g. Investor) */
  customCore?: boolean;
  /** Minor attributes can be freely chosen (e.g. Investor 3 minor attributes) */
  customAttributes?: boolean;
  /** Minor attribute stat keys that cannot roll on this exotic (e.g. Investor excludes HSD, Health, Repair Skills) */
  excludedMinorStats?: StatKey[];
  fixedAttributes: StatBonus[];
  talentNameJa: string;
  talentNameEn: string;
  talentDescJa: string;
  passiveBonuses?: StatBonus[];
}

export interface GearTalentDefinition {
  id: string;
  nameJa: string;
  nameEn: string;
  slot: 'chest' | 'backpack';
  isPerfect?: boolean;
  descJa: string;
  passiveBonuses?: StatBonus[];
}

export interface WeaponDefinition {
  id: string;
  nameJa: string;
  nameEn: string;
  category: WeaponCategory;
  rarity: 'highend' | 'named' | 'exotic';
  baseDamage: number;
  rpm: number;
  magSize: number;
  reloadTime: number; // seconds
  core2Stat: StatKey;
  core2Max: number;
  /** Required Specialization ID for specialization-exclusive sidearms */
  specId?: string;
  fixedTalentId?: string;
  exoticTalentNameJa?: string;
  exoticTalentNameEn?: string;
  exoticTalentDescJa?: string;
  exoticTalentDescEn?: string;
  exoticModBonuses?: StatBonus[];
}

export interface WeaponTalentDefinition {
  id: string;
  nameJa: string;
  nameEn: string;
  isPerfect?: boolean;
  categories?: WeaponCategory[];
  descJa: string;
}

export interface WeaponModDefinition {
  id: string;
  slot: 'optics' | 'underbarrel' | 'magazine' | 'muzzle';
  nameJa: string;
  nameEn: string;
  bonuses: StatBonus[];
}

export interface SpecializationDefinition {
  id: string;
  nameJa: string;
  nameEn: string;
  signatureWeaponJa: string;
  signatureWeaponEn?: string;
  passiveBonuses: StatBonus[];
  perksJa: string[];
  perksEn?: string[];
}

export interface SkillDefinition {
  id: string;
  familyJa: string;
  familyEn: string;
  variantJa: string;
  variantEn: string;
  role: 'offense' | 'defense' | 'support' | 'cc';
  specId?: string;
  summaryJa: string;
  summaryEn?: string;
  tierScalingJa: string;
  tierScalingEn?: string;
}

export interface GrenadeDefinition {
  id: string;
  nameJa: string;
  nameEn: string;
  specId?: string; // undefined means available to all specializations
  effectJa: string;
  effectEn?: string;
  summaryJa: string;
  summaryEn?: string;
}

export type PrototypeAugmentId =
  | 'echo'
  | 'paradox'
  | 'amalgam'
  | 'trapper'
  | 'quantum'
  | 'anomaly'
  | 'synesthesia'
  | 'atomize'
  | 'entropy';

export interface PrototypeAugmentDefinition {
  id: PrototypeAugmentId;
  nameJa: string;
  nameEn: string;
  category: 'offense' | 'defense' | 'utility';
  lv1Value: number;
  lv10Value: number;
  unit: '%';
  summaryJa: string;
  summaryEn?: string;
  descJa: string;
  descEn?: string;
}

export type PrototypeSchematicTarget = 'weapon' | 'brand' | 'gearset';

export type PrototypeSchematicTier = 'talent' | 'basic' | 'advanced' | 'experimental';

export interface PrototypeSchematicDefinition {
  id: string;
  nameJa: string;
  nameEn: string;
  target: PrototypeSchematicTarget;
  tier: PrototypeSchematicTier;
  weaponCategory?: WeaponCategory;
  gearSlot?: GearSlot;
  requiredExpertise: number;
  addedBonuses?: StatBonus[];
  replaceAttributes?: StatBonus[];
  replaceValuesPct?: number[];
  replaceTalentId?: string;
  augmentEfficiencyPct?: number;
  effectJa: string;
  effectEn: string;
  sourceJa: string;
}

export interface PrototypeConfig {
  enabled: boolean;
  augmentId: PrototypeAugmentId;
  augmentLevel: number; // 1-10
  /** Official Y8S4 Prototype Schematic ID (175 total) */
  schematicId?: string | null;
  /** Legacy/custom stat bonus (kept for backwards compatibility with saved builds) */
  schematicBonus?: StatBonus | null;
}

export interface EquippedGear {
  slot: GearSlot;
  rarity: GearRarity;
  /** brandId (if brand/named), gearSetId (if gearset), or exoticId (if exotic) */
  itemId: string;
  /** named item id when rarity === 'named' */
  namedId?: string;
  /** Preserves exact gear name imported from YouTube if outside catalog */
  customNameJa?: string;
  customNameEn?: string;
  core: {
    type: CoreAttributeType;
    value: number;
  };
  attributes: StatBonus[];
  mods: (StatBonus | null)[];
  talentId: string | null;
  customTalentNameJa?: string;
  expertise: number; // 0-30
  prototype?: PrototypeConfig;
}

export interface EquippedWeapon {
  slot: WeaponSlot;
  weaponId: string;
  /** Preserves exact weapon name imported from YouTube if outside catalog */
  customNameJa?: string;
  customNameEn?: string;
  core1Value: number; // 0-15% weapon type damage
  core2Value: number; // secondary core (e.g. DTH 21%, CHC 21%, DTOOC 12%)
  attribute3: StatBonus;
  talentId: string | null;
  customTalentNameJa?: string;
  mods: {
    optics: string | null;
    underbarrel: string | null;
    magazine: string | null;
    muzzle: string | null;
  };
  expertise: number; // 0-30
  prototype?: PrototypeConfig;
}

export interface ShdWatchState {
  weaponDamage: number; // 0-50 -> 10%
  chc: number; // 0-50 -> 10%
  chd: number; // 0-50 -> 20%
  hsd: number; // 0-50 -> 20%
  armor: number; // 0-50 -> 10%
  health: number; // 0-50 -> 10%
  explosiveRes: number; // 0-50 -> 10%
  hazardProt: number; // 0-50 -> 10%
  skillDamage: number; // 0-50 -> 10%
  skillHaste: number; // 0-50 -> 10%
  skillRepair: number; // 0-50 -> 10%
  skillDuration: number; // 0-50 -> 20%
  accuracy: number; // 0-50 -> 10%
  stability: number; // 0-50 -> 10%
  reloadSpeed: number; // 0-50 -> 10%
  ammoCapacity: number; // 0-50 -> 20%
}

export interface CombatSimulationConfig {
  activeWeaponSlot: WeaponSlot;
  targetOutOfCover: boolean;
  targetHasArmor: boolean;
  headshotRate: number; // 0-100%
  strikerStacks: number; // 0-200
  obliterateStacks: number; // 0-20
  coyoteRange: 'none' | 'close' | 'mid' | 'far';
  mementoStacks: number; // 0-30
  heartbreakerStacks: number; // 0-100
  vigilanceActive: boolean;
  glassCannonActive: boolean;
  spotterActive: boolean;
}

export type PresetCategory = 'red' | 'blue' | 'yellow' | 'fun';

export interface DivisionBuild {
  id: string;
  name: string;
  nameEn?: string;
  description: string;
  descriptionEn?: string;
  playstyle?: string;
  playstyleEn?: string;
  author: string;
  updatedAt: string;
  presetCategory?: PresetCategory;
  presetTags?: string[];
  specializationId: string;
  grenadeId?: string;
  weapons: Record<WeaponSlot, EquippedWeapon>;
  gear: Record<GearSlot, EquippedGear>;
  skills: [string, string];
  shdWatch: ShdWatchState;
}
