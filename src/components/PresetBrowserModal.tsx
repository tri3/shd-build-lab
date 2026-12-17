'use client';

import React, { useMemo, useState } from 'react';
import {
  Check,
  Crosshair,
  Flame,
  LayoutGrid,
  Search,
  Shield,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import {
  PRESET_BUILDS,
  PRESET_CATEGORY_META,
  PRESET_CATEGORY_ORDER,
} from '@/data/presets';
import { SKILLS, SPECIALIZATIONS } from '@/data/skills';
import { WEAPONS } from '@/data/weapons';
import { calculateBuild, DEFAULT_SIM_CONFIG } from '@/lib/calculator';
import { useLanguage } from '@/lib/i18n';
import { DivisionBuild, PresetCategory } from '@/types/build';
import { PrototypeEmblem, SkillIcon, SpecializationIcon } from './icons/DivisionIcons';

interface Props {
  activeBuildId: string;
  onSelect: (preset: DivisionBuild) => void;
  onClose: () => void;
}

type FilterTab = 'all' | PresetCategory;

interface EnrichedPreset {
  preset: DivisionBuild;
  category: PresetCategory;
  redCores: number;
  blueCores: number;
  yellowCores: number;
  armorTotal: number;
  chc: number;
  chd: number;
  hsd: number;
  hazPro: number;
  pfe: number;
  protoCount: number;
  primaryWeaponName: string;
  primaryWeaponNameEn: string;
  specName: string;
  specNameEn: string;
  skillNames: string[];
  skillNamesEn: string[];
  searchHaystack: string;
}

export default function PresetBrowserModal({ activeBuildId, onSelect, onClose }: Props) {
  const { isEn, t, pick } = useLanguage();
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [query, setQuery] = useState('');

  const enrichedPresets = useMemo<EnrichedPreset[]>(() => {
    return PRESET_BUILDS.map((preset) => {
      const calc = calculateBuild(preset, DEFAULT_SIM_CONFIG);
      const category: PresetCategory = preset.presetCategory ?? 'red';
      const primaryWeapon = WEAPONS.find((w) => w.id === preset.weapons.primary.weaponId);
      const spec = SPECIALIZATIONS.find((s) => s.id === preset.specializationId);
      const skillObjs = preset.skills.map((sid) => SKILLS.find((s) => s.id === sid));

      const protoGearCount = Object.values(preset.gear).filter((g) => g.prototype?.enabled).length;
      const protoWepCount = Object.values(preset.weapons).filter((w) => w.prototype?.enabled).length;

      const haystack = [
        preset.name,
        preset.nameEn ?? '',
        preset.description,
        preset.descriptionEn ?? '',
        ...(preset.presetTags ?? []),
        primaryWeapon?.nameJa ?? '',
        primaryWeapon?.nameEn ?? '',
        spec?.nameJa ?? '',
        spec?.nameEn ?? '',
        ...skillObjs.map((s) => `${s?.variantJa ?? ''} ${s?.variantEn ?? ''}`),
      ]
        .join(' ')
        .toLowerCase();

      return {
        preset,
        category,
        redCores: calc.cores.red,
        blueCores: calc.cores.blue,
        yellowCores: calc.cores.yellow,
        armorTotal: Math.round(calc.totalArmor),
        chc: Math.round(calc.effectiveChc * 10) / 10,
        chd: Math.round((calc.stats.chd ?? 0) * 10) / 10,
        hsd: Math.round((calc.stats.hsd ?? 0) * 10) / 10,
        hazPro: Math.round(calc.stats.hazard_prot ?? 0),
        pfe: Math.round(calc.stats.pfe ?? 0),
        protoCount: protoGearCount + protoWepCount,
        primaryWeaponName: primaryWeapon?.nameJa ?? preset.weapons.primary.weaponId,
        primaryWeaponNameEn: primaryWeapon?.nameEn ?? preset.weapons.primary.weaponId,
        specName: spec?.nameJa ?? preset.specializationId,
        specNameEn: spec?.nameEn ?? preset.specializationId,
        skillNames: skillObjs.map((s) => s?.variantJa ?? ''),
        skillNamesEn: skillObjs.map((s) => s?.variantEn ?? ''),
        searchHaystack: haystack,
      };
    });
  }, []);

  const counts = useMemo(() => {
    const map: Record<FilterTab, number> = {
      all: enrichedPresets.length,
      red: 0,
      blue: 0,
      yellow: 0,
      fun: 0,
    };
    for (const item of enrichedPresets) {
      map[item.category] += 1;
    }
    return map;
  }, [enrichedPresets]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enrichedPresets.filter((item) => {
      if (activeTab !== 'all' && item.category !== activeTab) return false;
      if (!q) return true;
      return item.searchHaystack.includes(q);
    });
  }, [enrichedPresets, activeTab, query]);

  const formatArmorShort = (armor: number) => {
    if (armor >= 1_000_000) return `${(armor / 1_000_000).toFixed(2)}M`;
    return `${Math.round(armor / 1000)}K`;
  };

  const renderCategoryIcon = (cat: PresetCategory, className = 'h-3.5 w-3.5 shrink-0') => {
    if (cat === 'red') return <Crosshair className={className} />;
    if (cat === 'blue') return <Shield className={className} />;
    if (cat === 'yellow') return <Zap className={className} />;
    return <Sparkles className={className} />;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 backdrop-blur-sm sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-700/90 bg-[#0b101b] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-800 bg-slate-950/90 px-4 py-3.5 sm:px-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <LayoutGrid className="h-5 w-5 shrink-0 text-[#ff6b00]" />
              <h2 className="text-base font-black tracking-tight text-white sm:text-lg">
                {t(
                  `Y8S4 ビルドテンプレート集（全${PRESET_BUILDS.length}件）`,
                  `Y8S4 Build Template Library (${PRESET_BUILDS.length} Builds)`
                )}
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              {t(
                '赤（火力）・青（防御/耐性）・黄（スキル/ヒーラー）・1芸（特化面白ビルド）からワンクリックでエディタへ読み込みできます。',
                'Browse categorized Red (DPS), Blue (Tank/HazPro), Yellow (Skill/Healer), and One-Trick Specialty builds and load in one click.'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('閉じる', 'Close')}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-400 transition hover:border-slate-500 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Category Tabs + Search */}
        <div className="flex flex-col gap-2.5 border-b border-slate-800/90 bg-slate-950/60 px-4 py-3 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                activeTab === 'all'
                  ? 'border-[#ff6b00] bg-[#ff6b00] text-white shadow'
                  : 'border-slate-700 bg-slate-900/90 text-slate-300 hover:border-slate-500 hover:text-white'
              }`}
            >
              <Flame className="h-3.5 w-3.5 shrink-0" />
              <span>{t('すべて', 'All')}</span>
              <span className="rounded bg-black/25 px-1.5 py-0.2 text-[10px] font-mono">
                {counts.all}
              </span>
            </button>

            {PRESET_CATEGORY_ORDER.map((cat) => {
              const meta = PRESET_CATEGORY_META[cat];
              const isActive = activeTab === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveTab(cat)}
                  className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                    isActive
                      ? meta.activeTabClass
                      : 'border-slate-700 bg-slate-900/90 text-slate-300 hover:border-slate-500 hover:text-white'
                  }`}
                >
                  {renderCategoryIcon(cat)}
                  <span>{pick(meta.shortName, meta.shortNameEn)}</span>
                  <span className="rounded bg-black/25 px-1.5 py-0.2 text-[10px] font-mono">
                    {counts[cat]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(
                'キーワード検索（ハンター / 状態異常 / ヒーラー...）',
                'Search builds (Hunter, HazPro, Sniper, Healer...)'
              )}
              className="w-full rounded-lg border border-slate-700 bg-slate-900/95 py-1.5 pr-8 pl-8 text-xs text-slate-100 placeholder-slate-500 focus:border-[#ff6b00] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Category Subtitle Banner when filtered */}
        {activeTab !== 'all' && (
          <div className="border-b border-slate-800/80 bg-slate-900/50 px-4 py-2 text-xs text-slate-300 sm:px-5">
            <span className="font-bold text-white">
              {pick(PRESET_CATEGORY_META[activeTab].name, PRESET_CATEGORY_META[activeTab].nameEn)}
            </span>
            <span className="mx-2 text-slate-600">—</span>
            <span>
              {pick(
                PRESET_CATEGORY_META[activeTab].description,
                PRESET_CATEGORY_META[activeTab].descriptionEn
              )}
            </span>
          </div>
        )}

        {/* Preset Cards Grid */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-5">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 py-14 text-center">
              <Search className="mb-2 h-8 w-8 text-slate-600" />
              <div className="text-sm font-bold text-slate-300">
                {t('条件に一致するテンプレートが見つかりませんでした', 'No matching templates found')}
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('all');
                  setQuery('');
                }}
                className="mt-3 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-200 hover:border-[#ff6b00]"
              >
                {t('フィルターをリセット', 'Reset Filters')}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {filtered.map((item) => {
                const { preset, category } = item;
                const meta = PRESET_CATEGORY_META[category];
                const isSelected = preset.id === activeBuildId;
                const displayTitle = isEn && preset.nameEn ? preset.nameEn : preset.name;
                const displayDesc =
                  isEn && preset.descriptionEn ? preset.descriptionEn : preset.description;

                return (
                  <div
                    key={preset.id}
                    className={`group flex flex-col justify-between rounded-xl border p-3.5 transition ${
                      isSelected
                        ? 'border-[#ff6b00] bg-[#ff6b00]/8 ring-1 ring-[#ff6b00]/40'
                        : 'border-slate-800 bg-slate-900/75 hover:border-slate-600 hover:bg-slate-900'
                    }`}
                  >
                    <div>
                      {/* Top Row: Category Badge + Cores + Prototype */}
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded border px-2 py-0.5 text-[10px] font-bold ${meta.badgeClass}`}
                          >
                            {renderCategoryIcon(category, 'h-3 w-3 shrink-0')}
                            <span>{pick(meta.shortName, meta.shortNameEn)}</span>
                          </span>
                          {item.protoCount > 0 && (
                            <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded border border-violet-500/45 bg-violet-500/15 px-1.5 py-0.5 text-[10px] font-bold text-violet-200">
                              <PrototypeEmblem className="h-3 w-3 shrink-0" />
                              <span>
                                {t(`プロト×${item.protoCount}`, `Proto ×${item.protoCount}`)}
                              </span>
                            </span>
                          )}
                          {isSelected && (
                            <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded border border-emerald-500/45 bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                              <Check className="h-3 w-3 shrink-0" />
                              <span>{t('読み込み中', 'Active')}</span>
                            </span>
                          )}
                        </div>

                        {/* Core Split Pill */}
                        <div className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-slate-800 bg-slate-950/90 px-2 py-0.5 font-mono text-[11px] font-bold">
                          <span className="text-red-400">R{item.redCores}</span>
                          <span className="text-slate-700">/</span>
                          <span className="text-sky-400">B{item.blueCores}</span>
                          <span className="text-slate-700">/</span>
                          <span className="text-amber-300">Y{item.yellowCores}</span>
                        </div>
                      </div>

                      {/* Title & Description */}
                      <h3 className="text-sm leading-snug font-black text-white">
                        {displayTitle}
                      </h3>
                      <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-300">
                        {displayDesc}
                      </p>

                      {/* Key Metrics Strip */}
                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[10.5px]">
                        <span className="rounded border border-slate-800 bg-slate-950/80 px-2 py-0.5 text-slate-200">
                          {t('主武器:', 'Main:')}{' '}
                          <strong className="text-orange-300">
                            {pick(item.primaryWeaponName, item.primaryWeaponNameEn)}
                          </strong>
                        </span>
                        <span className="rounded border border-slate-800 bg-slate-950/80 px-2 py-0.5 font-mono text-sky-300">
                          ARM {formatArmorShort(item.armorTotal)}
                        </span>
                        {category === 'red' && (
                          <span className="rounded border border-slate-800 bg-slate-950/80 px-2 py-0.5 font-mono text-red-300">
                            CHC {item.chc}% / CHD {item.chd}%
                            {item.hsd >= 160 ? ` / HSD ${item.hsd}%` : ''}
                          </span>
                        )}
                        {category === 'blue' && (
                          <span className="rounded border border-slate-800 bg-slate-950/80 px-2 py-0.5 font-mono text-cyan-300">
                            {item.hazPro >= 50 ? `HazPro ${item.hazPro}%` : ''}
                            {item.hazPro >= 50 && item.pfe > 0 ? ' / ' : ''}
                            {item.pfe > 0 ? `PFE ${item.pfe}%` : ''}
                            {item.hazPro < 50 && item.pfe === 0
                              ? `CHC ${item.chc}% / CHD ${item.chd}%`
                              : ''}
                          </span>
                        )}
                        {category === 'yellow' && (
                          <span className="rounded border border-slate-800 bg-slate-950/80 px-2 py-0.5 font-mono text-amber-300">
                            Skill Tier {item.yellowCores}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Footer: Spec + Skills + Load Button */}
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-2.5">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                        <span
                          className="inline-flex items-center gap-1 rounded bg-slate-950/80 px-1.5 py-0.5 text-slate-300"
                          title={pick(item.specName, item.specNameEn)}
                        >
                          <SpecializationIcon
                            specId={preset.specializationId}
                            className="h-4 w-4 shrink-0"
                          />
                          <span className="max-w-[90px] truncate text-[10px]">
                            {pick(item.specName, item.specNameEn)}
                          </span>
                        </span>
                        {preset.skills.map((sid, idx) =>
                          sid && sid !== 'none' ? (
                            <span
                              key={`${preset.id}-sk-${idx}`}
                              className="inline-flex items-center gap-1 rounded bg-slate-950/80 px-1.5 py-0.5 text-slate-300"
                              title={pick(item.skillNames[idx] ?? '', item.skillNamesEn[idx] ?? '')}
                            >
                              <SkillIcon
                                familyEn={SKILLS.find((s) => s.id === sid)?.familyEn ?? ''}
                                skillId={sid}
                                className="h-4 w-4 shrink-0"
                              />
                              <span className="max-w-[100px] truncate text-[10px]">
                                {pick(item.skillNames[idx] ?? '', item.skillNamesEn[idx] ?? '')}
                              </span>
                            </span>
                          ) : null
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          onSelect(preset);
                          onClose();
                        }}
                        className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                          isSelected
                            ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                            : 'bg-[#ff6b00] text-white hover:bg-[#ff8529]'
                        }`}
                      >
                        <span>{isSelected ? t('再読み込み', 'Reload') : t('このビルドを読み込む', 'Load Build')}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
