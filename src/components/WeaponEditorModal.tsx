'use client';

import React, { useMemo, useState } from 'react';
import { X, Check, Lock, Ban } from 'lucide-react';
import {
  formatStatValue,
  STAT_META,
  WEAPON_ATTR3_STAT_KEYS,
  WEAPON_CATEGORY_META,
  WEAPON_SLOT_META,
} from '@/data/stats';
import { SPECIALIZATIONS } from '@/data/skills';
import { WEAPON_MODS, WEAPON_TALENTS, WEAPONS } from '@/data/weapons';
import { useLanguage } from '@/lib/i18n';
import { EquippedWeapon, StatKey, WeaponCategory } from '@/types/build';
import { WeaponCategoryIcon } from './icons/DivisionIcons';
import PrototypeSection from './PrototypeSection';

interface Props {
  weapon: EquippedWeapon;
  specializationId?: string;
  exoticBlockedBy?: { slotNameJa: string; itemNameJa: string } | null;
  onChange: (updated: EquippedWeapon) => void;
  onClose: () => void;
}

const CATEGORIES: WeaponCategory[] = ['ar', 'smg', 'shotgun', 'lmg', 'rifle', 'mmr', 'pistol'];

export default function WeaponEditorModal({
  weapon,
  specializationId,
  exoticBlockedBy,
  onChange,
  onClose,
}: Props) {
  const { isEn, t, pick } = useLanguage();
  const currentDef = weapon.weaponId ? WEAPONS.find((w) => w.id === weapon.weaponId) : undefined;
  const [catFilter, setCatFilter] = useState<WeaponCategory | 'all'>(
    weapon.slot === 'sidearm' ? 'pistol' : 'all'
  );
  const [rarityFilter, setRarityFilter] = useState<'all' | 'exotic' | 'named' | 'highend'>('all');
  const [search, setSearch] = useState('');

  const filteredWeapons = useMemo(() => {
    const q = search.trim().toLowerCase();
    return WEAPONS.filter((w) => {
      if (weapon.slot === 'sidearm' && w.category !== 'pistol') return false;
      if (weapon.slot !== 'sidearm' && w.category === 'pistol') return false;
      if (catFilter !== 'all' && w.category !== catFilter) return false;
      if (rarityFilter !== 'all' && w.rarity !== rarityFilter) return false;
      if (q && !w.nameJa.toLowerCase().includes(q) && !w.nameEn.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [catFilter, rarityFilter, search, weapon.slot]);

  const handleClearWeapon = () => {
    onChange({
      ...weapon,
      weaponId: '',
      customNameJa: undefined,
      customNameEn: undefined,
      customTalentNameJa: undefined,
      core1Value: 0,
      core2Value: 0,
      attribute3: { stat: 'dtooc', value: 0 },
      talentId: null,
      mods: { optics: null, underbarrel: null, magazine: null, muzzle: null },
      expertise: 0,
      prototype: undefined,
    });
  };

  const handleSelectWeapon = (weaponId: string) => {
    const def = WEAPONS.find((w) => w.id === weaponId);
    if (!def) return;
    if (exoticBlockedBy && def.rarity === 'exotic' && weapon.weaponId !== def.id) {
      return;
    }
    onChange({
      ...weapon,
      weaponId: def.id,
      customNameJa: undefined,
      customNameEn: undefined,
      customTalentNameJa: undefined,
      core1Value: 15,
      core2Value: def.core2Max,
      attribute3:
        weapon.attribute3.value > 0
          ? weapon.attribute3
          : { stat: 'dtooc', value: STAT_META.dtooc.weaponAttr3Max ?? 10 },
      talentId: def.rarity === 'exotic' ? null : def.fixedTalentId ?? weapon.talentId ?? null,
      mods:
        def.rarity === 'exotic'
          ? { optics: null, underbarrel: null, magazine: null, muzzle: null }
          : weapon.mods,
      prototype: def.rarity === 'exotic' ? undefined : weapon.prototype,
    });
  };

  const slotMeta = WEAPON_SLOT_META[weapon.slot];
  const catMeta = currentDef ? WEAPON_CATEGORY_META[currentDef.category] : undefined;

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
            <div className="flex h-10 w-14 items-center justify-center rounded-lg border border-[#ff6b00]/45 bg-[#ff6b00]/12 text-[#ff8c2a]">
              {currentDef ? (
                <WeaponCategoryIcon
                  category={currentDef.category}
                  weaponId={currentDef.id}
                  className={currentDef.rarity === 'exotic' ? 'h-7 w-7' : 'h-6 w-10'}
                />
              ) : (
                <Ban className="h-5 w-5 text-slate-500" />
              )}
            </div>
            <div>
              <div className="font-tactical text-xs font-semibold tracking-widest text-[#ff6b00] uppercase">
                WEAPON CONFIGURATION // {slotMeta.nameEn}
              </div>
              <h2 className="text-lg font-bold text-white">
                {t(`${slotMeta.nameJa} の設定`, `Configure ${slotMeta.nameEn}`)}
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
          {/* Category Filter + Search */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {weapon.slot !== 'sidearm' && (
                  <button
                    onClick={() => setCatFilter('all')}
                    className={`rounded-md border px-2.5 py-1 text-xs font-bold transition ${
                      catFilter === 'all'
                        ? 'border-[#ff6b00] bg-[#ff6b00]/20 text-orange-200'
                        : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:text-white'
                    }`}
                  >
                    {t('すべて', 'All')}
                  </button>
                )}
                {CATEGORIES.filter((c) =>
                  weapon.slot === 'sidearm' ? c === 'pistol' : c !== 'pistol'
                ).map((c) => (
                  <button
                    key={c}
                    onClick={() => setCatFilter(c)}
                    className={`rounded-md border px-2.5 py-1 text-xs font-bold transition ${
                      catFilter === c
                        ? 'border-[#ff6b00] bg-[#ff6b00]/20 text-orange-200'
                        : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:text-white'
                    }`}
                  >
                    {WEAPON_CATEGORY_META[c].nameEn}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('武器名検索...', 'Search weapons...')}
                className="w-44 rounded-md border border-slate-700 bg-slate-950/90 px-2.5 py-1 text-xs text-slate-100 placeholder-slate-500 focus:border-[#ff6b00] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { key: 'all', label: t('全レアリティ', 'All Rarities') },
                    { key: 'exotic', label: t('エキゾチック', 'Exotic') },
                    { key: 'named', label: t('ネームド', 'Named') },
                    { key: 'highend', label: t('最上級', 'High-End') },
                  ] as const
                ).map((rf) => (
                  <button
                    key={rf.key}
                    onClick={() => setRarityFilter(rf.key)}
                    className={`rounded-md border px-2 py-0.5 text-[11px] font-bold transition ${
                      rarityFilter === rf.key
                        ? rf.key === 'exotic'
                          ? 'border-orange-500 bg-orange-500/20 text-orange-200'
                          : rf.key === 'named'
                          ? 'border-yellow-500 bg-yellow-500/20 text-yellow-200'
                          : 'border-amber-400 bg-amber-500/15 text-amber-200'
                        : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-white'
                    }`}
                  >
                    {rf.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono-num text-[11px] text-slate-400">
                  {t(`${filteredWeapons.length} 件表示`, `${filteredWeapons.length} weapons`)}
                </span>
                <button
                  type="button"
                  onClick={handleClearWeapon}
                  className={`flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-bold transition ${
                    !weapon.weaponId
                      ? 'border-slate-500 bg-slate-800 text-slate-200'
                      : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-red-500/60 hover:text-red-300'
                  }`}
                >
                  <Ban className="h-3 w-3" />
                  {t('未選択にする', 'Unequip')}
                </button>
              </div>
            </div>

            {exoticBlockedBy && (
              <div className="flex items-center gap-2 rounded-lg border border-orange-500/35 bg-orange-500/10 px-3 py-2 text-[11px] text-orange-200">
                <Lock className="h-3.5 w-3.5 shrink-0 text-orange-400" />
                <span>
                  <strong>{t('エキゾチック武器制限：', 'Exotic Weapon Limit: ')}</strong>
                  {t(
                    `${exoticBlockedBy.slotNameJa}に「${exoticBlockedBy.itemNameJa}」を装備中のため、他のエキゾチック武器は選択できません（最大1つまで）。`,
                    `Another Exotic weapon (${exoticBlockedBy.itemNameJa}) is already equipped in ${exoticBlockedBy.slotNameJa} (max 1).`
                  )}
                </span>
              </div>
            )}

            <div className="grid max-h-52 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
              {filteredWeapons.map((w) => {
                const selected = weapon.weaponId === w.id;
                const isExoticBlocked = Boolean(
                  exoticBlockedBy && w.rarity === 'exotic' && !selected
                );
                const reqSpec = w.specId
                  ? SPECIALIZATIONS.find((s) => s.id === w.specId)
                  : undefined;
                const isSpecMatched = !w.specId || !specializationId || w.specId === specializationId;
                const badgeCls =
                  w.rarity === 'exotic'
                    ? 'text-orange-300 border-orange-500/60 bg-orange-500/15'
                    : w.rarity === 'named'
                    ? 'text-yellow-300 border-yellow-500/50 bg-yellow-500/10'
                    : 'text-amber-200 border-amber-500/40 bg-amber-500/10';
                return (
                  <button
                    key={w.id}
                    disabled={isExoticBlocked}
                    onClick={() => {
                      if (isExoticBlocked) return;
                      handleSelectWeapon(w.id);
                    }}
                    className={`rounded-lg border p-2.5 text-left transition ${
                      isExoticBlocked
                        ? 'cursor-not-allowed border-slate-800/70 bg-slate-950/40 opacity-40 grayscale'
                        : selected
                        ? 'border-[#ff6b00] bg-[#ff6b00]/10'
                        : 'border-slate-800 bg-slate-900/60 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <div
                          className={`flex h-9 w-11 shrink-0 items-center justify-center rounded border ${
                            w.rarity === 'exotic'
                              ? 'border-orange-500/45 bg-orange-500/12 text-orange-400'
                              : 'border-slate-700/80 bg-slate-950/80 text-slate-200'
                          }`}
                        >
                          <WeaponCategoryIcon
                            category={w.category}
                            weaponId={w.id}
                            className={w.rarity === 'exotic' ? 'h-6 w-6' : 'h-4 w-8'}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-bold text-white">
                            {pick(w.nameJa, w.nameEn)}
                          </div>
                          <div className="font-tactical truncate text-[11px] text-slate-400">
                            {isEn ? w.nameJa : w.nameEn} •{' '}
                            {pick(WEAPON_CATEGORY_META[w.category].nameJa, WEAPON_CATEGORY_META[w.category].nameEn)}
                          </div>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        {isExoticBlocked ? (
                          <span className="flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-[10px] font-bold text-slate-400">
                            <Lock className="h-2.5 w-2.5" />
                            {t('選択不可', 'Locked')}
                          </span>
                        ) : (
                          <span className={`rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase ${badgeCls}`}>
                            {w.rarity}
                          </span>
                        )}
                        {selected && <Check className="h-4 w-4 text-[#ff6b00]" />}
                      </div>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center justify-between gap-1.5">
                      <div className="font-mono-num flex gap-3 text-[11px] text-slate-300">
                        <span>DMG {w.baseDamage.toLocaleString()}</span>
                        <span>RPM {w.rpm}</span>
                        <span>MAG {w.magSize}</span>
                      </div>
                      {reqSpec && (
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                            isSpecMatched
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-amber-500/15 text-amber-300'
                          }`}
                        >
                          {t(`${reqSpec.nameJa}専用`, `${reqSpec.nameEn} Only`)}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {!currentDef || !catMeta ? (
            <div className="rounded-lg border border-dashed border-slate-700 bg-slate-950/60 p-6 text-center text-xs text-slate-400">
              {t(
                'このスロットは現在「未選択」です。上のリストから武器を選択すると特性・タレント・MOD・プロトタイプを設定できます。',
                'This weapon slot is currently empty. Select a weapon above to configure attributes, talent, mods, and Prototype Lab.'
              )}
            </div>
          ) : (
          <>
          {/* Flavor Text (Lore) */}
          {currentDef.flavorTextJa && !weapon.customNameJa && (
            <div className="rounded-lg border-l-2 border-[#ff6b00]/70 bg-slate-950/75 px-3.5 py-2.5 text-xs leading-relaxed italic text-slate-300">
              {pick(currentDef.flavorTextJa, currentDef.flavorTextEn)}
            </div>
          )}

          {/* Core 1, Core 2, Attribute 3 */}
          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold tracking-wider text-slate-300 uppercase">
                {t('武器コア＆第3特性 (Weapon Attributes)', 'Weapon Core & 3rd Attribute')}
              </span>
              <button
                onClick={() =>
                  onChange({
                    ...weapon,
                    core1Value: 15,
                    core2Value: currentDef.core2Max,
                    attribute3: {
                      ...weapon.attribute3,
                      value: STAT_META[weapon.attribute3.stat].weaponAttr3Max ?? 10,
                    },
                  })
                }
                className="rounded border border-[#ff6b00]/60 bg-[#ff6b00]/15 px-2 py-0.5 text-[11px] font-bold text-[#ff8c2a] hover:bg-[#ff6b00]/25"
              >
                {t('全てMAXにする', 'Max All Rolls')}
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="rounded-md border border-slate-800 bg-slate-900/60 p-2.5">
                <div className="text-[11px] text-slate-400">
                  {t(`コア1：${catMeta.nameJa}ダメージ`, `Core 1: ${catMeta.nameEn} Damage`)}
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <input
                    type="range"
                    min={0}
                    max={15}
                    step={0.5}
                    value={weapon.core1Value}
                    onChange={(e) =>
                      onChange({ ...weapon, core1Value: Number(e.target.value) })
                    }
                    className="shd-slider flex-1"
                  />
                  <span className="font-mono-num w-14 text-right text-xs font-bold text-red-400">
                    +{weapon.core1Value}%
                  </span>
                </div>
              </div>

              <div className="rounded-md border border-slate-800 bg-slate-900/60 p-2.5">
                <div className="text-[11px] text-slate-400">
                  {t('コア2：', 'Core 2: ')}
                  {pick(STAT_META[currentDef.core2Stat].nameJa, STAT_META[currentDef.core2Stat].nameEn)}
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <input
                    type="range"
                    min={0}
                    max={currentDef.core2Max}
                    step={currentDef.core2Max <= 1 ? 1 : 0.5}
                    value={weapon.core2Value}
                    onChange={(e) =>
                      onChange({ ...weapon, core2Value: Number(e.target.value) })
                    }
                    className="shd-slider flex-1"
                  />
                  <span className="font-mono-num w-16 text-right text-xs font-bold text-red-400">
                    +{formatStatValue(currentDef.core2Stat, weapon.core2Value)}
                  </span>
                </div>
              </div>
            </div>

            {/* 3rd Attribute */}
            <div className="flex flex-wrap items-center gap-2 rounded-md border border-slate-800 bg-slate-900/60 p-2.5">
              <span className="text-[11px] font-bold text-slate-400">
                {t('第3特性:', '3rd Attribute:')}
              </span>
              <select
                value={weapon.attribute3.stat}
                onChange={(e) => {
                  const st = e.target.value as StatKey;
                  onChange({
                    ...weapon,
                    attribute3: { stat: st, value: STAT_META[st].weaponAttr3Max ?? 10 },
                  });
                }}
                className="flex-1 rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white focus:border-[#ff6b00] focus:outline-none"
              >
                {WEAPON_ATTR3_STAT_KEYS.map((k) => (
                  <option key={k} value={k}>
                    {pick(STAT_META[k].nameJa, STAT_META[k].nameEn)} [Max {STAT_META[k].weaponAttr3Max}%]
                  </option>
                ))}
              </select>
              <input
                type="number"
                step={0.5}
                min={0}
                max={STAT_META[weapon.attribute3.stat].weaponAttr3Max ?? 10}
                value={weapon.attribute3.value}
                onChange={(e) =>
                  onChange({
                    ...weapon,
                    attribute3: { ...weapon.attribute3, value: Number(e.target.value) },
                  })
                }
                className="font-mono-num w-16 rounded border border-slate-700 bg-slate-950 px-2 py-1 text-right text-xs text-white"
              />
              <span className="text-xs text-slate-400">%</span>
            </div>
          </div>

          {/* Talent */}
          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-4">
            <div className="mb-2 text-xs font-bold tracking-wider text-slate-300 uppercase">
              {t('武器タレント (Weapon Talent)', 'Weapon Talent')}
            </div>
            {currentDef.rarity === 'exotic' ? (
              <div className="rounded-md border border-orange-500/40 bg-orange-500/10 p-3 text-xs text-orange-100">
                <div className="flex items-center gap-2 font-bold text-orange-300">
                  <WeaponCategoryIcon
                    category={currentDef.category}
                    weaponId={currentDef.id}
                    className="h-5 w-5 shrink-0 text-orange-400"
                  />
                  <span>
                    {pick(currentDef.exoticTalentNameJa || '', currentDef.exoticTalentNameEn)}
                  </span>
                </div>
                <p className="mt-1 leading-relaxed text-slate-300">
                  {currentDef.exoticTalentDescJa}
                </p>
              </div>
            ) : currentDef.fixedTalentId ? (
              (() => {
                const pt = WEAPON_TALENTS.find((t) => t.id === currentDef.fixedTalentId);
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
                  value={weapon.talentId ?? ''}
                  onChange={(e) =>
                    onChange({
                      ...weapon,
                      talentId: e.target.value || null,
                      customTalentNameJa: undefined,
                    })
                  }
                  className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-[#ff6b00] focus:outline-none"
                >
                  <option value="">{t('-- タレント選択 --', '-- Select Talent --')}</option>
                  {WEAPON_TALENTS.filter((tl) => !tl.isPerfect).map((tl) => (
                    <option key={tl.id} value={tl.id}>
                      {isEn ? `${tl.nameEn} (${tl.nameJa})` : `${tl.nameJa} (${tl.nameEn})`}
                    </option>
                  ))}
                </select>
                {weapon.talentId && (
                  <p className="rounded bg-slate-900/90 p-2.5 text-xs text-slate-300">
                    {WEAPON_TALENTS.find((t) => t.id === weapon.talentId)?.descJa}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Weapon Mods */}
          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-4">
            <div className="mb-2.5 text-xs font-bold tracking-wider text-slate-300 uppercase">
              {t('武器MOD (Weapon Attachments)', 'Weapon Mods (Attachments)')}
            </div>
            {currentDef.rarity === 'exotic' ? (
              <div className="flex flex-wrap gap-2">
                {(currentDef.exoticModBonuses || []).map((b, i) => (
                  <span
                    key={i}
                    className="rounded-md border border-orange-500/40 bg-orange-500/10 px-2.5 py-1 text-xs font-semibold text-orange-200"
                  >
                    {t('固有MOD: ', 'Exotic Mod: ')}
                    {pick(STAT_META[b.stat].nameJa, STAT_META[b.stat].nameEn)} +
                    {formatStatValue(b.stat, b.value)}
                  </span>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {(
                  [
                    { key: 'optics', label: t('サイト (Optics)', 'Optics') },
                    { key: 'underbarrel', label: t('アンダーバレル (Underbarrel)', 'Underbarrel') },
                    { key: 'magazine', label: t('マガジン (Magazine)', 'Magazine') },
                    { key: 'muzzle', label: t('マズル (Muzzle)', 'Muzzle') },
                  ] as const
                ).map((slot) => (
                  <div key={slot.key} className="space-y-1">
                    <label className="text-[11px] text-slate-400">{slot.label}</label>
                    <select
                      value={weapon.mods[slot.key] ?? ''}
                      onChange={(e) =>
                        onChange({
                          ...weapon,
                          mods: { ...weapon.mods, [slot.key]: e.target.value || null },
                        })
                      }
                      className="w-full rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white focus:border-[#ff6b00] focus:outline-none"
                    >
                      <option value="">{t('-- 未装着 --', '-- None --')}</option>
                      {WEAPON_MODS.filter((m) => m.slot === slot.key).map((m) => (
                        <option key={m.id} value={m.id}>
                          {pick(m.nameJa, m.nameEn)}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Prototype (ProtoLab) */}
          <PrototypeSection
            kind="weapon"
            isExotic={currentDef.rarity === 'exotic'}
            weaponCategory={currentDef.category}
            prototype={weapon.prototype}
            onChange={(nextProto) => onChange({ ...weapon, prototype: nextProto })}
            onApplySchematicEffect={(sch) => {
              const nextWeapon = { ...weapon };
              if (sch.replaceTalentId && currentDef.rarity !== 'exotic' && !currentDef.fixedTalentId) {
                nextWeapon.talentId = sch.replaceTalentId;
                nextWeapon.customTalentNameJa = undefined;
              }
              if (sch.replaceAttributes && sch.replaceAttributes.length > 0) {
                nextWeapon.attribute3 = { ...sch.replaceAttributes[0] };
              }
              onChange(nextWeapon);
            }}
          />

          {/* Expertise */}
          <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold tracking-wider text-slate-300 uppercase">
                {t('マイスター / 熟練度アップグレード (Weapon Expertise)', 'Weapon Expertise Upgrade')}
              </span>
              <span className="font-mono-num text-xs font-bold text-[#ff8c2a]">
                {t(
                  `Lv.${weapon.expertise} (武器ダメージ +${weapon.expertise}%)`,
                  `Lv.${weapon.expertise} (+${weapon.expertise}% Weapon Damage)`
                )}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={30}
              step={1}
              value={weapon.expertise}
              onChange={(e) => onChange({ ...weapon, expertise: Number(e.target.value) })}
              className="shd-slider w-full"
            />
          </div>
          </>
          )}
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
