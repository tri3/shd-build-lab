'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  ExternalLink,
  Flame,
  Image as ImageIcon,
  Layers,
  Shield,
  Sparkles,
  Zap,
} from 'lucide-react';
import { GEAR_SETS } from '@/data/gear';
import { formatStatValue, STAT_META, WEAPON_SLOT_META } from '@/data/stats';
import { BuildCalculationResult } from '@/lib/calculator';
import { useLanguage } from '@/lib/i18n';
import { CombatSimulationConfig, DivisionBuild, StatKey, WeaponSlot } from '@/types/build';
import {
  BrandEmblem,
  GearSetEmblem,
  PrototypeAugmentIcon,
  PrototypeEmblem,
} from './icons/DivisionIcons';

interface Props {
  build: DivisionBuild;
  calc: BuildCalculationResult;
  sim: CombatSimulationConfig;
  ogUrl: string;
  onChangeSim: (next: CombatSimulationConfig) => void;
  onUpdateMeta: (
    patch: Partial<
      Pick<DivisionBuild, 'description' | 'descriptionEn' | 'playstyle' | 'playstyleEn' | 'author'>
    >
  ) => void;
}

type TabKey = 'dps' | 'stats' | 'share';

export default function StatsPanel({
  build,
  calc,
  sim,
  ogUrl,
  onChangeSim,
  onUpdateMeta,
}: Props) {
  const { isEn, t, pick } = useLanguage();
  const [tab, setTab] = useState<TabKey>('dps');
  const descRef = useRef<HTMLTextAreaElement | null>(null);
  const playstyleRef = useRef<HTMLTextAreaElement | null>(null);

  const descriptionText = isEn && build.descriptionEn ? build.descriptionEn : build.description;
  const playstyleText = isEn ? build.playstyleEn ?? build.playstyle ?? '' : build.playstyle ?? '';

  useEffect(() => {
    if (tab !== 'share') return;
    const fitAll = () => {
      const fitHeight = (el: HTMLTextAreaElement | null, minPx: number) => {
        if (!el) return;
        el.style.height = 'auto';
        el.style.height = `${Math.max(minPx, el.scrollHeight + 4)}px`;
      };
      fitHeight(descRef.current, 140);
      fitHeight(playstyleRef.current, 180);
    };
    fitAll();
    window.addEventListener('resize', fitAll);
    return () => window.removeEventListener('resize', fitAll);
  }, [tab, descriptionText, playstyleText]);

  const strikerSet = calc.activeGearSets.find((g) => g.setId === 'striker' && g.has4pc);
  const hbSet = calc.activeGearSets.find((g) => g.setId === 'heartbreaker' && g.has4pc);
  const chestTalent = build.gear.chest.talentId;
  const bpTalent = build.gear.backpack.talentId;

  const offenseRows: { key: StatKey; custom?: string }[] = [
    { key: 'weapon_damage' },
    { key: 'ar_damage' },
    { key: 'smg_damage' },
    { key: 'shotgun_damage' },
    { key: 'lmg_damage' },
    { key: 'rifle_damage' },
    { key: 'mmr_damage' },
    { key: 'pistol_damage' },
    {
      key: 'chc',
      custom: t(`${calc.effectiveChc}% (素値 ${calc.rawChc}%)`, `${calc.effectiveChc}% (Raw ${calc.rawChc}%)`),
    },
    { key: 'chd' },
    { key: 'hsd' },
    { key: 'dtooc' },
    { key: 'dta' },
    { key: 'dth' },
    { key: 'weapon_handling' },
    { key: 'rate_of_fire' },
  ];

  const sr = calc.statusResistances;
  const extraStatusRows: { label: string; value: number; modBonus: number }[] = [
    { label: t('炎上耐性', 'Burn Resistance'), value: sr.burnRes, modBonus: calc.stats.burn_res },
    { label: t('ショック耐性', 'Shock Resistance'), value: sr.shockRes, modBonus: calc.stats.shock_res },
    { label: t('混乱耐性', 'Disorient Resistance'), value: sr.disorientRes, modBonus: calc.stats.disorient_res },
    { label: t('視覚奪取耐性', 'Blind/Deaf Resistance'), value: sr.blindDeafRes, modBonus: calc.stats.blind_deaf_res },
    { label: t('トラップ耐性', 'Ensnare Resistance'), value: sr.ensnareRes, modBonus: calc.stats.ensnare_res },
    { label: t('パルス耐性', 'Pulse Resistance'), value: sr.pulseRes, modBonus: calc.stats.pulse_res },
  ].filter((r) => r.modBonus > 0);

  const defenseRows: { label: string; value: string; immune?: boolean; subNote?: string }[] = [
    { label: t('トータルアーマー', 'Total Armor'), value: calc.totalArmor.toLocaleString() },
    { label: t('トータルHP', 'Total Health'), value: calc.totalHealth.toLocaleString() },
    { label: t('アーマー自動回復 / 秒', 'Armor Regeneration /s'), value: `${calc.armorRegenPerSec.toLocaleString()}/s` },
    {
      label: t('キル時アーマー回復', 'Armor on Kill'),
      value: `${calc.stats.armor_on_kill_pct.toFixed(0)}% (${calc.armorOnKillAmount.toLocaleString()})`,
    },
    {
      label: t('状態異常耐性 (合計)', 'Hazard Protection (Total)'),
      value: `${sr.hazardProt.toFixed(1)}%`,
      immune: sr.hazardProt >= 100,
    },
    {
      label: t('電波妨害耐性', 'Disrupt Resistance'),
      value: `${sr.disruptRes.toFixed(1)}%`,
      immune: sr.disruptRes >= 100,
      subNote:
        sr.disruptModBonus > 0
          ? t(
              `状態異常 ${sr.hazardProt.toFixed(0)}% + MOD ${sr.disruptModBonus.toFixed(0)}%`,
              `HazPro ${sr.hazardProt.toFixed(0)}% + Mod ${sr.disruptModBonus.toFixed(0)}%`
            )
          : undefined,
    },
    {
      label: t('出血耐性', 'Bleed Resistance'),
      value: `${sr.bleedRes.toFixed(1)}%`,
      immune: sr.bleedRes >= 100,
      subNote:
        sr.bleedModBonus > 0
          ? t(
              `状態異常 ${sr.hazardProt.toFixed(0)}% + MOD ${sr.bleedModBonus.toFixed(0)}%`,
              `HazPro ${sr.hazardProt.toFixed(0)}% + Mod ${sr.bleedModBonus.toFixed(0)}%`
            )
          : undefined,
    },
    ...extraStatusRows.map((r) => ({
      label: r.label,
      value: `${r.value.toFixed(1)}%`,
      immune: r.value >= 100,
      subNote: t(
        `状態異常 ${sr.hazardProt.toFixed(0)}% + MOD ${r.modBonus.toFixed(0)}%`,
        `HazPro ${sr.hazardProt.toFixed(0)}% + Mod ${r.modBonus.toFixed(0)}%`
      ),
    })),
    { label: t('爆薬耐性', 'Explosive Resistance'), value: `${calc.stats.explosive_res.toFixed(1)}%` },
    { label: t('エリート防御 (PFE)', 'Protection from Elites'), value: `${calc.stats.pfe.toFixed(1)}%` },
    { label: t('回復量増加', 'Incoming Repairs'), value: `${calc.stats.incoming_repairs.toFixed(1)}%` },
  ];

  const skillRows: { label: string; value: string }[] = [
    {
      label: t('スキルクラス (最大6)', 'Skill Tier (Max 6)'),
      value:
        calc.cores.rawSkillTier !== calc.cores.skillTier
          ? t(`Tier ${calc.cores.skillTier} (合計 ${calc.cores.rawSkillTier})`, `Tier ${calc.cores.skillTier} (Raw ${calc.cores.rawSkillTier})`)
          : `Tier ${calc.cores.skillTier}`,
    },
    { label: t('シールドクラス (青+黄)', 'Shield Tier (Blue + Yellow)'), value: `Tier ${calc.cores.shieldTier}` },
    { label: t('スキルダメージ', 'Skill Damage'), value: `+${calc.stats.skill_damage.toFixed(1)}%` },
    { label: t('スキルヘイスト', 'Skill Haste'), value: `+${calc.stats.skill_haste.toFixed(1)}%` },
    { label: t('スキル修復', 'Repair Skills'), value: `+${calc.stats.skill_repair.toFixed(1)}%` },
    { label: t('ステータス効果', 'Status Effects'), value: `+${calc.stats.status_effects.toFixed(1)}%` },
    { label: t('爆薬ダメージ', 'Explosive Damage'), value: `+${calc.stats.explosive_damage.toFixed(1)}%` },
    { label: t('スキル持続時間', 'Skill Duration'), value: `+${calc.stats.skill_duration.toFixed(1)}%` },
  ];

  return (
    <aside className="shd-panel flex flex-col overflow-hidden rounded-xl">
      {/* Tabs */}
      <div className="grid grid-cols-3 border-b border-slate-800 bg-[#0d1118]">
        {(
          [
            { key: 'dps', label: t('DPS試算', 'DPS Sim'), icon: Flame },
            { key: 'stats', label: t('ボーナス＆全ステ', 'All Stats'), icon: BarChart3 },
            { key: 'share', label: t('OGP・メモ', 'OGP / Notes'), icon: ImageIcon },
          ] as const
        ).map((tabItem) => {
          const Icon = tabItem.icon;
          const active = tab === tabItem.key;
          return (
            <button
              key={tabItem.key}
              onClick={() => setTab(tabItem.key)}
              className={`flex items-center justify-center gap-1.5 border-b-2 py-3 text-xs font-bold transition ${
                active
                  ? 'border-[#ff6b00] bg-[#ff6b00]/10 text-white'
                  : 'border-transparent text-slate-400 hover:bg-slate-900/60 hover:text-slate-200'
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${active ? 'text-[#ff6b00]' : ''}`} />
              {tabItem.label}
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      <div className="space-y-4 p-4">
        {/* CHC Overcap Warning */}
        {calc.chcOvercap > 0 && (
          <div className="flex items-start gap-2 rounded-lg border border-amber-500/50 bg-amber-500/10 p-2.5 text-xs text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <div>
              <strong>
                {t(`クリティカル率上限超過 (+${calc.chcOvercap}%)`, `CHC Overcap (+${calc.chcOvercap}%)`)}
              </strong>
              {t(
                `：上限60%を超えています（現在 ${calc.rawChc}%）。MODやサブ特性をクリティカルダメージへ回すと効率的です。`,
                `: Exceeds 60% cap (current ${calc.rawChc}%). Consider rolling excess CHC into Critical Hit Damage.`
              )}
            </div>
          </div>
        )}

        {tab === 'dps' && (
          <>
            {/* Weapon Selector for DPS */}
            <div className="grid grid-cols-3 gap-1.5 rounded-lg bg-slate-950/70 p-1">
              {(['primary', 'secondary', 'sidearm'] as WeaponSlot[]).map((slot) => (
                <button
                  key={slot}
                  onClick={() => onChangeSim({ ...sim, activeWeaponSlot: slot })}
                  className={`rounded-md py-1.5 text-[11px] font-bold transition ${
                    sim.activeWeaponSlot === slot
                      ? 'bg-[#ff6b00] text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {isEn
                    ? WEAPON_SLOT_META[slot].nameEn
                    : WEAPON_SLOT_META[slot].nameJa.replace('武器', '')}
                </button>
              ))}
            </div>

            {/* Hero DPS Readout */}
            <div className="rounded-xl border border-[#ff6b00]/35 bg-gradient-to-br from-[#ff6b00]/12 via-slate-950/90 to-slate-950 p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold text-white">
                    {pick(calc.dps.weaponNameJa, calc.dps.weaponNameEn)}
                  </div>
                  <div className="font-tactical text-[11px] text-slate-400">
                    {isEn ? calc.dps.weaponNameJa : calc.dps.weaponNameEn} • {calc.dps.effectiveRpm} RPM •{' '}
                    {calc.dps.effectiveMag}
                    {t('発', ' rds')} • {t('リロード', 'Reload')} {calc.dps.effectiveReload}s
                  </div>
                </div>
                <Activity className="h-5 w-5 shrink-0 text-[#ff6b00]" />
              </div>

              <div className="mt-3.5 grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-slate-800/90 bg-slate-950/80 p-3">
                  <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                    {t('瞬間火力 (Burst DPS)', 'Burst DPS')}
                  </div>
                  <div className="font-mono-num mt-1 text-xl font-bold text-[#ff8c2a]">
                    {(calc.dps.burstDps / 1_000_000).toFixed(2)}M
                  </div>
                  <div className="font-mono-num text-[10px] text-slate-500">
                    {calc.dps.burstDps.toLocaleString()} /s
                  </div>
                </div>
                <div className="rounded-lg border border-slate-800/90 bg-slate-950/80 p-3">
                  <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                    {t('継続火力 (Sustained)', 'Sustained DPS')}
                  </div>
                  <div className="font-mono-num mt-1 text-xl font-bold text-white">
                    {(calc.dps.sustainedDps / 1_000_000).toFixed(2)}M
                  </div>
                  <div className="font-mono-num text-[10px] text-slate-500">
                    {calc.dps.sustainedDps.toLocaleString()} /s
                  </div>
                </div>
              </div>

              {/* Per-shot Breakdown */}
              <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 border-t border-slate-800/80 pt-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">{t('通常胴撃ち', 'Body Shot')}</span>
                  <span className="font-mono-num font-semibold text-slate-200">
                    {calc.dps.bodyShot.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">{t('クリティカル', 'Crit Body')}</span>
                  <span className="font-mono-num font-semibold text-amber-300">
                    {calc.dps.critBodyShot.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">{t('ヘッドショット', 'Headshot')}</span>
                  <span className="font-mono-num font-semibold text-red-300">
                    {calc.dps.headshot.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">{t('クリHS', 'Crit Headshot')}</span>
                  <span className="font-mono-num font-semibold text-[#ff8c2a]">
                    {calc.dps.critHeadshot.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Multiplier Summary Pills */}
              <div className="font-mono-num mt-3 flex flex-wrap gap-1.5 border-t border-slate-800/80 pt-2.5 text-[10px]">
                <span className="rounded bg-slate-800/90 px-2 py-0.5 text-slate-300">
                  WD +{calc.dps.allWeaponDamagePct}%
                </span>
                <span className="rounded bg-slate-800/90 px-2 py-0.5 text-slate-300">
                  CHC {calc.dps.effectiveChcWithBuffs}%
                </span>
                <span className="rounded bg-slate-800/90 px-2 py-0.5 text-slate-300">
                  CHD {calc.dps.effectiveChdWithBuffs}%
                </span>
                {calc.dps.totalWeaponDamagePct > 0 && (
                  <span className="rounded bg-amber-500/20 px-2 py-0.5 text-amber-300">
                    TWD +{calc.dps.totalWeaponDamagePct}%
                  </span>
                )}
                {calc.dps.amplifiedMultiplier > 1 && (
                  <span className="rounded bg-[#ff6b00]/20 px-2 py-0.5 text-[#ff8c2a]">
                    {t('乗算', 'Amp')} ×{calc.dps.amplifiedMultiplier}
                  </span>
                )}
              </div>
            </div>

            {/* Combat Buff Simulator Controls */}
            <div className="space-y-3 rounded-lg border border-slate-800 bg-slate-950/60 p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-wider text-slate-300 uppercase">
                  {t('実戦バフ・ターゲット条件', 'Combat Buffs & Target Conditions')}
                </span>
                <Sparkles className="h-3.5 w-3.5 text-[#ff6b00]" />
              </div>

              {/* Target toggles */}
              <div className="flex flex-wrap gap-2">
                <label className="flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-800 bg-slate-900/70 px-2.5 py-1.5 text-xs text-slate-200">
                  <input
                    type="checkbox"
                    checked={sim.targetOutOfCover}
                    onChange={(e) =>
                      onChangeSim({ ...sim, targetOutOfCover: e.target.checked })
                    }
                    className="accent-[#ff6b00]"
                  />
                  {t('カバー外 (DTTOOC)', 'Target Out of Cover (DTTOOC)')}
                </label>
                <label className="flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-800 bg-slate-900/70 px-2.5 py-1.5 text-xs text-slate-200">
                  <input
                    type="checkbox"
                    checked={sim.targetHasArmor}
                    onChange={(e) =>
                      onChangeSim({ ...sim, targetHasArmor: e.target.checked })
                    }
                    className="accent-[#ff6b00]"
                  />
                  {t('アーマー有 (DTA)', 'Target Has Armor (DTA)')}
                </label>
              </div>

              {/* Headshot Rate */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">
                    {t('想定ヘッドショット率', 'Expected Headshot Rate')}
                  </span>
                  <span className="font-mono-num font-bold text-slate-200">
                    {sim.headshotRate}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={sim.headshotRate}
                  onChange={(e) =>
                    onChangeSim({ ...sim, headshotRate: Number(e.target.value) })
                  }
                  className="shd-slider w-full"
                />
              </div>

              {/* Conditional Buffs based on Equipped Gear */}
              {strikerSet && (
                <div className="space-y-1 border-t border-slate-800/80 pt-2.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-emerald-300">
                      {t(
                        `ストライカースタック (最大${strikerSet.hasChestTalent ? 200 : 100})`,
                        `Striker's Gamble Stacks (Max ${strikerSet.hasChestTalent ? 200 : 100})`
                      )}
                    </span>
                    <span className="font-mono-num font-bold text-emerald-200">
                      {Math.min(strikerSet.hasChestTalent ? 200 : 100, sim.strikerStacks)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={strikerSet.hasChestTalent ? 200 : 100}
                    step={10}
                    value={Math.min(strikerSet.hasChestTalent ? 200 : 100, sim.strikerStacks)}
                    onChange={(e) =>
                      onChangeSim({ ...sim, strikerStacks: Number(e.target.value) })
                    }
                    className="shd-slider w-full"
                  />
                </div>
              )}

              {hbSet && (
                <div className="space-y-1 border-t border-slate-800/80 pt-2.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-emerald-300">
                      {t(
                        `ハートブレイカースタック (最大${hbSet.hasChestTalent ? 100 : 50})`,
                        `Heartbreaker Stacks (Max ${hbSet.hasChestTalent ? 100 : 50})`
                      )}
                    </span>
                    <span className="font-mono-num font-bold text-emerald-200">
                      {Math.min(hbSet.hasChestTalent ? 100 : 50, sim.heartbreakerStacks)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={hbSet.hasChestTalent ? 100 : 50}
                    step={5}
                    value={Math.min(hbSet.hasChestTalent ? 100 : 50, sim.heartbreakerStacks)}
                    onChange={(e) =>
                      onChangeSim({ ...sim, heartbreakerStacks: Number(e.target.value) })
                    }
                    className="shd-slider w-full"
                  />
                </div>
              )}

              {(chestTalent === 'obliterate' || chestTalent === 'perfect_obliterate') && (
                <div className="space-y-1 border-t border-slate-800/80 pt-2.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-amber-300">
                      {chestTalent === 'perfect_obliterate'
                        ? t('パーフェクト・オブリテレイト (最大24)', 'Perfect Obliterate (Max 24)')
                        : t('オブリテレイト (最大20)', 'Obliterate (Max 20)')}
                    </span>
                    <span className="font-mono-num font-bold text-amber-200">
                      {Math.min(chestTalent === 'perfect_obliterate' ? 24 : 20, sim.obliterateStacks)}{' '}
                      (+{Math.min(chestTalent === 'perfect_obliterate' ? 24 : 20, sim.obliterateStacks)}% TWD)
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={chestTalent === 'perfect_obliterate' ? 24 : 20}
                    step={1}
                    value={Math.min(
                      chestTalent === 'perfect_obliterate' ? 24 : 20,
                      sim.obliterateStacks
                    )}
                    onChange={(e) =>
                      onChangeSim({ ...sim, obliterateStacks: Number(e.target.value) })
                    }
                    className="shd-slider w-full"
                  />
                </div>
              )}

              {calc.hasCoyoteMask && (
                <div className="space-y-1.5 border-t border-slate-800/80 pt-2.5">
                  <div className="text-xs font-semibold text-orange-300">
                    {t('コヨーテマスク交戦距離', "Coyote's Mask Engagement Distance")}
                  </div>
                  <div className="grid grid-cols-4 gap-1">
                    {(
                      [
                        { k: 'none', l: 'OFF' },
                        { k: 'close', l: '0-15m' },
                        { k: 'mid', l: '15-25m' },
                        { k: 'far', l: '25m+' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.k}
                        onClick={() => onChangeSim({ ...sim, coyoteRange: opt.k })}
                        className={`rounded border py-1 text-[11px] font-bold ${
                          sim.coyoteRange === opt.k
                            ? 'border-orange-500 bg-orange-500/20 text-orange-200'
                            : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
                        }`}
                      >
                        {opt.l}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {calc.hasMemento && (
                <div className="space-y-1 border-t border-slate-800/80 pt-2.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-orange-300">
                      {t('メメント長期スタック (最大30)', 'Memento Long-Term Stacks (Max 30)')}
                    </span>
                    <span className="font-mono-num font-bold text-orange-200">
                      {sim.mementoStacks} (+{sim.mementoStacks}% WD)
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={30}
                    step={5}
                    value={sim.mementoStacks}
                    onChange={(e) =>
                      onChangeSim({ ...sim, mementoStacks: Number(e.target.value) })
                    }
                    className="shd-slider w-full"
                  />
                </div>
              )}

              {(bpTalent === 'vigilance' ||
                bpTalent === 'perfect_vigilance' ||
                bpTalent === 'composure' ||
                chestTalent === 'glass_cannon' ||
                chestTalent === 'perfect_glass_cannon' ||
                chestTalent === 'spotter' ||
                chestTalent === 'perfect_spotter') && (
                <div className="flex flex-wrap gap-2 border-t border-slate-800/80 pt-2.5">
                  {(bpTalent === 'vigilance' ||
                    bpTalent === 'perfect_vigilance' ||
                    bpTalent === 'composure') && (
                    <label className="flex cursor-pointer items-center gap-1.5 text-xs text-slate-300">
                      <input
                        type="checkbox"
                        checked={sim.vigilanceActive}
                        onChange={(e) =>
                          onChangeSim({ ...sim, vigilanceActive: e.target.checked })
                        }
                        className="accent-[#ff6b00]"
                      />
                      {t('BPタレント有効', 'Backpack Talent Active')}
                    </label>
                  )}
                  {(chestTalent === 'glass_cannon' ||
                    chestTalent === 'perfect_glass_cannon') && (
                    <label className="flex cursor-pointer items-center gap-1.5 text-xs text-slate-300">
                      <input
                        type="checkbox"
                        checked={sim.glassCannonActive}
                        onChange={(e) =>
                          onChangeSim({ ...sim, glassCannonActive: e.target.checked })
                        }
                        className="accent-[#ff6b00]"
                      />
                      {t('グラスキャノン有効', 'Glass Cannon Active')}
                    </label>
                  )}
                  {(chestTalent === 'spotter' || chestTalent === 'perfect_spotter') && (
                    <label className="flex cursor-pointer items-center gap-1.5 text-xs text-slate-300">
                      <input
                        type="checkbox"
                        checked={sim.spotterActive}
                        onChange={(e) =>
                          onChangeSim({ ...sim, spotterActive: e.target.checked })
                        }
                        className="accent-[#ff6b00]"
                      />
                      {t('パルス/スポッター有効', 'Pulse / Spotter Active')}
                    </label>
                  )}
                </div>
              )}

              {calc.dps.activeBuffLabels.length > 0 && (
                <div className="flex flex-wrap gap-1 border-t border-slate-800/80 pt-2">
                  {(isEn ? calc.dps.activeBuffLabelsEn : calc.dps.activeBuffLabels).map((lbl, idx) => (
                    <span
                      key={idx}
                      className="rounded bg-[#ff6b00]/15 px-1.5 py-0.5 text-[10px] font-medium text-orange-200"
                    >
                      {lbl}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Active Set Bonuses Mini-Summary */}
            <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-950/60 p-3.5">
              <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                <span className="flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5 text-[#ff6b00]" />
                  {t('発動中のセット効果', 'Active Set & Brand Bonuses')}
                </span>
                {calc.hasNinjaBike && (
                  <span className="rounded bg-orange-500/20 px-1.5 py-0.5 text-[10px] text-orange-300">
                    {t('NinjaBike +1適用中', 'NinjaBike +1 Active')}
                  </span>
                )}
              </div>

              {calc.activeGearSets.map((gs) => {
                const def = GEAR_SETS.find((d) => d.id === gs.setId);
                return (
                  <div
                    key={gs.setId}
                    className="rounded-md border border-emerald-500/35 bg-emerald-500/10 p-2 text-xs"
                  >
                    <div className="flex items-center justify-between font-bold text-emerald-300">
                      <span className="flex items-center gap-1.5">
                        <GearSetEmblem setId={gs.setId} className="h-5 w-5 shrink-0 text-emerald-400" />
                        {pick(gs.nameJa, gs.nameEn)}
                      </span>
                      <span className="font-mono-num">
                        {gs.effectiveCount}/4
                        {gs.boostedByNinja && (
                          <span className="ml-1 text-[10px] text-orange-300">(+1)</span>
                        )}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap gap-1 text-[10px] text-emerald-100/90">
                      {gs.has2pc && def && (
                        <span className="rounded bg-emerald-950/80 px-1.5 py-0.5">
                          2pc: {pick(STAT_META[def.bonus2pc.stat].nameJa, STAT_META[def.bonus2pc.stat].nameEn)} +
                          {formatStatValue(def.bonus2pc.stat, def.bonus2pc.value)}
                        </span>
                      )}
                      {gs.has3pc && def && (
                        <span className="rounded bg-emerald-950/80 px-1.5 py-0.5">
                          3pc: {pick(STAT_META[def.bonus3pc.stat].nameJa, STAT_META[def.bonus3pc.stat].nameEn)} +
                          {formatStatValue(def.bonus3pc.stat, def.bonus3pc.value)}
                        </span>
                      )}
                      {gs.has4pc && def && (
                        <span className="rounded bg-emerald-600/30 px-1.5 py-0.5 font-bold text-emerald-200">
                          4pc: {pick(def.bonus4pcNameJa, def.bonus4pcNameEn)}
                          {t('発動', ' Active')}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}

              {calc.activeBrands.map((br) => (
                <div
                  key={br.brandId}
                  className="rounded-md border border-amber-500/30 bg-amber-500/5 p-2 text-xs"
                >
                  <div className="flex items-center justify-between font-bold text-amber-200">
                    <span className="flex items-center gap-1.5">
                      <BrandEmblem brandId={br.brandId} className="h-5 w-5 shrink-0 text-amber-300" />
                      {pick(br.nameJa, br.nameEn)}
                    </span>
                    <span className="font-mono-num">
                      {br.effectiveCount}/3
                      {br.boostedByNinja && (
                        <span className="ml-1 text-[10px] text-orange-300">(+1)</span>
                      )}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-1 text-[10px] text-slate-300">
                    {br.activeBonuses.map((bn, idx) => (
                      <span key={idx} className="rounded bg-slate-900/90 px-1.5 py-0.5">
                        {idx + 1}pc: {pick(STAT_META[bn.stat].nameJa, STAT_META[bn.stat].nameEn)} +
                        {formatStatValue(bn.stat, bn.value)}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Active Prototype Augments & Schematics Summary */}
            {calc.activePrototypeAugments.length > 0 && (
              <div className="space-y-2 rounded-lg border border-fuchsia-500/40 bg-fuchsia-950/20 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs font-bold text-fuchsia-200">
                  <span className="flex items-center gap-1.5">
                    <PrototypeEmblem className="h-4 w-4 text-fuchsia-400" />
                    {t('発動中のプロトタイプ・オーグメント', 'Active Prototype Augments')}
                  </span>
                  <div className="flex items-center gap-1">
                    {calc.augmentEfficiencyPct > 0 && (
                      <span className="font-mono-num rounded bg-purple-500/25 px-1.5 py-0.5 text-[10px] text-purple-200">
                        {t('効率', 'Eff.')} +{calc.augmentEfficiencyPct}%
                      </span>
                    )}
                    <span className="font-mono-num rounded bg-fuchsia-500/20 px-1.5 py-0.5 text-[10px] text-fuchsia-200">
                      {t(`${calc.prototypeCount}装備`, `${calc.prototypeCount} pcs`)}
                    </span>
                  </div>
                </div>
                {calc.activePrototypeAugments.map((aug) => (
                  <div
                    key={aug.augmentId}
                    className="flex items-start gap-2.5 rounded-md border border-fuchsia-500/30 bg-slate-950/75 p-2 text-xs"
                  >
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-fuchsia-500/40 bg-fuchsia-500/15 text-fuchsia-300">
                      <PrototypeAugmentIcon augmentId={aug.augmentId} className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between font-bold text-fuchsia-200">
                        <span>
                          {pick(aug.nameJa, aug.nameEn)}{' '}
                          <span className="font-tactical text-[10px] font-normal text-slate-400">
                            ({isEn ? aug.nameJa : aug.nameEn}) ×{aug.count}
                          </span>
                        </span>
                        <span className="font-mono-num text-fuchsia-300">
                          +{aug.totalValue}
                          {aug.unit}
                        </span>
                      </div>
                      <div className="mt-0.5 text-[10px] text-slate-400">
                        {pick(aug.summaryJa, aug.summaryEn)}
                      </div>
                    </div>
                  </div>
                ))}

                {calc.activePrototypeSchematics.length > 0 && (
                  <div className="space-y-1 border-t border-fuchsia-500/25 pt-2">
                    <div className="text-[10px] font-bold tracking-wider text-purple-300 uppercase">
                      {t(
                        `装着中のスケマティック (${calc.activePrototypeSchematics.length})`,
                        `Equipped Schematics (${calc.activePrototypeSchematics.length})`
                      )}
                    </div>
                    {calc.activePrototypeSchematics.map((sch, idx) => (
                      <div
                        key={`${sch.schematicId}-${idx}`}
                        className="rounded border border-purple-500/25 bg-slate-950/70 px-2 py-1.5 text-[10px]"
                      >
                        <div className="flex items-center justify-between gap-1 font-bold text-purple-200">
                          <span>◆ {pick(sch.nameJa, sch.nameEn)}</span>
                          <span className="rounded bg-slate-900 px-1 py-0.5 text-[9px] text-slate-400">
                            {pick(sch.slotLabelJa, sch.slotLabelEn)}
                          </span>
                        </div>
                        <div className="mt-0.5 line-clamp-1 text-slate-400">
                          {pick(sch.effectJa, sch.effectEn)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {tab === 'stats' && (
          <div className="space-y-4">
            {/* Offense */}
            <div className="rounded-lg border border-red-500/25 bg-slate-950/60 p-3.5">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-red-400">
                <Flame className="h-3.5 w-3.5" />
                {t('オフェンス (Offense)', 'Offense')}
              </div>
              {/* CHC Bar */}
              <div className="mb-2.5">
                <div className="mb-1 flex justify-between text-[11px]">
                  <span className="text-slate-400">
                    {t('クリティカル率 (上限60%)', 'Critical Hit Chance (Cap 60%)')}
                  </span>
                  <span className="font-mono-num font-bold text-white">
                    {calc.effectiveChc}% / 60%
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full ${
                      calc.chcOvercap > 0 ? 'bg-amber-400' : 'bg-red-500'
                    }`}
                    style={{ width: `${Math.min(100, (calc.effectiveChc / 60) * 100)}%` }}
                  />
                </div>
              </div>
              <div className="divide-y divide-slate-800/70 text-xs">
                {offenseRows
                  .filter((r) => r.custom || Math.abs(calc.stats[r.key]) > 0)
                  .map((r) => (
                    <div key={r.key} className="flex items-center justify-between py-1.5">
                      <span className="text-slate-300">
                        {pick(STAT_META[r.key].nameJa, STAT_META[r.key].nameEn)}
                      </span>
                      <span className="font-mono-num font-semibold text-white">
                        {r.custom ?? formatStatValue(r.key, calc.stats[r.key])}
                      </span>
                    </div>
                  ))}
              </div>
            </div>

            {/* Defense */}
            <div className="rounded-lg border border-sky-500/25 bg-slate-950/60 p-3.5">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-sky-400">
                <Shield className="h-3.5 w-3.5" />
                {t('ディフェンス (Defense)', 'Defense')}
              </div>
              <div className="divide-y divide-slate-800/70 text-xs">
                {defenseRows.map((row) => (
                  <div key={row.label} className="flex items-center justify-between gap-2 py-1.5">
                    <div className="min-w-0">
                      <span className="text-slate-300">{row.label}</span>
                      {row.subNote && (
                        <span className="ml-1.5 text-[10px] text-slate-500">({row.subNote})</span>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      {row.immune && (
                        <span className="rounded border border-emerald-500/45 bg-emerald-500/15 px-1.5 py-0.2 text-[9.5px] font-bold text-emerald-300">
                          {t('完全無効', 'IMMUNE')}
                        </span>
                      )}
                      <span className="font-mono-num font-semibold text-white">{row.value}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Hazard Protection Total Breakdown */}
              <div className="mt-2.5 rounded-md border border-sky-500/20 bg-slate-900/75 p-2.5">
                <div className="mb-1.5 flex items-center justify-between text-[11px] font-bold text-sky-300">
                  <span>{t('状態異常耐性 合計内訳', 'Hazard Protection Breakdown')}</span>
                  <span className="font-mono-num text-white">
                    {t(`計 ${sr.hazardProt.toFixed(1)}%`, `Total ${sr.hazardProt.toFixed(1)}%`)}
                  </span>
                </div>
                {sr.hazardBreakdown.length > 0 ? (
                  <div className="space-y-1 text-[10.5px]">
                    {sr.hazardBreakdown.map((item, i) => (
                      <div
                        key={`${item.sourceEn}-${i}`}
                        className="flex items-center justify-between text-slate-300"
                      >
                        <span className="truncate pr-2">{pick(item.sourceJa, item.sourceEn)}</span>
                        <span className="font-mono-num shrink-0 font-semibold text-sky-200">
                          +{item.value.toFixed(1)}%
                        </span>
                      </div>
                    ))}
                    {sr.disruptModBonus > 0 && (
                      <div className="flex items-center justify-between border-t border-slate-800 pt-1 text-cyan-300">
                        <span>{t('+ 電波妨害耐性MOD', '+ Disrupt Resistance Mods')}</span>
                        <span className="font-mono-num shrink-0 font-semibold">
                          +{sr.disruptModBonus.toFixed(1)}% → {sr.disruptRes.toFixed(1)}%
                        </span>
                      </div>
                    )}
                    {sr.bleedModBonus > 0 && (
                      <div className="flex items-center justify-between border-t border-slate-800 pt-1 text-rose-300">
                        <span>{t('+ 出血耐性MOD', '+ Bleed Resistance Mods')}</span>
                        <span className="font-mono-num shrink-0 font-semibold">
                          +{sr.bleedModBonus.toFixed(1)}% → {sr.bleedRes.toFixed(1)}%
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-[10.5px] text-slate-500">
                    {t('状態異常耐性ボーナスなし (0%)', 'No Hazard Protection bonuses (0%)')}
                  </div>
                )}
              </div>
            </div>

            {/* Skill & Utility */}
            <div className="rounded-lg border border-amber-500/25 bg-slate-950/60 p-3.5">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-amber-400">
                <Zap className="h-3.5 w-3.5" />
                {t('スキル＆ユーティリティ (Skill)', 'Skill & Utility')}
              </div>
              <div className="divide-y divide-slate-800/70 text-xs">
                {skillRows.map((row) => (
                  <div key={row.label} className="flex items-center justify-between py-1.5">
                    <span className="text-slate-300">{row.label}</span>
                    <span className="font-mono-num font-semibold text-white">{row.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'share' && (
          <div className="space-y-5">
            <div className="space-y-2.5 rounded-lg border border-slate-800 bg-slate-950/60 p-4">
              <label className="text-xs font-bold text-slate-300">
                {t('作成者名 (Agent Name)', 'Agent Name')}
              </label>
              <input
                type="text"
                value={build.author}
                onChange={(e) => onUpdateMeta({ author: e.target.value })}
                placeholder={t('Agent名...', 'Agent name...')}
                className="w-full rounded border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-[#ff6b00] focus:outline-none"
              />
              <label className="block pt-1 text-xs font-bold text-slate-300">
                {t('ビルド解説・運用メモ', 'Build Overview & Notes')}
              </label>
              <textarea
                ref={descRef}
                rows={6}
                value={descriptionText}
                onChange={(e) =>
                  onUpdateMeta(
                    isEn
                      ? { descriptionEn: e.target.value }
                      : { description: e.target.value }
                  )
                }
                placeholder={t(
                  'ビルド構成の意図・入れ替え候補・おすすめのコンテンツなどを記入...',
                  'Write build overview, swap options, recommended content...'
                )}
                className="min-h-[140px] w-full resize-none overflow-hidden rounded border border-slate-700 bg-slate-950 p-3 text-xs leading-relaxed text-slate-200 focus:border-[#ff6b00] focus:outline-none"
              />

              <label className="block pt-1.5 text-xs font-bold text-orange-300">
                {t('ビルドでの立ち回り', 'Combat Playstyle & Rotation')}
              </label>
              <textarea
                ref={playstyleRef}
                rows={8}
                value={playstyleText}
                onChange={(e) =>
                  onUpdateMeta(
                    isEn
                      ? { playstyleEn: e.target.value }
                      : { playstyle: e.target.value }
                  )
                }
                placeholder={t(
                  '開幕の動き・バフ維持の手順・スキル回し・立ち位置や注意点などを記入...',
                  'Write opener, buff upkeep, skill rotation, positioning tips...'
                )}
                className="min-h-[180px] w-full resize-none overflow-hidden rounded border border-orange-500/35 bg-slate-950 p-3 text-xs leading-relaxed text-slate-200 focus:border-[#ff6b00] focus:outline-none"
              />
            </div>

            {/* Live Dynamic OGP Card Preview */}
            <div className="space-y-2.5 rounded-lg border border-slate-800 bg-slate-950/60 p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200">
                  {t('SNS自動OGPビルドカード (Next.js /api/og)', 'Dynamic OGP Build Card (/api/og)')}
                </span>
                <a
                  href={ogUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-[11px] font-bold text-[#ff8c2a] hover:underline"
                >
                  {t('画像を開く', 'Open Image')}
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <p className="text-[11px] text-slate-400">
                {t(
                  '共有URLをX（Twitter）やDiscordに貼ると、このビルドカード画像が自動でプレビュー表示されます。右クリックや「画像を開く」からPNG保存も可能です。',
                  'Pasting the Share URL on X (Twitter) or Discord automatically previews this build card image. You can also save it as PNG via "Open Image".'
                )}
              </p>
              <div className="overflow-hidden rounded-lg border border-slate-700 bg-black">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ogUrl}
                  alt="Division 2 Build OGP Preview"
                  className="aspect-[1200/630] w-full object-cover"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
