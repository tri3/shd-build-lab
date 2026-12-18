'use client';

import React, { useMemo, useState } from 'react';
import { X, Sparkles, Shield, Crosshair, Zap, Check, Lock } from 'lucide-react';
import { BRANDS, EXOTIC_GEARS, GEAR_SETS, GEAR_TALENTS, NAMED_GEARS } from '@/data/gear';
import {
  getEffectiveGearCoreValue,
  PROTOTYPE_SKILL_TIER_VALUE,
} from '@/data/prototypes';
import {
  CORE_META,
  formatStatValue,
  GEAR_MINOR_STAT_KEYS,
  GEAR_MOD_STAT_KEYS,
  GEAR_SLOT_META,
  STAT_META,
} from '@/data/stats';
import { useLanguage } from '@/lib/i18n';
import { CoreAttributeType, EquippedGear, GearRarity, StatKey } from '@/types/build';
import {
  BrandEmblem,
  ExoticEmblem,
  GearSetEmblem,
  GearSlotIcon,
} from './icons/DivisionIcons';
import PrototypeSection from './PrototypeSection';

interface Props {
  gear: EquippedGear;
  exoticBlockedBy?: { slotNameJa: string; itemNameJa: string } | null;
  onChange: (updated: EquippedGear) => void;
  onClose: () => void;
}

const RARITY_TABS: { key: GearRarity; labelJa: string; labelEn: string; accent: string }[] = [
  { key: 'brand', labelJa: 'ブランド', labelEn: 'Brand', accent: 'border-amber-400 text-amber-300 bg-amber-500/15' },
  { key: 'gearset', labelJa: 'ギアセット', labelEn: 'Gear Set', accent: 'border-emerald-400 text-emerald-300 bg-emerald-500/15' },
  { key: 'named', labelJa: 'ネームド', labelEn: 'Named', accent: 'border-yellow-400 text-yellow-300 bg-yellow-500/15' },
  { key: 'exotic', labelJa: 'エキゾチック', labelEn: 'Exotic', accent: 'border-orange-500 text-orange-300 bg-orange-500/15' },
];

