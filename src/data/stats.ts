import { CoreAttributeType, GearSlot, StatKey, WeaponCategory, WeaponSlot } from '@/types/build';

export interface StatMetadata {
  key: StatKey;
  nameJa: string;
  nameEn: string;
  unit: '%' | '' | '/s';
  category: 'offense' | 'defense' | 'utility';
  gearMinorMax?: number;
  gearModMax?: number;
  weaponAttr3Max?: number;
}

export const STAT_META: Record<StatKey, StatMetadata> = {
  weapon_damage: {
    key: 'weapon_damage',
    nameJa: '武器ダメージ',
    nameEn: 'Weapon Damage',
    unit: '%',
    category: 'offense',
  },
  ar_damage: {
    key: 'ar_damage',
    nameJa: 'アサルトライフルダメージ',
    nameEn: 'Assault Rifle Damage',
    unit: '%',
    category: 'offense',
  },
  smg_damage: {
    key: 'smg_damage',
    nameJa: 'SMGダメージ',
    nameEn: 'SMG Damage',
    unit: '%',
    category: 'offense',
  },
  lmg_damage: {
    key: 'lmg_damage',
    nameJa: 'LMGダメージ',
    nameEn: 'LMG Damage',
    unit: '%',
    category: 'offense',
  },
  rifle_damage: {
    key: 'rifle_damage',
    nameJa: 'ライフルダメージ',
    nameEn: 'Rifle Damage',
    unit: '%',
    category: 'offense',
  },
  mmr_damage: {
    key: 'mmr_damage',
    nameJa: 'マークスマンライフルダメージ',
    nameEn: 'Marksman Rifle Damage',
    unit: '%',
    category: 'offense',
  },
  shotgun_damage: {
    key: 'shotgun_damage',
    nameJa: 'ショットガンダメージ',
    nameEn: 'Shotgun Damage',
    unit: '%',
    category: 'offense',
  },
  pistol_damage: {
    key: 'pistol_damage',
    nameJa: 'ピストルダメージ',
    nameEn: 'Pistol Damage',
    unit: '%',
    category: 'offense',
  },
  chc: {
    key: 'chc',
    nameJa: 'クリティカル率',
    nameEn: 'Critical Hit Chance',
    unit: '%',
    category: 'offense',
    gearMinorMax: 6,
    gearModMax: 6,
    weaponAttr3Max: 9.5,
  },
  chd: {
    key: 'chd',
    nameJa: 'クリティカルダメージ',
    nameEn: 'Critical Hit Damage',
    unit: '%',
    category: 'offense',
    gearMinorMax: 12,
    gearModMax: 12,
    weaponAttr3Max: 10,
  },
  hsd: {
    key: 'hsd',
    nameJa: 'ヘッドショットダメージ',
    nameEn: 'Headshot Damage',
    unit: '%',
    category: 'offense',
    gearMinorMax: 10,
    gearModMax: 10,
    weaponAttr3Max: 10,
  },
  weapon_handling: {
    key: 'weapon_handling',
    nameJa: '武器ハンドリング',
    nameEn: 'Weapon Handling',
    unit: '%',
    category: 'offense',
    gearMinorMax: 8,
  },
  rate_of_fire: {
    key: 'rate_of_fire',
    nameJa: '連射速度',
    nameEn: 'Rate of Fire',
    unit: '%',
    category: 'offense',
    weaponAttr3Max: 5,
  },
  mag_size: {
    key: 'mag_size',
    nameJa: 'マガジンサイズ',
    nameEn: 'Magazine Size',
    unit: '%',
    category: 'offense',
    weaponAttr3Max: 12.5,
  },
  reload_speed: {
    key: 'reload_speed',
    nameJa: 'リロード速度',
    nameEn: 'Reload Speed',
    unit: '%',
    category: 'offense',
    weaponAttr3Max: 12,
  },
  dta: {
    key: 'dta',
    nameJa: '対アーマーダメージ',
    nameEn: 'Damage to Armor',
    unit: '%',
    category: 'offense',
    weaponAttr3Max: 6,
  },
  dtooc: {
    key: 'dtooc',
    nameJa: 'カバー外ターゲットダメージ',
    nameEn: 'DTTOOC',
    unit: '%',
    category: 'offense',
    weaponAttr3Max: 10,
  },
  dth: {
    key: 'dth',
    nameJa: 'HPダメージ',
    nameEn: 'Damage to Health',
    unit: '%',
    category: 'offense',
    weaponAttr3Max: 9.5,
  },
  armor_flat: {
    key: 'armor_flat',
    nameJa: 'アーマー',
    nameEn: 'Armor',
    unit: '',
    category: 'defense',
  },
  armor_pct: {
    key: 'armor_pct',
    nameJa: 'トータルアーマー',
    nameEn: 'Total Armor',
    unit: '%',
    category: 'defense',
  },
  armor_regen_flat: {
    key: 'armor_regen_flat',
    nameJa: 'アーマー自動回復',
    nameEn: 'Armor Regeneration',
    unit: '/s',
    category: 'defense',
    gearMinorMax: 4925,
  },
  armor_regen_pct: {
    key: 'armor_regen_pct',
    nameJa: 'アーマー自動回復 (%)',
    nameEn: 'Armor Regen %',
    unit: '%',
    category: 'defense',
  },
  armor_on_kill_pct: {
    key: 'armor_on_kill_pct',
    nameJa: 'キル時アーマー回復',
    nameEn: 'Armor on Kill',
    unit: '%',
    category: 'defense',
  },
  armor_on_kill_flat: {
    key: 'armor_on_kill_flat',
    nameJa: 'キル時アーマー回復 (固定値)',
    nameEn: 'Armor on Kill (Flat)',
    unit: '',
    category: 'defense',
    gearModMax: 18935,
  },
  health_flat: {
    key: 'health_flat',
    nameJa: 'HP',
    nameEn: 'Health',
    unit: '',
    category: 'defense',
    gearMinorMax: 18935,
  },
  health_pct: {
    key: 'health_pct',
    nameJa: 'トータルHP',
    nameEn: 'Total Health',
    unit: '%',
    category: 'defense',
  },
  explosive_res: {
    key: 'explosive_res',
    nameJa: '爆薬耐性',
    nameEn: 'Explosive Resistance',
    unit: '%',
    category: 'defense',
    gearMinorMax: 10,
  },
  hazard_prot: {
    key: 'hazard_prot',
    nameJa: '状態異常耐性',
    nameEn: 'Hazard Protection',
    unit: '%',
    category: 'defense',
    gearMinorMax: 10,
  },
  disrupt_res: {
    key: 'disrupt_res',
    nameJa: '電波妨害耐性',
    nameEn: 'Disrupt Resistance',
    unit: '%',
    category: 'defense',
    gearModMax: 10,
  },
  bleed_res: {
    key: 'bleed_res',
    nameJa: '出血耐性',
    nameEn: 'Bleed Resistance',
    unit: '%',
    category: 'defense',
    gearModMax: 10,
  },
  burn_res: {
    key: 'burn_res',
    nameJa: '炎上耐性',
    nameEn: 'Burn Resistance',
    unit: '%',
    category: 'defense',
    gearModMax: 10,
  },
  shock_res: {
    key: 'shock_res',
    nameJa: 'ショック耐性',
    nameEn: 'Shock Resistance',
    unit: '%',
    category: 'defense',
    gearModMax: 10,
  },
  disorient_res: {
    key: 'disorient_res',
    nameJa: '混乱耐性',
    nameEn: 'Disorient Resistance',
    unit: '%',
    category: 'defense',
    gearModMax: 10,
  },
  blind_deaf_res: {
    key: 'blind_deaf_res',
    nameJa: '視覚奪取耐性',
    nameEn: 'Blind/Deaf Resistance',
    unit: '%',
    category: 'defense',
    gearModMax: 10,
  },
  ensnare_res: {
    key: 'ensnare_res',
    nameJa: 'トラップ耐性',
    nameEn: 'Ensnare Resistance',
    unit: '%',
    category: 'defense',
    gearModMax: 10,
  },
  pulse_res: {
    key: 'pulse_res',
    nameJa: 'パルス耐性',
    nameEn: 'Pulse Resistance',
    unit: '%',
    category: 'defense',
    gearModMax: 10,
  },
  pfe: {
    key: 'pfe',
    nameJa: 'エリート防御',
    nameEn: 'Protection from Elites',
    unit: '%',
    category: 'defense',
    gearModMax: 13,
  },
  incoming_repairs: {
    key: 'incoming_repairs',
    nameJa: '回復量増加',
    nameEn: 'Incoming Repairs',
    unit: '%',
    category: 'defense',
    gearModMax: 20,
  },
  skill_tier: {
    key: 'skill_tier',
    nameJa: 'スキルクラス',
    nameEn: 'Skill Tier',
    unit: '',
    category: 'utility',
  },
  skill_damage: {
    key: 'skill_damage',
    nameJa: 'スキルダメージ',
    nameEn: 'Skill Damage',
    unit: '%',
    category: 'utility',
    gearMinorMax: 10,
  },
  skill_haste: {
    key: 'skill_haste',
    nameJa: 'スキルヘイスト',
    nameEn: 'Skill Haste',
    unit: '%',
    category: 'utility',
    gearMinorMax: 12,
    gearModMax: 12,
  },
  skill_repair: {
    key: 'skill_repair',
    nameJa: 'スキル修復',
    nameEn: 'Repair Skills',
    unit: '%',
    category: 'utility',
    gearMinorMax: 20,
    gearModMax: 20,
  },
  status_effects: {
    key: 'status_effects',
    nameJa: 'ステータス効果',
    nameEn: 'Status Effects',
    unit: '%',
    category: 'utility',
    gearMinorMax: 10,
  },
  skill_health: {
    key: 'skill_health',
    nameJa: 'スキルHP',
    nameEn: 'Skill Health',
    unit: '%',
    category: 'utility',
  },
  skill_duration: {
    key: 'skill_duration',
    nameJa: 'スキル持続時間',
    nameEn: 'Skill Duration',
    unit: '%',
    category: 'utility',
    gearModMax: 10,
  },
  explosive_damage: {
    key: 'explosive_damage',
    nameJa: '爆薬ダメージ',
    nameEn: 'Explosive Damage',
    unit: '%',
    category: 'utility',
  },
  ammo_capacity: {
    key: 'ammo_capacity',
    nameJa: '弾薬容量',
    nameEn: 'Ammo Capacity',
    unit: '%',
    category: 'utility',
  },
};

