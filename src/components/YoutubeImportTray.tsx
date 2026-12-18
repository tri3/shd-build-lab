'use client';

import React, { useState } from 'react';
import {
  Ban,
  Check,
  ChevronDown,
  ChevronUp,
  GripVertical,
  Layers,
  PanelBottom,
  PanelRight,
  PanelTop,
  Plus,
  X,
  Youtube,
} from 'lucide-react';
import { getSchematicById } from '@/data/schematics';
import { getDefaultGrenadeForSpec, GRENADES, SKILLS, SPECIALIZATIONS } from '@/data/skills';
import {
  CORE_META,
  formatStatValue,
  GEAR_SLOT_META,
  GEAR_SLOTS_ORDER,
  STAT_META,
  WEAPON_SLOT_META,
} from '@/data/stats';
import { WEAPON_TALENTS, WEAPONS } from '@/data/weapons';
import { getGearDisplayName } from '@/lib/calculator';
import { useLanguage } from '@/lib/i18n';
import type { YoutubeImportResult } from '@/lib/youtubeImporter';
import { EquippedGear, EquippedWeapon, GearSlot, WeaponSlot } from '@/types/build';
import {
  GearItemEmblem,
  GrenadeIcon,
  PrototypeEmblem,
  SkillIcon,
  SpecializationIcon,
  WeaponCategoryIcon,
} from './icons/DivisionIcons';

export type YoutubeDragPayload =
  | {
      kind: 'weapon';
      sourceSlot: WeaponSlot;
      weapon: EquippedWeapon;
      isPistol: boolean;
      isExotic: boolean;
      labelJa: string;
    }
  | {
      kind: 'gear';
      sourceSlot: GearSlot;
      gear: EquippedGear;
      fixedSlotOnly: boolean;
      isExotic: boolean;
      labelJa: string;
    }
  | {
      kind: 'spec';
      specId: string;
      labelJa: string;
    }
  | {
      kind: 'grenade';
      grenadeId: string;
      labelJa: string;
    }
  | {
      kind: 'skill';
      sourceIndex: 0 | 1;
      skillId: string;
      labelJa: string;
    };

export const YT_DRAG_MIME = 'application/x-shd-youtube-part';

interface Props {
  result: YoutubeImportResult;
  appliedKeys: Set<string>;
  onDragStartPart: (payload: YoutubeDragPayload) => void;
  onDragEndPart: () => void;
  onQuickApplyPart: (payload: YoutubeDragPayload) => void;
  onApplyAll: () => void;
  onClose: () => void;
}

