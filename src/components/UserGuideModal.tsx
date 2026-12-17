'use client';

import React, { useState } from 'react';
import {
  BookOpen,
  FileText,
  Image as ImageIcon,
  KeyRound,
  ShieldCheck,
  Sliders,
  Sparkles,
  Wrench,
  X,
  Youtube,
} from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

type GuideSection = 'quickstart' | 'text' | 'screenshot' | 'youtube' | 'editor' | 'settings';

interface Props {
  onClose: () => void;
  onOpenUnified?: () => void;
  onOpenYoutubeTray?: () => void;
  onOpenTalentBuilder?: () => void;
}

export default function UserGuideModal({
  onClose,
  onOpenUnified,
  onOpenYoutubeTray,
  onOpenTalentBuilder,
}: Props) {
  const { t } = useLanguage();
  const [section, setSection] = useState<GuideSection>('quickstart');

  const tabs: { id: GuideSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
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
                className={`flex items-center gap-1.5 rounded-t-lg border-b-2 px-3 py-2 text-xs font-bold transition ${
                  active
                    ? 'border-[#ff6b00] bg-slate-900/90 text-white'
                    : 'border-transparent text-slate-400 hover:bg-slate-900/40 hover:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Content Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5 text-xs leading-relaxed text-slate-300">
          {/* 1. Quick Start */}
          {section === 'quickstart' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#ff6b00]/35 bg-[#ff6b00]/8 p-4">
                <h3 className="mb-2 text-sm font-bold text-orange-200">
                  {t('3ステップでビルドを作成・解析', 'Build & Analyze in 3 Steps')}
                </h3>
                <ol className="space-y-2 text-slate-200">
                  <li>
                    <span className="font-bold text-[#ff8c2a]">STEP 1：</span>
                    {t(
                      'ヘッダー2段目の「総合取り込み」を開き、テキスト略称・マイク音声・ゲーム画面スクショ・YouTube URL のいずれか（または組み合わせ）で取り込みます。',
                      'Open "Unified Import" in Row 2 and load from shorthand text, voice, screenshots, or a YouTube URL (or combine them).'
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
        <div className="flex items-center justify-between border-t border-slate-800 bg-slate-950/90 px-5 py-3">
          <span className="text-[11px] text-slate-500">
            {t(
              'ヒント：各取り込みタブ内の「？」ボタンからも、そのタブ専用の解説をいつでも確認できます。',
              'Tip: Click the "?" button inside any import tab for context-specific help.'
            )}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-800 px-4 py-1.5 text-xs font-bold text-white transition hover:bg-slate-700"
          >
            {t('閉じる', 'Close')}
          </button>
        </div>
      </div>
    </div>
  );
}