export const GEAR_MINOR_STAT_KEYS: StatKey[] = [
  'chc',
  'chd',
  'hsd',
  'weapon_handling',
  'armor_regen_flat',
  'hazard_prot',
  'explosive_res',
  'health_flat',
  'skill_damage',
  'skill_haste',
  'skill_repair',
  'status_effects',
];

export const GEAR_MOD_STAT_KEYS: StatKey[] = [
  // Offensive (Red)
  'chc',
  'chd',
  'hsd',
  // Defensive (Blue)
  'pfe',
  'incoming_repairs',
  'armor_on_kill_flat',
  'disrupt_res',
  'bleed_res',
  'burn_res',
  'shock_res',
  'disorient_res',
  'blind_deaf_res',
  'ensnare_res',
  'pulse_res',
  // Utility (Yellow)
  'skill_haste',
  'skill_repair',
  'skill_duration',
];

export const WEAPON_ATTR3_STAT_KEYS: StatKey[] = [
  'dtooc',
  'dta',
  'dth',
  'chc',
  'chd',
  'hsd',
  'rate_of_fire',
  'mag_size',
  'reload_speed',
];

export const CORE_META: Record<
  CoreAttributeType,
  {
    nameJa: string;
    nameEn: string;
    max: number;
    step: number;
    unit: string;
    colorClass: string;
    hex: string;
  }
