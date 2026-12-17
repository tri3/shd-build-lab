'use client';

import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Ban,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  GripVertical,
  Info,
  KeyRound,
  Loader2,
  Sparkles,
  Trash2,
  Youtube,
  X,
} from 'lucide-react';
import { getDefaultGrenadeForSpec, GRENADES, SKILLS, SPECIALIZATIONS } from '@/data/skills';
import {
  formatStatValue,
  GEAR_SLOT_META,
  GEAR_SLOTS_ORDER,
  STAT_META,
  WEAPON_SLOT_META,
} from '@/data/stats';
import { WEAPON_TALENTS, WEAPONS } from '@/data/weapons';
import { calculateBuild, getGearDisplayName } from '@/lib/calculator';
import { useLanguage } from '@/lib/i18n';
import type { GearModStatKey, YoutubeImportResult } from '@/lib/youtubeImporter';
import { DivisionBuild, WeaponSlot } from '@/types/build';
import {
  GearItemEmblem,
  GrenadeIcon,
  PrototypeEmblem,
  SkillIcon,
  SpecializationIcon,
  WeaponCategoryIcon,
} from './icons/DivisionIcons';
import ColorblindModeSelector, { useColorblindModePreference } from './ColorblindModeSelector';

interface Props {
  onApplyBuild: (build: DivisionBuild) => void;
  onOpenTray?: (result: YoutubeImportResult) => void;
  onClose: () => void;
}

const GEMINI_KEY_STORAGE = 'shd_division2_gemini_api_key_v1';