export default function YoutubeImportTray({
  result,
  appliedKeys,
  onDragStartPart,
  onDragEndPart,
  onQuickApplyPart,
  onApplyAll,
  onClose,
}: Props) {
  const { t, pick } = useLanguage();
  const [collapsed, setCollapsed] = useState(false);
  const [dockMode, setDockMode] = useState<'right' | 'bottom' | 'inline'>('right');

  const importedBuild = result.build;
  const spec = SPECIALIZATIONS.find((s) => s.id === importedBuild.specializationId);
  const grenade = GRENADES.find(
    (g) =>
      g.id ===
      (importedBuild.grenadeId ?? getDefaultGrenadeForSpec(importedBuild.specializationId))
  );

  const startDrag = (e: React.DragEvent, payload: YoutubeDragPayload) => {
    e.dataTransfer.effectAllowed = 'copy';
    try {
      e.dataTransfer.setData(YT_DRAG_MIME, JSON.stringify(payload));
      e.dataTransfer.setData('text/plain', payload.labelJa);
    } catch {
      // Ignore if browser restricts custom MIME
    }
    onDragStartPart(payload);
  };

  const isRightDock = dockMode === 'right';
  const isBottomDock = dockMode === 'bottom';

  const containerClass = isRightDock
    ? `fixed right-3 top-[68px] z-40 flex w-[min(365px,calc(100vw-24px))] flex-col overflow-hidden rounded-xl border border-cyan-400/60 bg-gradient-to-br from-[#0d1626]/95 via-[#0b101a]/95 to-[#16101c]/95 shadow-[0_12px_40px_rgba(0,0,0,0.65),0_0_24px_rgba(34,211,238,0.18)] backdrop-blur-md ${
        collapsed ? '' : 'max-h-[calc(100vh-84px)]'
      }`
    : isBottomDock
    ? `fixed inset-x-3 bottom-3 z-40 mx-auto flex max-w-[1280px] flex-col overflow-hidden rounded-xl border border-cyan-400/60 bg-gradient-to-br from-[#0d1626]/95 via-[#0b101a]/95 to-[#16101c]/95 shadow-[0_-8px_36px_rgba(0,0,0,0.65),0_0_24px_rgba(34,211,238,0.18)] backdrop-blur-md ${
        collapsed ? '' : 'max-h-[44vh]'
      }`
    : 'overflow-hidden rounded-xl border border-cyan-500/50 bg-gradient-to-br from-[#0e1726]/95 via-[#0c111b]/95 to-[#16111c]/95 shadow-[0_0_24px_rgba(34,211,238,0.12)]';

  const bodyClass = isRightDock || isBottomDock
    ? 'flex-1 space-y-3 overflow-y-auto p-3'
    : 'space-y-3 p-3.5';

  const weaponsGridClass = isRightDock
    ? 'grid grid-cols-1 gap-1.5'
    : 'grid grid-cols-1 gap-2 sm:grid-cols-3';

  const gearGridClass = isRightDock
    ? 'grid grid-cols-1 gap-1.5'
    : 'grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3';

  return (
    <section className={containerClass}>
      {/* Tray Header */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-cyan-500/25 bg-slate-950/80 px-3 py-2">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-red-500/45 bg-red-500/15 text-red-400">
            <Youtube className="h-3.5 w-3.5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-tactical text-[10px] font-bold tracking-widest text-cyan-300 uppercase">
                IMPORT TRAY // D&amp;D
              </span>
              <span className="rounded bg-cyan-500/20 px-1.5 py-0.5 text-[10px] font-bold text-cyan-200">
                {isRightDock
                  ? t('左の装備へドラッグ', 'Drag onto Loadout')
                  : t('装備カードへドラッグ＆ドロップ', 'Drag & Drop onto Loadout')}
              </span>
            </div>
            <div className="truncate text-xs font-bold text-white" title={result.video.title}>
              {result.video.title}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {/* Dock position switcher */}
          <div
            className="flex items-center rounded-md border border-slate-700/90 bg-slate-900/90 p-0.5"
            title={t('トレイの配置を切り替え（右追従 / 下追従 / 上部固定）', 'Switch tray dock position (Right / Bottom / Top)')}
          >
            <button
              type="button"
              onClick={() => {
                setDockMode('right');
                setCollapsed(false);
              }}
              className={`rounded p-1 transition ${
                isRightDock ? 'bg-cyan-500/25 text-cyan-200' : 'text-slate-400 hover:text-white'
              }`}
              title={t('右端に追従表示（おすすめ）', 'Float on Right (Follows Scroll)')}
              aria-label={t('右端に追従表示', 'Dock Right')}
            >
              <PanelRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setDockMode('bottom');
                setCollapsed(false);
              }}
              className={`rounded p-1 transition ${
                isBottomDock ? 'bg-cyan-500/25 text-cyan-200' : 'text-slate-400 hover:text-white'
              }`}
              title={t('画面下に追従表示', 'Float on Bottom (Follows Scroll)')}
              aria-label={t('画面下に追従表示', 'Dock Bottom')}
            >
              <PanelBottom className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setDockMode('inline');
                setCollapsed(false);
              }}
              className={`rounded p-1 transition ${
                dockMode === 'inline' ? 'bg-cyan-500/25 text-cyan-200' : 'text-slate-400 hover:text-white'
              }`}
              title={t('一覧の上部に固定表示', 'Inline at Top')}
              aria-label={t('一覧の上部に固定表示', 'Dock Top Inline')}
            >
              <PanelTop className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onApplyAll}
            className="flex items-center gap-1 rounded-md bg-[#ff6b00] px-2 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#ff8528]"
          >
            <Layers className="h-3.5 w-3.5" />
            {t('一括反映', 'Apply All')}
          </button>
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            className="rounded-md border border-slate-700 bg-slate-900 p-1.5 text-slate-300 hover:border-cyan-400 hover:text-white"
            aria-label={collapsed ? t('トレイを展開', 'Expand Tray') : t('トレイを折りたたむ', 'Collapse Tray')}
            title={collapsed ? t('展開', 'Expand') : t('折りたたむ', 'Collapse')}
          >
            {collapsed ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-700 bg-slate-900 p-1.5 text-slate-400 hover:border-red-400 hover:text-red-300"
            aria-label={t('取り込みトレイを閉じる', 'Close Import Tray')}
            title={t('トレイを閉じる', 'Close Tray')}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {!collapsed && (
        <div className={bodyClass}>
          <p className="text-[11px] text-slate-400">
            {t(
              'スクロールしても追従します。カードをつかんで装備枠へドロップ、または右上の + で即反映できます（ブランド／ギアセットは別部位へも流用可）。',
              'Follows your scroll. Drag any card onto a slot or click + to apply directly (Brands & Gear Sets can be dropped onto any slot).'
            )}
          </p>

          {/* Row A: Spec / Grenade / Skills (compact draggable pills) */}
          <div className="flex flex-wrap gap-1.5">
            {spec && (() => {
              const key = `spec:${spec.id}`;
              const applied = appliedKeys.has(key);
              const payload: YoutubeDragPayload = {
                kind: 'spec',
                specId: spec.id,
                labelJa: spec.nameJa,
              };
              return (
                <div
                  draggable
                  onDragStart={(e) => startDrag(e, payload)}
                  onDragEnd={onDragEndPart}
                  className={`flex cursor-grab items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] transition active:cursor-grabbing ${
                    applied
                      ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-200'
                      : 'border-[#ff6b00]/40 bg-[#ff6b00]/10 text-orange-100 hover:border-[#ff6b00]'
                  }`}
                >
                  <GripVertical className="h-3 w-3 shrink-0 text-slate-400" />
                  <SpecializationIcon specId={spec.id} className="h-4 w-4 shrink-0 text-[#ff8c2a]" />
                  <span className="font-bold">{pick(spec.nameJa, spec.nameEn)}</span>
                  {applied ? (
                    <Check className="h-3 w-3 text-emerald-400" />
                  ) : (
                    <button
                      type="button"
                      onClick={() => onQuickApplyPart(payload)}
                      className="rounded bg-slate-900/80 p-0.5 text-cyan-300 hover:bg-cyan-500/20"
                      title={t('そのまま反映', 'Apply Directly')}
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  )}
                </div>
              );
            })()}

            {grenade && (() => {
              const key = `grenade:${grenade.id}`;
              const applied = appliedKeys.has(key);
              const payload: YoutubeDragPayload = {
                kind: 'grenade',
                grenadeId: grenade.id,
                labelJa: grenade.nameJa,
              };
              return (
                <div
                  draggable
                  onDragStart={(e) => startDrag(e, payload)}
                  onDragEnd={onDragEndPart}
                  className={`flex cursor-grab items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] transition active:cursor-grabbing ${
                    applied
                      ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-200'
                      : 'border-orange-500/35 bg-slate-900/80 text-slate-200 hover:border-orange-400'
                  }`}
                >
                  <GripVertical className="h-3 w-3 shrink-0 text-slate-400" />
                  <GrenadeIcon grenadeId={grenade.id} className="h-4 w-4 shrink-0 text-orange-300" />
                  <span className="font-bold">{pick(grenade.nameJa, grenade.nameEn)}</span>
                  {applied ? (
                    <Check className="h-3 w-3 text-emerald-400" />
                  ) : (
                    <button
                      type="button"
                      onClick={() => onQuickApplyPart(payload)}
                      className="rounded bg-slate-950/80 p-0.5 text-cyan-300 hover:bg-cyan-500/20"
                      title={t('そのまま反映', 'Apply Directly')}
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  )}
                </div>
              );
            })()}

            {importedBuild.skills.map((sid, idx) => {
              if (!sid) return null;
              const sk = SKILLS.find((s) => s.id === sid);
              if (!sk) return null;
              const sourceIndex = idx as 0 | 1;
              const key = `skill:${sourceIndex}:${sk.id}`;
              const applied = appliedKeys.has(key);
              const payload: YoutubeDragPayload = {
                kind: 'skill',
                sourceIndex,
                skillId: sk.id,
                labelJa: sk.variantJa,
              };
              return (
                <div
                  key={key}
                  draggable
                  onDragStart={(e) => startDrag(e, payload)}
                  onDragEnd={onDragEndPart}
                  className={`flex cursor-grab items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] transition active:cursor-grabbing ${
                    applied
                      ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-200'
                      : 'border-amber-500/35 bg-slate-900/80 text-amber-100 hover:border-amber-400'
                  }`}
                >
                  <GripVertical className="h-3 w-3 shrink-0 text-slate-400" />
                  <SkillIcon familyEn={sk.familyEn} skillId={sk.id} className="h-4 w-4 shrink-0 text-amber-300" />
                  <span className="font-bold">{pick(sk.variantJa, sk.variantEn)}</span>
                  {applied ? (
                    <Check className="h-3 w-3 text-emerald-400" />
                  ) : (
                    <button
                      type="button"
                      onClick={() => onQuickApplyPart(payload)}
                      className="rounded bg-slate-950/80 p-0.5 text-cyan-300 hover:bg-cyan-500/20"
                      title={t(`スキル ${idx + 1} に反映`, `Apply to Skill ${idx + 1}`)}
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Row B: Draggable Weapons (3 Slots) */}
          <div className="space-y-1.5">
            <div className="font-tactical text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              {t('武器パーツ（ドラッグして下の武器枠へドロップ）', 'WEAPONS (Drag onto Weapon Slots)')}
            </div>
            <div className={weaponsGridClass}>
              {(['primary', 'secondary', 'sidearm'] as WeaponSlot[]).map((wSlot) => {
                const eq = importedBuild.weapons[wSlot];
                const wDef = eq.weaponId ? WEAPONS.find((w) => w.id === eq.weaponId) : undefined;
                if (!wDef && !eq.customNameJa) {
                  return (
                    <div
                      key={wSlot}
                      className="flex items-center gap-2 rounded-lg border border-dashed border-slate-800 bg-slate-950/40 p-2 text-[11px] text-slate-500"
                    >
                      <Ban className="h-4 w-4 shrink-0 text-slate-600" />
                      <div className="min-w-0">
                        <div className="text-[10px]">{pick(WEAPON_SLOT_META[wSlot].nameJa, WEAPON_SLOT_META[wSlot].nameEn)}</div>
                        <div>{t('動画未確認（未選択）', 'Not Detected (Empty)')}</div>
                      </div>
                    </div>
                  );
                }

                const resolvedDef = wDef || WEAPONS[0];
                const labelJa = eq.customNameJa || pick(resolvedDef.nameJa, resolvedDef.nameEn);
                const isPistol = resolvedDef.category === 'pistol' || wSlot === 'sidearm';
                const isExotic = !eq.customNameJa && resolvedDef.rarity === 'exotic';
                const wtObj = WEAPON_TALENTS.find(
                  (tl) =>
                    tl.id ===
                    ((!eq.customNameJa && resolvedDef.fixedTalentId) || eq.talentId)
                );
                const talent =
                  eq.customTalentNameJa ||
                  (isExotic
                    ? pick(resolvedDef.exoticTalentNameJa || '', resolvedDef.exoticTalentNameEn)
                    : wtObj
                    ? pick(wtObj.nameJa, wtObj.nameEn)
                    : undefined);
                const sch = getSchematicById(eq.prototype?.schematicId);
                const key = `weapon:${wSlot}`;
                const applied = appliedKeys.has(key);
                const payload: YoutubeDragPayload = {
                  kind: 'weapon',
                  sourceSlot: wSlot,
                  weapon: eq,
                  isPistol,
                  isExotic,
                  labelJa,
                };

                return (
                  <div
                    key={wSlot}
                    draggable
                    onDragStart={(e) => startDrag(e, payload)}
                    onDragEnd={onDragEndPart}
                    className={`group flex cursor-grab items-start gap-2 rounded-lg border p-2 transition active:cursor-grabbing ${
                      applied
                        ? 'border-emerald-500/50 bg-emerald-950/20'
                        : 'border-slate-700/90 bg-slate-900/85 hover:border-cyan-400/80 hover:bg-slate-900'
                    }`}
                  >
                    <GripVertical className="mt-1 h-4 w-4 shrink-0 text-slate-500 group-hover:text-cyan-300" />
                    <div className="flex h-8 w-10 shrink-0 items-center justify-center rounded border border-slate-700/80 bg-slate-950/80">
                      <WeaponCategoryIcon
                        category={resolvedDef.category}
                        weaponId={resolvedDef.id}
                        className={isExotic ? 'h-5 w-5' : 'h-4 w-7'}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] text-slate-400">
                          {pick(WEAPON_SLOT_META[wSlot].nameJa, WEAPON_SLOT_META[wSlot].nameEn)}
                        </span>
                        <div className="flex items-center gap-1">
                          {applied && (
                            <span className="flex items-center gap-0.5 rounded bg-emerald-500/20 px-1 py-0.5 text-[9px] font-bold text-emerald-300">
                              <Check className="h-2.5 w-2.5" />
                              {t('組込済', 'Added')}
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => onQuickApplyPart(payload)}
                            className="rounded border border-cyan-500/40 bg-cyan-500/15 p-0.5 text-cyan-200 hover:bg-cyan-500/30"
                            title={t(`${WEAPON_SLOT_META[wSlot].nameJa}へそのまま組み込む`, `Apply to ${WEAPON_SLOT_META[wSlot].nameEn}`)}
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                      <div
                        className={`truncate text-xs font-bold ${
                          isExotic
                            ? 'text-orange-300'
                            : resolvedDef.rarity === 'named'
                            ? 'text-yellow-200'
                            : 'text-white'
                        }`}
                      >
                        {labelJa}
                      </div>
                      <div className="mt-0.5 flex flex-wrap gap-1">
                        {talent && (
                          <span className="truncate text-[10px] text-amber-300">★ {talent}</span>
                        )}
                        {sch && (
                          <span className="rounded bg-purple-500/20 px-1 text-[9px] font-bold text-purple-200">
                            ◆ {pick(sch.nameJa, sch.nameEn)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Row C: Draggable Gear (6 Slots) */}
          <div className="space-y-1.5">
            <div className="font-tactical text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              {t('防具パーツ（ドラッグして下の防具6部位へドロップ）', 'GEAR PIECES (Drag onto Gear Slots)')}
            </div>
            <div className={gearGridClass}>
              {GEAR_SLOTS_ORDER.map((gSlot) => {
                const g = importedBuild.gear[gSlot];
                const disp = getGearDisplayName(g);
                const isProto = g.rarity !== 'exotic' && Boolean(g.prototype?.enabled);
                const isExotic = g.rarity === 'exotic';
                const fixedSlotOnly = g.rarity === 'exotic' || g.rarity === 'named';
                const coreMeta = CORE_META[g.core.type];
                const activeMods = g.mods.filter((m): m is NonNullable<typeof m> => Boolean(m));
                const key = `gear:${gSlot}`;
                const applied = appliedKeys.has(key);
                const payload: YoutubeDragPayload = {
                  kind: 'gear',
                  sourceSlot: gSlot,
                  gear: g,
                  fixedSlotOnly,
                  isExotic,
                  labelJa: disp.nameJa,
                };

                return (
                  <div
                    key={gSlot}
                    draggable
                    onDragStart={(e) => startDrag(e, payload)}
                    onDragEnd={onDragEndPart}
                    className={`group flex cursor-grab items-start gap-2 rounded-lg border p-2 transition active:cursor-grabbing ${
                      applied
                        ? 'border-emerald-500/50 bg-emerald-950/20'
                        : isProto
                        ? 'border-fuchsia-500/50 bg-fuchsia-950/20 hover:border-cyan-400'
                        : 'border-slate-700/90 bg-slate-900/85 hover:border-cyan-400/80 hover:bg-slate-900'
                    }`}
                  >
                    <GripVertical className="mt-1 h-4 w-4 shrink-0 text-slate-500 group-hover:text-cyan-300" />
                    <GearItemEmblem
                      rarity={g.rarity}
                      itemId={g.itemId}
                      className="mt-0.5 h-6 w-6 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <div className="flex items-center gap-1 text-[10px] text-slate-400">
                          <span>{pick(GEAR_SLOT_META[gSlot].nameJa, GEAR_SLOT_META[gSlot].nameEn)}</span>
                          <span className={`font-bold ${coreMeta.colorClass}`}>●</span>
                          {isProto && <PrototypeEmblem className="h-3 w-3 text-fuchsia-400" />}
                        </div>
                        <div className="flex items-center gap-1">
                          {applied && (
                            <span className="flex items-center gap-0.5 rounded bg-emerald-500/20 px-1 py-0.5 text-[9px] font-bold text-emerald-300">
                              <Check className="h-2.5 w-2.5" />
                              {t('組込済', 'Added')}
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => onQuickApplyPart(payload)}
                            className="rounded border border-cyan-500/40 bg-cyan-500/15 p-0.5 text-cyan-200 hover:bg-cyan-500/30"
                            title={t(`${GEAR_SLOT_META[gSlot].nameJa}へそのまま組み込む`, `Apply to ${GEAR_SLOT_META[gSlot].nameEn}`)}
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                      <div
                        className={`truncate text-xs font-bold ${
                          g.rarity === 'exotic'
                            ? 'text-orange-300'
                            : g.rarity === 'gearset'
                            ? 'text-emerald-300'
                            : g.rarity === 'named'
                            ? 'text-yellow-200'
                            : 'text-amber-100'
                        }`}
                      >
                        {pick(disp.nameJa, disp.nameEn)}
                      </div>
                      {activeMods.length > 0 && (
                        <div className="mt-0.5 flex flex-wrap gap-1">
                          {activeMods.map((mod, mi) => (
                            <span
                              key={mi}
                              className="font-mono-num rounded bg-cyan-500/15 px-1 py-0.5 text-[9px] text-cyan-200"
                            >
                              MOD: {pick(STAT_META[mod.stat].nameJa, STAT_META[mod.stat].nameEn)} +
                              {formatStatValue(mod.stat, mod.value)}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