> = {
  weapon_damage: {
    nameJa: '武器ダメージ',
    nameEn: 'Weapon Damage',
    max: 15,
    step: 0.5,
    unit: '%',
    colorClass: 'text-red-400',
    hex: '#ef4444',
  },
  armor: {
    nameJa: 'アーマー',
    nameEn: 'Armor',
    max: 170000,
    step: 5000,
    unit: '',
    colorClass: 'text-sky-400',
    hex: '#38bdf8',
  },
  skill_tier: {
    nameJa: 'スキルクラス',
    nameEn: 'Skill Tier',
    max: 1,
    step: 1,
    unit: '',
    colorClass: 'text-amber-400',
    hex: '#f59e0b',
  },
};

export const GEAR_SLOT_META: Record<
  GearSlot,
  { nameJa: string; nameEn: string; baseArmor: number; hasModSlot: boolean; hasTalent: boolean }
> = {
  mask: { nameJa: 'マスク', nameEn: 'Mask', baseArmor: 80000, hasModSlot: true, hasTalent: false },
  backpack: { nameJa: 'バックパック', nameEn: 'Backpack', baseArmor: 132000, hasModSlot: true, hasTalent: true },
  chest: { nameJa: 'ボディアーマー', nameEn: 'Chest', baseArmor: 159000, hasModSlot: true, hasTalent: true },
  gloves: { nameJa: 'グローブ', nameEn: 'Gloves', baseArmor: 80000, hasModSlot: false, hasTalent: false },
  holster: { nameJa: 'ホルスター', nameEn: 'Holster', baseArmor: 112000, hasModSlot: false, hasTalent: false },
  kneepads: { nameJa: 'ニーパッド', nameEn: 'Kneepads', baseArmor: 99000, hasModSlot: false, hasTalent: false },
};

