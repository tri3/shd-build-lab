export type FaqCategory = 'basics' | 'stats' | 'import' | 'api' | 'troubleshoot';

export interface FaqItem {
  id: string;
  category: FaqCategory;
  qJa: string;
  qEn: string;
  aJa: string;
  aEn: string;
  tags: string[];
}

export const FAQ_CATEGORIES: {
  id: FaqCategory;
  labelJa: string;
  labelEn: string;
}[] = [
  { id: 'basics', labelJa: '基本操作・テンプレ', labelEn: 'Basics & Templates' },
  { id: 'stats', labelJa: 'ステ・MOD・プロト', labelEn: 'Stats / Mods / Proto' },
  { id: 'import', labelJa: 'スクショ・YouTube・色覚', labelEn: 'Import & Colorblind' },
  { id: 'api', labelJa: 'Gemini API・保存', labelEn: 'Gemini API & Privacy' },
  { id: 'troubleshoot', labelJa: '表示・トラブル', labelEn: 'Display & Troubleshooting' },
];

export const FAQ_ITEMS: FaqItem[] = [
  // Basics & Templates
  {
    id: 'faq-author-safety',
    category: 'basics',
    qJa: 'このビルドエディタは安全ですか？ゲームの中身を解析したりしますか？',
    qEn: 'Is this build editor safe? Does it read or modify game files or memory?',
    aJa: 'いいえ、ゲームの中身（クライアント・メモリ・通信等）には一切アクセスしません。\n\n【作者より】\nこのビルドエディタはよくYouTubeでユーザーのビルドを参考にしている作者が「英語だといまいち説明が分かりにくいなあ。いっそのこと字幕テキストや装備画面から内容を参照してAI処理で反映させれば楽なのでは？」という思い付きから作成しました。ゲームの中身を解析するのではなく、動画やスクショ、テキストでビルドを取り込み構築するので安心してお使いいただけます。',
    aEn: 'No—it never touches game files, memory, or network traffic.\n\n[From the Author]\nCreated by an agent who often watches YouTube build guides and thought: "English explanations can be hard to follow—wouldn\'t it be much easier to pull the build straight from captions, screenshots, and video with AI?" Because it only reads videos, screenshots, and text, you can use it with complete peace of mind.',
    tags: ['安全', '規約', '作者より', '解析', 'BAN', 'safe', 'author'],
  },
  {
    id: 'faq-templates',
    category: 'basics',
    qJa: '赤・青・黄・1芸のテンプレート（全32件）はどこから選べますか？',
    qEn: 'Where can I browse the 32 Red / Blue / Yellow / One-Trick templates?',
    aJa: 'ヘッダー3段目の「テンプレ集 (32)」ボタンをクリックすると、カテゴリ別タブ（赤・青・黄・1芸）とキーワード検索付きのテンプレート一覧が開きます。横のプルダウンからもカテゴリ別に選択でき、プルダウン上でマウスホイールを回すと順番に切り替えられます。',
    aEn: 'Click "Templates (32)" in Header Row 3 to open the categorized browser with Red, Blue, Yellow, and One-Trick tabs plus keyword search. You can also pick from the grouped dropdown next to it or scroll your mouse wheel over the dropdown.',
    tags: ['テンプレ', 'プリセット', '赤', '青', '黄', '1芸', 'template', 'preset'],
  },
  {
    id: 'faq-share-save',
    category: 'basics',
    qJa: '作成したビルドの保存やURL・OGP画像での共有方法は？',
    qEn: 'How do I save builds and share them via URL or OGP card?',
    aJa: 'ヘッダー右上の「保存」を押すとブラウザ（localStorage）に保存され、「保存一覧」からいつでも呼び出せます。「URL共有」を押すと現在の構成（立ち回りメモ・MOD・プロトタイプ含む）を圧縮したURLがコピーされ、X（Twitter）やDiscordに貼ると自動でビルドカード画像（/api/og）が表示されます。',
    aEn: 'Click "Save" to store builds in browser localStorage (accessible via "Saved"). Click "Share URL" to copy a compressed URL containing your full build (including playstyle notes, mods, and prototypes); pasting it on X or Discord auto-generates a /api/og build card preview.',
    tags: ['保存', 'URL', '共有', 'OGP', 'save', 'share'],
  },
  {
    id: 'faq-bilingual',
    category: 'basics',
    qJa: '日本語と英語（EN）の表示切り替えはできますか？',
    qEn: 'Can I switch between Japanese and English UI & official item names?',
    aJa: 'はい。ヘッダー1段目の「日本語 | EN」ボタンで、UI表記・全武器/防具/スキル/タレント/フレーバーテキスト/プリセット解説・立ち回りを即座に日英公式表記へ切り替えられます。',
    aEn: 'Yes. Use the "日本語 | EN" toggle in Header Row 1 to instantly switch UI labels, all official weapon/gear/skill/talent names, flavor text, preset descriptions, and playstyle guides.',
    tags: ['英語', '日本語', '言語', 'EN', 'language'],
  },
  {
    id: 'faq-playstyle',
    category: 'basics',
    qJa: '「ビルド解説・運用メモ」と「ビルドでの立ち回り」の違いは？',
    qEn: 'What is the difference between Build Overview and Combat Playstyle?',
    aJa: '右パネルの「OGP・メモ」タブ内にあります。「ビルド解説・運用メモ」は装備採用理由や入れ替え候補、「ビルドでの立ち回り」は開幕の動き・バフ維持・スキル回しを記入する専用枠です。どちらも文章量に合わせて自動伸縮するためスクロールなしで全文読めます。',
    aEn: 'Both live in the right-side "OGP / Notes" tab. Use "Build Overview & Notes" for gear rationale and swaps, and "Combat Playstyle & Rotation" for opener/buff/skill loops. Both auto-expand to fit all text without scrolling.',
    tags: ['メモ', '立ち回り', 'OGP', 'playstyle', 'notes'],
  },

  // Stats / Mods / Prototype
  {
    id: 'faq-proto-st',
    category: 'stats',
    qJa: 'プロトタイプ化した黄コア（スキルクラス）が 1.5 になる仕様とは？',
    qEn: 'How does Prototype Skill Tier (+1.5 per yellow core) work?',
    aJa: 'Y8S4仕様に基づき、黄コア（スキルクラス）の防具をプロトタイプ化すると1部位あたりスキルクラス +1.5 として計算されます。たとえばプロトタイプ黄コア2部位（3.0）＋通常黄コア2部位（2.0）＋テクニシャン（+1.0）で丁度スキルクラス 6.0 に到達し、余った2部位を赤コアや青コアへ回せます。実効スキルクラスは小数点切り捨て（上限6）です。',
    aEn: 'Per Y8S4 rules, each Prototyped Yellow Core grants +1.5 Skill Tier. Two Prototype Yellows (3.0) + two normal Yellows (2.0) + Technician (+1.0) hit exact Skill Tier 6.0, freeing two slots for Red or Blue cores. Effective Skill Tier floors fractional totals (capped at 6).',
    tags: ['プロトタイプ', 'スキルクラス', '1.5', 'オーグメント', 'スケマティック', 'prototype', 'skill tier'],
  },
  {
    id: 'faq-hazard-res',
    category: 'stats',
    qJa: '状態異常耐性100%・電波妨害耐性100%・出血耐性100%の確認方法は？',
    qEn: 'How do I check 100% Hazard Protection, Disrupt, and Bleed Resistance?',
    aJa: '右パネルの「ボーナス＆全ステ」タブ → ディフェンス欄に「状態異常耐性 (合計)」「電波妨害耐性」「出血耐性」と「状態異常耐性 合計内訳（SHDウォッチ／ブランド／セット／エキゾ／特性／MOD）」が表示されます。たとえば状態異常耐性80%構成へ「電波妨害耐性MOD(+10%)×2」を挿すと電波妨害耐性100%（完全無効）になり、MOD2枠を出血耐性へ換装すれば出血耐性100%へ切り替えられます。',
    aEn: 'Open "All Stats" -> Defense to view Total Hazard Protection, Disrupt Resistance, Bleed Resistance, and the full source breakdown (Watch, Brands, Sets, Exotics, Attributes, Mods). An 80% HazPro setup + 2× Disrupt Mods (+10% each) reaches 100% Disrupt Immunity, or swap those 2 mods to Bleed Resistance for Backfire.',
    tags: ['状態異常耐性', '電波妨害', '出血', 'ハウル', 'MOD', '内訳', 'hazard', 'disrupt', 'bleed'],
  },
  {
    id: 'faq-all-mods',
    category: 'stats',
    qJa: '防具MODスロットで耐性MODやキル時アーマー回復MODも選べますか？',
    qEn: 'Are all resistance and Armor on Kill mods available in gear mod slots?',
    aJa: 'はい。マスク・バックパック・ボディアーマー（およびチルアウトの追加枠）のMOD選択画面は赤MOD（3種）・青MOD（PFE／回復量増加／キル時アーマー回復固定値／電波妨害・出血・炎上・ショック・混乱・視覚奪取・トラップ・パルス耐性の計11種）・黄MOD（3種）の全17種類に対応しています。',
    aEn: 'Yes. All 17 in-game gear mods are grouped by Offense (3), Defense / Status Resistance (11, including PFE, Incoming Repairs, flat Armor on Kill, Disrupt, Bleed, Burn, Shock, Disorient, Blind/Deaf, Ensnare, Pulse), and Utility (3).',
    tags: ['MOD', '耐性', 'キル時アーマー', 'チルアウト', 'mods'],
  },
  {
    id: 'faq-exotic-limit',
    category: 'stats',
    qJa: 'エキゾチック武器・防具がグレーアウトして選べないのはなぜですか？',
    qEn: 'Why are other Exotic weapons or gear pieces grayed out?',
    aJa: 'ゲーム本編のルールと同じく、エキゾチック武器は最大1丁、エキゾチック防具は最大1部位までしか同時装備できない仕様を再現しています。別のエキゾチックへ変更したい場合は、先に現在装備中のエキゾチックを通常装備へ変更してください。',
    aEn: 'Just like in-game, you can equip at most 1 Exotic weapon and 1 Exotic armor piece at a time. Unequip or swap the currently equipped Exotic slot first to select a different one.',
    tags: ['エキゾチック', '制限', 'グレーアウト', 'exotic'],
  },
  {
    id: 'faq-spec-linked',
    category: 'stats',
    qJa: 'スペシャリゼーション専用スキルや専用グレネードを選ぶとどうなりますか？',
    qEn: 'What happens when I pick a Specialization-exclusive skill or grenade?',
    aJa: '専用スキル（例：バンシーPulse、アーティフィサーハイヴ、ストライカーシールド等）を選ぶと対応するスペシャリゼーションへ自動切替されます。またグレネード選択画面では現在のスペシャリゼーションで使用できない専用グレネードがグレーアウト表示されます。',
    aEn: 'Selecting a spec-exclusive skill (e.g., Banshee Pulse, Artificer Hive, Striker Shield) automatically switches to that Specialization. Incompatible spec grenades are grayed out in the grenade picker.',
    tags: ['スペシャリゼーション', 'スキル', 'グレネード', '専用', 'specialization', 'grenade'],
  },

  // Import & Colorblind
  {
    id: 'faq-unified-vs-tray',
    category: 'import',
    qJa: '「総合取り込み」と「YouTubeトレイ」はどう使い分ければいいですか？',
    qEn: 'When should I use Unified Import vs YouTube Tray?',
    aJa: '・総合取り込み：テキスト略称・音声・スクショ（一覧／詳細）・YouTube動画からビルド全体をまとめて解析し、エディタへ一括反映したいときにおすすめです。\n・YouTubeトレイ：動画から抽出した装備・武器を上部トレイに並べ、今のビルドを崩さず欲しい部位だけドラッグ＆ドロップで組み込みたいとき向けです。',
    aEn: '• Unified Import: Best for parsing an entire build from text, voice, screenshots (overview/detail), or YouTube and applying it all at once.\n• YouTube Tray: Best for keeping your current build and dragging only specific extracted pieces into individual slots.',
    tags: ['総合取り込み', 'YouTubeトレイ', 'D&D', 'ドラッグ', 'unified', 'youtube'],
  },
  {
    id: 'faq-colorblind',
    category: 'import',
    qJa: 'ゲーム内の色覚異常設定（1型/2型/3型）で背景色が違う画面も読み取れますか？',
    qEn: 'Can it read screenshots/videos captured with Colorblind Mode enabled?',
    aJa: 'はい。総合取り込み（スクショ・YouTube）およびYouTubeトレイに「色覚設定対応」セレクターを用意しています。「自動判定 (推奨)」にしておくと枠の色相から1型/2型/3型パレットを自動検出し、背景色ではなくロゴ・透かし・タレントアイコンの形状優先で照合します。うまく合わない場合は手動で 1型(P) / 2型(D) / 3型(T) を指定してください。',
    aEn: 'Yes. Both Unified Import and YouTube Tray include a Colorblind Screen Mode selector. "Auto (Rec.)" detects Protanopia/Deuteranopia/Tritanopia from tile hues and switches to shape-first matching (brand logos, watermarks, talent icons) over background color. You can also select 1st/2nd/3rd manually.',
    tags: ['色覚', '色覚異常', '1型', '2型', '3型', '背景色', 'colorblind'],
  },
  {
    id: 'faq-colorblind-proto-swap',
    category: 'import',
    qJa: '色覚設定で「ギアセット」と「プロトタイプ」の色が逆になっている場合は？',
    qEn: 'What if Colorblind Mode inverts Gear Set and Prototype colors?',
    aJa: '色覚設定でギアセットが青・紫寄り、プロトタイプが緑・ティール寄りへ反転するケースにも対応しています。反転が疑われる色相帯では背景色バイアスを外し、ギアセット透かし＋特性1枠 vs ブランドロゴ＋特性2枠の形状比較とGemini両シート照合で判別します。',
    aEn: 'Handled automatically. When a tile falls into the Gear Set / Prototype color-inversion hue band, background-color bias is disabled and the analyzer disambiguates by emblem shape (Gear Set watermark + 1 minor attr vs Brand logo + 2 minor attrs) and cross-checks both reference sheets.',
    tags: ['色覚', 'ギアセット', 'プロトタイプ', '反転', '逆', 'colorblind', 'prototype'],
  },
  {
    id: 'faq-grid-shift',
    category: 'import',
    qJa: 'スクショ一覧解析で装備枠の位置が少しズレたときの直し方は？',
    qEn: 'How do I fix a slight grid alignment offset in Overview Screenshot analysis?',
    aJa: '解析後に表示される「視覚デバッグオーバーレイ」で、2×3 のガイド枠をドラッグ移動・四隅リサイズしたり、「▲1段上 / ▼1段下」「列間隔」ボタンで微調整して「この枠で再解析」を押してください。また、1部位の詳細スクショをエディタの各装備カードへ直接ドロップすると数値(%)・MODまでピンポイント上書きできます。',
    aEn: 'Use the Visual Debug Overlay below the screenshot preview to drag/resize the 2×3 guide or click ▲/▼ row shift and Col Gap, then click Re-analyze. You can also drop a single-item detail screenshot directly onto any gear card in the editor to overwrite exact rolls and mods.',
    tags: ['スクショ', 'ズレ', 'ガイド', '詳細画面', 'ドロップ', 'screenshot', 'align'],
  },

  // API & Privacy
  {
    id: 'faq-no-api-key',
    category: 'api',
    qJa: 'Gemini APIキーがなくても使えますか？',
    qEn: 'Can I use the app without a Gemini API key?',
    aJa: 'はい、APIキーなしでも利用できます。ビルド編集・全32テンプレ・DPS試算・URL共有・テキスト/音声のローカル辞書解析・スクショのローカルPNG照合・YouTube字幕/概要欄のローカル解析はすべて無料＆APIキー不要で動作します。APIキーを設定すると、スクショの曖昧枠補完・詳細画面OCR・YouTube映像直接解析が有効になります。',
    aEn: 'Yes! Build editing, all 32 templates, DPS sim, URL sharing, local text/voice dictionary parsing, local PNG screenshot matching, and local YouTube metadata parsing all work with zero API key. Adding a Gemini API key unlocks Vision fallback, detail screen OCR, and direct YouTube video analysis.',
    tags: ['APIキー', 'Gemini', '無料', '不要', 'api key', 'free'],
  },
  {
    id: 'faq-api-key-storage',
    category: 'api',
    qJa: '設定した Gemini APIキーはどこに保存されますか？',
    qEn: 'Where is my Gemini API key stored?',
    aJa: '入力したAPIキーはお使いのブラウザの localStorage（`shd_division2_gemini_api_key_v1`）にのみ保存され、リポジトリや第三者サーバーへ保存されることはありません。共有URLにもAPIキーは一切含まれません。',
    aEn: 'Your BYOK API key is stored solely in your browser localStorage (`shd_division2_gemini_api_key_v1`). It is never written to the repository or included in shared build URLs.',
    tags: ['APIキー', 'セキュリティ', '保存先', 'localStorage', 'privacy'],
  },

  // Display & Troubleshooting
  {
    id: 'faq-local-vs-web',
    category: 'troubleshoot',
    qJa: '「ローカル用」と「Web公開用」の表示切替とは何ですか？',
    qEn: 'What is the Local vs Web Public icon mode switcher?',
    aJa: 'ローカル開発環境では「ローカル用（ゲーム内抽出PNGアイコン）」と「Web公開用（100%オリジナルSVGアイコン）」をヘッダー右上から切り替えてプレビューできます。GitHub公開版（web-publicブランチ）ではゲーム内アイコンを完全除外し、オリジナルSVGのみが表示されます。',
    aEn: 'In local mode, you can preview both Local (in-game PNG icons) and Web Public (100% original SVG icons) from the top-right switcher. The public GitHub branch (`web-public`) excludes all game PNGs and always renders original SVGs.',
    tags: ['ローカル用', 'Web公開用', 'SVG', 'アイコン', 'local', 'web public'],
  },
  {
    id: 'faq-darkreader',
    category: 'troubleshoot',
    qJa: 'Dark Reader などのブラウザ拡張機能を入れていても問題ありませんか？',
    qEn: 'Is it safe to use browser extensions like Dark Reader?',
    aJa: 'はい。本アプリはダークテーマ専用設計のため `darkreader-lock` メタタグとクライアントマウント対策を実装しており、Dark Reader が有効な環境でもコンソールエラーや表示崩れが起きないようになっています。',
    aEn: 'Yes. The app includes the `darkreader-lock` meta tag and client-side editor mounting so Dark Reader will not cause React hydration errors or broken SVG styling.',
    tags: ['Dark Reader', '拡張機能', 'エラー', 'コンソール', 'darkreader', 'error'],
  },
  {
    id: 'faq-bug-report',
    category: 'troubleshoot',
    qJa: '不具合・計算ミス・装備名の誤りを見つけた場合はどこから報告できますか？',
    qEn: 'Where can I report bugs, stat errors, or request new features?',
    aJa: 'ページ最下部のフッターまたはこのヘルプ画面下部の「不具合報告 (GitHub)」「データ修正・要望」ボタンから報告できます。「不具合報告」を押すと現在開いているビルドの共有URLが自動入力された状態でフォームが開きます。匿名Googleフォームが設定されている場合はアカウント不要でも報告可能です。',
    aEn: 'Use the "Report Bug (GitHub)" or "Data Fix / Request" buttons in the page footer or at the bottom of this modal. "Report Bug" automatically attaches your current build share URL. If an anonymous Google Form is configured, you can also submit without a GitHub account.',
    tags: ['不具合', 'バグ', '報告', '要望', '修正', 'bug', 'report', 'feedback', 'issue'],
  },
];
