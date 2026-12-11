'use client';

import React, { useMemo, useState } from 'react';
import { Check, Search, Sparkles, Wand2, X } from 'lucide-react';
import { createDefaultPrototype, getAugmentValue, PROTOTYPE_AUGMENTS } from '@/data/prototypes';
import { getSchematicById, PROTOTYPE_SCHEMATICS } from '@/data/schematics';
import { formatStatValue, STAT_META } from '@/data/stats';
import { useLanguage } from '@/lib/i18n';
import {
  GearRarity,
  GearSlot,
  PrototypeAugmentId,
  PrototypeConfig,
  PrototypeSchematicDefinition,
  PrototypeSchematicTier,
  WeaponCategory,
} from '@/types/build';
import { PrototypeAugmentIcon, PrototypeEmblem } from './icons/DivisionIcons';

interface Props {
  kind: 'gear' | 'weapon';
  isExotic: boolean;
  prototype?: PrototypeConfig;
  weaponCategory?: WeaponCategory;
  gearRarity?: GearRarity;
  gearSlot?: GearSlot;
  onChange: (next: PrototypeConfig | undefined) => void;
  onApplySchematicEffect?: (schematic: PrototypeSchematicDefinition) => void;
}

const TIER_META: Record<
  PrototypeSchematicTier,
  { labelJa: string; labelEn: string; badgeCls: string; activeCls: string }
> = {
  experimental: {
    labelJa: '実験特性',
    labelEn: 'Experimental',
    badgeCls: 'border-fuchsia-400/50 bg-fuchsia-500/20 text-fuchsia-200',
    activeCls: 'border-fuchsia-400 bg-fuchsia-600/30 text-fuchsia-100',
  },
  advanced: {
    labelJa: '上級特性',
    labelEn: 'Advanced',
    badgeCls: 'border-sky-400/50 bg-sky-500/20 text-sky-200',
    activeCls: 'border-sky-400 bg-sky-600/30 text-sky-100',
  },
  basic: {
    labelJa: '基本特性',
    labelEn: 'Basic',
    badgeCls: 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200',
    activeCls: 'border-emerald-400 bg-emerald-600/30 text-emerald-100',
  },
  talent: {
    labelJa: 'タレント入替',
    labelEn: 'Talent',
    badgeCls: 'border-amber-400/50 bg-amber-500/20 text-amber-200',
    activeCls: 'border-amber-400 bg-amber-600/30 text-amber-100',
  },
};

const TIER_ORDER: PrototypeSchematicTier[] = ['experimental', 'advanced', 'basic', 'talent'];