export const GEAR_SLOTS_ORDER: GearSlot[] = [
  'mask',
  'backpack',
  'chest',
  'gloves',
  'holster',
  'kneepads',
];

export const WEAPON_SLOT_META: Record<WeaponSlot, { nameJa: string; nameEn: string }> = {
  primary: { nameJa: 'プライマリ武器', nameEn: 'Primary Weapon' },
  secondary: { nameJa: 'セカンダリ武器', nameEn: 'Secondary Weapon' },
  sidearm: { nameJa: 'サイドアーム', nameEn: 'Sidearm' },
};

export const WEAPON_CATEGORY_META: Record<
  WeaponCategory,
  { nameJa: string; nameEn: string; damageStat: StatKey }
> = {
  ar: { nameJa: 'アサルトライフル', nameEn: 'Assault Rifle', damageStat: 'ar_damage' },
  smg: { nameJa: 'サブマシンガン', nameEn: 'SMG', damageStat: 'smg_damage' },
  lmg: { nameJa: 'ライトマシンガン', nameEn: 'LMG', damageStat: 'lmg_damage' },
  rifle: { nameJa: 'ライフル', nameEn: 'Rifle', damageStat: 'rifle_damage' },
  mmr: { nameJa: 'マークスマンライフル', nameEn: 'Marksman Rifle', damageStat: 'mmr_damage' },
  shotgun: { nameJa: 'ショットガン', nameEn: 'Shotgun', damageStat: 'shotgun_damage' },
  pistol: { nameJa: 'ピストル', nameEn: 'Pistol', damageStat: 'pistol_damage' },
};

export function formatStatValue(stat: StatKey, value: number): string {
  const meta = STAT_META[stat];
  if (!meta) return String(value);
  if (meta.unit === '%') {
    return `${Number.isInteger(value) ? value : value.toFixed(1)}%`;
  }
  if (meta.unit === '/s') {
    return `${Math.round(value).toLocaleString()}/s`;
  }
  return Math.round(value).toLocaleString();
}
