'use client';

import React, { useState } from 'react';
import { X, Check, Ban } from 'lucide-react';
import { GRENADES, SKILLS, SPECIALIZATIONS } from '@/data/skills';
import { useLanguage } from '@/lib/i18n';
import { GrenadeIcon, SkillIcon, SpecializationIcon } from './icons/DivisionIcons';

interface Props {
  mode: 'spec' | 'skill0' | 'skill1' | 'grenade';
  specializationId: string;
  grenadeId: string;
  skills: [string, string];
  onSelectSpec: (specId: string) => void;
  onSelectGrenade: (grenadeId: string) => void;
  onSelectSkill: (index: 0 | 1, skillId: string) => void;
  onClose: () => void;
}

export default function SpecSkillModal({
  mode,
  specializationId,
  grenadeId,
  skills,
  onSelectSpec,
  onSelectGrenade,
  onSelectSkill,
  onClose,
}: Props) {
  const { isEn, t, pick } = useLanguage();
  const [roleFilter, setRoleFilter] = useState<'all' | 'offense' | 'defense' | 'support' | 'cc'>(
    'all'
  );
  const [skillSearch, setSkillSearch] = useState('');

  const skillIdx: 0 | 1 = mode === 'skill1' ? 1 : 0;
  const otherSkillIdx: 0 | 1 = skillIdx === 0 ? 1 : 0;
  const currentSkillId = skills[skillIdx];
  const otherSkillId = skills[otherSkillIdx];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="shd-panel flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-slate-700/80"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 bg-[#0d1118] px-5 py-3.5">
          <div>
            <div className="font-tactical text-xs font-semibold tracking-widest text-[#ff6b00] uppercase">
              {mode === 'spec'
                ? 'SPECIALIZATION // SIGNATURE WEAPON'
                : mode === 'grenade'
                ? 'GRENADE // TACTICAL THROWABLE'
                : `SHD SKILL SLOT ${skillIdx + 1}`}
            </div>
            <h2 className="text-lg font-bold text-white">
              {mode === 'spec'
                ? t('スペシャリゼーション選択', 'Select Specialization')
                : mode === 'grenade'
                ? t('グレネード選択', 'Select Grenade')
                : t(`スキル ${skillIdx + 1} の選択`, `Select Skill Slot ${skillIdx + 1}`)}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg border border-slate-700/80 p-1.5 text-slate-400 hover:border-[#ff6b00] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {mode === 'spec' ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {SPECIALIZATIONS.map((spec) => {
                const selected = spec.id === specializationId;
                return (
                  <button
                    key={spec.id}
                    onClick={() => {
                      onSelectSpec(spec.id);
                      onClose();
                    }}
                    className={`rounded-lg border p-4 text-left transition ${
                      selected
                        ? 'border-[#ff6b00] bg-[#ff6b00]/15'
                        : 'border-slate-800 bg-slate-900/60 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#ff6b00]/45 bg-[#ff6b00]/12 text-[#ff8c2a]">
                          <SpecializationIcon specId={spec.id} className="h-6 w-6" />
                        </div>
                        <div>
                          <div className="text-base font-bold text-white">
                            {pick(spec.nameJa, spec.nameEn)}
                          </div>
                          <div className="font-tactical text-xs text-slate-400">
                            {isEn ? spec.nameJa : spec.nameEn} •{' '}
                            {pick(spec.signatureWeaponJa, spec.signatureWeaponEn)}
                          </div>
                        </div>
                      </div>
                      {selected && <Check className="h-5 w-5 shrink-0 text-[#ff6b00]" />}
                    </div>
                    <ul className="mt-2.5 space-y-1 text-xs text-slate-300">
                      {(isEn && spec.perksEn ? spec.perksEn : spec.perksJa).map((p, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ff6b00]" />
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  </button>
                );
              })}
            </div>
          ) : mode === 'grenade' ? (
            <div className="space-y-3">
              <p className="text-xs text-slate-400">
                {t(
                  '現在のスペシャリゼーションで使用できるグレネードのみ選択可能です（他の専用グレネードを使うにはスペシャリゼーションを変更してください）。',
                  'Only grenades compatible with your current Specialization can be selected. Switch Specialization to use other exclusive grenades.'
                )}
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[...GRENADES]
                  .sort((a, b) => {
                    const aOk = !a.specId || a.specId === specializationId ? 0 : 1;
                    const bOk = !b.specId || b.specId === specializationId ? 0 : 1;
                    return aOk - bOk;
                  })
                  .map((gr) => {
                    const selected = gr.id === grenadeId;
                    const reqSpec = gr.specId
                      ? SPECIALIZATIONS.find((s) => s.id === gr.specId)
                      : undefined;
                    const isSpecMatched = !gr.specId || gr.specId === specializationId;
                    return (
                      <button
                        key={gr.id}
                        disabled={!isSpecMatched}
                        onClick={() => {
                          if (!isSpecMatched) return;
                          onSelectGrenade(gr.id);
                          onClose();
                        }}
                        className={`rounded-lg border p-3.5 text-left transition ${
                          !isSpecMatched
                            ? 'cursor-not-allowed border-slate-800/70 bg-slate-950/40 opacity-40 grayscale'
                            : selected
                            ? 'border-[#ff6b00] bg-[#ff6b00]/15'
                            : 'border-slate-800 bg-slate-900/60 hover:border-slate-600'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <div
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${
                                isSpecMatched
                                  ? 'border-orange-500/40 bg-orange-500/12 text-orange-300'
                                  : 'border-slate-800 bg-slate-900 text-slate-500'
                              }`}
                            >
                              <GrenadeIcon grenadeId={gr.id} className="h-5 w-5" />
                            </div>
                            <div>
                              <div className="text-sm font-bold text-white">
                                {pick(gr.nameJa, gr.nameEn)}
                              </div>
                              <div className="font-tactical text-[11px] text-slate-400">
                                {isEn ? gr.nameJa : gr.nameEn}
                              </div>
                            </div>
                          </div>
                          {selected && isSpecMatched && (
                            <Check className="h-4 w-4 shrink-0 text-[#ff6b00]" />
                          )}
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">
                            {pick(gr.effectJa, gr.effectEn)}
                          </span>
                          {reqSpec ? (
                            <span
                              className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                isSpecMatched
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : 'bg-slate-800 text-slate-400'
                              }`}
                            >
                              {isSpecMatched
                                ? t(`${reqSpec.nameJa}専用`, `${reqSpec.nameEn} Only`)
                                : t(`${reqSpec.nameJa}専用（使用不可）`, `${reqSpec.nameEn} Only (Locked)`)}
                            </span>
                          ) : (
                            <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-slate-300">
                              {t('全特化共通', 'All Specs')}
                            </span>
                          )}
                        </div>
                        <p className="mt-1.5 text-xs text-slate-300">
                          {pick(gr.summaryJa, gr.summaryEn)}
                        </p>
                      </button>
                    );
                  })}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { key: 'all', label: t('すべて', 'All') },
                      { key: 'offense', label: t('攻撃 (Offense)', 'Offense') },
                      { key: 'defense', label: t('防御 (Defense)', 'Defense') },
                      { key: 'support', label: t('回復・支援 (Support)', 'Support') },
                      { key: 'cc', label: t('状態異常・妨害 (CC)', 'Crowd Control') },
                    ] as const
                  ).map((r) => (
                    <button
                      key={r.key}
                      onClick={() => setRoleFilter(r.key)}
                      className={`rounded-md border px-3 py-1 text-xs font-bold transition ${
                        roleFilter === r.key
                          ? 'border-[#ff6b00] bg-[#ff6b00]/20 text-orange-200'
                          : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:text-white'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={skillSearch}
                  onChange={(e) => setSkillSearch(e.target.value)}
                  placeholder={t('スキル名・系統で検索...', 'Search skills or family...')}
                  className="w-48 rounded-md border border-slate-700 bg-slate-950/90 px-2.5 py-1 text-xs text-slate-100 placeholder-slate-500 focus:border-[#ff6b00] focus:outline-none"
                />
              </div>

              {/* Unselected / Empty Skill Option */}
              <button
                onClick={() => {
                  onSelectSkill(skillIdx, '');
                  onClose();
                }}
                className={`flex w-full items-center justify-between gap-3 rounded-lg border border-dashed p-3 text-left transition ${
                  !currentSkillId
                    ? 'border-[#ff6b00] bg-[#ff6b00]/15'
                    : 'border-slate-700 bg-slate-900/50 hover:border-slate-500'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-dashed border-slate-600 bg-slate-950/60 text-slate-400">
                    <Ban className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-200">
                      {t('スキル未選択（なし）', 'No Skill Equipped (None)')}
                    </div>
                    <div className="font-tactical text-[11px] text-slate-400">
                      {t('No Skill Equipped • 自由枠・未装備状態にする', 'Leave this skill slot empty')}
                    </div>
                  </div>
                </div>
                {!currentSkillId && <Check className="h-4 w-4 shrink-0 text-[#ff6b00]" />}
              </button>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {SKILLS.filter((s) => {
                  if (roleFilter !== 'all' && s.role !== roleFilter) return false;
                  const q = skillSearch.trim().toLowerCase();
                  if (
                    q &&
                    !s.variantJa.toLowerCase().includes(q) &&
                    !s.variantEn.toLowerCase().includes(q) &&
                    !s.familyJa.toLowerCase().includes(q) &&
                    !s.familyEn.toLowerCase().includes(q)
                  ) {
                    return false;
                  }
                  return true;
                }).map(
                  (skill) => {
                    const selected = currentSkillId === skill.id;
                    const inOtherSlot = Boolean(otherSkillId && otherSkillId === skill.id);
                    const roleColor =
                      skill.role === 'offense'
                        ? 'text-red-300 bg-red-500/15 border-red-500/40'
                        : skill.role === 'defense'
                        ? 'text-sky-300 bg-sky-500/15 border-sky-500/40'
                        : skill.role === 'support'
                        ? 'text-emerald-300 bg-emerald-500/15 border-emerald-500/40'
                        : 'text-amber-300 bg-amber-500/15 border-amber-500/40';
                    const skillReqSpec = skill.specId
                      ? SPECIALIZATIONS.find((s) => s.id === skill.specId)
                      : undefined;
                    const skillSpecMatched =
                      !skill.specId || skill.specId === specializationId;
                    return (
                      <button
                        key={skill.id}
                        onClick={() => {
                          onSelectSkill(skillIdx, skill.id);
                          onClose();
                        }}
                        className={`rounded-lg border p-3 text-left transition ${
                          selected
                            ? 'border-[#ff6b00] bg-[#ff6b00]/15'
                            : inOtherSlot
                            ? 'border-sky-500/50 bg-sky-500/10 hover:border-sky-400'
                            : 'border-slate-800 bg-slate-900/60 hover:border-slate-600'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <div
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${roleColor}`}
                            >
                              <SkillIcon familyEn={skill.familyEn} skillId={skill.id} className="h-6 w-6" />
                            </div>
                            <div className="min-w-0">
                              <div className="truncate text-sm font-bold text-white">
                                {pick(skill.variantJa, skill.variantEn)}
                              </div>
                              <div className="font-tactical truncate text-[11px] text-slate-400">
                                {isEn ? `${skill.familyEn} (${skill.variantJa})` : `${skill.variantEn} (${skill.familyJa})`}
                              </div>
                            </div>
                          </div>
                          <div className="flex shrink-0 flex-wrap items-center justify-end gap-1">
                            {inOtherSlot && (
                              <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-bold text-sky-200">
                                {t(`スキル${otherSkillIdx + 1}装備中（移動）`, `In Slot ${otherSkillIdx + 1} (Swap)`)}
                              </span>
                            )}
                            {skillReqSpec && (
                              <span
                                className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                  skillSpecMatched
                                    ? 'bg-emerald-500/20 text-emerald-300'
                                    : 'bg-orange-500/20 text-orange-200'
                                }`}
                              >
                                {skillSpecMatched
                                  ? t(`${skillReqSpec.nameJa}専用`, `${skillReqSpec.nameEn} Only`)
                                  : t(
                                      `${skillReqSpec.nameJa}専用（自動切替）`,
                                      `${skillReqSpec.nameEn} Only (Auto-Switch)`
                                    )}
                              </span>
                            )}
                            <span
                              className={`rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase ${roleColor}`}
                            >
                              {skill.role}
                            </span>
                            {selected && <Check className="h-4 w-4 text-[#ff6b00]" />}
                          </div>
                        </div>
                        <p className="mt-1.5 text-xs text-slate-300">
                          {pick(skill.summaryJa, skill.summaryEn)}
                        </p>
                        <p className="mt-1 text-[11px] text-amber-300/90">
                          {pick(skill.tierScalingJa, skill.tierScalingEn)}
                        </p>
                      </button>
                    );
                  }
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
