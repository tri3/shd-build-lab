'use client';

import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Bug,
  ChevronDown,
  ExternalLink,
  FileText,
  HelpCircle,
  Image as ImageIcon,
  KeyRound,
  MessageSquarePlus,
  Search,
  ShieldCheck,
  Sliders,
  Sparkles,
  Wrench,
  X,
  Youtube,
} from 'lucide-react';
import { FAQ_CATEGORIES, FAQ_ITEMS, FaqCategory } from '@/data/faqHelp';
import {
  buildGithubBugReportUrl,
  buildGithubFeatureRequestUrl,
  GOOGLE_FEEDBACK_FORM_URL,
} from '@/lib/feedback';
import { useLanguage } from '@/lib/i18n';

type GuideSection = 'qa' | 'quickstart' | 'text' | 'screenshot' | 'youtube' | 'editor' | 'settings';

interface Props {
  onClose: () => void;
  bugReportUrl?: string;
  onOpenUnified?: () => void;
  onOpenYoutubeTray?: () => void;
  onOpenTalentBuilder?: () => void;
}

export default function UserGuideModal({
  onClose,
  bugReportUrl,
  onOpenUnified,
  onOpenYoutubeTray,
  onOpenTalentBuilder,
}: Props) {
  const { isEn, t, pick } = useLanguage();
  const [section, setSection] = useState<GuideSection>('qa');
  const [faqCategory, setFaqCategory] = useState<'all' | FaqCategory>('all');
  const [faqQuery, setFaqQuery] = useState('');
  const [openFaqIds, setOpenFaqIds] = useState<Set<string>>(
    () => new Set(['faq-author-safety', 'faq-templates', 'faq-colorblind'])
  );

  const filteredFaqs = useMemo(() => {
    const q = faqQuery.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      if (faqCategory !== 'all' && item.category !== faqCategory) return false;
      if (!q) return true;
      const hay = `${item.qJa} ${item.qEn} ${item.aJa} ${item.aEn} ${item.tags.join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [faqCategory, faqQuery]);

  const toggleFaq = (id: string) => {
    setOpenFaqIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const tabs: { id: GuideSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'qa', label: t(`Q&A ヘルプ (${FAQ_ITEMS.length})`, `Q&A Help (${FAQ_ITEMS.length})`), icon: HelpCircle },
    { id: 'quickstart', label: t('はじめに・全体像', 'Quick Start'), icon: BookOpen },
    { id: 'text', label: t('テキスト・音声', 'Text & Voice'), icon: FileText },
    { id: 'screenshot', label: t('スクショ解析', 'Screenshots'), icon: ImageIcon },
    { id: 'youtube', label: t('YouTube連携', 'YouTube'), icon: Youtube },
    { id: 'editor', label: t('編集・試算・共有', 'Edit & Share'), icon: Sliders },
    { id: 'settings', label: t('APIキー・PNG・知財', 'API / PNG / IP'), icon: KeyRound },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-4"
      onClick={onClose}
    >
      <div
        className="shd-panel flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-700/90 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 bg-slate-950/90 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-500/45 bg-cyan-500/15 text-cyan-300">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                {t('SHD BUILD LAB 総合使い方ガイド', 'SHD BUILD LAB — Comprehensive User Guide')}
              </h2>
              <p className="text-xs text-slate-400">
                {t(
                  'テキスト・音声・スクショ・YouTube動画を統合したディビジョン2 日英ビルド解析エディター',
                  'Unified JA/EN Division 2 Build Analyzer for Text, Voice, Screenshots, and YouTube Videos'
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('閉じる', 'Close')}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Section Tabs */}
        <div className="flex flex-wrap gap-1 border-b border-slate-800 bg-slate-950/70 px-4 pt-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = section === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSection(tab.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-t-lg border-b-2 px-3 py-2 text-xs font-bold transition ${
                  active
                    ? 'border-[#ff6b00] bg-slate-900/90 text-white'
                    : 'border-transparent text-slate-400 hover:bg-slate-900/40 hover:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5 text-xs leading-relaxed text-slate-300">
          {/* 0. Q&A Help */}
          {section === 'qa' && (
            <div className="space-y-4">
              {/* Author's Note */}
              <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/8 p-3.5">
                <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span>{t('作者より', 'From the Author')}</span>
                </div>
                <p className="text-xs leading-relaxed text-slate-200">
                  {t(
                    'このビルドエディタはよくYouTubeでユーザーのビルドを参考にしている作者が「英語だといまいち説明が分かりにくいなあ。いっそのこと字幕テキストや装備画面から内容を参照してAI処理で反映させれば楽なのでは？」という思い付きから作成しました。ゲームの中身を解析するのではなく、動画やスクショ、テキストでビルドを取り込み構築するので安心してお使いいただけます。',
                    'Created by an agent who often watches YouTube build guides and thought: "English explanations can be hard to follow—wouldn\'t it be much easier to pull the build straight from captions, screenshots, and video with AI?" This tool never inspects or touches game files or memory; it only reads videos, screenshots, and text, so you can use it with complete peace of mind.'
                  )}
                </p>
              </div>

              {/* Search & Category Filter */}
              <div className="flex flex-col gap-2.5 rounded-xl border border-slate-800 bg-slate-950/75 p-3.5">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                    <input
                      type="text"
                      value={faqQuery}
                      onChange={(e) => setFaqQuery(e.target.value)}
                      placeholder={t(
                        '質問を検索（例：色覚 / 電波妨害 / プロトタイプ / APIキー / テンプレ...）',
                        'Search Q&A (e.g. colorblind, disrupt, prototype, API key, template...)'
                      )}
                      className="w-full rounded-lg border border-slate-700 bg-slate-900/90 py-1.5 pr-8 pl-8 text-xs text-white placeholder-slate-500 focus:border-[#ff6b00] focus:outline-none"
                    />
                    {faqQuery && (
                      <button
                        type="button"
                        onClick={() => setFaqQuery('')}
                        className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-white"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIds(new Set(filteredFaqs.map((f) => f.id)))}
                      className="shrink-0 whitespace-nowrap rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-slate-300 hover:border-slate-500 hover:text-white"
                    >
                      {t('すべて開く', 'Expand All')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setOpenFaqIds(new Set())}
                      className="shrink-0 whitespace-nowrap rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-slate-300 hover:border-slate-500 hover:text-white"
                    >
                      {t('すべて閉じる', 'Collapse All')}
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setFaqCategory('all')}
                    className={`shrink-0 whitespace-nowrap rounded-md border px-2.5 py-1 text-[11px] font-bold transition ${
                      faqCategory === 'all'
                        ? 'border-[#ff6b00] bg-[#ff6b00] text-white'
                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500 hover:text-white'
                    }`}
                  >
                    {t(`すべて (${FAQ_ITEMS.length})`, `All (${FAQ_ITEMS.length})`)}
                  </button>
                  {FAQ_CATEGORIES.map((cat) => {
                    const count = FAQ_ITEMS.filter((i) => i.category === cat.id).length;
                    const active = faqCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setFaqCategory(cat.id)}
                        className={`shrink-0 whitespace-nowrap rounded-md border px-2.5 py-1 text-[11px] font-bold transition ${
                          active
                            ? 'border-cyan-400 bg-cyan-600 text-white'
                            : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500 hover:text-white'
                        }`}
                      >
                        {pick(cat.labelJa, cat.labelEn)} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Q&A Accordion List */}
              {filteredFaqs.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-800 py-10 text-center text-slate-400">
                  {t('一致するQ&Aが見つかりませんでした。別のキーワードをお試しください。', 'No matching Q&A found.')}
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredFaqs.map((item) => {
                    const isOpen = openFaqIds.has(item.id);
                    const catMeta = FAQ_CATEGORIES.find((c) => c.id === item.category);
                    return (
                      <div
                        key={item.id}
                        className={`overflow-hidden rounded-xl border transition ${
                          isOpen
                            ? 'border-cyan-500/45 bg-slate-900/90'
                            : 'border-slate-800 bg-slate-950/70 hover:border-slate-700'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleFaq(item.id)}
                          aria-expanded={isOpen}
                          className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
                        >
                          <div className="flex min-w-0 items-start gap-2.5">
                            <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#ff6b00]/20 font-mono text-[11px] font-black text-[#ff8c2a]">
                              Q
                            </span>
                            <div className="min-w-0">
                              <div className="text-[12.5px] font-bold text-white">
                                {isEn ? item.qEn : item.qJa}
                              </div>
                              {catMeta && (
                                <span className="mt-1 inline-block rounded border border-slate-700/80 bg-slate-900 px-1.5 py-0.2 text-[9.5px] font-semibold text-slate-400">
                                  {pick(catMeta.labelJa, catMeta.labelEn)}
                                </span>
                              )}
                            </div>
                          </div>
                          <ChevronDown
                            className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                              isOpen ? 'rotate-180 text-cyan-300' : ''
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <div className="border-t border-slate-800/80 bg-slate-950/60 px-4 py-3">
                            <div className="flex items-start gap-2.5">
                              <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-cyan-500/20 font-mono text-[11px] font-black text-cyan-300">
                                A
                              </span>
                              <p className="whitespace-pre-line text-xs leading-relaxed text-slate-200">
                                {isEn ? item.aEn : item.aJa}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* 1. Quick Start */}
          {section === 'quickstart' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/8 p-4">
                <div className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-emerald-300">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span>{t('作者より', 'From the Author')}</span>
                </div>
                <p className="text-xs leading-relaxed text-slate-200">
                  {t(
                    'このビルドエディタはよくYouTubeでユーザーのビルドを参考にしている作者が「英語だといまいち説明が分かりにくいなあ。いっそのこと字幕テキストや装備画面から内容を参照してAI処理で反映させれば楽なのでは？」という思い付きから作成しました。ゲームの中身を解析するのではなく、動画やスクショ、テキストでビルドを取り込み構築するので安心してお使いいただけます。',
                    'Created by an agent who often watches YouTube build guides and thought: "English explanations can be hard to follow—wouldn\'t it be much easier to pull the build straight from captions, screenshots, and video with AI?" This tool never inspects or touches game files or memory; it only reads videos, screenshots, and text, so you can use it with complete peace of mind.'
                  )}
                </p>
              </div>

              <div className="rounded-xl border border-[#ff6b00]/35 bg-[#ff6b00]/8 p-4">
                <h3 className="mb-2 text-sm font-bold text-orange-200">
                  {t('3ステップでビルドを作成・解析', 'Build & Analyze in 3 Steps')}
                </h3>
                <ol className="space-y-2 text-slate-200">
                  <li>
                    <span className="font-bold text-[#ff8c2a]">STEP 1：</span>
                    {t(
                      'ヘッダー上部の「取り込み ▾」→「総合取り込み」を開き、テキスト略称・マイク音声・ゲーム画面スクショ・YouTube URL のいずれか（または組み合わせ）で取り込みます。',
                      'Open "Import ▾" -> "Unified Import" in the top bar and load from shorthand text, voice, screenshots, or a YouTube URL (or combine them).'
                    )}
                  </li>
                  <li>
                    <span className="font-bold text-[#ff8c2a]">STEP 2：</span>
                    {t(
                      'ローカル辞書・事前学習PNG（259種）で高速解析されます。スクショ枠のズレは「▲1段上 / ▼1段下」やドラッグで微調整し、曖昧な候補はワンクリックで切り替えられます。',
                      'Local dictionary + 259 trained PNG templates resolve slots fast. Fine-tune any guide shift with ▲/▼ or drag handles, and switch close candidates in 1 click.'
                    )}
                  </li>
                  <li>
                    <span className="font-bold text-[#ff8c2a]">STEP 3：</span>
                    {t(
                      'エディタ上で細部（ロール数値・MOD・SHDウォッチ・実戦DPS試算）を調整し、「保存」または「URL共有」で共有。右上の「日本語 / EN」で即座にバイリンガル切替できます。',
                      'Refine rolls, MODs, SHD Watch, and Combat DPS Sim, then Save or Share URL. Toggle JA/EN at top-right anytime.'
                    )}
                  </li>
                </ol>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
                  <div className="font-bold text-white">
                    {t('1段目：表示・言語・ガイド', 'Row 1: View, Language & Guide')}
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {t(
                      'ローカル用（ゲーム内アイコン）／Web公開用（オリジナルSVG）のプレビュー切替、日本語／EN 表示切替、このガイドを開けます。',
                      'Switch Local vs Web Public preview, toggle JA/EN UI & item names, and open this guide.'
                    )}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
                  <div className="font-bold text-white">
                    {t('2段目：取り込み＆PNG学習', 'Row 2: Import & PNG Builder')}
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {t(
                      '「総合取り込み（一括反映）」「YouTubeトレイ（パーツ個別D&D）」「タレントPNG作成」を配置しています。',
                      'Access Unified Import (full build), YouTube Tray (drag individual pieces), and Talent PNG Builder.'
                    )}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
                  <div className="font-bold text-white">
                    {t('3段目：プリセット・保存・共有', 'Row 3: Presets, Save & Share')}
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {t(
                      '定番メタビルドの読込、ブラウザ保存一覧、現在ビルドの保存、URLコピーによる共有を行えます。',
                      'Load meta presets, browse locally saved builds, save changes, or copy a shareable URL.'
                    )}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {onOpenUnified && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenUnified();
                    }}
                    className="flex items-center gap-1.5 rounded-lg border border-[#ff6b00]/60 bg-[#ff6b00]/20 px-3 py-1.5 text-xs font-bold text-orange-100 hover:bg-[#ff6b00]/30"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#ff6b00]" />
                    {t('総合取り込みを開く', 'Open Unified Import')}
                  </button>
                )}
                {onOpenYoutubeTray && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenYoutubeTray();
                    }}
                    className="flex items-center gap-1.5 rounded-lg border border-red-500/50 bg-red-500/15 px-3 py-1.5 text-xs font-bold text-red-200 hover:bg-red-500/25"
                  >
                    <Youtube className="h-3.5 w-3.5 text-red-400" />
                    {t('YouTubeトレイを開く', 'Open YouTube Tray')}
                  </button>
                )}
                {onOpenTalentBuilder && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenTalentBuilder();
                    }}
                    className="flex items-center gap-1.5 rounded-lg border border-amber-500/50 bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-500/25"
                  >
                    <Wrench className="h-3.5 w-3.5 text-amber-300" />
                    {t('タレントPNG作成を開く', 'Open Talent PNG Builder')}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* 2. Text & Voice */}
          {section === 'text' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/8 p-4">
                <h3 className="mb-1.5 text-sm font-bold text-emerald-200">
                  {t('2段階ハイブリッド解析（ローカル辞書優先 → 必要時のみGemini）', '2-Stage Parsing (Local Dictionary First -> Optional Gemini)')}
                </h3>
                <p>
                  {t(
                    '日英736エントリ・2,899略称を収録したローカルJSON辞書で入力と同時にマッチングするため、略称メモはAPIキーなし・待ち時間ゼロで即座にビルド化できます。長い文章メモや文脈解釈が必要なときだけ「Gemini文脈補完を実行」を使えます。',
                    'Matches 736 canonical items and 2,899 JA/EN aliases locally with zero API calls or latency. Use "Run Gemini Context Parse" only when parsing free-form sentences.'
                  )}
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                <h4 className="mb-2 text-xs font-bold text-white">
                  {t('使える日英略称の例', 'Supported JA / EN Shorthand Examples')}
                </h4>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
                    <div className="font-bold text-orange-300">{t('日本語略称', 'Japanese Shorthand')}</div>
                    <div className="mt-1 font-mono text-[11px] text-slate-300">
                      スト4 / ハトブレ / ハンフュ / コア強度 / オンゴ / チェスカ / グルポ / 頭コヨ / 膝フォックス / 手コントラ / ピカロ / オブリ / ビジ / エルモ / 赤4青2 / クリ率 / クリダメ / クルセ盾 / リバイバー
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
                    <div className="font-bold text-sky-300">{t('英語略称', 'English Shorthand')}</div>
                    <div className="mt-1 font-mono text-[11px] text-slate-300">
                      4pc Striker / HB / HF / Ceska / Grupo / Coyote&apos;s / Fox&apos;s / Contractor&apos;s / Picaro&apos;s / Oblit / Vigi / St. Elmo / all red / CHC / CHD / HSD / DtTooC / DtA / PFE
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                <h4 className="mb-1 text-xs font-bold text-white">
                  {t('ブラウザ音声入力（Web Speech API）', 'Browser Voice Input (Web Speech API)')}
                </h4>
                <p className="text-slate-300">
                  {t(
                    'ja-JP / en-US を切り替えて「音声入力」ボタンを押すと、話した内容がそのままテキスト欄に入りローカル辞書で解析されます。一部の部位しか言わなかった場合もエラーにならず、判明した部位だけ反映され残りは「未確定枠」になります。',
                    'Toggle ja-JP / en-US and click Voice Input to dictate builds hands-free. Partial input never errors—detected slots are filled while missing ones stay unconfirmed.'
                  )}
                </p>
              </div>
            </div>
          )}

          {/* 3. Screenshots */}
          {section === 'screenshot' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="rounded-xl border border-[#ff6b00]/35 bg-[#ff6b00]/8 p-4">
                  <h3 className="mb-1.5 text-sm font-bold text-orange-200">
                    {t('A. インベントリ一覧スクショ（6部位自動分割）', 'A. Inventory Overview (Auto 6-Slot Split)')}
                  </h3>
                  <ul className="space-y-1 text-[11px] text-slate-200">
                    <li>• {t('日本語UI・英語UI、16:9・21:9・トリミング画像に対応（Ctrl+V貼付可）。', 'Supports JA/EN UI, 16:9, 21:9, and cropped images (Ctrl+V supported).')}</li>
                    <li>• {t('黄枠＝右上ロゴ＋ボディ/バックパックタレント、緑枠＝緑チャンネル強調透かし＋多数決補完、赤枠＝エキゾタレント＋固定コア色ルールでローカル照合。', 'Matches yellow brand logos + chest/bp talents, green-channel enhanced gearset watermarks + majority consensus, and red exotic talent glyphs + immutable fixed-core rules.')}</li>
                    <li>• {t('通常ブランド／ネームド／装備セットでは3D防具シルエットを使わず誤認を防止。', 'Never uses generic 3D armor silhouettes for brands/named/gearsets to prevent model-reuse misidentification.')}</li>
                    <li>• {t('確信度が閾値（72%）未満の曖昧な枠だけ Gemini Vision へフォールバック。', 'Only ambiguous slots below 72% confidence escalate to Gemini Vision.')}</li>
                  </ul>
                </div>

                <div className="rounded-xl border border-cyan-500/35 bg-cyan-500/8 p-4">
                  <h3 className="mb-1.5 text-sm font-bold text-cyan-200">
                    {t('B. 装備詳細スクショ（部位別ピンポイント上書き）', 'B. Item Detail Screen (Pinpoint Slot Overwrite)')}
                  </h3>
                  <ul className="space-y-1 text-[11px] text-slate-200">
                    <li>• {t('1部位にカーソルを合わせた詳細パネルを自動判別（日英両対応）。', 'Auto-detects single-item detail panels in both JA and EN.')}</li>
                    <li>• {t('正式名称・コア／サブ特性の正確な数値（%）・MOD種類と数値・タレントを読み取り、該当部位だけを上書き。', 'Extracts exact item name, roll %, MODs, and talent to overwrite only that target slot.')}</li>
                    <li>• {t('エディタ画面の各装備カードへ直接ドラッグ＆ドロップして上書きすることも可能です。', 'You can also drop a detail screenshot directly onto any gear slot card in the editor.')}</li>
                  </ul>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                <h4 className="mb-1.5 text-xs font-bold text-white">
                  {t('位置ズレ補正＆口頭・テキスト同時補足のコツ', 'Tips: Guide Adjustment & Simultaneous Supplement')}
                </h4>
                <ul className="space-y-1 text-[11px] text-slate-300">
                  <li>
                    • <span className="font-bold text-white">{t('枠がズレた場合：', 'If slots shift: ')}</span>
                    {t(
                      '解析結果のプレビュー上で「▲ 1段上」「▼ 1段下」「列間隔（標準10%）」または四隅ハンドルをドラッグし、「この枠で再解析」を押してください。',
                      'Use "▲ 1 Row Up", "▼ 1 Row Down", "Col Gap (default 10%)", or drag the frame handles, then click Re-analyze.'
                    )}
                  </li>
                  <li>
                    • <span className="font-bold text-white">{t('同時補足欄の活用：', 'Simultaneous Supplement: ')}</span>
                    {t(
                      '一覧画面では見えない「MOD（例：PFE、クリダメMOD）」「ネームド（例：膝フォックス、手コントラ）」「スペシャリゼーション／スキル」を下のテキスト欄またはマイク音声で添えると、視覚優先ルールのもと死角だけ自動補完されます。',
                      'Add invisible overview items (MODs, Named nicknames like Fox\'s/Contractor\'s, Specialization, Skills) via text or voice below the dropzone—they fill blind spots automatically while visual results stay primary.'
                    )}
                  </li>
                </ul>
              </div>
            </div>
          )}

          {/* 4. YouTube */}
          {section === 'youtube' && (
            <div className="space-y-4">
              <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/70">
                <table className="w-full border-collapse text-left text-[11px]">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-900/90 text-slate-200">
                      <th className="px-3 py-2 font-bold">{t('比較項目', 'Feature')}</th>
                      <th className="px-3 py-2 font-bold text-orange-300">
                        {t('総合取り込み（YouTubeタブ）', 'Unified Import (YouTube Tab)')}
                      </th>
                      <th className="px-3 py-2 font-bold text-red-300">
                        {t('YouTubeトレイ', 'YouTube Tray')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80 text-slate-300">
                    <tr>
                      <td className="px-3 py-2 font-bold text-slate-200">{t('反映方法', 'Apply Mode')}</td>
                      <td className="px-3 py-2">{t('ビルド全体を一括反映（置換／確定枠のみマージ選択可）', 'One-click full build apply (replace or merge confirmed slots)')}</td>
                      <td className="px-3 py-2">{t('パーツ一覧トレイから欲しい部位だけドラッグ＆ドロップ', 'Drag & drop individual gear/weapons/skills from the top tray')}</td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-bold text-slate-200">{t('APIキー (BYOK)', 'BYOK API Key')}</td>
                      <td className="px-3 py-2">{t('モーダル内のBYOK設定＋ローカル辞書のみモード対応', 'Supports BYOK key + zero-API Local Only mode')}</td>
                      <td className="px-3 py-2">{t('サーバー設定のAPIキーを使用', 'Uses server environment API key')}</td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-bold text-slate-200">{t('日英対応・併用', 'Bilingual & Merge')}</td>
                      <td className="px-3 py-2">{t('海外英語動画→日本語自動名寄せ、補足テキスト／スクショ併用可', 'EN->JA dictionary normalization + text/screenshot merge')}</td>
                      <td className="px-3 py-2">{t('既存ビルドを崩さず1〜2部位だけ差し替えたいときに最適', 'Ideal for swapping 1–2 pieces into your existing loadout')}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                <h4 className="mb-1 text-xs font-bold text-white">
                  {t('字幕が無い動画・解説が短い動画のコツ', 'Tips for Videos Without Captions')}
                </h4>
                <p>
                  {t(
                    '動画内のインベントリ画面をスクショして「スクショ＋口頭補足」タブに貼り付けつつ、補足欄へ動画内の解説メモを添えるか、YouTubeタブの補足欄へ要点を追記すると精度が大きく上がります。視覚と口頭で食い違いがある場合は conflictNote として確認できます。',
                    'Paste a screenshot of the video\'s inventory frame into the Screenshot tab alongside brief notes, or add extra notes in the YouTube tab. Visual/verbal disagreements are surfaced as conflict notes.'
                  )}
                </p>
              </div>
            </div>
          )}

          {/* 5. Editor & Share */}
          {section === 'editor' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                  <h4 className="mb-1.5 text-xs font-bold text-orange-200">
                    {t('ワンクリック候補切替＆未確定枠', '1-Click Candidate Switching & Unconfirmed Slots')}
                  </h4>
                  <p className="text-[11px] text-slate-300">
                    {t(
                      '酷似ロゴ（チェスカ vs グルーポ、W&H vs D&H vs R&K 等）、同型マスク（コア強度 vs インベスター等）、ネームド昇格候補がある部位には、カード下部にワンクリック切替ボタンが表示されます。読み取れなかった部位は「未確定枠」になるため、クリックして後から補完できます。',
                      'Similar logos (Ceska vs Grupo, W&H vs D&H), same-model masks, and Named candidates appear as 1-click switch pills under gear cards. Unresolved slots remain safely marked unconfirmed until you pick them.'
                    )}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                  <h4 className="mb-1.5 text-xs font-bold text-sky-200">
                    {t('バイリンガル切替・実戦DPS試算・共有', 'JA/EN Toggle, Combat DPS Sim & Sharing')}
                  </h4>
                  <p className="text-[11px] text-slate-300">
                    {t(
                      '右上の「日本語 / EN」で海外動画から読み込んだビルドを日本語名で確認したり、逆に日本語で組んだビルドを英語名に切り替えて共有できます。右側パネルでスタック数・カバー外・クリティカル・アーマー等を反映した実戦DPSを試算し、「保存」や「URL共有」で残せます。',
                      'Switch JA/EN anytime to translate imported builds. Simulate realistic DPS with stacks/DtTooC/crit in the right panel, then Save locally or copy a Share URL.'
                    )}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 6. Settings, PNG Builder & IP */}
          {section === 'settings' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                <h4 className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-white">
                  <KeyRound className="h-4 w-4 text-[#ff6b00]" />
                  {t('BYOK（ユーザーGemini APIキー）設定', 'BYOK (Bring Your Own Gemini API Key)')}
                </h4>
                <p className="text-[11px] text-slate-300">
                  {t(
                    '「総合取り込み」右上の「APIキー設定」から自身のGemini APIキーを入力すると、ブラウザの localStorage にのみ保存されます。ローカル辞書や事前学習PNGで確定した枠はAPIを一切呼ばないため、消費を最小限に抑えられます。',
                    'Enter your Gemini API key via "API Key" inside Unified Import. It is stored only in browser localStorage, and locally resolved slots never call the API.'
                  )}
                </p>
              </div>

              <div className="rounded-xl border border-amber-500/35 bg-amber-500/8 p-4">
                <h4 className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-amber-200">
                  <Wrench className="h-4 w-4 text-amber-300" />
                  {t('タレントPNG作成（切り抜き＆自動透過ビルダー）', 'Talent PNG Builder (Crop & Auto-Transparency)')}
                </h4>
                <p className="text-[11px] text-slate-200">
                  {t(
                    '防具タレント46種（チェスト24・バックパック22）＋武器タレント54種の計100種を登録・事前学習済みです。未登録分（テクノフォビア等）や差し替えたいアイコンがあれば、スクショを貼ってドラッグ囲みするだけで128×128透過PNG生成＆icon-model.json即時再学習が完了します。',
                    'Pre-trained with 46 gear talents (24 chest + 22 backpack) and 54 weapon talents (100 total). Paste any screenshot and drag over a talent icon to auto-extract a transparent 128×128 PNG and immediately update icon-model.json.'
                  )}
                </p>
              </div>

              <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/8 p-4">
                <h4 className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-emerald-200">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  {t('ローカル利用とWeb公開時の知財ポリシー', 'Local Use vs Web Public Mode (IP Policy)')}
                </h4>
                <ul className="space-y-1 text-[11px] text-slate-200">
                  <li>
                    •{' '}
                    {t(
                      'ゲーム内のフレーバーテキストはすべて除外し、計算・解析に必要な名称・略称・数値データに絞っています。',
                      'In-game flavor texts are stripped; catalog data focuses on names, aliases, and numerical parameters.'
                    )}
                  </li>
                  <li>
                    •{' '}
                    {t(
                      '個人PC内のローカル利用では透過PNGアセットで高精度照合できます。Web一般公開やGitHub公開を行う場合は、ゲーム由来PNG（public/icons/）を配布物に含めず、環境変数 NEXT_PUBLIC_ICON_MODE=original（100%オリジナルSVG）で運用してください。',
                      'Local mode uses local PNG assets on your machine. For public web hosting or public repositories, exclude game-derived PNGs (public/icons/) and deploy with NEXT_PUBLIC_ICON_MODE=original (100% original SVGs).'
                    )}
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-slate-950/90 px-5 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={bugReportUrl || buildGithubBugReportUrl({})}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-rose-500/45 bg-rose-500/12 px-2.5 py-1.5 text-[11px] font-bold text-rose-200 transition hover:border-rose-400 hover:bg-rose-500/20 hover:text-white"
            >
              <Bug className="h-3.5 w-3.5 shrink-0 text-rose-400" />
              <span>{t('不具合報告 (GitHub)', 'Report Bug (GitHub)')}</span>
              <ExternalLink className="h-3 w-3 shrink-0 opacity-70" />
            </a>
            <a
              href={buildGithubFeatureRequestUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1.5 text-[11px] font-bold text-amber-200 transition hover:border-amber-400 hover:bg-amber-500/20 hover:text-white"
            >
              <MessageSquarePlus className="h-3.5 w-3.5 shrink-0 text-amber-300" />
              <span>{t('データ修正・要望', 'Data Fix / Request')}</span>
              <ExternalLink className="h-3 w-3 shrink-0 opacity-70" />
            </a>
            {GOOGLE_FEEDBACK_FORM_URL ? (
              <a
                href={GOOGLE_FEEDBACK_FORM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-emerald-500/45 bg-emerald-500/12 px-2.5 py-1.5 text-[11px] font-bold text-emerald-200 transition hover:border-emerald-400 hover:bg-emerald-500/20 hover:text-white"
              >
                <span>{t('匿名フォーム (アカウント不要)', 'Anonymous Form (No Login)')}</span>
                <ExternalLink className="h-3 w-3 shrink-0 opacity-70" />
              </a>
            ) : (
              <span
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-slate-800 bg-slate-900/60 px-2.5 py-1.5 text-[10.5px] text-slate-500"
                title="NEXT_PUBLIC_FEEDBACK_FORM_URL を設定するとGoogleフォームリンクが有効になります"
              >
                {t('匿名Googleフォーム（準備中）', 'Anonymous Google Form (Not Configured)')}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-lg bg-slate-800 px-4 py-1.5 text-xs font-bold text-white transition hover:bg-slate-700"
          >
            {t('閉じる', 'Close')}
          </button>
        </div>
      </div>
    </div>
  );
}