export default function GearEditorModal({ gear, exoticBlockedBy, onChange, onClose }: Props) {
  const { isEn, t, pick } = useLanguage();
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<GearRarity>(gear.rarity);
  const slotMeta = GEAR_SLOT_META[gear.slot];

  const namedForSlot = useMemo(
    () => NAMED_GEARS.filter((n) => n.slot === gear.slot),
    [gear.slot]
  );
  const exoticsForSlot = useMemo(
    () => EXOTIC_GEARS.filter((e) => e.slot === gear.slot),
    [gear.slot]
  );
  const talentsForSlot = useMemo(
    () =>
      gear.slot === 'chest' || gear.slot === 'backpack'
        ? GEAR_TALENTS.filter((t) => t.slot === gear.slot && !t.isPerfect)
        : [],
    [gear.slot]
  );

  const selectedExotic =
    gear.rarity === 'exotic' ? EXOTIC_GEARS.find((e) => e.id === gear.itemId) : undefined;
  const selectedNamed =
    gear.rarity === 'named' ? NAMED_GEARS.find((n) => n.id === gear.namedId) : undefined;
  const selectedGearSet =
    gear.rarity === 'gearset' ? GEAR_SETS.find((g) => g.id === gear.itemId) : undefined;
  const selectedBrand =
    gear.rarity === 'brand' ? BRANDS.find((b) => b.id === gear.itemId) : undefined;
  void selectedBrand;

  const expectedModCount = selectedExotic?.noModSlot
    ? 0
    : (slotMeta.hasModSlot ? 1 : 0) + (selectedNamed?.extraModSlot ? 1 : 0);

  const availableMinorStatKeys = useMemo(() => {
    const excluded = selectedExotic?.excludedMinorStats;
    if (!excluded || excluded.length === 0) return GEAR_MINOR_STAT_KEYS;
    return GEAR_MINOR_STAT_KEYS.filter((k) => !excluded.includes(k));
  }, [selectedExotic]);

  const displayedAttributes = useMemo(() => {
    if (
      selectedExotic?.customAttributes &&
      gear.attributes.length < selectedExotic.fixedAttributes.length
    ) {
      const next = [...gear.attributes];
      const used = new Set(next.map((a) => a.stat));
      const candidates = [
        ...selectedExotic.fixedAttributes.map((a) => a.stat),
        ...availableMinorStatKeys,
      ];
      for (const stat of candidates) {
        if (next.length >= selectedExotic.fixedAttributes.length) break;
        if (used.has(stat)) continue;
        used.add(stat);
        next.push({ stat, value: STAT_META[stat].gearMinorMax ?? 10 });
      }
      return next;
    }
    return gear.attributes;
  }, [selectedExotic, gear.attributes, availableMinorStatKeys]);

  const handleRaritySwitch = (nextRarity: GearRarity) => {
    setActiveTab(nextRarity);
    if (nextRarity === 'exotic' && exoticBlockedBy) {
      // Allow browsing the exotic list in read-only disabled state without equipping
      return;
    }
    if (nextRarity === gear.rarity) return;

    if (nextRarity === 'brand') {
      const def = BRANDS[0];
      onChange({
        ...gear,
        rarity: 'brand',
        itemId: def.id,
        namedId: undefined,
        customNameJa: undefined,
        customNameEn: undefined,
        customTalentNameJa: undefined,
        core: { type: def.defaultCore, value: CORE_META[def.defaultCore].max },
        attributes: [
          { stat: 'chc', value: 6 },
          { stat: 'chd', value: 12 },
        ],
        mods: slotMeta.hasModSlot ? [gear.mods[0] ?? { stat: 'chd', value: 12 }] : [],
        talentId:
          gear.slot === 'chest'
            ? 'obliterate'
            : gear.slot === 'backpack'
            ? 'vigilance'
            : null,
      });
    } else if (nextRarity === 'gearset') {
      const def = GEAR_SETS[0];
      onChange({
        ...gear,
        rarity: 'gearset',
        itemId: def.id,
        namedId: undefined,
        customNameJa: undefined,
        customNameEn: undefined,
        customTalentNameJa: undefined,
        core: { type: def.defaultCore, value: CORE_META[def.defaultCore].max },
        attributes: [{ stat: 'chd', value: 12 }],
        mods: slotMeta.hasModSlot ? [gear.mods[0] ?? { stat: 'chd', value: 12 }] : [],
        talentId: null,
      });
    } else if (nextRarity === 'named') {
      const def = namedForSlot[0];
      if (!def) return;
      const attrs = def.fixedAttribute
        ? [def.fixedAttribute, { stat: 'chd' as StatKey, value: 12 }]
        : [
            { stat: 'chc' as StatKey, value: 6 },
            { stat: 'chd' as StatKey, value: 12 },
          ];
      onChange({
        ...gear,
        rarity: 'named',
        itemId: def.brandId,
        namedId: def.id,
        customNameJa: undefined,
        customNameEn: undefined,
        customTalentNameJa: undefined,
        core: { type: def.defaultCore, value: CORE_META[def.defaultCore].max },
        attributes: attrs,
        mods: def.extraModSlot
          ? [
              { stat: 'chd', value: 12 },
              { stat: 'chd', value: 12 },
            ]
          : slotMeta.hasModSlot
          ? [{ stat: 'chd', value: 12 }]
          : [],
        talentId:
          def.fixedTalentId ??
          (gear.slot === 'chest'
            ? 'obliterate'
            : gear.slot === 'backpack'
            ? 'vigilance'
            : null),
      });
    } else if (nextRarity === 'exotic') {
      const def = exoticsForSlot[0];
      if (!def) return;
      onChange({
        ...gear,
        rarity: 'exotic',
        itemId: def.id,
        namedId: undefined,
        customNameJa: undefined,
        customNameEn: undefined,
        customTalentNameJa: undefined,
        core: { type: def.defaultCore, value: CORE_META[def.defaultCore].max },
        attributes: [...def.fixedAttributes],
        mods: slotMeta.hasModSlot && !def.noModSlot ? [{ stat: 'chd', value: 12 }] : [],
        talentId: null,
        prototype: undefined,
      });
    }
  };

  const handleSelectBrand = (brandId: string) => {
    const def = BRANDS.find((b) => b.id === brandId);
    if (!def) return;
    onChange({
      ...gear,
      rarity: 'brand',
      itemId: def.id,
      namedId: undefined,
      customNameJa: undefined,
      customNameEn: undefined,
      core: { type: def.defaultCore, value: CORE_META[def.defaultCore].max },
      attributes:
        gear.attributes.length === 2
          ? gear.attributes
          : [
              { stat: 'chc', value: 6 },
              { stat: 'chd', value: 12 },
            ],
      mods: slotMeta.hasModSlot ? [gear.mods[0] ?? { stat: 'chd', value: 12 }] : [],
    });
  };

  const handleSelectGearSet = (setId: string) => {
    const def = GEAR_SETS.find((g) => g.id === setId);
    if (!def) return;
    onChange({
      ...gear,
      rarity: 'gearset',
      itemId: def.id,
      namedId: undefined,
      customNameJa: undefined,
      customNameEn: undefined,
      customTalentNameJa: undefined,
      core: { type: def.defaultCore, value: CORE_META[def.defaultCore].max },
      attributes: [gear.attributes[0] ?? { stat: 'chd', value: 12 }],
      mods: slotMeta.hasModSlot ? [gear.mods[0] ?? { stat: 'chd', value: 12 }] : [],
      talentId: null,
    });
  };

  const handleSelectNamed = (namedId: string) => {
    const def = namedForSlot.find((n) => n.id === namedId);
    if (!def) return;
    const attrs = def.fixedAttribute
      ? [def.fixedAttribute, gear.attributes[1] ?? { stat: 'chd' as StatKey, value: 12 }]
      : [
          gear.attributes[0] ?? { stat: 'chc' as StatKey, value: 6 },
          gear.attributes[1] ?? { stat: 'chd' as StatKey, value: 12 },
        ];
    onChange({
      ...gear,
      rarity: 'named',
      itemId: def.brandId,
      namedId: def.id,
      customNameJa: undefined,
      customNameEn: undefined,
      customTalentNameJa: undefined,
      core: { type: def.defaultCore, value: CORE_META[def.defaultCore].max },
      attributes: attrs,
      mods: def.extraModSlot
        ? [gear.mods[0] ?? { stat: 'chd', value: 12 }, gear.mods[1] ?? { stat: 'chd', value: 12 }]
        : slotMeta.hasModSlot
        ? [gear.mods[0] ?? { stat: 'chd', value: 12 }]
        : [],
      talentId: def.fixedTalentId ?? gear.talentId,
    });
  };

  const handleSelectExotic = (exoticId: string) => {
    if (exoticBlockedBy) return;
    const def = exoticsForSlot.find((e) => e.id === exoticId);
    if (!def) return;
    onChange({
      ...gear,
      rarity: 'exotic',
      itemId: def.id,
      namedId: undefined,
      customNameJa: undefined,
      customNameEn: undefined,
      customTalentNameJa: undefined,
      core: { type: def.defaultCore, value: CORE_META[def.defaultCore].max },
      attributes: [...def.fixedAttributes],
      mods:
        slotMeta.hasModSlot && !def.noModSlot
          ? [gear.mods[0] ?? { stat: 'chd', value: 12 }]
          : [],
      talentId: null,
    });
  };

  const setCoreType = (type: CoreAttributeType) => {
    onChange({
      ...gear,
      core: { type, value: CORE_META[type].max },
    });
  };

  const updateAttr = (idx: number, stat: StatKey, value?: number) => {
    const next = [...displayedAttributes];
    // Prevent duplicate minor attributes on the same gear piece (in-game rule)
    if (next.some((a, i) => i !== idx && a.stat === stat)) {
      return;
    }
    const maxVal = STAT_META[stat].gearMinorMax ?? 10;
    next[idx] = { stat, value: value ?? maxVal };
    onChange({
      ...gear,
      attributes: next,
      mods: selectedExotic?.noModSlot ? [] : gear.mods,
    });
  };

  const updateMod = (idx: number, stat: StatKey | 'none', value?: number) => {
    const next = [...gear.mods];
    while (next.length < expectedModCount) next.push(null);
    if (stat === 'none') {
      next[idx] = null;
    } else {
      const maxVal = STAT_META[stat].gearModMax ?? 12;
      next[idx] = { stat, value: value ?? maxVal };
    }
    onChange({ ...gear, mods: next });
  };

  const q = search.trim().toLowerCase();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="shd-panel flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-slate-700/80"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-[#0d1118] px-5 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#ff6b00]/45 bg-[#ff6b00]/12 text-[#ff8c2a]">
              <GearSlotIcon slot={gear.slot} className="h-6 w-6" />
            </div>
            <div>
              <div className="font-tactical text-xs font-semibold tracking-widest text-[#ff6b00] uppercase">
                GEAR CONFIGURATION // {slotMeta.nameEn}
              </div>
              <h2 className="text-lg font-bold text-white">
                {t(`${slotMeta.nameJa} の装備設定`, `Configure ${slotMeta.nameEn}`)}
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg border border-slate-700/80 p-1.5 text-slate-400 hover:border-[#ff6b00] hover:text-white"
            aria-label="閉じる"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* Rarity Tabs */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {RARITY_TABS.map((tab) => {
              const disabled =
                (tab.key === 'named' && namedForSlot.length === 0) ||
                (tab.key === 'exotic' && exoticsForSlot.length === 0);
              const isExoticLocked = tab.key === 'exotic' && Boolean(exoticBlockedBy);
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  disabled={disabled}
                  onClick={() => handleRaritySwitch(tab.key)}
                  className={`rounded-lg border px-3 py-2 text-left transition ${
                    active
                      ? isExoticLocked
                        ? 'border-slate-600 bg-slate-800/70 text-slate-300'
                        : tab.accent
                      : disabled
                      ? 'cursor-not-allowed border-slate-800 bg-slate-900/40 text-slate-600'
                      : isExoticLocked
                      ? 'border-slate-800 bg-slate-900/50 text-slate-400 hover:border-slate-600'
                      : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 text-xs font-bold">
                    <span>{pick(tab.labelJa, tab.labelEn)}</span>
                    {isExoticLocked && (
                      <span className="flex items-center gap-0.5 rounded bg-slate-800 px-1 py-0.5 text-[9px] text-slate-400">
                        <Lock className="h-2.5 w-2.5" />
                        {t('制限中', 'Locked')}
                      </span>
                    )}
                  </div>
                  <div className="font-tactical text-[11px] opacity-75">
                    {isEn ? tab.labelJa : tab.labelEn}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Item Picker */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold tracking-wider text-slate-400 uppercase">
                {t('装備選択', 'Select Item')}
              </label>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('名前・英語名・ブランドで絞り込み...', 'Search by name or brand...')}
                className="w-56 rounded-md border border-slate-700 bg-slate-950/90 px-2.5 py-1 text-xs text-slate-100 placeholder-slate-500 focus:border-[#ff6b00] focus:outline-none"
              />
            </div>

            {activeTab === 'brand' && (
              <div className="grid max-h-48 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                {BRANDS.filter(
                  (b) =>
                    !q ||
                    b.nameJa.toLowerCase().includes(q) ||
                    b.nameEn.toLowerCase().includes(q)
                ).map((b) => {
                  const selected = gear.itemId === b.id;
                  return (
                    <button
                      key={b.id}
                      onClick={() => handleSelectBrand(b.id)}
                      className={`rounded-lg border p-2.5 text-left transition ${
                        selected
                          ? 'border-amber-400 bg-amber-500/10'
                          : 'border-slate-800 bg-slate-900/60 hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <BrandEmblem brandId={b.id} className="h-7 w-7 shrink-0 text-amber-300" />
                          <div className="min-w-0">
                            <div className="truncate text-sm font-bold text-amber-200">
                              {pick(b.nameJa, b.nameEn)}
                            </div>
                            <div className="font-tactical truncate text-[11px] text-slate-400">
                              {isEn ? b.nameJa : b.nameEn}
                            </div>
                          </div>
                        </div>
                        {selected && <Check className="h-4 w-4 shrink-0 text-amber-400" />}
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-1 text-[11px] text-slate-300">
                        {b.bonuses.map((bn, i) => (
                          <span
                            key={i}
                            className="rounded bg-slate-800/90 px-1.5 py-0.5 text-[10px]"
                          >
                            {i + 1}pc: {pick(STAT_META[bn.stat].nameJa, STAT_META[bn.stat].nameEn)} +
                            {formatStatValue(bn.stat, bn.value)}
                          </span>
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {activeTab === 'gearset' && (
              <div className="grid max-h-52 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                {GEAR_SETS.filter(
                  (g) =>
                    !q ||
                    g.nameJa.toLowerCase().includes(q) ||
                    g.nameEn.toLowerCase().includes(q)
                ).map((g) => {
                  const selected = gear.itemId === g.id;
                  return (
                    <button
                      key={g.id}
                      onClick={() => handleSelectGearSet(g.id)}
                      className={`rounded-lg border p-2.5 text-left transition ${
                        selected
                          ? 'border-emerald-400 bg-emerald-500/10'
                          : 'border-slate-800 bg-slate-900/60 hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <GearSetEmblem setId={g.id} className="h-7 w-7 shrink-0 text-emerald-400" />
                          <div className="min-w-0">
                            <div className="truncate text-sm font-bold text-emerald-300">
                              {pick(g.nameJa, g.nameEn)}
                            </div>
                            <div className="font-tactical truncate text-[11px] text-slate-400">
                              {isEn ? g.nameJa : g.nameEn}
                            </div>
                          </div>
                        </div>
                        {selected && <Check className="h-4 w-4 shrink-0 text-emerald-400" />}
                      </div>
                      <div className="mt-1 text-[11px] text-slate-300">
                        2pc: {pick(STAT_META[g.bonus2pc.stat].nameJa, STAT_META[g.bonus2pc.stat].nameEn)} +
                        {formatStatValue(g.bonus2pc.stat, g.bonus2pc.value)} / 3pc:{' '}
                        {pick(STAT_META[g.bonus3pc.stat].nameJa, STAT_META[g.bonus3pc.stat].nameEn)} +
                        {formatStatValue(g.bonus3pc.stat, g.bonus3pc.value)}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {activeTab === 'named' && (
              <div className="grid max-h-60 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                {namedForSlot
                  .filter((n) => {
                    if (!q) return true;
                    const brand = BRANDS.find((b) => b.id === n.brandId);
                    return (
                      n.nameJa.toLowerCase().includes(q) ||
                      n.nameEn.toLowerCase().includes(q) ||
                      (brand?.nameJa.toLowerCase().includes(q) ?? false) ||
                      (n.noteJa?.toLowerCase().includes(q) ?? false)
                    );
                  })
                  .map((n) => {
                  const selected = gear.namedId === n.id;
                  const brand = BRANDS.find((b) => b.id === n.brandId);
                  return (
                    <button
                      key={n.id}
                      onClick={() => handleSelectNamed(n.id)}
                      className={`rounded-lg border p-3 text-left transition ${
                        selected
                          ? 'border-yellow-400 bg-yellow-500/10'
                          : 'border-slate-800 bg-slate-900/60 hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <BrandEmblem brandId={n.brandId} className="h-7 w-7 shrink-0 text-yellow-300" />
                          <div className="min-w-0">
                            <div className="truncate text-sm font-bold text-yellow-200">
                              {pick(n.nameJa, n.nameEn)}
                            </div>
                            <div className="font-tactical truncate text-[11px] text-slate-400">
                              {isEn
                                ? `${brand?.nameEn ?? ''}`
                                : `${n.nameEn} (${brand?.nameJa ?? ''})`}
                            </div>
                          </div>
                        </div>
                        {selected && <Check className="h-4 w-4 shrink-0 text-yellow-400" />}
                      </div>
                      {n.noteJa && (
                        <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
                          {n.noteJa}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {activeTab === 'exotic' && (
              <div className="space-y-2.5">
                {exoticBlockedBy && (
                  <div className="flex items-center gap-2 rounded-lg border border-orange-500/35 bg-orange-500/10 px-3 py-2 text-[11px] text-orange-200">
                    <Lock className="h-3.5 w-3.5 shrink-0 text-orange-400" />
                    <span>
                      <strong>{t('エキゾチック防具制限：', 'Exotic Gear Limit: ')}</strong>
                      {t(
                        `${exoticBlockedBy.slotNameJa}に「${exoticBlockedBy.itemNameJa}」を装備中のため、他のエキゾチック防具は選択できません（最大1つまで）。`,
                        `Another Exotic gear (${exoticBlockedBy.itemNameJa}) is equipped in ${exoticBlockedBy.slotNameJa} (max 1).`
                      )}
                    </span>
                  </div>
                )}
                <div className="grid max-h-60 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                  {exoticsForSlot
                    .filter(
                      (ex) =>
                        !q ||
                        ex.nameJa.toLowerCase().includes(q) ||
                        ex.nameEn.toLowerCase().includes(q) ||
                        ex.talentNameJa.toLowerCase().includes(q)
                    )
                    .map((ex) => {
                    const selected = gear.rarity === 'exotic' && gear.itemId === ex.id;
                    const isBlocked = Boolean(exoticBlockedBy && !selected);
                    return (
                      <button
                        key={ex.id}
                        disabled={isBlocked}
                        onClick={() => {
                          if (isBlocked) return;
                          handleSelectExotic(ex.id);
                        }}
                        className={`rounded-lg border p-3 text-left transition ${
                          isBlocked
                            ? 'cursor-not-allowed border-slate-800/70 bg-slate-950/40 opacity-40 grayscale'
                            : selected
                            ? 'border-orange-500 bg-orange-500/15'
                            : 'border-slate-800 bg-slate-900/60 hover:border-slate-600'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2">
                            <ExoticEmblem exoticId={ex.id} className="h-7 w-7 shrink-0 text-orange-400" />
                            <div className="min-w-0">
                              <div className="truncate text-sm font-bold text-orange-300">
                                {pick(ex.nameJa, ex.nameEn)}
                              </div>
                              <div className="font-tactical truncate text-[11px] text-slate-400">
                                {isEn ? ex.nameJa : ex.nameEn}
                              </div>
                            </div>
                          </div>
                          {isBlocked ? (
                            <span className="flex shrink-0 items-center gap-1 rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-[10px] font-bold text-slate-400">
                              <Lock className="h-2.5 w-2.5" />
                              {t('選択不可', 'Locked')}
                            </span>
                          ) : (
                            selected && <Check className="h-4 w-4 shrink-0 text-orange-400" />
                          )}
                        </div>
                        <div className="mt-1.5 text-[11px] font-semibold text-orange-200">
                          ★ {pick(ex.talentNameJa, ex.talentNameEn)}
                        </div>
                        {ex.talentDescJa && (
                          <p className="mt-0.5 text-[11px] leading-relaxed text-slate-300">
                            {ex.talentDescJa}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Core Attribute */}
          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-4">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-bold tracking-wider text-slate-300 uppercase">
                {t('コア特性 (Core Attribute)', 'Core Attribute')}
              </span>
              {!selectedExotic?.allThreeCores && (
                <button
                  onClick={() =>
                    onChange({
                      ...gear,
                      core: { ...gear.core, value: CORE_META[gear.core.type].max },
                    })
                  }
                  className="rounded border border-[#ff6b00]/60 bg-[#ff6b00]/15 px-2 py-0.5 text-[11px] font-bold text-[#ff8c2a] hover:bg-[#ff6b00]/25"
                >
                  {t('MAX値にする', 'Max Core')}
                </button>
              )}
            </div>

            {selectedExotic?.allThreeCores ? (
              <div className="flex flex-wrap items-center gap-3 rounded-md border border-orange-500/40 bg-orange-500/10 p-3 text-xs text-orange-100">
                <Sparkles className="h-4 w-4 text-orange-400" />
                <span>
                  {t('固有3種コア自動適用：', 'Fixed All-3 Cores: ')}
                  <strong className="ml-1 text-red-400">
                    {t('武器ダメージ +15%', '+15% Weapon Damage')}
                  </strong>{' '}
                  /{' '}
                  <strong className="text-sky-400">
                    {t('アーマー +170,000', '+170,000 Armor')}
                  </strong>{' '}
                  /{' '}
                  <strong className="text-amber-400">
                    {t('スキルクラス +1', '+1 Skill Tier')}
                  </strong>
                </span>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { key: 'weapon_damage', icon: Crosshair, cls: 'border-red-500/70 bg-red-500/15 text-red-300' },
                      { key: 'armor', icon: Shield, cls: 'border-sky-500/70 bg-sky-500/15 text-sky-300' },
                      { key: 'skill_tier', icon: Zap, cls: 'border-amber-500/70 bg-amber-500/15 text-amber-300' },
                    ] as const
                  ).map((c) => {
                    const Icon = c.icon;
                    const active = gear.core.type === c.key;
                    const disabled = gear.rarity === 'exotic' && !selectedExotic?.customCore;
                    return (
                      <button
                        key={c.key}
                        disabled={disabled}
                        onClick={() => setCoreType(c.key)}
                        className={`flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-bold transition ${
                          active
                            ? c.cls
                            : disabled
                            ? 'cursor-not-allowed border-slate-800 bg-slate-900/30 text-slate-600'
                            : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-600'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {pick(CORE_META[c.key].nameJa, CORE_META[c.key].nameEn)}
                      </button>
                    );
                  })}
                </div>

                {gear.core.type !== 'skill_tier' ? (
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min={0}
                      max={CORE_META[gear.core.type].max}
                      step={CORE_META[gear.core.type].step}
                      value={gear.core.value}
                      onChange={(e) =>
                        onChange({
                          ...gear,
                          core: { ...gear.core, value: Number(e.target.value) },
                        })
                      }
                      className="shd-slider flex-1"
                    />
                    <span className="font-mono-num w-24 text-right text-sm font-bold text-white">
                      {gear.core.type === 'weapon_damage'
                        ? `+${gear.core.value}%`
                        : `+${gear.core.value.toLocaleString()}`}
                    </span>
                  </div>
                ) : (
                  <div
                    className={`flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2 text-xs ${
                      gear.rarity !== 'exotic' && gear.prototype?.enabled
                        ? 'border-fuchsia-500/50 bg-fuchsia-500/12 text-fuchsia-100'
                        : 'border-amber-500/30 bg-amber-500/8 text-amber-100'
                    }`}
                  >
                    <span className="font-semibold">
                      {gear.rarity !== 'exotic' && gear.prototype?.enabled
                        ? t(
                            `プロトタイプ補正適用中：スキルクラス +${PROTOTYPE_SKILL_TIER_VALUE}（通常 +1 → +${PROTOTYPE_SKILL_TIER_VALUE}）`,
                            `Prototype Boost Active: +${PROTOTYPE_SKILL_TIER_VALUE} Skill Tier (+1 → +${PROTOTYPE_SKILL_TIER_VALUE})`
                          )
                        : gear.rarity === 'exotic' && !selectedExotic?.customCore
                        ? t('スキルクラス +1（エキゾチック固定）', '+1 Skill Tier (Fixed Exotic)')
                        : gear.rarity === 'exotic'
                        ? t('スキルクラス +1（任意選択コア）', '+1 Skill Tier (Custom Core)')
                        : t(
                            `スキルクラス +1（プロトタイプ化で +${PROTOTYPE_SKILL_TIER_VALUE} に強化）`,
                            `+1 Skill Tier (Upgrades to +${PROTOTYPE_SKILL_TIER_VALUE} when Prototyped)`
                          )}
                    </span>
                    <span
                      className={`font-mono-num text-sm font-bold ${
                        gear.rarity !== 'exotic' && gear.prototype?.enabled
                          ? 'text-fuchsia-300'
                          : 'text-amber-300'
                      }`}
                    >
                      +{getEffectiveGearCoreValue(gear)}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Minor Attributes */}
          {displayedAttributes.length > 0 && (
            <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-4">
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <div className="text-xs font-bold tracking-wider text-slate-300 uppercase">
                  {t('サブ特性 (Attributes)', 'Minor Attributes')}
                </div>
                {selectedExotic?.customAttributes && (
                  <span className="rounded bg-orange-500/20 px-1.5 py-0.5 text-[10px] font-bold text-orange-200">
                    {t(
                      `任意指定 (${displayedAttributes.length}枠)`,
                      `Customizable (${displayedAttributes.length} slots)`
                    )}
                  </span>
                )}
              </div>
              <div className="space-y-2.5">
                {displayedAttributes.map((attr, idx) => {
                  const isLockedNamedFixed =
                    gear.rarity === 'named' && idx === 0 && Boolean(selectedNamed?.fixedAttribute);
                  const isLockedExotic =
                    gear.rarity === 'exotic' && !selectedExotic?.customAttributes;
                  const locked = isLockedNamedFixed || isLockedExotic;
                  const usedByOtherSlots = new Set(
                    displayedAttributes.filter((_, i) => i !== idx).map((a) => a.stat)
                  );
                  const meta = STAT_META[attr.stat];
                  const maxVal = isLockedNamedFixed
                    ? selectedNamed!.fixedAttribute!.value
                    : meta.gearMinorMax ?? attr.value;

                  return (
                    <div
                      key={idx}
                      className="flex flex-wrap items-center gap-2 rounded-md border border-slate-800/90 bg-slate-900/60 p-2.5"
                    >
                      {locked ? (
                        <div className="flex-1 text-xs font-bold text-orange-200">
                          {pick(meta.nameJa, meta.nameEn)}{' '}
                          <span className="ml-1 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400">
                            {t('固有特性', 'Fixed')}
                          </span>
                        </div>
                      ) : (
                        <select
                          value={attr.stat}
                          onChange={(e) => updateAttr(idx, e.target.value as StatKey)}
                          className="flex-1 rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white focus:border-[#ff6b00] focus:outline-none"
                        >
                          {availableMinorStatKeys.map((k) => {
                            const isDuplicate = usedByOtherSlots.has(k);
                            return (
                              <option key={k} value={k} disabled={isDuplicate}>
                                {pick(STAT_META[k].nameJa, STAT_META[k].nameEn)} [Max {formatStatValue(k, STAT_META[k].gearMinorMax ?? 0)}]
                                {isDuplicate ? t('（他枠で選択済）', ' (Selected)') : ''}
                              </option>
                            );
                          })}
                        </select>
                      )}

                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          step={meta.unit === '%' ? 0.5 : 100}
                          min={0}
                          max={maxVal}
                          value={attr.value}
                          onChange={(e) => updateAttr(idx, attr.stat, Number(e.target.value))}
                          className="font-mono-num w-20 rounded border border-slate-700 bg-slate-950 px-2 py-1 text-right text-xs text-white focus:border-[#ff6b00] focus:outline-none"
                        />
                        <span className="w-6 text-xs text-slate-400">{meta.unit}</span>
                        <button
                          onClick={() => updateAttr(idx, attr.stat, maxVal)}
                          className="rounded border border-slate-700 px-1.5 py-1 text-[10px] font-bold text-slate-300 hover:border-[#ff6b00] hover:text-[#ff8c2a]"
                        >
                          MAX
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Mod Slots */}
          {selectedExotic?.noModSlot && (
            <div className="rounded-lg border border-orange-500/30 bg-orange-950/15 px-4 py-3 text-xs text-orange-200/90">
              <span className="font-bold">{t('装備MODスロットなし：', 'No Gear Mod Slot: ')}</span>
              {t(
                'インベスターはMODを装着できない代わりに、コア特性1枠＋サブ特性3枠を自由に指定できます（※ヘッドショットダメージ・HP・スキル修復は付与不可）。',
                'Investor cannot equip a Gear Mod; instead you can freely choose 1 Core Attribute and 3 Minor Attributes (Headshot Damage, Health, and Repair Skills cannot roll).'
              )}
            </div>
          )}
          {expectedModCount > 0 && (
            <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-4">
              <div className="mb-2.5 text-xs font-bold tracking-wider text-slate-300 uppercase">
                {t('装備MODスロット (Gear Mods)', 'Gear Mod Slots')}
              </div>
              <div className="space-y-2.5">
                {Array.from({ length: expectedModCount }).map((_, idx) => {
                  const mod = gear.mods[idx] ?? null;
                  const maxVal = mod ? STAT_META[mod.stat].gearModMax ?? 12 : 12;
                  return (
                    <div
                      key={idx}
                      className="flex flex-wrap items-center gap-2 rounded-md border border-slate-800/90 bg-slate-900/60 p-2.5"
                    >
                      <select
                        value={mod ? mod.stat : 'none'}
                        onChange={(e) =>
                          updateMod(idx, e.target.value as StatKey | 'none')
                        }
                        className="flex-1 rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white focus:border-[#ff6b00] focus:outline-none"
                      >
                        <option value="none">{t('-- MOD未装着 --', '-- No Mod --')}</option>
                        <optgroup label={t('オフェンス (赤MOD)', 'Offense (Red Mods)')}>
                          {GEAR_MOD_STAT_KEYS.filter((k) => STAT_META[k].category === 'offense').map((k) => (
                            <option key={k} value={k}>
                              {pick(STAT_META[k].nameJa, STAT_META[k].nameEn)} [Max {formatStatValue(k, STAT_META[k].gearModMax ?? 0)}]
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label={t('ディフェンス (青MOD / 状態異常耐性)', 'Defense (Blue / Status Res Mods)')}>
                          {GEAR_MOD_STAT_KEYS.filter((k) => STAT_META[k].category === 'defense').map((k) => (
                            <option key={k} value={k}>
                              {pick(STAT_META[k].nameJa, STAT_META[k].nameEn)} [Max {formatStatValue(k, STAT_META[k].gearModMax ?? 0)}]
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label={t('ユーティリティ (黄MOD)', 'Utility (Yellow Mods)')}>
                          {GEAR_MOD_STAT_KEYS.filter((k) => STAT_META[k].category === 'utility').map((k) => (
                            <option key={k} value={k}>
                              {pick(STAT_META[k].nameJa, STAT_META[k].nameEn)} [Max {formatStatValue(k, STAT_META[k].gearModMax ?? 0)}]
                            </option>
                          ))}
                        </optgroup>
                      </select>

                      {mod && (
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            step={STAT_META[mod.stat].unit === '%' ? 0.5 : 100}
                            min={0}
                            max={maxVal}
                            value={mod.value}
                            onChange={(e) =>
                              updateMod(idx, mod.stat, Number(e.target.value))
                            }
                            className="font-mono-num w-20 rounded border border-slate-700 bg-slate-950 px-2 py-1 text-right text-xs text-white focus:border-[#ff6b00] focus:outline-none"
                          />
                          <span className="w-6 text-xs text-slate-400">{STAT_META[mod.stat].unit}</span>
                          <button
                            onClick={() => updateMod(idx, mod.stat, maxVal)}
                            className="rounded border border-slate-700 px-1.5 py-1 text-[10px] font-bold text-slate-300 hover:border-[#ff6b00] hover:text-[#ff8c2a]"
                          >
                            MAX
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Talent (Chest / Backpack) */}
          {slotMeta.hasTalent && (
            <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-4">
              <div className="mb-2 text-xs font-bold tracking-wider text-slate-300 uppercase">
                {t('タレント (Talent)', 'Talent')}
              </div>
              {gear.rarity === 'gearset' && selectedGearSet ? (
                <div className="rounded-md border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-100">
                  <div className="font-bold text-emerald-300">
                    {gear.slot === 'chest'
                      ? selectedGearSet.chestTalentNameJa
                      : selectedGearSet.backpackTalentNameJa}
                  </div>
                  <p className="mt-1 text-slate-300">
                    {gear.slot === 'chest'
                      ? selectedGearSet.chestTalentDescJa
                      : selectedGearSet.backpackTalentDescJa}
                  </p>
                </div>
              ) : gear.rarity === 'exotic' && selectedExotic ? (
                <div className="rounded-md border border-orange-500/40 bg-orange-500/10 p-3 text-xs text-orange-100">
                  <div className="font-bold text-orange-300">
                    {pick(selectedExotic.talentNameJa, selectedExotic.talentNameEn)}
                  </div>
                  <p className="mt-1 text-slate-300">{selectedExotic.talentDescJa}</p>
                </div>
              ) : gear.rarity === 'named' && selectedNamed?.fixedTalentId ? (
                (() => {
                  const pt = GEAR_TALENTS.find((t) => t.id === selectedNamed.fixedTalentId);
                  return (
                    <div className="rounded-md border border-yellow-500/40 bg-yellow-500/10 p-3 text-xs text-yellow-100">
                      <div className="font-bold text-yellow-300">
                        ★ {pt ? pick(pt.nameJa, pt.nameEn) : ''}
                      </div>
                      <p className="mt-1 text-slate-300">{pt?.descJa}</p>
                    </div>
                  );
                })()
              ) : (
                <div className="space-y-2">
                  <select
                    value={gear.talentId ?? ''}
                    onChange={(e) =>
                      onChange({
                        ...gear,
                        talentId: e.target.value || null,
                        customTalentNameJa: undefined,
                      })
                    }
                    className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-[#ff6b00] focus:outline-none"
                  >
                    <option value="">{t('-- タレント選択 --', '-- Select Talent --')}</option>
                    {talentsForSlot.map((tl) => (
                      <option key={tl.id} value={tl.id}>
                        {isEn ? `${tl.nameEn} (${tl.nameJa})` : `${tl.nameJa} (${tl.nameEn})`}
                      </option>
                    ))}
                  </select>
                  {gear.talentId && (
                    <p className="rounded bg-slate-900/90 p-2.5 text-xs text-slate-300">
                      {GEAR_TALENTS.find((t) => t.id === gear.talentId)?.descJa}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Prototype (ProtoLab) */}
          <PrototypeSection
            kind="gear"
            isExotic={gear.rarity === 'exotic'}
            gearRarity={gear.rarity}
            gearSlot={gear.slot}
            prototype={gear.prototype}
            onChange={(nextProto) => onChange({ ...gear, prototype: nextProto })}
            onApplySchematicEffect={(sch) => {
              const nextGear = { ...gear };
              if (
                sch.replaceTalentId &&
                slotMeta.hasTalent &&
                gear.rarity !== 'gearset' &&
                !selectedNamed?.fixedTalentId
              ) {
                nextGear.talentId = sch.replaceTalentId;
                nextGear.customTalentNameJa = undefined;
              }
              if (sch.replaceAttributes && sch.replaceAttributes.length > 0) {
                const attrs = [...gear.attributes];
                const hasFixedFirst = Boolean(gear.rarity === 'named' && selectedNamed?.fixedAttribute);
                const startIdx = hasFixedFirst ? 1 : 0;
                sch.replaceAttributes.forEach((rep, i) => {
                  const targetIdx = startIdx + i;
                  if (targetIdx < attrs.length) {
                    attrs[targetIdx] = { ...rep };
                  }
                });
                nextGear.attributes = attrs;
              }
              onChange(nextGear);
            }}
          />

          {/* Expertise */}
          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold tracking-wider text-slate-300 uppercase">
                {t('マイスター / 熟練度アップグレード (Expertise)', 'Gear Expertise Upgrade')}
              </span>
              <span className="font-mono-num text-xs font-bold text-[#ff8c2a]">
                {t(
                  `Lv.${gear.expertise} (基礎アーマー +${gear.expertise}%)`,
                  `Lv.${gear.expertise} (+${gear.expertise}% Base Armor)`
                )}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={30}
              step={1}
              value={gear.expertise}
              onChange={(e) => onChange({ ...gear, expertise: Number(e.target.value) })}
              className="shd-slider w-full"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-slate-800 bg-[#0d1118] px-5 py-3">
          <button
            onClick={onClose}
            className="rounded-lg bg-[#ff6b00] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#ff8528]"
          >
            {t('決定して閉じる', 'Done')}
          </button>
        </div>
      </div>
    </div>
  );
}
