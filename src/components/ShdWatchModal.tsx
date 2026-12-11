'use client';

import React from 'react';
import { X, RotateCcw, Award } from 'lucide-react';
import { MAX_SHD_WATCH, ZERO_SHD_WATCH } from '@/data/presets';
import { useLanguage } from '@/lib/i18n';
import { ShdWatchState } from '@/types/build';

interface Props {
  watch: ShdWatchState;
  onChange: (next: ShdWatchState) => void;
  onClose: () => void;
}

const GROUPS: {
  titleJa: string;
  titleEn: string;
  color: string;
  items: { key: keyof ShdWatchState; labelJa: string; labelEn: string; maxPct: number }[];
}[] = [
  {
    titleJa: 'オフェンス (攻撃)',
    titleEn: 'OFFENSE',
    color: 'text-red-400 border-red-500/30',
    items: [
      { key: 'weaponDamage', labelJa: '武器ダメージ', labelEn: 'Weapon Damage', maxPct: 10 },
      { key: 'chc', labelJa: 'クリティカル率', labelEn: 'Critical Hit Chance', maxPct: 10 },
      { key: 'chd', labelJa: 'クリティカルダメージ', labelEn: 'Critical Hit Damage', maxPct: 20 },
      { key: 'hsd', labelJa: 'ヘッドショットダメージ', labelEn: 'Headshot Damage', maxPct: 20 },
    ],
  },
  {
    titleJa: 'ディフェンス (防御)',
    titleEn: 'DEFENSE',
    color: 'text-sky-400 border-sky-500/30',
    items: [
      { key: 'armor', labelJa: 'トータルアーマー', labelEn: 'Total Armor', maxPct: 10 },
      { key: 'health', labelJa: 'HP', labelEn: 'Health', maxPct: 10 },
      { key: 'explosiveRes', labelJa: '爆発耐性', labelEn: 'Explosive Resistance', maxPct: 10 },
      { key: 'hazardProt', labelJa: '状態異常耐性', labelEn: 'Hazard Protection', maxPct: 10 },
    ],
  },
  {
    titleJa: 'ユーティリティ (スキル)',
    titleEn: 'UTILITY',
    color: 'text-amber-400 border-amber-500/30',
    items: [
      { key: 'skillDamage', labelJa: 'スキルダメージ', labelEn: 'Skill Damage', maxPct: 10 },
      { key: 'skillHaste', labelJa: 'スキルヘイスト', labelEn: 'Skill Haste', maxPct: 10 },
      { key: 'skillRepair', labelJa: 'スキル修復', labelEn: 'Skill Repair', maxPct: 10 },
      { key: 'skillDuration', labelJa: 'スキル持続時間', labelEn: 'Skill Duration', maxPct: 20 },
    ],
  },
  {
    titleJa: 'ハンドリング (操作)',
    titleEn: 'HANDLING',
    color: 'text-emerald-400 border-emerald-500/30',
    items: [
      { key: 'accuracy', labelJa: '命中率', labelEn: 'Accuracy', maxPct: 10 },
      { key: 'stability', labelJa: '安定性', labelEn: 'Stability', maxPct: 10 },
      { key: 'reloadSpeed', labelJa: 'リロード速度', labelEn: 'Reload Speed', maxPct: 10 },
      { key: 'ammoCapacity', labelJa: '弾薬容量', labelEn: 'Ammo Capacity', maxPct: 20 },
    ],
  },
];

export default function ShdWatchModal({ watch, onChange, onClose }: Props) {
  const { t, pick } = useLanguage();
  const totalPoints = Object.values(watch).reduce((sum, v) => sum + v, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="shd-panel flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-slate-700/80"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 bg-[#0d1118] px-5 py-3.5">
          <div>
            <div className="font-tactical text-xs font-semibold tracking-widest text-[#ff6b00] uppercase">
              KEENER&apos;S WATCH // SHD LEVEL CALIBRATION
            </div>
            <h2 className="text-lg font-bold text-white">
              {t('SHDウォッチ補正設定', "Keener's Watch Calibration")}{' '}
              <span className="font-mono-num ml-2 text-sm text-[#ff8c2a]">
                ({totalPoints} / 800 pts)
              </span>
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg border border-slate-700/80 p-1.5 text-slate-400 hover:border-[#ff6b00] hover:text-white"
            aria-label={t('閉じる', 'Close')}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950/70 p-3">
            <p className="text-xs text-slate-300">
              {t(
                'SHDレベル1000到達時は全16項目が最大（50/50）になります。育成途中の値も個別調整できます。',
                'At SHD Level 1000, all 16 watch attributes reach max (50/50). You can also customize partial levels.'
              )}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => onChange({ ...MAX_SHD_WATCH })}
                className="flex items-center gap-1.5 rounded-md bg-[#ff6b00] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#ff8528]"
              >
                <Award className="h-3.5 w-3.5" />
                {t('SHD 1000 (全MAX)', 'SHD 1000 (Max All)')}
              </button>
              <button
                onClick={() => onChange({ ...ZERO_SHD_WATCH })}
                className="flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-300 hover:border-slate-500"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {t('すべて0にする', 'Reset All to 0')}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {GROUPS.map((group) => (
              <div
                key={group.titleEn}
                className={`rounded-lg border bg-slate-950/60 p-4 ${group.color}`}
              >
                <div className="mb-3 flex items-baseline justify-between">
                  <h3 className="text-sm font-bold">{pick(group.titleJa, group.titleEn)}</h3>
                  <span className="font-tactical text-[11px] opacity-75">{group.titleEn}</span>
                </div>
                <div className="space-y-3">
                  {group.items.map((item) => {
                    const val = watch[item.key];
                    const pct = ((val / 50) * item.maxPct).toFixed(1);
                    return (
                      <div key={item.key} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-200">{pick(item.labelJa, item.labelEn)}</span>
                          <span className="font-mono-num text-slate-300">
                            +{pct}% <span className="text-slate-500">({val}/50)</span>
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={50}
                          step={1}
                          value={val}
                          onChange={(e) =>
                            onChange({ ...watch, [item.key]: Number(e.target.value) })
                          }
                          className="shd-slider w-full"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end border-t border-slate-800 bg-[#0d1118] px-5 py-3">
          <button
            onClick={onClose}
            className="rounded-lg bg-[#ff6b00] px-5 py-2 text-xs font-bold text-white hover:bg-[#ff8528]"
          >
            {t('完了', 'Done')}
          </button>
        </div>
      </div>
    </div>
  );
}