export default function YoutubeImportModal({ onApplyBuild, onOpenTray, onClose }: Props) {
  const { t, pick } = useLanguage();
  const [url, setUrl] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [keySaved, setKeySaved] = useState(false);
  const [keyMessage, setKeyMessage] = useState('');
  const [extraNotes, setExtraNotes] = useState('');
  const [mode, setMode] = useState<'auto' | 'gemini' | 'local'>('auto');
  const [colorblindMode, setColorblindMode] = useColorblindModePreference();
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showRawText, setShowRawText] = useState(false);
  const [serverHasGemini, setServerHasGemini] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<YoutubeImportResult | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(GEMINI_KEY_STORAGE);
      if (saved) {
        setApiKey(saved);
        setKeySaved(true);
      }
    } catch {
      // Ignore storage access errors
    }

    fetch('/api/import-youtube')
      .then((r) => r.json())
      .then((d: { geminiConfigured?: boolean }) => {
        setServerHasGemini(Boolean(d.geminiConfigured));
      })
      .catch(() => setServerHasGemini(false));
  }, []);

  const handleSaveApiKey = () => {
    const trimmed = apiKey.trim();
    if (!trimmed) return;
    try {
      window.localStorage.setItem(GEMINI_KEY_STORAGE, trimmed);
      setKeySaved(true);
      setKeyMessage(t('APIキーをブラウザに保存しました', 'API key saved to browser'));
      setTimeout(() => setKeyMessage(''), 2500);
    } catch {
      setError(t('ブラウザへのAPIキー保存に失敗しました。', 'Failed to save API key to browser storage.'));
    }
  };

  const handleClearApiKey = () => {
    try {
      window.localStorage.removeItem(GEMINI_KEY_STORAGE);
    } catch {
      // Ignore
    }
    setApiKey('');
    setKeySaved(false);
    setKeyMessage(t('保存済みAPIキーを削除しました', 'Saved API key removed'));
    setTimeout(() => setKeyMessage(''), 2500);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);
    setShowRawText(false);

    try {
      const res = await fetch('/api/import-youtube', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: url.trim(),
          apiKey: apiKey.trim() || undefined,
          extraNotes: extraNotes.trim() || undefined,
          mode,
          colorblindMode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || t('動画の解析に失敗しました。', 'Failed to analyze video.'));
      } else {
        setResult(data as YoutubeImportResult);
      }
    } catch {
      setError(
        t(
          'サーバーへの通信に失敗しました。ネットワーク環境をご確認ください。',
          'Network error while communicating with server.'
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const effectiveGeminiReady = Boolean(serverHasGemini || apiKey.trim());
  const previewCalc = result ? calculateBuild(result.build) : null;
  const previewSpec = result
    ? SPECIALIZATIONS.find((s) => s.id === result.build.specializationId)
    : null;
  const previewGrenade = result
    ? GRENADES.find(
        (g) =>
          g.id === (result.build.grenadeId ?? getDefaultGrenadeForSpec(result.build.specializationId))
      )
    : null;
  const previewSkills = result
    ? result.build.skills.map((sid) => (sid ? SKILLS.find((s) => s.id === sid) ?? null : null))
    : [];

  const methodBadge =
    result?.method === 'gemini_video'
      ? {
          label: t('Gemini 動画直接解析 (映像+音声)', 'Gemini Direct Video Analysis (Video+Audio)'),
          cls: 'bg-fuchsia-500/20 border-fuchsia-400/50 text-fuchsia-200',
        }
      : result?.method === 'gemini_text'
      ? {
          label: t('Gemini テキスト解析 (字幕+概要欄)', 'Gemini Text Analysis (Captions+Description)'),
          cls: 'bg-sky-500/20 border-sky-400/50 text-sky-200',
        }
      : {
          label: t('ローカル辞書解析 (APIキー不要)', 'Local Dictionary Parser (No API Key)'),
          cls: 'bg-amber-500/20 border-amber-400/50 text-amber-200',
        };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="shd-panel flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-slate-700/80"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-[#0d1118] px-5 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-red-500/50 bg-red-500/15 text-red-400">
              <Youtube className="h-5 w-5" />
            </div>
            <div>
              <div className="font-tactical text-xs font-semibold tracking-widest text-[#ff6b00] uppercase">
                HYBRID VIDEO IMPORTER // YOUTUBE TO SHD BUILD
              </div>
              <h2 className="text-lg font-bold text-white">
                {t('YouTubeビルド自動取り込み', 'YouTube Build Importer')}
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg border border-slate-700/80 p-1.5 text-slate-400 hover:border-[#ff6b00] hover:text-white"
            aria-label={t('閉じる', 'Close')}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {/* Gemini API Key Card (Directly accessible + Saveable) */}
          <div
            className={`rounded-lg border p-3.5 text-xs ${
              effectiveGeminiReady
                ? 'border-fuchsia-500/45 bg-fuchsia-950/20'
                : 'border-slate-700/80 bg-slate-900/70'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold">
                <KeyRound
                  className={`h-4 w-4 ${
                    effectiveGeminiReady ? 'text-fuchsia-400' : 'text-amber-400'
                  }`}
                />
                <span className={effectiveGeminiReady ? 'text-fuchsia-200' : 'text-slate-200'}>
                  {serverHasGemini
                    ? t(
                        'Gemini API 有効（サーバー環境変数 GEMINI_API_KEY）',
                        'Gemini API Active (Server Env GEMINI_API_KEY)'
                      )
                    : keySaved
                    ? t(
                        'Gemini APIキー保存済（映像＋音声の直接解析ON）',
                        'Gemini API Key Saved (Direct Video + Audio Analysis ON)'
                      )
                    : t(
                        'Gemini APIキー設定（保存すると映像の装備画面から高精度抽出）',
                        'Gemini API Key (Save for High-Accuracy Video Screen Extraction)'
                      )}
                </span>
              </div>
              {keyMessage && (
                <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-300">
                  <Check className="h-3.5 w-3.5" />
                  {keyMessage}
                </span>
              )}
            </div>

            {!serverHasGemini && (
              <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => {
                    setApiKey(e.target.value);
                    setKeySaved(false);
                  }}
                  placeholder={t(
                    'AIzaSy... (Google AI Studio の無料APIキーを貼り付け)',
                    'AIzaSy... (Paste your Google AI Studio API key)'
                  )}
                  className="flex-1 rounded-md border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-fuchsia-400 focus:outline-none"
                />
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    disabled={!apiKey.trim()}
                    onClick={handleSaveApiKey}
                    className="rounded-md bg-fuchsia-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-fuchsia-500 disabled:opacity-40"
                  >
                    {t('キーを保存', 'Save Key')}
                  </button>
                  {(keySaved || apiKey) && (
                    <button
                      type="button"
                      onClick={handleClearApiKey}
                      className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-300 hover:border-red-500 hover:text-red-400"
                      title={t('保存済みキーを削除', 'Delete Saved Key')}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            )}
            <p className="mt-1.5 text-[11px] text-slate-400">
              {effectiveGeminiReady
                ? t(
                    '※APIキーはこのブラウザのLocalStorageにのみ保存されます。未入力でもローカル辞書解析で動作します。',
                    '* Stored only in this browser LocalStorage. Local dictionary parsing works even without an API key.'
                  )
                : t(
                    '※APIキー未設定でも、YouTubeの概要欄・チャプター・字幕（JSON3/XML）からローカル辞書解析で抽出できます。',
                    '* Without an API key, builds are parsed locally from YouTube description, chapters, and captions.'
                  )}
            </p>
          </div>

          {/* URL Form */}
          <form onSubmit={handleAnalyze} className="space-y-3">
            <div className="rounded-lg border border-violet-500/30 bg-violet-500/5 px-2.5 py-2">
              <ColorblindModeSelector
                value={colorblindMode}
                onChange={setColorblindMode}
                detected={result?.detectedColorblindMode ?? null}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300">
                {t(
                  'YouTube動画のURL（通常動画・Shorts・youtu.be対応）',
                  'YouTube Video URL (Standard, Shorts, or youtu.be)'
                )}
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    setError('');
                  }}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#ff6b00] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loading || !url.trim()}
                  className="flex items-center justify-center gap-2 rounded-lg bg-[#ff6b00] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#ff8528] disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {t('解析中...', 'Analyzing...')}
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      {t('動画を解析して抽出', 'Analyze & Extract')}
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Collapsible Advanced Settings */}
            <div className="rounded-lg border border-slate-800 bg-slate-950/60">
              <button
                type="button"
                onClick={() => setShowAdvanced((v) => !v)}
                className="flex w-full items-center justify-between px-3.5 py-2.5 text-xs font-bold text-slate-400 hover:text-slate-200"
              >
                <span>
                  {t(
                    '詳細オプション（解析モード切替・補足テキスト追記）',
                    'Advanced Options (Engine Mode & Extra Notes)'
                  )}
                </span>
                {showAdvanced ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>

              {showAdvanced && (
                <div className="space-y-3 border-t border-slate-800 p-3.5">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400">
                      {t('解析エンジン', 'Analysis Engine')}
                    </label>
                    <select
                      value={mode}
                      onChange={(e) =>
                        setMode(e.target.value as 'auto' | 'gemini' | 'local')
                      }
                      className="w-full rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white focus:border-[#ff6b00] focus:outline-none"
                    >
                      <option value="auto">
                        {t(
                          '自動（ハイブリッド：Gemini優先→ローカル辞書）',
                          'Auto (Hybrid: Gemini first -> Local dictionary)'
                        )}
                      </option>
                      <option value="gemini">
                        {t('Gemini 動画／字幕解析を優先', 'Prioritize Gemini Video / Caption Analysis')}
                      </option>
                      <option value="local">
                        {t('ローカル辞書解析のみ（高速・API消費ゼロ）', 'Local Dictionary Only (Fast, Zero API)')}
                      </option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400">
                      {t(
                        '補足テキスト（任意：固定コメントの装備リスト等を貼るとさらに高精度）',
                        'Extra Notes (Optional: paste pinned comment build list for higher accuracy)'
                      )}
                    </label>
                    <textarea
                      rows={2}
                      value={extraNotes}
                      onChange={(e) => setExtraNotes(e.target.value)}
                      placeholder={t(
                        '例: 赤4青2 / ストライカー4部位 / チェストはパリセイド オブリテレイト / メメント / PFE',
                        'e.g., 4 Red 2 Blue / 4pc Striker / Palisade Chest Obliterate / Memento / PFE 36%'
                      )}
                      className="w-full rounded border border-slate-700 bg-slate-950 p-2 text-xs text-slate-200 placeholder-slate-600 focus:border-[#ff6b00] focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>
          </form>

          {/* Error */}
          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-red-500/50 bg-red-500/10 p-3 text-xs text-red-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Extracted Preview */}
          {result && previewCalc && (
            <div className="space-y-4 rounded-xl border border-slate-700/80 bg-slate-950/80 p-4">
              {/* Video Header */}
              <div className="flex flex-col gap-3 sm:flex-row">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={result.video.thumbnailUrl}
                  alt={result.video.title}
                  className="aspect-video w-full shrink-0 rounded-lg border border-slate-800 object-cover sm:w-44"
                />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded border px-2 py-0.5 text-[10px] font-bold ${methodBadge.cls}`}
                    >
                      {methodBadge.label}
                    </span>
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">
                      {result.video.hasTranscript
                        ? t(
                            `字幕取得済 (${result.video.transcriptLang || 'auto'})`,
                            `Captions (${result.video.transcriptLang || 'auto'})`
                          )
                        : t('字幕なし', 'No Captions')}
                    </span>
                    {result.video.chaptersCount > 0 && (
                      <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">
                        {t(`チャプター ${result.video.chaptersCount}件`, `${result.video.chaptersCount} Chapters`)}
                      </span>
                    )}
                  </div>
                  <h3 className="line-clamp-2 text-sm font-bold text-white">
                    {result.build.name}
                  </h3>
                  <div className="text-xs text-slate-400">
                    {t('元動画', 'Source')}: {result.video.title} ({result.video.channel})
                  </div>
                  <div className="font-mono-num flex flex-wrap gap-3 pt-1 text-xs">
                    <span>
                      {t('コア', 'Cores')}:{' '}
                      <strong className="text-red-400">{previewCalc.cores.red}</strong>/
                      <strong className="text-sky-400">{previewCalc.cores.blue}</strong>/
                      <strong className="text-amber-400">{previewCalc.cores.skillTier}</strong>
                    </span>
                    <span>
                      {t('アーマー', 'Armor')}:{' '}
                      <strong className="text-sky-300">
                        {(previewCalc.totalArmor / 1_000_000).toFixed(2)}M
                      </strong>
                    </span>
                    <span>
                      Burst DPS:{' '}
                      <strong className="text-[#ff8c2a]">
                        {(previewCalc.dps.burstDps / 1_000_000).toFixed(2)}M/s
                      </strong>
                    </span>
                  </div>
                </div>
              </div>

              {result.warning && (
                <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-2.5 text-[11px] text-amber-200">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                  <span>{result.warning}</span>
                </div>
              )}

              {/* Full Loadout Preview: Spec, Grenade, Skills, 3 Weapons, 6 Gear */}
              <div className="space-y-2.5">
                {/* Spec + Grenade + 2 Skills */}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {previewSpec && (
                    <div className="flex items-start gap-2.5 rounded-lg border border-[#ff6b00]/35 bg-[#ff6b00]/10 p-2.5">
                      <SpecializationIcon
                        specId={previewSpec.id}
                        className="mt-0.5 h-6 w-6 shrink-0 text-[#ff8c2a]"
                      />
                      <div className="min-w-0">
                        <div className="text-[10px] text-orange-300">{t('スペシャリゼーション', 'Specialization')}</div>
                        <div className="break-words text-xs font-bold leading-snug text-white">
                          {pick(previewSpec.nameJa, previewSpec.nameEn)}
                        </div>
                        <div className="mt-0.5 text-[10px] leading-relaxed text-slate-300">
                          {pick(previewSpec.signatureWeaponJa, previewSpec.signatureWeaponEn)}
                        </div>
                      </div>
                    </div>
                  )}
                  {previewGrenade && (
                    <div className="flex items-start gap-2.5 rounded-lg border border-orange-500/30 bg-slate-900/70 p-2.5">
                      <GrenadeIcon grenadeId={previewGrenade.id} className="mt-0.5 h-5 w-5 shrink-0 text-orange-300" />
                      <div className="min-w-0">
                        <div className="text-[10px] text-slate-400">{t('グレネード', 'Grenade')}</div>
                        <div className="break-words text-xs font-bold leading-snug text-slate-100">
                          {pick(previewGrenade.nameJa, previewGrenade.nameEn)}
                        </div>
                        <div className="mt-0.5 text-[10px] leading-relaxed text-slate-400">
                          {pick(previewGrenade.summaryJa, previewGrenade.summaryEn)}
                        </div>
                      </div>
                    </div>
                  )}
                  {previewSkills.map((sk, i) =>
                    sk ? (
                      <div
                        key={i}
                        className="flex items-start gap-2.5 rounded-lg border border-amber-500/30 bg-slate-900/70 p-2.5"
                      >
                        <SkillIcon
                          familyEn={sk.familyEn}
                          skillId={sk.id}
                          className="mt-0.5 h-5 w-5 shrink-0 text-amber-300"
                        />
                        <div className="min-w-0">
                          <div className="text-[10px] text-slate-400">{t(`スキル ${i + 1}`, `Skill ${i + 1}`)}</div>
                          <div className="break-words text-xs font-bold leading-snug text-slate-100">
                            {pick(sk.variantJa, sk.variantEn)}
                          </div>
                          <div className="mt-0.5 text-[10px] leading-relaxed text-slate-400">
                            {pick(sk.summaryJa, sk.summaryEn)}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div
                        key={i}
                        className="flex items-start gap-2.5 rounded-lg border border-dashed border-slate-700/80 bg-slate-900/40 p-2.5"
                      >
                        <Ban className="mt-0.5 h-5 w-5 shrink-0 text-slate-600" />
                        <div className="min-w-0">
                          <div className="text-[10px] text-slate-500">{t(`スキル ${i + 1}`, `Skill ${i + 1}`)}</div>
                          <div className="text-xs font-bold text-slate-400">
                            {t('未選択（動画未確認）', 'Not Detected (Empty)')}
                          </div>
                        </div>
                      </div>
                    )
                  )}
                </div>

                {/* 3 Weapons */}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {(['primary', 'secondary', 'sidearm'] as WeaponSlot[]).map((wSlot) => {
                    const eq = result.build.weapons[wSlot];
                    const wDef = eq.weaponId ? WEAPONS.find((w) => w.id === eq.weaponId) : undefined;
                    if (!wDef && !eq.customNameJa) {
                      return (
                        <div
                          key={wSlot}
                          className="flex items-center gap-2 rounded-lg border border-dashed border-slate-700/80 bg-slate-900/40 p-2"
                        >
                          <Ban className="h-4 w-7 shrink-0 text-slate-600" />
                          <div className="min-w-0 flex-1">
                            <div className="text-[10px] text-slate-500">
                              {pick(WEAPON_SLOT_META[wSlot].nameJa, WEAPON_SLOT_META[wSlot].nameEn)}
                            </div>
                            <div className="truncate text-xs font-bold text-slate-400">
                              {t('未選択（動画未確認）', 'Not Detected (Empty)')}
                            </div>
                          </div>
                        </div>
                      );
                    }
                    const resolvedDef = wDef || WEAPONS[0];
                    const wName = eq.customNameJa || pick(resolvedDef.nameJa, resolvedDef.nameEn);
                    const wReqSpec =
                      !eq.customNameJa && resolvedDef.specId
                        ? SPECIALIZATIONS.find((s) => s.id === resolvedDef.specId)
                        : undefined;
                    const wtDef = WEAPON_TALENTS.find(
                      (tl) =>
                        tl.id ===
                        ((!eq.customNameJa && resolvedDef.fixedTalentId) || eq.talentId)
                    );
                    const wTalent =
                      eq.customTalentNameJa ||
                      (!eq.customNameJa && resolvedDef.rarity === 'exotic'
                        ? pick(resolvedDef.exoticTalentNameJa || '', resolvedDef.exoticTalentNameEn)
                        : wtDef
                        ? pick(wtDef.nameJa, wtDef.nameEn)
                        : undefined);
                    return (
                      <div
                        key={wSlot}
                        className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/70 p-2"
                      >
                        <WeaponCategoryIcon
                          category={resolvedDef.category}
                          weaponId={resolvedDef.id}
                          className="h-4 w-7 shrink-0 text-amber-200"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1 text-[10px] text-slate-400">
                            <span>{pick(WEAPON_SLOT_META[wSlot].nameJa, WEAPON_SLOT_META[wSlot].nameEn)}</span>
                            {wReqSpec && (
                              <span
                                className={`rounded px-1 py-0.5 text-[9px] font-bold ${
                                  wReqSpec.id === result.build.specializationId
                                    ? 'bg-emerald-500/20 text-emerald-300'
                                    : 'bg-slate-800 text-slate-400'
                                }`}
                              >
                                {t(`${wReqSpec.nameJa}専用`, `${wReqSpec.nameEn} Only`)}
                              </span>
                            )}
                          </div>
                          <div className="truncate text-xs font-bold text-white">
                            {wName}
                          </div>
                          {wTalent && (
                            <div className="truncate text-[10px] text-amber-300">
                              ★ {wTalent}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* 6 Gear Slots */}
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {GEAR_SLOTS_ORDER.map((slot) => {
                    const g = result.build.gear[slot];
                    const disp = getGearDisplayName(g);
                    const isProto = g.rarity !== 'exotic' && g.prototype?.enabled;
                    const slotPredicted = (result.predictedMods ?? []).filter(
                      (pm) => pm.slot === slot
                    );
                    const activeMods = g.mods.filter((m): m is NonNullable<typeof m> => Boolean(m));
                    return (
                      <div
                        key={slot}
                        className={`flex items-center gap-2 rounded-lg border p-2 ${
                          isProto
                            ? 'border-fuchsia-500/45 bg-fuchsia-950/20'
                            : 'border-slate-800 bg-slate-900/70'
                        }`}
                      >
                        <GearItemEmblem
                          rarity={g.rarity}
                          itemId={g.itemId}
                          className="h-6 w-6 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1 text-[10px] text-slate-400">
                            <span>{pick(GEAR_SLOT_META[slot].nameJa, GEAR_SLOT_META[slot].nameEn)}</span>
                            {isProto && (
                              <PrototypeEmblem className="h-3 w-3 text-fuchsia-400" />
                            )}
                          </div>
                          <div className="truncate text-xs font-bold text-slate-100">
                            {pick(disp.nameJa, disp.nameEn)}
                          </div>
                          {activeMods.length > 0 && (
                            <div className="mt-0.5 flex flex-wrap gap-1">
                              {activeMods.map((mod, mi) => {
                                const isPred = slotPredicted.some(
                                  (pm) => pm.modIndex === mi && pm.stat === mod.stat
                                );
                                return (
                                  <span
                                    key={mi}
                                    className={`font-mono-num rounded px-1 py-0.5 text-[9px] font-semibold ${
                                      isPred
                                        ? 'border border-cyan-500/40 bg-cyan-500/15 text-cyan-200'
                                        : 'bg-slate-800 text-orange-200'
                                    }`}
                                  >
                                    {isPred ? t('予測MOD: ', 'Pred MOD: ') : 'MOD: '}
                                    {pick(STAT_META[mod.stat].nameJa, STAT_META[mod.stat].nameEn)} +
                                    {formatStatValue(mod.stat, mod.value)}
                                  </span>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Observed Stats Screen & Predicted Gear Mods */}
                {result.observedStats && Object.keys(result.observedStats).length > 0 && (
                  <div className="rounded-lg border border-cyan-500/35 bg-cyan-950/20 p-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 font-bold text-cyan-200">
                        <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
                        {t(
                          'ステータス画面数値から装備MODを逆算予測',
                          'Gear Mods Reverse-Engineered from Stats Screen'
                        )}
                      </span>
                      {result.predictedMods && result.predictedMods.length > 0 && (
                        <span className="font-mono-num rounded bg-cyan-500/20 px-1.5 py-0.5 text-[10px] font-bold text-cyan-200">
                          {t(
                            `${result.predictedMods.length}枠をエディタへ反映予定`,
                            `${result.predictedMods.length} mod(s) will be applied`
                          )}
                        </span>
                      )}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {(Object.entries(result.observedStats) as [GearModStatKey, number][]).map(
                        ([k, val]) => (
                          <span
                            key={k}
                            className="font-mono-num rounded border border-slate-700/80 bg-slate-900/80 px-2 py-0.5 text-[10px] text-slate-200"
                          >
                            {t('観測', 'Observed')} {pick(STAT_META[k].nameJa, STAT_META[k].nameEn)}:{' '}
                            <strong className="text-cyan-300">{val}%</strong>
                          </span>
                        )
                      )}
                    </div>
                    {result.predictedMods && result.predictedMods.length > 0 ? (
                      <div className="mt-2 flex flex-wrap gap-1.5 border-t border-cyan-500/20 pt-2">
                        {result.predictedMods.map((pm, i) => (
                          <span
                            key={i}
                            className="font-mono-num rounded border border-cyan-400/40 bg-cyan-500/15 px-2 py-0.5 text-[10px] font-bold text-cyan-100"
                          >
                            {pick(GEAR_SLOT_META[pm.slot].nameJa, GEAR_SLOT_META[pm.slot].nameEn)}:{' '}
                            {pick(STAT_META[pm.stat].nameJa, STAT_META[pm.stat].nameEn)} +
                            {formatStatValue(pm.stat, pm.value)}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-1.5 text-[11px] text-slate-400">
                        {t(
                          '観測ステータスは既存装備の基準値と一致しているため、追加MODは未装着のまま保持しています。',
                          'Observed stats already match the baseline gear, so extra mod slots remain empty.'
                        )}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Detected vs Assumed */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/20 p-3">
                  <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {t(
                      `動画から検出した要素 (${result.detectedItems.length})`,
                      `Detected from Video (${result.detectedItems.length})`
                    )}
                  </div>
                  {result.detectedItems.length === 0 ? (
                    <p className="text-[11px] text-slate-400">
                      {t(
                        'テキスト上で一致した装備名が少なかったため、標準構成をベースにしています。',
                        'Few exact gear names matched in text; using a standard baseline.'
                      )}
                    </p>
                  ) : (
                    <ul className="space-y-1 text-[11px] text-emerald-100/90">
                      {result.detectedItems.map((item, idx) => (
                        <li key={idx}>• {item}</li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="rounded-lg border border-amber-500/30 bg-amber-950/20 p-3">
                  <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-amber-300">
                    <Info className="h-3.5 w-3.5" />
                    {t(
                      '未確認・未選択の箇所（補完せず忠実に保持）',
                      'Unconfirmed / Empty Slots (No Auto-Fill)'
                    )}
                  </div>
                  {result.assumedNotes.length === 0 ? (
                    <p className="text-[11px] text-slate-400">
                      {t(
                        '動画内で確認できた武器・装備のみ忠実に反映しています。',
                        'Only weapons and gear directly confirmed in the video are populated.'
                      )}
                    </p>
                  ) : (
                    <ul className="space-y-1 text-[11px] text-amber-100/90">
                      {result.assumedNotes.map((note, idx) => (
                        <li key={idx}>• {note}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* Raw Text Transparency Accordion */}
              {(result.video.descriptionSnippet || result.video.transcriptSnippet) && (
                <div className="rounded-lg border border-slate-800 bg-slate-900/50">
                  <button
                    type="button"
                    onClick={() => setShowRawText((v) => !v)}
                    className="flex w-full items-center justify-between px-3 py-2 text-[11px] font-bold text-slate-400 hover:text-slate-200"
                  >
                    <span>
                      {t(
                        '取得した動画テキスト（概要欄・字幕抜粋）を確認',
                        'Inspect Fetched Video Text (Description & Captions)'
                      )}
                    </span>
                    {showRawText ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>
                  {showRawText && (
                    <div className="space-y-2 border-t border-slate-800 p-3 text-[11px] text-slate-400">
                      {result.video.descriptionSnippet && (
                        <div>
                          <div className="font-bold text-slate-300">{t('概要欄抜粋:', 'Description Excerpt:')}</div>
                          <p className="mt-0.5 whitespace-pre-wrap break-words">
                            {result.video.descriptionSnippet}
                          </p>
                        </div>
                      )}
                      {result.video.transcriptSnippet && (
                        <div>
                          <div className="font-bold text-slate-300">{t('字幕抜粋:', 'Captions Excerpt:')}</div>
                          <p className="mt-0.5 break-words">{result.video.transcriptSnippet}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-800 bg-[#0d1118] px-5 py-3">
          <button
            onClick={onClose}
            className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-bold text-slate-300 hover:border-slate-500 hover:text-white"
          >
            {t('キャンセル', 'Cancel')}
          </button>
          {result && (
            <div className="flex flex-wrap items-center gap-2">
              {onOpenTray && (
                <button
                  type="button"
                  onClick={() => {
                    onOpenTray(result);
                    onClose();
                  }}
                  className="flex items-center gap-1.5 rounded-lg border border-cyan-400/70 bg-cyan-500/15 px-4 py-2 text-xs font-bold text-cyan-200 transition hover:bg-cyan-500/25 hover:text-white"
                >
                  <GripVertical className="h-3.5 w-3.5" />
                  {t('D&Dトレイで個別に組み込む', 'Open D&D Tray (Pick Parts)')}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  onApplyBuild(result.build);
                  onClose();
                }}
                className="rounded-lg bg-[#ff6b00] px-5 py-2 text-xs font-bold text-white shadow-[0_0_16px_rgba(255,107,0,0.3)] transition hover:bg-[#ff8528]"
              >
                {t('すべて一括でエディタに反映', 'Apply Full Build to Editor')}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
