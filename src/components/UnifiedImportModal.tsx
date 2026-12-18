'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardPaste,
  FileText,
  HelpCircle,
  Image as ImageIcon,
  KeyRound,
  Layers,
  Loader2,
  Mic,
  MicOff,
  Sparkles,
  Upload,
  X,
  Youtube,
} from 'lucide-react';
import { GEAR_SLOT_META, GEAR_SLOTS_ORDER, WEAPON_SLOT_META } from '@/data/stats';
import { WEAPONS } from '@/data/weapons';
import { getGearDisplayName } from '@/lib/calculator';
import { mergeMultimodalBuild } from '@/lib/core/multimodalMerger';
import { useLanguage } from '@/lib/i18n';
import {
  ensureMoonshinePipeline,
  isMoonshineLoaded,
  MoonshineMicSession,
  MoonshineProgressEvent,
} from '@/lib/asr/moonshineBrowserAsr';
import { parseTextLocally } from '@/lib/importers/textBuildParser';
import {
  analyzeDetailScreenshot,
  applyDetailOverwriteToBuild,
  detectScreenshotScreenType,
  ParsedDetailSlotResult,
} from '@/lib/vision/detailScreenParser';
import { NormalizedRect } from '@/lib/vision/gridAnchorDetector';
import {
  analyzeOverviewScreenshot,
  OverviewVisualAnalysisResult,
} from '@/lib/vision/overviewSlotAnalyzer';
import { DivisionBuild } from '@/types/build';
import { UnifiedBuildImportResult } from '@/types/unifiedImport';
import VisualDebugOverlay from './VisualDebugOverlay';
import ColorblindModeSelector, { useColorblindModePreference } from './ColorblindModeSelector';

const API_KEY_STORAGE = 'shd_division2_gemini_api_key_v1';

type ImportTab = 'text' | 'youtube' | 'screenshot';
type SpeechLang = 'ja-JP' | 'en-US';
type VoiceEngine = 'browser' | 'moonshine';
type ScreenMode = 'auto' | 'overview' | 'detail';

interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: { results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface Props {
  currentBuild: DivisionBuild;
  onApplyUnified: (result: UnifiedBuildImportResult, mergeMode: 'replace' | 'merge_confirmed') => void;
  onApplyDetailOverwrite?: (nextBuild: DivisionBuild, summary: string) => void;
  onOpenTalentBuilder?: () => void;
  onClose: () => void;
}

export default function UnifiedImportModal({
  currentBuild,
  onApplyUnified,
  onApplyDetailOverwrite,
  onOpenTalentBuilder,
  onClose,
}: Props) {
  const { lang, isEn, t, pick } = useLanguage();
  const [activeTab, setActiveTab] = useState<ImportTab>('text');
  const [openTabHelp, setOpenTabHelp] = useState<ImportTab | null>(null);

  // Shared BYOK Gemini API key state
  const [apiKey, setApiKey] = useState('');
  const [serverGeminiConfigured, setServerGeminiConfigured] = useState(false);
  const [showKeyConfig, setShowKeyConfig] = useState(false);

  // Text & Voice tab state
  const [textInput, setTextInput] = useState('');
  const [speechLang, setSpeechLang] = useState<SpeechLang>(lang === 'en' ? 'en-US' : 'ja-JP');
  const [voiceEngine, setVoiceEngine] = useState<VoiceEngine>('browser');
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [moonshineStatus, setMoonshineStatus] = useState<MoonshineProgressEvent | null>(null);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const moonshineSessionRef = useRef<MoonshineMicSession | null>(null);
  const moonshineTargetRef = useRef<'text' | 'screenshot' | 'youtube'>('text');

  // YouTube tab state
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [youtubeNotes, setYoutubeNotes] = useState('');
  const [youtubeMode, setYoutubeMode] = useState<'auto' | 'gemini' | 'local'>('auto');
  const [colorblindMode, setColorblindMode] = useColorblindModePreference();

  // Screenshot + Oral/Text supplement tab state
  const [screenshotDataUrl, setScreenshotDataUrl] = useState<string | null>(null);
  const [screenshotFileName, setScreenshotFileName] = useState<string>('');
  const [screenshotNotes, setScreenshotNotes] = useState('');
  const [screenMode, setScreenMode] = useState<ScreenMode>('auto');
  const [detectedScreenKind, setDetectedScreenKind] = useState<'overview' | 'detail' | null>(null);
  const [visualOverview, setVisualOverview] = useState<OverviewVisualAnalysisResult | null>(null);
  const [detailResult, setDetailResult] = useState<ParsedDetailSlotResult | null>(null);
  const [includeWeaponsInVisual, setIncludeWeaponsInVisual] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Execution & result state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<UnifiedBuildImportResult | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(API_KEY_STORAGE);
      if (saved) setApiKey(saved);
    } catch {
      // Ignore storage errors
    }
    fetch('/api/import-unified')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { serverGeminiConfigured?: boolean } | null) => {
        if (data?.serverGeminiConfigured) setServerGeminiConfigured(true);
      })
      .catch(() => {});

    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore
      }
      moonshineSessionRef.current?.abort();
    };
  }, []);

  // Instant Stage-1 local dictionary preview for Text tab (0 API calls)
  const liveLocalPreview = useMemo(() => {
    if (activeTab !== 'text' || !textInput.trim()) return null;
    return parseTextLocally(textInput, 'text');
  }, [activeTab, textInput]);

  const displayedResult = activeTab === 'text' ? result ?? liveLocalPreview : result;

  const handleSaveApiKey = (val: string) => {
    setApiKey(val);
    try {
      if (val.trim()) {
        window.localStorage.setItem(API_KEY_STORAGE, val.trim());
      } else {
        window.localStorage.removeItem(API_KEY_STORAGE);
      }
    } catch {
      // Ignore
    }
  };

  const appendTranscriptToTarget = (
    target: 'text' | 'screenshot' | 'youtube',
    transcript: string
  ) => {
    const cleaned = transcript.trim();
    if (!cleaned) return;
    if (target === 'text') {
      setTextInput((prev) => (prev ? `${prev} ${cleaned}` : cleaned));
      setResult(null);
    } else if (target === 'screenshot') {
      setScreenshotNotes((prev) => (prev ? `${prev} ${cleaned}` : cleaned));
    } else {
      setYoutubeNotes((prev) => (prev ? `${prev} ${cleaned}` : cleaned));
    }
  };

  const toggleVoiceInput = async (target: 'text' | 'screenshot' | 'youtube') => {
    setSpeechError(null);

    if (voiceEngine === 'moonshine') {
      if (isTranscribing) return;
      if (isRecording) {
        setIsRecording(false);
        setIsTranscribing(true);
        const session = moonshineSessionRef.current;
        const activeTarget = moonshineTargetRef.current;
        moonshineSessionRef.current = null;
        try {
          if (session) {
            const transcript = await session.stopAndTranscribe((ev) => setMoonshineStatus(ev));
            if (transcript) {
              appendTranscriptToTarget(activeTarget, transcript);
            } else {
              setSpeechError(
                t(
                  '音声が検出できませんでした。マイクに近づいてもう一度お試しください。',
                  'No speech detected. Please speak closer to the mic and try again.'
                )
              );
            }
          }
          setMoonshineStatus({
            phase: 'ready',
            progress: 100,
            messageJa: 'Moonshine Tiny (JA) 準備完了',
            messageEn: 'Moonshine Tiny (JA) ready',
          });
        } catch (err) {
          setSpeechError(
            err instanceof Error
              ? err.message
              : t('Moonshine 音声認識に失敗しました', 'Moonshine transcription failed')
          );
          setMoonshineStatus(null);
        } finally {
          setIsTranscribing(false);
        }
        return;
      }

      // Start Moonshine recording (and warm up model download in parallel)
      const session = new MoonshineMicSession();
      moonshineSessionRef.current = session;
      moonshineTargetRef.current = target;
      try {
        await session.start();
        setIsRecording(true);
        if (!isMoonshineLoaded()) {
          void ensureMoonshinePipeline((ev) => setMoonshineStatus(ev)).catch(() => {
            // Will be surfaced on stopAndTranscribe if download fails
          });
        } else {
          setMoonshineStatus({
            phase: 'recording',
            progress: 100,
            messageJa: 'Moonshine Tiny (JA) で録音中... 話し終えたら「録音停止」を押してください',
            messageEn: 'Recording for Moonshine Tiny (JA)... Click Stop when done',
          });
        }
      } catch (err) {
        moonshineSessionRef.current = null;
        setIsRecording(false);
        setSpeechError(
          err instanceof Error
            ? err.message
            : t('マイクの起動に失敗しました。権限を確認してください。', 'Failed to start microphone.')
        );
      }
      return;
    }

    if (isRecording) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore
      }
      setIsRecording(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRecognition;
      webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setSpeechError(
        t(
          'このブラウザは Web Speech API（音声入力）に対応していません。Chrome / Edge をご利用ください。',
          'Web Speech API is not supported in this browser. Please use Chrome or Edge.'
        )
      );
      return;
    }

    const rec = new SpeechRec();
    rec.lang = speechLang;
    rec.continuous = true;
    rec.interimResults = false;

    rec.onresult = (ev) => {
      const chunks: string[] = [];
      for (let i = 0; i < ev.results.length; i++) {
        const resItem = ev.results[i];
        if (resItem.isFinal && resItem[0]?.transcript) {
          chunks.push(resItem[0].transcript.trim());
        }
      }
      if (chunks.length === 0) return;
      const latest = chunks[chunks.length - 1];
      appendTranscriptToTarget(target, latest);
    };

    rec.onerror = (ev) => {
      setSpeechError(t(`音声認識エラー: ${ev.error}`, `Speech recognition error: ${ev.error}`));
      setIsRecording(false);
    };
    rec.onend = () => setIsRecording(false);

    recognitionRef.current = rec;
    try {
      rec.start();
      setIsRecording(true);
    } catch {
      setSpeechError(
        t('マイクの起動に失敗しました。権限を確認してください。', 'Failed to start microphone.')
      );
      setIsRecording(false);
    }
  };

  const handleScreenshotFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError(
        t('画像ファイル（PNG/JPG/WebP）を選択してください', 'Please select an image file (PNG/JPG/WebP).')
      );
      return;
    }
    setError(null);
    setResult(null);
    setVisualOverview(null);
    setDetailResult(null);
    setScreenshotFileName(file.name);
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        const dataUrl = reader.result;
        setScreenshotDataUrl(dataUrl);
        const kind = await detectScreenshotScreenType(dataUrl);
        setDetectedScreenKind(kind);
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePasteImage = (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.startsWith('image/')) {
        const f = items[i].getAsFile();
        if (f) {
          e.preventDefault();
          handleScreenshotFile(f);
          return;
        }
      }
    }
  };

  const handleAnalyzeTextWithAI = async () => {
    if (!textInput.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/import-unified', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'text',
          text: textInput,
          apiKey: apiKey.trim() || undefined,
          forceGemini: true,
        }),
      });
      const data = (await res.json()) as UnifiedBuildImportResult & { error?: string };
      if (!res.ok) throw new Error(data.error || 'Text parse failed');
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error');
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyzeYoutube = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!youtubeUrl.trim()) {
      setError(t('YouTube URLを入力してください', 'Please enter a YouTube URL.'));
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch('/api/import-unified', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'youtube',
          url: youtubeUrl.trim(),
          extraNotes: youtubeNotes.trim() || undefined,
          apiKey: apiKey.trim() || undefined,
          mode: youtubeMode,
          colorblindMode,
        }),
      });
      const data = (await res.json()) as UnifiedBuildImportResult & { error?: string };
      if (!res.ok) throw new Error(data.error || 'YouTube import failed');
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error');
    } finally {
      setLoading(false);
    }
  };

  const runScreenshotAnalysis = async (
    manualAnchorOverride?: NormalizedRect,
    manualColGapOverride?: number
  ) => {
    setError(null);
    setDetailResult(null);
    if (!screenshotDataUrl && !screenshotNotes.trim()) {
      setError(
        t(
          'スクリーンショット画像または口頭・テキスト補足を入力してください',
          'Please attach a screenshot or enter supplementary text/voice.'
        )
      );
      return;
    }

    if (!screenshotDataUrl) {
      setResult(parseTextLocally(screenshotNotes, 'text'));
      return;
    }

    setLoading(true);
    const t0 = Date.now();
    try {
      const effectiveMode: 'overview' | 'detail' =
        screenMode === 'auto'
          ? manualAnchorOverride
            ? 'overview'
            : detectedScreenKind ?? (await detectScreenshotScreenType(screenshotDataUrl))
          : screenMode;
      setDetectedScreenKind(effectiveMode);

      if (effectiveMode === 'detail') {
        setVisualOverview(null);
        setResult(null);
        const detail = await analyzeDetailScreenshot({
          imageDataUrl: screenshotDataUrl,
          supplementaryText: screenshotNotes.trim() || undefined,
          apiKey: apiKey.trim() || undefined,
          colorblindMode,
        });
        setDetailResult(detail);
      } else {
        const overview = await analyzeOverviewScreenshot({
          imageDataUrl: screenshotDataUrl,
          supplementaryText: screenshotNotes.trim() || undefined,
          manualAnchorOverride,
          manualColGapOverride,
          apiKey: apiKey.trim() || undefined,
          serverGeminiConfigured,
          includeWeapons: includeWeaponsInVisual,
          colorblindMode,
        });
        setVisualOverview(overview);

        const merged = mergeMultimodalBuild({
          visualDraft: overview.draft,
          oralText: screenshotNotes.trim() || undefined,
          usedGeminiVisionFallback: overview.usedGeminiFallback,
          warning: overview.warning,
          diagnostics: {
            localHitCount: overview.localResolvedCount,
            geminiEscalatedCount: overview.geminiEscalatedCount,
            elapsedMs: Date.now() - t0,
          },
        });
        setResult(merged);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Visual analysis failed');
    } finally {
      setLoading(false);
    }
  };

  const hasApiKey = Boolean(apiKey.trim() || serverGeminiConfigured);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-4"
      onClick={onClose}
      onPaste={activeTab === 'screenshot' ? handlePasteImage : undefined}
    >
      <div
        className="shd-panel flex h-[80vh] max-h-[85vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-700/90 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 bg-slate-950/90 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#ff6b00]/40 bg-[#ff6b00]/15 text-[#ff6b00]">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                {t('統合ビルドインポート (日英・視覚/音声/動画)', 'Unified Build Importer (JA/EN Multimodal)')}
              </h2>
              <p className="text-xs text-slate-400">
                {t(
                  'ローカル優先照合＋閾値未満のみGemini補完・日英詳細画面上書き対応',
                  'Local-first icon matching + selective Gemini fallback & JA/EN detail overwrite'
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowKeyConfig((v) => !v)}
              className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
                hasApiKey
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                  : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-[#ff6b00]'
              }`}
            >
              <KeyRound className="h-3.5 w-3.5" />
              {hasApiKey ? t('APIキー設定済', 'API Key Ready') : t('Gemini APIキー', 'Gemini API Key')}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* BYOK API Key Drawer */}
        {showKeyConfig && (
          <div className="border-b border-slate-800 bg-slate-900/90 px-5 py-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-xs text-slate-300">
                <span className="font-bold text-white">
                  {t('BYOK Gemini APIキー設定', 'BYOK Gemini API Key')}
                </span>{' '}
                <span className="text-slate-400">
                  {t(
                    '（localStorage に保存。ローカル辞書／透過PNG照合で確定した枠はAPIを消費しません）',
                    '(Stored in localStorage. Locally resolved slots use zero API calls.)'
                  )}
                </span>
              </div>
              {serverGeminiConfigured && (
                <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                  {t('サーバー標準キー利用可', 'Server Key Available')}
                </span>
              )}
            </div>
            <div className="mt-2 flex gap-2">
              <input
                type="password"
                value={apiKey}
                onChange={(e) => handleSaveApiKey(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 font-mono text-xs text-slate-100 focus:border-[#ff6b00] focus:outline-none"
              />
              {apiKey && (
                <button
                  type="button"
                  onClick={() => handleSaveApiKey('')}
                  className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-300 hover:text-white"
                >
                  {t('クリア', 'Clear')}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Mode Tabs */}
        <div className="flex border-b border-slate-800 bg-slate-950/60 px-5 pt-2">
          {(
            [
              { id: 'text' as const, icon: FileText, label: t('テキスト・音声メモ', 'Text & Voice Memo') },
              { id: 'screenshot' as const, icon: ImageIcon, label: t('スクショ＋口頭補足', 'Screenshot + Voice/Note') },
              { id: 'youtube' as const, icon: Youtube, label: t('YouTube動画 (日/英)', 'YouTube Video (JA/EN)') },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setOpenTabHelp(null);
                  setError(null);
                  setResult(null);
                  setDetailResult(null);
                }}
                className={`flex items-center gap-1.5 border-b-2 px-4 py-2.5 text-xs font-bold transition ${
                  active
                    ? 'border-[#ff6b00] text-white'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {/* TAB 1: Text & Voice */}
          {activeTab === 'text' && (
            <div className="space-y-3">
              <div className="relative flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <label className="text-xs font-bold text-slate-300">
                    {t(
                      '日英テキスト／略称メモ（ローカルJSON辞書で即時解析・API不要）',
                      'JA / EN Shorthand Memo (Instant Local Dictionary — Zero API Cost)'
                    )}
                  </label>
                  <button
                    type="button"
                    onClick={() => setOpenTabHelp((prev) => (prev === 'text' ? null : 'text'))}
                    aria-expanded={openTabHelp === 'text'}
                    aria-label={t('テキスト・音声解析の解説を表示', 'Show Text & Voice guide')}
                    title={t('テキスト・音声解析の解説', 'Text & Voice Guide')}
                    className={`flex h-5 w-5 items-center justify-center rounded-md border text-[11px] transition ${
                      openTabHelp === 'text'
                        ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                        : 'border-slate-700 bg-slate-900 text-slate-400 hover:border-cyan-400/70 hover:text-cyan-200'
                    }`}
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                  </button>
                </div>

                {openTabHelp === 'text' && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setOpenTabHelp(null)}
                      aria-hidden="true"
                    />
                    <div className="absolute top-full left-0 z-50 mt-2 w-[420px] max-w-[92vw] rounded-xl border border-slate-700/90 bg-slate-950/98 p-4 text-left shadow-2xl ring-1 ring-cyan-500/25 backdrop-blur-md">
                      <div className="mb-2 flex items-center justify-between border-b border-slate-800 pb-1.5">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                          <HelpCircle className="h-4 w-4 text-cyan-400" />
                          {t('テキスト・音声メモ取り込みの仕組み', 'How Text & Voice Import Works')}
                        </div>
                        <button
                          type="button"
                          onClick={() => setOpenTabHelp(null)}
                          className="rounded p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <ul className="space-y-1.5 text-[11px] leading-relaxed text-slate-300">
                        <li>
                          <span className="font-bold text-emerald-300">
                            {t('① ローカル日英辞書で即時解析（API不要）：', '1. Instant Local JA/EN Dictionary (Free): ')}
                          </span>
                          {t(
                            '「スト4」「チェスカ」「オブリ」「ビジ」「コヨ」「フォックス」「コントラ」「赤4青2」「CHC / CHD / DtTooC」などの日英略称を入力と同時にローカル辞書で変換します。',
                            'Resolves JA/EN shorthand (e.g. Striker 4pc, Ceska, Oblit, Fox\'s, Contractor\'s, all red, CHC/CHD) locally with zero API calls.'
                          )}
                        </li>
                        <li>
                          <span className="font-bold text-sky-300">
                            {t('② Gemini文脈補完（任意）：', '2. Optional Gemini Context Parse: ')}
                          </span>
                          {t(
                            '長い文章メモや曖昧な表現がある場合のみ、「Gemini文脈補完を実行」でAPI解析できます（BYOK対応）。',
                            'Use "Run Gemini Context Parse" only for free-form paragraphs or ambiguous descriptions (BYOK supported).'
                          )}
                        </li>
                        <li>
                          <span className="font-bold text-orange-300">
                            {t('③ ブラウザ音声入力：', '3. Voice Input (Web Speech API): ')}
                          </span>
                          {t(
                            'ja-JP / en-US を切り替えてマイク入力でき、そのままローカル辞書で即ビルド化できます。不明部位は未確定枠として残ります。',
                            'Switch ja-JP / en-US to dictate builds hands-free. Unmentioned slots stay cleanly unconfirmed.'
                          )}
                        </li>
                      </ul>
                    </div>
                  </>
                )}
                <div className="flex flex-wrap items-center gap-2">
                  <div
                    className="flex items-center rounded-lg border border-slate-700 bg-slate-900 p-0.5 text-[11px] font-bold"
                    title={t(
                      '音声認識エンジンを切り替え（標準マイク / Moonshine Tiny JA ブラウザ内AI）',
                      'Switch voice recognition engine (Browser Web Speech / Moonshine Tiny JA In-Browser AI)'
                    )}
                  >
                    <button
                      type="button"
                      disabled={isRecording || isTranscribing}
                      onClick={() => {
                        setVoiceEngine('browser');
                        setSpeechError(null);
                      }}
                      className={`rounded px-2 py-0.5 transition disabled:opacity-50 ${
                        voiceEngine === 'browser' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {t('標準マイク', 'Browser')}
                    </button>
                    <button
                      type="button"
                      disabled={isRecording || isTranscribing}
                      onClick={() => {
                        setVoiceEngine('moonshine');
                        setSpeechError(null);
                      }}
                      className={`rounded px-2 py-0.5 transition disabled:opacity-50 ${
                        voiceEngine === 'moonshine'
                          ? 'bg-cyan-600 text-white'
                          : 'text-slate-400 hover:text-cyan-200'
                      }`}
                    >
                      {t('✨ Moonshine AI (JA)', '✨ Moonshine AI (JA)')}
                    </button>
                  </div>

                  {voiceEngine === 'browser' && (
                    <div className="flex items-center rounded-lg border border-slate-700 bg-slate-900 p-0.5 text-[11px] font-bold">
                      <button
                        type="button"
                        onClick={() => setSpeechLang('ja-JP')}
                        className={`rounded px-2 py-0.5 ${
                          speechLang === 'ja-JP' ? 'bg-[#ff6b00] text-white' : 'text-slate-400'
                        }`}
                      >
                        ja-JP
                      </button>
                      <button
                        type="button"
                        onClick={() => setSpeechLang('en-US')}
                        className={`rounded px-2 py-0.5 ${
                          speechLang === 'en-US' ? 'bg-[#ff6b00] text-white' : 'text-slate-400'
                        }`}
                      >
                        en-US
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={isTranscribing}
                    onClick={() => void toggleVoiceInput('text')}
                    className={`flex items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-bold transition disabled:cursor-wait disabled:opacity-70 ${
                      isRecording
                        ? 'animate-pulse border-red-500 bg-red-500/20 text-red-200'
                        : voiceEngine === 'moonshine'
                        ? 'border-cyan-500/60 bg-cyan-500/15 text-cyan-100 hover:border-cyan-400'
                        : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-[#ff6b00]'
                    }`}
                  >
                    {isTranscribing ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-cyan-300" />
                    ) : isRecording ? (
                      <MicOff className="h-3.5 w-3.5" />
                    ) : (
                      <Mic className="h-3.5 w-3.5 text-[#ff6b00]" />
                    )}
                    {isTranscribing
                      ? t('文字起こし中...', 'Transcribing...')
                      : isRecording
                      ? t('録音停止', 'Stop Mic')
                      : t('音声入力', 'Voice Input')}
                  </button>
                </div>
              </div>

              {voiceEngine === 'moonshine' && (
                <div className="rounded-lg border border-cyan-500/35 bg-cyan-950/20 px-3 py-2 text-[11px] text-cyan-100">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-cyan-300">
                      {moonshineStatus
                        ? pick(moonshineStatus.messageJa, moonshineStatus.messageEn)
                        : t(
                            'Moonshine Tiny (JA) ブラウザ内AIモード（完全無料・APIキー不要・初回のみ約40MBキャッシュ）',
                            'Moonshine Tiny (JA) In-Browser AI (Free, no API key, ~40MB cached on first use)'
                          )}
                    </span>
                    {typeof moonshineStatus?.progress === 'number' && moonshineStatus.phase === 'loading' && (
                      <span className="font-mono-num text-[10px] font-bold text-cyan-200">
                        {moonshineStatus.progress}%
                      </span>
                    )}
                  </div>
                  {typeof moonshineStatus?.progress === 'number' && moonshineStatus.phase === 'loading' && (
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full bg-cyan-400 transition-all duration-200"
                        style={{ width: `${moonshineStatus.progress}%` }}
                      />
                    </div>
                  )}
                </div>
              )}

              <textarea
                rows={10}
                value={textInput}
                onChange={(e) => {
                  setTextInput(e.target.value);
                  setResult(null);
                }}
                placeholder={t(
                  "例: スト4 胴グルポオブリ 頭コヨ 膝フォックス 手コントラ 赤4青2 クリ率 クリダメ\nExample: 4pc Striker, Ceska chest Oblit, Grupo bp Vigi, Coyote, Fox's, Contractor's, all red, CHC CHD DtTooC",
                  "Example: 4pc Striker, Ceska chest Oblit, Coyote, Fox's, Contractor's, St. Elmo, all red, CHC CHD DtTooC\n例: スト4 胴グルポオブリ 頭コヨ 赤4青2"
                )}
                className="min-h-[220px] w-full resize-y rounded-xl border border-slate-700 bg-slate-950 p-3.5 text-sm leading-relaxed text-white placeholder-slate-500 focus:border-[#ff6b00] focus:outline-none"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setTextInput('エルモ スト4 胴チェスカオブリ 頭コヨ 赤4青2 クリ率 クリダメ クルセ盾 リバイバー');
                      setResult(null);
                    }}
                    className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-slate-300 hover:border-slate-500"
                  >
                    {t('サンプル(日本語略称)', 'Sample (JA Shorthand)')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTextInput("4pc Striker, Ceska chest Oblit, Coyote's, Fox's, Contractor's, all red, CHC CHD DtTooC");
                      setResult(null);
                    }}
                    className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-slate-300 hover:border-slate-500"
                  >
                    {t('サンプル(英語略称)', 'Sample (EN Shorthand)')}
                  </button>
                </div>

                {hasApiKey && textInput.trim() && (
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleAnalyzeTextWithAI}
                    className="flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/15 px-3 py-1.5 text-xs font-bold text-sky-200 hover:bg-sky-500/25 disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                    {t('Gemini文脈補完を実行', 'Run Gemini Context Parse')}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: Screenshot + Oral/Text Supplement */}
          {activeTab === 'screenshot' && (
            <div className="space-y-3">
              <div className="relative flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-slate-300">
                  <span>{t('画面種別:', 'Screen Type:')}</span>
                  {(
                    [
                      { id: 'auto' as const, label: t('自動判別', 'Auto') },
                      { id: 'overview' as const, label: t('一覧画面 (6部位分割)', 'Overview (6-Slot)') },
                      { id: 'detail' as const, label: t('装備詳細 (部位上書き)', 'Item Detail (Overwrite)') },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setScreenMode(m.id)}
                      className={`rounded-md border px-2 py-0.5 text-[11px] font-bold transition ${
                        screenMode === m.id
                          ? 'border-[#ff6b00] bg-[#ff6b00]/20 text-orange-200'
                          : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-white'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setOpenTabHelp((prev) => (prev === 'screenshot' ? null : 'screenshot'))}
                    aria-expanded={openTabHelp === 'screenshot'}
                    aria-label={t('スクショ解析の解説を表示', 'Show Screenshot Analysis guide')}
                    title={t('スクショ解析の解説', 'Screenshot Analysis Guide')}
                    className={`flex h-5 w-5 items-center justify-center rounded-md border text-[11px] transition ${
                      openTabHelp === 'screenshot'
                        ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                        : 'border-slate-700 bg-slate-900 text-slate-400 hover:border-cyan-400/70 hover:text-cyan-200'
                    }`}
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                  </button>
                  {detectedScreenKind && (
                    <span className="rounded bg-cyan-500/20 px-1.5 py-0.5 text-[10px] text-cyan-200">
                      {detectedScreenKind === 'overview'
                        ? t('自動判定: 一覧画面', 'Detected: Overview')
                        : t('自動判定: 詳細画面', 'Detected: Detail')}
                    </span>
                  )}
                </div>

                {openTabHelp === 'screenshot' && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setOpenTabHelp(null)}
                      aria-hidden="true"
                    />
                    <div className="absolute top-full left-0 z-50 mt-2 w-[440px] max-w-[92vw] rounded-xl border border-slate-700/90 bg-slate-950/98 p-4 text-left shadow-2xl ring-1 ring-cyan-500/25 backdrop-blur-md">
                      <div className="mb-2 flex items-center justify-between border-b border-slate-800 pb-1.5">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                          <HelpCircle className="h-4 w-4 text-cyan-400" />
                          {t('スクショ解析の使い方・精度のコツ', 'How Screenshot Analysis Works')}
                        </div>
                        <button
                          type="button"
                          onClick={() => setOpenTabHelp(null)}
                          className="rounded p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <ul className="space-y-1.5 text-[11px] leading-relaxed text-slate-300">
                        <li>
                          <span className="font-bold text-orange-300">
                            {t('① 一覧画面（6部位分割）：', '1. Inventory Overview (6-Slot Split): ')}
                          </span>
                          {t(
                            '2列×3段の装備枠を自動検出し、ブランドロゴ・緑透かし・エキゾタレント・ボディ／バックパックタレント・コア色を事前学習PNG（259種）でローカル照合。曖昧な枠のみGemini Visionで補完します。',
                            'Auto-detects the 2×3 armor grid and locally matches brand logos, gearset watermarks, exotic & chest/backpack talents, and core colors against 259 trained PNG templates; only ambiguous slots escalate to Gemini.'
                          )}
                        </li>
                        <li>
                          <span className="font-bold text-cyan-300">
                            {t('② 装備詳細画面（部位上書き）：', '2. Item Detail Screen (Pinpoint Overwrite): ')}
                          </span>
                          {t(
                            '1部位のステータス詳細スクショ（日英両対応）を読み込むと、該当部位の正式名・ロール数値(%)・MOD・タレントだけを上書きします。エディタ側の各スロットカードへ直接ドロップも可能です。',
                            'Parses JA/EN single-item detail screens to overwrite exact roll %, MODs, and talent for that slot only. You can also drop detail screenshots directly onto any gear card.'
                          )}
                        </li>
                        <li>
                          <span className="font-bold text-emerald-300">
                            {t('③ 枠ズレ補正＆同時口頭補足：', '3. Guide Adjustment & Voice/Text Supplement: ')}
                          </span>
                          {t(
                            '解析後に「▲1段上 / ▼1段下」「列間隔」「ドラッグ枠」で位置を微調整して再解析できます。下の補足欄にMODやネームド名（例：膝フォックス、PFE）を添えると死角も自動補完します。',
                            'Fine-tune the 2×3 overlay using ▲/▼ row shift, Col Gap, or drag handles and re-analyze. Add MODs or Named items in the supplement field to fill visual blind spots.'
                          )}
                        </li>
                      </ul>
                    </div>
                  </>
                )}

                <div className="flex items-center gap-2">
                  {onOpenTalentBuilder && (
                    <button
                      type="button"
                      onClick={onOpenTalentBuilder}
                      className="rounded-md border border-amber-500/50 bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold text-amber-200 hover:bg-amber-500/25"
                    >
                      {t('タレントPNG作成', 'Talent PNG Builder')}
                    </button>
                  )}
                  <label className="flex items-center gap-1.5 text-[11px] text-slate-400">
                    <input
                      type="checkbox"
                      checked={includeWeaponsInVisual}
                      onChange={(e) => setIncludeWeaponsInVisual(e.target.checked)}
                      className="rounded border-slate-600 bg-slate-900 accent-[#ff6b00]"
                    />
                    {t('武器スロットも照合', 'Include Weapons')}
                  </label>
                </div>
              </div>

              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const f = e.dataTransfer.files?.[0];
                  if (f) handleScreenshotFile(f);
                }}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-700 bg-slate-950/70 text-center transition hover:border-[#ff6b00] ${
                  screenshotDataUrl ? 'p-4' : 'min-h-[210px] p-6'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleScreenshotFile(f);
                  }}
                />
                {screenshotDataUrl ? (
                  <div className="flex w-full items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={screenshotDataUrl}
                        alt="Screenshot preview"
                        className="h-20 w-36 rounded border border-slate-700 object-cover"
                      />
                      <div className="text-left">
                        <div className="text-xs font-bold text-white">{screenshotFileName}</div>
                        <div className="text-[11px] text-slate-400">
                          {t('クリックまたは別の画像をドロップして差し替え', 'Click or drop another image to replace')}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setScreenshotDataUrl(null);
                        setVisualOverview(null);
                        setDetailResult(null);
                        setResult(null);
                      }}
                      className="rounded border border-slate-700 bg-slate-800 px-2 py-1 text-[11px] text-slate-300 hover:text-white"
                    >
                      {t('クリア', 'Clear')}
                    </button>
                  </div>
                ) : (
                  <>
                    <Upload className="mb-2.5 h-8 w-8 text-slate-400" />
                    <div className="text-sm font-bold text-slate-200">
                      {t(
                        'インベントリ一覧 / 装備詳細スクショをドロップ・選択、または Ctrl+V で貼付',
                        'Drop / Select Inventory Overview or Item Detail Screenshot, or Paste with Ctrl+V'
                      )}
                    </div>
                    <div className="mt-1.5 flex items-center gap-1 text-xs text-slate-500">
                      <ClipboardPaste className="h-3.5 w-3.5" />
                      {t(
                        'ローカル透過PNG照合を先行実行し、曖昧な枠のみGemini Visionへフォールバック',
                        'Runs local PNG matching first; only ambiguous slots fall back to Gemini Vision'
                      )}
                    </div>
                  </>
                )}
              </div>

              {/* Simultaneous Oral / Text Supplement */}
              <div className="rounded-lg border border-violet-500/30 bg-violet-500/5 px-2.5 py-2">
                <ColorblindModeSelector
                  value={colorblindMode}
                  onChange={setColorblindMode}
                  detected={visualOverview?.colorblind.isColorblind ? visualOverview.colorblind.mode : null}
                />
                {visualOverview?.colorblind.isColorblind && (
                  <p className="mt-1 text-[10.5px] text-violet-200/90">
                    {pick(visualOverview.colorblind.reasonJa, visualOverview.colorblind.reasonEn)}
                    {visualOverview.crossRarityResolvedSlots.length > 0 &&
                      t(
                        ` / 形状優先でレアリティ補正: ${visualOverview.crossRarityResolvedSlots.join(', ')}`,
                        ` / Rarity corrected by shape: ${visualOverview.crossRarityResolvedSlots.join(', ')}`
                      )}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-300">
                    {t(
                      '同時入力：口頭補足（マイク音声）またはテキストメモ（MOD・ネームド・タレント補完）',
                      'Simultaneous Input: Voice Supplement or Text Note (Fills MODs, Named, Talents)'
                    )}
                  </label>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={isRecording || isTranscribing}
                      onClick={() =>
                        setVoiceEngine((v) => (v === 'browser' ? 'moonshine' : 'browser'))
                      }
                      className={`rounded border px-2 py-0.5 text-[11px] font-bold transition disabled:opacity-50 ${
                        voiceEngine === 'moonshine'
                          ? 'border-cyan-500/60 bg-cyan-500/20 text-cyan-200'
                          : 'border-slate-700 bg-slate-900 text-slate-300'
                      }`}
                      title={t('音声認識エンジンを切替', 'Switch voice engine')}
                    >
                      {voiceEngine === 'moonshine' ? '✨ Moonshine AI' : speechLang}
                    </button>
                    <button
                      type="button"
                      disabled={isTranscribing}
                      onClick={() => void toggleVoiceInput('screenshot')}
                      className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold disabled:opacity-70 ${
                        isRecording
                          ? 'animate-pulse border-red-500 bg-red-500/20 text-red-200'
                          : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-[#ff6b00]'
                      }`}
                    >
                      {isTranscribing ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-cyan-300" />
                      ) : isRecording ? (
                        <MicOff className="h-3.5 w-3.5" />
                      ) : (
                        <Mic className="h-3.5 w-3.5 text-[#ff6b00]" />
                      )}
                      {isTranscribing
                        ? t('解析中...', 'Working...')
                        : isRecording
                        ? t('停止', 'Stop')
                        : t('音声補足', 'Voice Note')}
                    </button>
                  </div>
                </div>
                <textarea
                  rows={3}
                  value={screenshotNotes}
                  onChange={(e) => setScreenshotNotes(e.target.value)}
                  placeholder={t(
                    '例: 膝はフォックス、MODはPFE、胸タレントはオブリテレイト、ガンナー、クルセ盾',
                    "Example: Kneepads are Fox's, PFE mods, Obliterate chest, Gunner, Crusader shield"
                  )}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-xs text-white placeholder-slate-500 focus:border-[#ff6b00] focus:outline-none"
                />
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={() => runScreenshotAnalysis()}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#ff6b00] py-2.5 text-sm font-bold text-white shadow-lg transition hover:bg-[#ff8528] disabled:opacity-50"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Layers className="h-4 w-4" />}
                {loading
                  ? t('スロット分割・ローカル照合＆マルチモーダル解析中...', 'Analyzing Slots & Merging...')
                  : t('スクショ＋口頭補足を解析', 'Analyze Screenshot + Supplement')}
              </button>

              {/* Visual Debug Overlay (Draggable 2x3 Anchor Guide + Per-Slot Enhanced Crops) */}
              {screenshotDataUrl && visualOverview && (
                <VisualDebugOverlay
                  imageDataUrl={screenshotDataUrl}
                  anchorRect={visualOverview.anchor.anchorRect}
                  colGapRatio={visualOverview.anchor.colGapRatio}
                  anchorConfidence={visualOverview.anchor.confidence}
                  slotDebug={visualOverview.slotDebug}
                  reanalyzing={loading}
                  onReanalyzeWithRect={(nextRect, nextGap) =>
                    runScreenshotAnalysis(nextRect, nextGap)
                  }
                />
              )}

              {/* Detail Screen Pinpoint Overwrite Preview */}
              {detailResult && (
                <div className="space-y-3 rounded-xl border border-cyan-500/45 bg-cyan-950/25 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-bold text-cyan-100">
                      <CheckCircle2 className="h-4 w-4 text-cyan-400" />
                      {t(
                        `詳細画面を検出（対象部位: ${detailResult.targetSlot}）`,
                        `Detail Screen Parsed (Target Slot: ${detailResult.targetSlot})`
                      )}
                    </div>
                    <span className="rounded bg-cyan-500/20 px-2 py-0.5 text-[10px] font-bold text-cyan-200">
                      {detailResult.rawName || detailResult.itemId || detailResult.weaponId || detailResult.targetSlot}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 text-xs">
                    {detailResult.detectedLines.map((line, i) => (
                      <span
                        key={i}
                        className="rounded border border-cyan-500/30 bg-slate-900/80 px-2 py-0.5 text-slate-200"
                      >
                        {line}
                      </span>
                    ))}
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        const applied = applyDetailOverwriteToBuild(currentBuild, detailResult);
                        onApplyDetailOverwrite?.(applied.nextBuild, applied.summary);
                        onClose();
                      }}
                      className="rounded-lg bg-cyan-600 px-4 py-2 text-xs font-bold text-white hover:bg-cyan-500"
                    >
                      {t('この部位のみ現在ビルドへ上書き', 'Overwrite Target Slot Only')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: YouTube URL */}
          {activeTab === 'youtube' && (
            <form onSubmit={handleAnalyzeYoutube} className="space-y-3">
              <div className="rounded-lg border border-violet-500/30 bg-violet-500/5 px-2.5 py-2">
                <ColorblindModeSelector
                  value={colorblindMode}
                  onChange={setColorblindMode}
                  detected={result?.diagnostics?.detectedColorblindMode ?? null}
                />
              </div>
              <div className="relative">
                <div className="mb-1 flex items-center gap-1.5">
                  <label className="text-xs font-bold text-slate-300">
                    {t('YouTube 動画URL（日本語・英語動画の両対応）', 'YouTube Video URL (JA & EN Videos Supported)')}
                  </label>
                  <button
                    type="button"
                    onClick={() => setOpenTabHelp((prev) => (prev === 'youtube' ? null : 'youtube'))}
                    aria-expanded={openTabHelp === 'youtube'}
                    aria-label={t('YouTube動画取り込みの解説を表示', 'Show YouTube Import guide')}
                    title={t('YouTube動画取り込みの解説', 'YouTube Import Guide')}
                    className={`flex h-5 w-5 items-center justify-center rounded-md border text-[11px] transition ${
                      openTabHelp === 'youtube'
                        ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                        : 'border-slate-700 bg-slate-900 text-slate-400 hover:border-cyan-400/70 hover:text-cyan-200'
                    }`}
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                  </button>
                </div>

                {openTabHelp === 'youtube' && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setOpenTabHelp(null)}
                      aria-hidden="true"
                    />
                    <div className="absolute top-7 left-0 z-50 w-[420px] max-w-[92vw] rounded-xl border border-slate-700/90 bg-slate-950/98 p-4 text-left shadow-2xl ring-1 ring-cyan-500/25 backdrop-blur-md">
                      <div className="mb-2 flex items-center justify-between border-b border-slate-800 pb-1.5">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                          <HelpCircle className="h-4 w-4 text-cyan-400" />
                          {t('YouTube動画（総合取り込み）の仕組み', 'How Unified YouTube Import Works')}
                        </div>
                        <button
                          type="button"
                          onClick={() => setOpenTabHelp(null)}
                          className="rounded p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <ul className="space-y-1.5 text-[11px] leading-relaxed text-slate-300">
                        <li>
                          <span className="font-bold text-orange-300">
                            {t('① 総合取り込み vs YouTubeトレイ：', '1. Unified Import vs YouTube Tray: ')}
                          </span>
                          {t(
                            'こちらは動画全体のビルドをバイリンガル辞書で名寄せして一括反映します（BYOK対応）。現在のビルドに一部だけドラッグ＆ドロップしたい場合はヘッダーの「YouTubeトレイ」をご利用ください。',
                            'This tab normalizes the entire video build via the bilingual dictionary for one-click apply (BYOK). Use the header "YouTube Tray" to drag individual parts into an existing build.'
                          )}
                        </li>
                        <li>
                          <span className="font-bold text-sky-300">
                            {t('② 日英両動画＆解析モード：', '2. JA/EN Videos & Modes: ')}
                          </span>
                          {t(
                            '海外英語動画でも自動的に日本語名／英語名へ切替表示可能。「ローカル辞書のみ」はAPI消費ゼロ、「自動」は字幕＋概要欄に応じて最適解析します。',
                            'English videos automatically map to JA/EN names. "Local Only" uses zero API calls; "Auto" picks the best pipeline for captions/descriptions.'
                          )}
                        </li>
                        <li>
                          <span className="font-bold text-emerald-300">
                            {t('③ 補足メモ・音声併用：', '3. Supplement Note / Voice: ')}
                          </span>
                          {t(
                            '字幕がオフの動画や概要欄が短い動画でも、補足メモ欄にキーワードや動画内スクショの補足を添えることで高精度に補完できます。',
                            'For videos without captions, add shorthand notes or voice cues in the supplement box to complete the build.'
                          )}
                        </li>
                      </ul>
                    </div>
                  </>
                )}
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-[#ff6b00] focus:outline-none"
                  />
                  <select
                    value={youtubeMode}
                    onChange={(e) => setYoutubeMode(e.target.value as 'auto' | 'gemini' | 'local')}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs font-bold text-slate-200"
                  >
                    <option value="auto">{t('自動 (推奨)', 'Auto')}</option>
                    <option value="local">{t('ローカル辞書のみ', 'Local Only')}</option>
                    <option value="gemini">{t('Gemini優先', 'Gemini First')}</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-300">
                    {t('補足メモ・音声入力（任意）', 'Supplementary Notes / Voice (Optional)')}
                  </label>
                  <button
                    type="button"
                    onClick={() => toggleVoiceInput('youtube')}
                    className="flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] font-bold text-slate-300 hover:border-[#ff6b00]"
                  >
                    {isRecording ? <MicOff className="h-3 w-3 text-red-400" /> : <Mic className="h-3 w-3 text-[#ff6b00]" />}
                    {speechLang}
                  </button>
                </div>
                <textarea
                  rows={4}
                  value={youtubeNotes}
                  onChange={(e) => setYoutubeNotes(e.target.value)}
                  placeholder={t(
                    '動画で口頭説明されたMODや補足（例: PFE 3積み、赤4青2）',
                    'Oral notes mentioned in video (e.g. 3x PFE mods, 4 red 2 blue)'
                  )}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-xs text-white placeholder-slate-500 focus:border-[#ff6b00] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#ff6b00] py-2.5 text-sm font-bold text-white shadow-lg transition hover:bg-[#ff8528] disabled:opacity-50"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Youtube className="h-4 w-4" />}
                {loading
                  ? t('YouTube動画を解析中...', 'Analyzing YouTube Video...')
                  : t('YouTube動画を解析', 'Analyze YouTube Video')}
              </button>
            </form>
          )}

          {/* Errors */}
          {(error || speechError) && (
            <div className="flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              <span>{error || speechError}</span>
            </div>
          )}

          {/* Live / Completed Parse Result Preview */}
          {displayedResult && (
            <div className="space-y-3 rounded-xl border border-slate-700/80 bg-slate-900/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span className="text-sm font-bold text-white">
                    {pick(displayedResult.build.name, displayedResult.build.nameEn)}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-slate-300">
                    {displayedResult.method}
                  </span>
                  {displayedResult.diagnostics && (
                    <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-emerald-300">
                      Local {displayedResult.diagnostics.localHitCount} / Gemini{' '}
                      {displayedResult.diagnostics.geminiEscalatedCount}
                    </span>
                  )}
                  {displayedResult.unconfirmedSlots.length > 0 && (
                    <span className="rounded bg-amber-500/20 px-2 py-0.5 text-amber-300">
                      {t(
                        `未確定枠 ${displayedResult.unconfirmedSlots.length}`,
                        `${displayedResult.unconfirmedSlots.length} Unconfirmed`
                      )}
                    </span>
                  )}
                  {displayedResult.conflicts.length > 0 && (
                    <span className="rounded bg-rose-500/20 px-2 py-0.5 text-rose-200">
                      {t(
                        `視覚/口頭差異 ${displayedResult.conflicts.length}`,
                        `${displayedResult.conflicts.length} Conflict(s)`
                      )}
                    </span>
                  )}
                </div>
              </div>

              {displayedResult.warning && (
                <div className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                  {displayedResult.warning}
                </div>
              )}

              {displayedResult.conflicts.length > 0 && (
                <div className="space-y-1 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-[11px] text-rose-200">
                  {displayedResult.conflicts.map((c, idx) => (
                    <div key={idx}>⚠ [{c.slot}] {c.note}</div>
                  ))}
                </div>
              )}

              {/* Compact 6-slot Gear & 3-slot Weapon Preview */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {GEAR_SLOTS_ORDER.map((slot) => {
                  const g = displayedResult.build.gear[slot];
                  const meta = displayedResult.slotMeta[slot];
                  const confirmed = meta?.confirmed ?? Boolean(g.itemId || g.customNameJa);
                  const disp = getGearDisplayName(g);
                  return (
                    <div
                      key={slot}
                      className={`rounded-lg border px-2.5 py-2 text-xs ${
                        confirmed
                          ? 'border-slate-700 bg-slate-950/80'
                          : 'border-dashed border-slate-700/70 bg-slate-950/30 opacity-70'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] text-slate-400">
                        <span>{pick(GEAR_SLOT_META[slot].nameJa, GEAR_SLOT_META[slot].nameEn)}</span>
                        {!confirmed && (
                          <span className="text-amber-400">{t('未確定', 'Unconfirmed')}</span>
                        )}
                      </div>
                      <div className="mt-0.5 truncate font-bold text-slate-100">
                        {confirmed
                          ? isEn
                            ? disp.nameEn
                            : disp.nameJa
                          : t('未確定枠', 'Unconfirmed Slot')}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-3 gap-2">
                {(['primary', 'secondary', 'sidearm'] as const).map((wSlot) => {
                  const w = displayedResult.build.weapons[wSlot];
                  const def = w.weaponId ? WEAPONS.find((x) => x.id === w.weaponId) : undefined;
                  const confirmed = Boolean(def || w.customNameJa);
                  return (
                    <div
                      key={wSlot}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs ${
                        confirmed
                          ? 'border-slate-700 bg-slate-950/80'
                          : 'border-dashed border-slate-700/70 bg-slate-950/30 opacity-65'
                      }`}
                    >
                      <div className="text-[10px] text-slate-400">
                        {pick(WEAPON_SLOT_META[wSlot].nameJa, WEAPON_SLOT_META[wSlot].nameEn)}
                      </div>
                      <div className="truncate font-bold text-slate-200">
                        {confirmed
                          ? def
                            ? pick(def.nameJa, def.nameEn)
                            : w.customNameJa
                          : t('未確定', 'Unconfirmed')}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Apply buttons */}
              <div className="flex flex-wrap justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onApplyUnified(displayedResult, 'merge_confirmed');
                    onClose();
                  }}
                  className="rounded-lg border border-slate-600 bg-slate-800 px-3.5 py-2 text-xs font-bold text-slate-100 hover:border-[#ff6b00] hover:bg-slate-700"
                >
                  {t('判明部位のみ現在ビルドへ上書き', 'Merge Confirmed Slots Only')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onApplyUnified(displayedResult, 'replace');
                    onClose();
                  }}
                  className="rounded-lg bg-[#ff6b00] px-4 py-2 text-xs font-bold text-white shadow hover:bg-[#ff8528]"
                >
                  {t('エディターへ反映（未確定枠を保持）', 'Apply to Editor (Keep Unconfirmed)')}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
