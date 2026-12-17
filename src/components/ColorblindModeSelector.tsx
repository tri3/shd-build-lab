'use client';

import React, { useEffect, useState } from 'react';
import { Eye } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { COLORBLIND_MODE_LABELS, ColorblindMode } from '@/types/unifiedImport';

export const COLORBLIND_MODE_STORAGE = 'shd_division2_colorblind_mode_v1';

const MODES: ColorblindMode[] = ['auto', 'default', 'protanopia', 'deuteranopia', 'tritanopia'];

/** Persisted (localStorage) in-game Colorblind Mode preference shared by all importers. */
export function useColorblindModePreference(): [ColorblindMode, (m: ColorblindMode) => void] {
  const [mode, setMode] = useState<ColorblindMode>('auto');
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(COLORBLIND_MODE_STORAGE) as ColorblindMode | null;
      if (saved && MODES.includes(saved)) setMode(saved);
    } catch {
      // Ignore storage errors
    }
  }, []);
  const update = (m: ColorblindMode) => {
    setMode(m);
    try {
      window.localStorage.setItem(COLORBLIND_MODE_STORAGE, m);
    } catch {
      // Ignore storage errors
    }
  };
  return [mode, update];
}

interface Props {
  value: ColorblindMode;
  onChange: (m: ColorblindMode) => void;
  /** Palette auto-detected by the last analysis (shown as a badge) */
  detected?: Exclude<ColorblindMode, 'auto'> | null;
  compact?: boolean;
}

export default function ColorblindModeSelector({ value, onChange, detected, compact }: Props) {
  const { t, pick } = useLanguage();
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span
        className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[11px] font-bold text-slate-300"
        title={t(
          'ゲーム内の「色覚異常モード」で装備枠・コアの色が変わっている場合に指定します。自動判定では枠の色相から検出し、背景色ではなくロゴ・透かし・アイコン形状を優先して照合します。',
          'Set this if in-game Colorblind Mode changes tile/core colors. Auto detects from tile hues and prioritizes logo/watermark/icon shapes over background color.'
        )}
      >
        <Eye className="h-3.5 w-3.5 shrink-0 text-violet-300" />
        {compact ? t('色覚設定', 'Colorblind') : t('色覚設定対応（画面の配色）', 'Colorblind Screen Mode')}
      </span>
      <div
        className="inline-flex shrink-0 flex-nowrap items-center whitespace-nowrap rounded-md border border-slate-700 bg-slate-900/90 p-0.5 text-[10.5px] font-bold"
        role="group"
        aria-label={t('色覚設定', 'Colorblind mode')}
      >
        {MODES.map((m) => {
          const label = COLORBLIND_MODE_LABELS[m];
          const active = value === m;
          return (
            <button
              key={m}
              type="button"
              onClick={() => onChange(m)}
              title={pick(label.ja, label.en)}
              className={`shrink-0 whitespace-nowrap rounded px-2 py-0.5 transition ${
                active ? 'bg-violet-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              {m === 'auto' ? t('自動判定 (推奨)', 'Auto (Rec.)') : pick(label.shortJa, label.shortEn)}
            </button>
          );
        })}
      </div>
      {detected && detected !== 'default' && (
        <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded border border-violet-400/50 bg-violet-500/15 px-1.5 py-0.5 text-[10px] font-bold text-violet-200">
          {t('検出:', 'Detected:')} {pick(COLORBLIND_MODE_LABELS[detected].ja, COLORBLIND_MODE_LABELS[detected].en)}
        </span>
      )}
    </div>
  );
}
