import { PrototypeAugmentDefinition, PrototypeAugmentId, PrototypeConfig } from '@/types/build';

export const PROTOTYPE_AUGMENTS: PrototypeAugmentDefinition[] = [
  {
    id: 'echo',
    nameJa: 'エコー',
    nameEn: 'Echo',
    category: 'offense',
    lv1Value: 1.2,
    lv10Value: 3.0,
    unit: '%',
    summaryJa: '撃った弾が確率でダメージを2回与える',
    summaryEn: 'Chance for fired bullets to deal damage twice',
    descJa: '撃った弾が [1.2%〜3.0%] の確率でダメージを2回与える。純粋な武器DPS期待値を底上げする定番オーグメント。',
    descEn: 'Fired bullets have a [1.2%–3.0%] chance to deal damage twice, directly scaling expected weapon DPS.',
  },
  {
    id: 'paradox',
    nameJa: 'パラドックス',
    nameEn: 'Paradox',
    category: 'offense',
    lv1Value: 1.5,
    lv10Value: 6.0,
    unit: '%',
    summaryJa: '発射ごとに確率でマガジンが2補充される',
    summaryEn: 'Chance per shot to refill 2 rounds into magazine',
    descJa: '弾を発射するたびに [1.5%〜6.0%] の確率でマガジンが2補充され、リロード頻度を減らして継続DPSを高める。',
    descEn: 'Each shot has a [1.5%–6.0%] chance to refill 2 rounds into the magazine, boosting sustained DPS.',
  },
  {
    id: 'amalgam',
    nameJa: 'アマルガム',
    nameEn: 'Amalgam',
    category: 'utility',
    lv1Value: 1.6,
    lv10Value: 4.3,
    unit: '%',
    summaryJa: '弾命中で確率でランダムなステータス効果を付与',
    summaryEn: 'Chance on hit to apply a random Status Effect',
    descJa: '弾が命中するたびに [1.6%〜4.3%] の確率でランダムなステータス効果を与える（クールダウン：5秒）。',
    descEn: 'Bullet hits have a [1.6%–4.3%] chance to apply a random Status Effect (5s cooldown).',
  },
  {
    id: 'trapper',
    nameJa: 'トラッパー',
    nameEn: 'Trapper',
    category: 'utility',
    lv1Value: 5.0,
    lv10Value: 14.0,
    unit: '%',
    summaryJa: 'ステータス効果の持続時間が増加',
    summaryEn: 'Increases Status Effect duration',
    descJa: 'ステータス効果の持続時間が [5.0%〜14.0%] 増加する。状態異常・CCビルドに最適。',
    descEn: 'Increases Status Effect duration by [5.0%–14.0%]. Ideal for Status & Crowd Control builds.',
  },
  {
    id: 'quantum',
    nameJa: 'クオンタム',
    nameEn: 'Quantum',
    category: 'defense',
    lv1Value: 1.6,
    lv10Value: 4.3,
    unit: '%',
    summaryJa: '被弾時に確率で2秒間ダメージ耐性70%',
    summaryEn: 'Chance on taking damage to gain 70% Damage Resistance for 2s',
    descJa: 'ダメージを受けると [1.6%〜4.3%] の確率で2秒間ダメージ耐性（70%）を得る。効果中はボーナスが更新されない。',
    descEn: 'Taking damage has a [1.6%–4.3%] chance to grant 70% Damage Resistance for 2s (cannot refresh while active).',
  },
  {
    id: 'anomaly',
    nameJa: 'アノマリー',
    nameEn: 'Anomaly',
    category: 'utility',
    lv1Value: 4.0,
    lv10Value: 8.5,
    unit: '%',
    summaryJa: '自分のスキルで与えたダメージの一部を回復',
    summaryEn: 'Heals for a percentage of your Skill Damage dealt',
    descJa: '自分のスキルで与えたダメージの [4.0%〜8.5%] を回復する。スキル・ハイブリッド構成の継戦力を強化。',
    descEn: 'Repairs armor for [4.0%–8.5%] of the Skill Damage you deal. Strong sustain for Skill & Hybrid builds.',
  },
  {
    id: 'synesthesia',
    nameJa: 'シナスタジア',
    nameEn: 'Synesthesia',
    category: 'utility',
    lv1Value: 5.0,
    lv10Value: 14.0,
    unit: '%',
    summaryJa: '弾命中時に確率でスキルCDを0.2秒短縮',
    summaryEn: 'Chance on bullet hit to reduce Skill Cooldown by 0.2s',
    descJa: '弾が命中するたびに [5.0%〜14.0%] の確率でスキルクールダウンが0.2秒短縮される。多段ヒット武器と好相性。',
    descEn: 'Bullet hits have a [5.0%–14.0%] chance to reduce Skill Cooldowns by 0.2s. Great with high-RPM/pellet weapons.',
  },
  {
    id: 'atomize',
    nameJa: 'アトマイズ',
    nameEn: 'Atomize',
    category: 'offense',
    lv1Value: 12.5,
    lv10Value: 21.5,
    unit: '%',
    summaryJa: 'グレネードの効果範囲とダメージが増加',
    summaryEn: 'Increases Grenade radius and damage',
    descJa: 'グレネードの効果範囲とダメージが [12.5%〜21.5%] 増加する。',
    descEn: 'Increases Grenade blast radius and damage by [12.5%–21.5%].',
  },
  {
    id: 'entropy',
    nameJa: 'エントロピー',
    nameEn: 'Entropy',
    category: 'defense',
    lv1Value: 5.0,
    lv10Value: 14.0,
    unit: '%',
    summaryJa: 'HPが基本合計アーマーの一定割合増加',
    summaryEn: 'Increases Health by a percentage of Total Armor',
    descJa: 'HPが基本合計アーマーの [5.0%〜14.0%] 増加する。青コア中心のタンク・耐久構成で大きく伸びる。',
    descEn: 'Increases Health by [5.0%–14.0%] of your Base Total Armor. Scales heavily on Blue-core tank builds.',
  },
];

export function getAugmentValue(augmentId: PrototypeAugmentId, level: number): number {
  const def = PROTOTYPE_AUGMENTS.find((a) => a.id === augmentId);
  if (!def) return 0;
  const clamped = Math.min(10, Math.max(1, Math.round(level)));
  const ratio = (clamped - 1) / 9;
  return Number((def.lv1Value + (def.lv10Value - def.lv1Value) * ratio).toFixed(1));
}

export const PROTOTYPE_SKILL_TIER_VALUE = 1.5;

export function getEffectiveGearCoreValue(gear: {
  rarity: string;
  core: { type: string; value: number };
  prototype?: { enabled: boolean };
}): number {
  if (
    gear.core.type === 'skill_tier' &&
    gear.rarity !== 'exotic' &&
    gear.prototype?.enabled
  ) {
    return PROTOTYPE_SKILL_TIER_VALUE;
  }
  return gear.core.value;
}

export function createDefaultPrototype(
  augmentId: PrototypeAugmentId = 'echo',
  augmentLevel = 10
): PrototypeConfig {
  return {
    enabled: true,
    augmentId,
    augmentLevel,
    schematicBonus: null,
  };
}