export default function PrototypeSection({
  kind,
  isExotic,
  prototype,
  weaponCategory,
  gearRarity,
  gearSlot,
  onChange,
  onApplySchematicEffect,
}: Props) {
  const { isEn, t, pick } = useLanguage();
  const [tierFilter, setTierFilter] = useState<'all' | PrototypeSchematicTier>('all');
  const [search, setSearch] = useState('');
  const [appliedFlash, setAppliedFlash] = useState(false);

  const enabled = Boolean(!isExotic && prototype?.enabled);

  // Filter all 175 schematics down to those compatible with this exact weapon category or gear type/slot
  const compatibleSchematics = useMemo(() => {
    const target =
      kind === 'weapon' ? 'weapon' : gearRarity === 'gearset' ? 'gearset' : 'brand';
    return PROTOTYPE_SCHEMATICS.filter((s) => {
      if (s.target !== target) return false;
      if (target === 'weapon' && s.weaponCategory && weaponCategory && s.weaponCategory !== weaponCategory) {
        return false;
      }
      if (target !== 'weapon' && s.gearSlot && gearSlot && s.gearSlot !== gearSlot) {
        return false;
      }
      return true;
    }).sort((a, b) => {
      const tierDiff = TIER_ORDER.indexOf(a.tier) - TIER_ORDER.indexOf(b.tier);
      if (tierDiff !== 0) return tierDiff;
      return isEn
        ? a.nameEn.localeCompare(b.nameEn, 'en')
        : a.nameJa.localeCompare(b.nameJa, 'ja');
    });
  }, [kind, gearRarity, gearSlot, weaponCategory, isEn]);

  const tierCounts = useMemo(() => {
    const counts: Record<PrototypeSchematicTier, number> = {
      experimental: 0,
      advanced: 0,
      basic: 0,
      talent: 0,
    };
    for (const s of compatibleSchematics) {
      counts[s.tier] += 1;
    }
    return counts;
  }, [compatibleSchematics]);

  const filteredSchematics = useMemo(() => {
    const q = search.trim().toLowerCase();
    return compatibleSchematics.filter((s) => {
      if (tierFilter !== 'all' && s.tier !== tierFilter) return false;
      if (!q) return true;
      return (
        s.nameJa.toLowerCase().includes(q) ||
        s.nameEn.toLowerCase().includes(q) ||
        s.effectJa.toLowerCase().includes(q) ||
        s.effectEn.toLowerCase().includes(q) ||
        s.sourceJa.toLowerCase().includes(q)
      );
    });
  }, [compatibleSchematics, tierFilter, search]);

  if (isExotic) {
    return (
      <div className="rounded-lg border border-slate-800 bg-slate-950/50 p-3.5 text-xs text-slate-500">
        <div className="flex items-center gap-2 font-bold text-slate-400">
          <PrototypeEmblem className="h-4 w-4 text-slate-500" />
          {t('プロトタイプ化 (ProtoLab)', 'Prototype (ProtoLab)')}
        </div>
        <p className="mt-1 text-[11px]">
          {t(
            '※エキゾチック装備はプロトタイプ化できません（ブランド／ネームド／ギアセット／最上級・ネームド武器のみ対応）。',
            'Exotic items cannot be converted into Prototype gear (Brand, Named, Gear Set & High-End/Named weapons only).'
          )}
        </p>
      </div>
    );
  }

  const activeProto: PrototypeConfig = prototype ?? createDefaultPrototype('echo', 10);
  const selectedAug =
    PROTOTYPE_AUGMENTS.find((a) => a.id === activeProto.augmentId) ?? PROTOTYPE_AUGMENTS[0];
  const augValue = getAugmentValue(activeProto.augmentId, activeProto.augmentLevel);
  const selectedSchematic = getSchematicById(activeProto.schematicId);

  const canApplyReplacement = Boolean(
    selectedSchematic &&
      onApplySchematicEffect &&
      (selectedSchematic.replaceTalentId ||
        (selectedSchematic.replaceAttributes && selectedSchematic.replaceAttributes.length > 0))
  );

  const handleSelectSchematic = (schematicId: string | null) => {
    onChange({
      ...activeProto,
      enabled: true,
      schematicId,
      schematicBonus: null,
    });
  };

  return (
    <div
      className={`rounded-lg border p-4 transition ${
        enabled
          ? 'border-fuchsia-500/60 bg-gradient-to-br from-fuchsia-950/35 via-slate-950/80 to-purple-950/25 shadow-[0_0_20px_rgba(192,132,252,0.12)]'
          : 'border-slate-800 bg-slate-950/60'
      }`}
    >
      {/* Header + Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <PrototypeEmblem
            className={`h-5 w-5 ${enabled ? 'text-fuchsia-400' : 'text-slate-500'}`}
          />
          <div>
            <div className="flex items-center gap-2">
              <span
                className={`text-xs font-bold tracking-wider uppercase ${
                  enabled ? 'text-fuchsia-300' : 'text-slate-300'
                }`}
              >
                {t('プロトタイプ化 (PROTOTYPE // PROTOLAB)', 'PROTOTYPE // PROTOLAB')}
              </span>
              {enabled && (
                <span className="rounded bg-fuchsia-500/25 px-1.5 py-0.5 text-[10px] font-bold text-fuchsia-200">
                  ACTIVE
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-400">
              {kind === 'gear'
                ? t(
                    'Y8S4仕様：オーグメント全9種＆公式スケマティック全175種対応（黄コアはスキルクラス +1.5）',
                    'Y8S4: All 9 Augments & 175 Official Schematics (Yellow Core grants +1.5 Skill Tier)'
                  )
                : t(
                    'Y8S4仕様：オーグメント全9種＆公式武器スケマティック全100種対応',
                    'Y8S4: All 9 Augments & 100 Official Weapon Schematics'
                  )}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            if (enabled) {
              onChange({ ...activeProto, enabled: false });
            } else {
              onChange({ ...activeProto, enabled: true });
            }
          }}
          className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
            enabled
              ? 'border-fuchsia-400 bg-fuchsia-600 text-white hover:bg-fuchsia-500'
              : 'border-fuchsia-500/50 bg-fuchsia-500/15 text-fuchsia-300 hover:bg-fuchsia-500/25'
          }`}
        >
          {enabled
            ? t('プロトタイプ化 ON', 'Prototype ON')
            : t('プロトタイプ化する', 'Enable Prototype')}
        </button>
      </div>

      {enabled && (
        <div className="mt-4 space-y-4 border-t border-fuchsia-500/25 pt-3.5">
          {/* Augment Picker */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-fuchsia-200">
                {t('プロトタイプ・オーグメント (全9種から直接選択)', 'Prototype Augment (Select from 9)')}
              </label>
              <span className="font-mono-num text-xs font-bold text-fuchsia-300">
                {pick(selectedAug.nameJa, selectedAug.nameEn)} +{augValue}%
              </span>
            </div>

            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
              {PROTOTYPE_AUGMENTS.map((aug) => {
                const isSelected = activeProto.augmentId === aug.id;
                const val = getAugmentValue(aug.id, activeProto.augmentLevel);
                return (
                  <button
                    key={aug.id}
                    type="button"
                    onClick={() =>
                      onChange({
                        ...activeProto,
                        enabled: true,
                        augmentId: aug.id as PrototypeAugmentId,
                      })
                    }
                    className={`flex items-center gap-2 rounded-md border px-2.5 py-2 text-left transition ${
                      isSelected
                        ? 'border-fuchsia-400 bg-fuchsia-500/25 text-white'
                        : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-fuchsia-500/40'
                    }`}
                  >
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded border ${
                        isSelected
                          ? 'border-fuchsia-400/70 bg-fuchsia-500/25 text-fuchsia-200'
                          : 'border-slate-700/80 bg-slate-950/70 text-fuchsia-300/80'
                      }`}
                    >
                      <PrototypeAugmentIcon augmentId={aug.id} className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1 text-xs font-bold">
                        <span className="truncate">{pick(aug.nameJa, aug.nameEn)}</span>
                        <span className="font-mono-num shrink-0 text-[10px] text-fuchsia-300">
                          {val}%
                        </span>
                      </div>
                      <div className="font-tactical truncate text-[10px] text-slate-400">
                        {isEn ? aug.nameJa : aug.nameEn}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-start gap-2.5 rounded-md border border-fuchsia-500/25 bg-slate-950/75 p-2.5 text-[11px] leading-relaxed text-slate-300">
              <PrototypeAugmentIcon
                augmentId={selectedAug.id}
                className="mt-0.5 h-5 w-5 shrink-0 text-fuchsia-400"
              />
              <div>
                <strong className="text-fuchsia-300">
                  {pick(selectedAug.nameJa, selectedAug.nameEn)}:
                </strong>{' '}
                {pick(selectedAug.descJa, selectedAug.descEn)}
              </div>
            </div>
          </div>

          {/* Augment Level 1-10 */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-300">
                {t('オーグメントレベル (プロトタイプコア強化)', 'Augment Level (Prototype Core)')}
              </span>
              <div className="flex items-center gap-2">
                <span className="font-mono-num font-bold text-fuchsia-300">
                  Lv.{activeProto.augmentLevel} / 10
                </span>
                <button
                  type="button"
                  onClick={() => onChange({ ...activeProto, enabled: true, augmentLevel: 10 })}
                  className="rounded border border-fuchsia-500/50 bg-fuchsia-500/15 px-1.5 py-0.5 text-[10px] font-bold text-fuchsia-200 hover:bg-fuchsia-500/25"
                >
                  MAX
                </button>
              </div>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              step={1}
              value={activeProto.augmentLevel}
              onChange={(e) =>
                onChange({
                  ...activeProto,
                  enabled: true,
                  augmentLevel: Number(e.target.value),
                })
              }
              className="w-full accent-fuchsia-500"
            />
          </div>

          {/* Official Y8S4 Prototype Schematics Selector */}
          <div className="space-y-2.5 border-t border-fuchsia-500/25 pt-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-purple-300" />
                <span className="text-[11px] font-bold text-fuchsia-200">
                  {t(
                    `プロトタイプ・スケマティック（対応 ${compatibleSchematics.length}件 / 全175種）`,
                    `Prototype Schematics (${compatibleSchematics.length} compatible / 175 total)`
                  )}
                </span>
              </div>
              {(selectedSchematic || activeProto.schematicBonus) && (
                <button
                  type="button"
                  onClick={() => handleSelectSchematic(null)}
                  className="flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-[10px] text-slate-300 hover:border-red-400/60 hover:text-red-300"
                >
                  <X className="h-3 w-3" />
                  {t('スケマティック解除', 'Clear Schematic')}
                </button>
              )}
            </div>

            {/* Selected Schematic Summary Card */}
            {selectedSchematic && (
              <div className="rounded-lg border border-purple-400/50 bg-purple-950/35 p-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-bold text-white">
                      ◆ {pick(selectedSchematic.nameJa, selectedSchematic.nameEn)}
                    </span>
                    <span
                      className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${
                        TIER_META[selectedSchematic.tier].badgeCls
                      }`}
                    >
                      {pick(
                        TIER_META[selectedSchematic.tier].labelJa,
                        TIER_META[selectedSchematic.tier].labelEn
                      )}
                    </span>
                    {selectedSchematic.requiredExpertise > 0 && (
                      <span className="font-mono-num rounded bg-slate-900/90 px-1.5 py-0.5 text-[10px] text-amber-300">
                        {t(
                          `必須マイスター Lv.${selectedSchematic.requiredExpertise}`,
                          `Req. Expertise Lv.${selectedSchematic.requiredExpertise}`
                        )}
                      </span>
                    )}
                    {((selectedSchematic.addedBonuses && selectedSchematic.addedBonuses.length > 0) ||
                      selectedSchematic.augmentEfficiencyPct) && (
                      <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                        {t('計算自動加算中', 'Auto-Applied to Stats')}
                      </span>
                    )}
                  </div>
                  {canApplyReplacement && (
                    <button
                      type="button"
                      onClick={() => {
                        onApplySchematicEffect?.(selectedSchematic);
                        setAppliedFlash(true);
                        setTimeout(() => setAppliedFlash(false), 1800);
                      }}
                      className="flex items-center gap-1 rounded-md border border-amber-400/60 bg-amber-500/20 px-2.5 py-1 text-[11px] font-bold text-amber-200 transition hover:bg-amber-500/30"
                    >
                      <Wand2 className="h-3 w-3" />
                      {appliedFlash
                        ? t('装備へ反映しました！', 'Applied to Item!')
                        : t('入れ替え特性/タレントを装備へ反映', 'Apply Replace Attr / Talent')}
                    </button>
                  )}
                </div>
                <p className="mt-1.5 text-[11px] leading-relaxed text-purple-100">
                  {pick(selectedSchematic.effectJa, selectedSchematic.effectEn)}
                </p>
                {!isEn && (
                  <p className="mt-1 text-[10px] text-slate-400">
                    入手先：{selectedSchematic.sourceJa}
                  </p>
                )}
              </div>
            )}

            {/* Legacy Schematic Bonus Banner (for old saved builds) */}
            {!selectedSchematic && activeProto.schematicBonus && (
              <div className="flex items-center justify-between rounded-md border border-slate-700 bg-slate-900/80 px-2.5 py-1.5 text-[11px] text-purple-200">
                <span>
                  {t('旧形式ボーナス適用中：', 'Legacy Bonus: ')}
                  {pick(
                    STAT_META[activeProto.schematicBonus.stat].nameJa,
                    STAT_META[activeProto.schematicBonus.stat].nameEn
                  )}{' '}
                  +{formatStatValue(activeProto.schematicBonus.stat, activeProto.schematicBonus.value)}
                </span>
                <span className="text-[10px] text-slate-400">
                  {t('下から公式スケマティックを選ぶと切替可能', 'Pick an official schematic below to switch')}
                </span>
              </div>
            )}

            {/* Tier Filter Pills + Search */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => setTierFilter('all')}
                  className={`rounded-md border px-2 py-1 text-[10px] font-bold transition ${
                    tierFilter === 'all'
                      ? 'border-fuchsia-400 bg-fuchsia-600/30 text-white'
                      : 'border-slate-800 bg-slate-900/80 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                  }`}
                >
                  {t('すべて', 'All')} ({compatibleSchematics.length})
                </button>
                {TIER_ORDER.filter((tier) => tierCounts[tier] > 0).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setTierFilter(tier)}
                    className={`rounded-md border px-2 py-1 text-[10px] font-bold transition ${
                      tierFilter === tier
                        ? TIER_META[tier].activeCls
                        : 'border-slate-800 bg-slate-900/80 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                    }`}
                  >
                    {pick(TIER_META[tier].labelJa, TIER_META[tier].labelEn)} ({tierCounts[tier]})
                  </button>
                ))}
              </div>

              <div className="relative flex-1 sm:max-w-[220px]">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t('スケマティック名・効果で検索...', 'Search schematics or effects...')}
                  className="w-full rounded-md border border-slate-700 bg-slate-950/90 py-1 pr-2.5 pl-7 text-[11px] text-slate-100 placeholder-slate-500 focus:border-fuchsia-400 focus:outline-none"
                />
              </div>
            </div>

            {/* Schematics Grid */}
            <div className="grid max-h-56 grid-cols-1 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2">
              {filteredSchematics.length === 0 ? (
                <div className="col-span-full rounded-md border border-slate-800 bg-slate-950/60 p-4 text-center text-xs text-slate-500">
                  {t('条件に一致するスケマティックがありません', 'No matching schematics found')}
                </div>
              ) : (
                filteredSchematics.map((sch) => {
                  const isSelected = activeProto.schematicId === sch.id;
                  const meta = TIER_META[sch.tier];
                  return (
                    <button
                      key={sch.id}
                      type="button"
                      onClick={() => handleSelectSchematic(isSelected ? null : sch.id)}
                      className={`flex flex-col justify-between rounded-md border p-2 text-left transition ${
                        isSelected
                          ? 'border-purple-400 bg-purple-500/20 text-white'
                          : 'border-slate-800/90 bg-slate-900/75 text-slate-200 hover:border-purple-500/45'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-1.5">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1 text-xs font-bold">
                            <span className="truncate">{pick(sch.nameJa, sch.nameEn)}</span>
                            {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-purple-300" />}
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          {sch.requiredExpertise > 0 && (
                            <span className="font-mono-num rounded bg-slate-950/90 px-1 py-0.5 text-[9px] text-amber-300">
                              Exp{sch.requiredExpertise}
                            </span>
                          )}
                          <span
                            className={`rounded border px-1 py-0.5 text-[9px] font-bold ${meta.badgeCls}`}
                          >
                            {pick(meta.labelJa, meta.labelEn)}
                          </span>
                        </div>
                      </div>
                      <p className="mt-1 line-clamp-2 text-[10px] leading-snug text-slate-300">
                        {pick(sch.effectJa, sch.effectEn)}
                      </p>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
