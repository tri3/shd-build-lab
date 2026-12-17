/**
 * Builds the bilingual JA/EN local normalization & shorthand dictionary:
 *   src/data/bilingualDictionary.json
 *
 * Strictly excludes any in-game flavor text or verbatim prose descriptions;
 * contains only JA/EN names, shorthand aliases, slots, rarities, numeric/stat
 * parameters, visual disambiguation groups, and named/exotic reverse-lookup rules.
 *
 * Run from workspace root:
 *   node scripts/build-bilingual-dictionary.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const workspaceRoot = path.resolve(__dirname, '..');

const require = createRequire(import.meta.url);
const { createJiti } = require(path.join(workspaceRoot, 'node_modules/jiti'));

const jiti = createJiti(import.meta.url, {
  alias: {
    '@': path.join(workspaceRoot, 'src'),
  },
});

const gearMod = await jiti.import(path.join(workspaceRoot, 'src/data/gear.ts'));
const weaponsMod = await jiti.import(path.join(workspaceRoot, 'src/data/weapons.ts'));
const skillsMod = await jiti.import(path.join(workspaceRoot, 'src/data/skills.ts'));
const prototypesMod = await jiti.import(path.join(workspaceRoot, 'src/data/prototypes.ts'));
const statsMod = await jiti.import(path.join(workspaceRoot, 'src/data/stats.ts'));

const { BRANDS, GEAR_SETS, NAMED_GEARS, EXOTIC_GEARS, GEAR_TALENTS } = gearMod;
const { WEAPONS, WEAPON_TALENTS } = weaponsMod;
const { SPECIALIZATIONS, SKILLS, GRENADES } = skillsMod;
const { PROTOTYPE_AUGMENTS } = prototypesMod;
const { STAT_META } = statsMod;

// Visual disambiguation groups (Phase 2)
const SIMILAR_LOGO_GROUPS = {
  circle_crest: ['ceska', 'grupo'],
  ampersand_init: ['walker', 'douglas', 'richter'],
  beast_emblem: ['providence', 'fenris', 'wyvern'],
};

const SAME_MODEL_GROUPS = {
  fullface_tactical_mask: [
    'core_strength', // Gear Set (green)
    'investor', // Exotic Mask (red)
    'coyotes_mask', // Exotic Mask (red)
    'catharsis', // Exotic Mask (red)
    'vile', // Exotic Mask (red)
    'chill_out', // Named Mask (yellow / Gila)
  ],
};

const SIMILAR_GEARSET_GROUPS = {
  striker_vs_heartbreaker: ['striker', 'heartbreaker'],
  foundry_vs_true_patriot: ['foundry', 'true_patriot'],
  core_strength_vs_ongoing: ['core_strength', 'ongoing'],
};

const SIMILAR_LOGO_BY_ID = {};
for (const [grp, ids] of Object.entries(SIMILAR_LOGO_GROUPS)) {
  for (const id of ids) SIMILAR_LOGO_BY_ID[id] = grp;
}
const SAME_MODEL_BY_ID = {};
for (const [grp, ids] of Object.entries(SAME_MODEL_GROUPS)) {
  for (const id of ids) SAME_MODEL_BY_ID[id] = grp;
}
const SIMILAR_GS_BY_ID = {};
for (const [grp, ids] of Object.entries(SIMILAR_GEARSET_GROUPS)) {
  for (const id of ids) SIMILAR_GS_BY_ID[id] = grp;
}

// Comprehensive JA + EN community shorthand aliases
const EXTRA_ALIASES = {
  brand: {
    unit_alloys: ['ユニット合金', 'ユニット', 'ユニ合', 'unit alloys', 'unit alloy'],
    ceska: ['チェスカ・ヴィーロバ', 'チェスカ', 'チェス', 'ceska', 'česká', 'ceska vyroba'],
    grupo: ['グルーポソンブラ', 'グルーポ', 'グループソンブラ', 'グルポ', 'グルソン', 'ソンブラ', 'grupo', 'grupo sombra', 'gs'],
    fenris: ['フェンリスグループ', 'フェンリス', 'フェン', 'fenris', 'fenris group'],
    sokolov: ['ソコロフ', 'ソコロ', 'sokolov', 'sokolov concern'],
    providence: ['プロビデンス', 'プロビ', 'providence', 'providence defense', 'prov'],
    walker: ['ウォーカー・ハリス', 'ウォーカー', 'ウォーカ', 'ハリス', 'w&h', 'wh', 'walker', 'walker harris'],
    petrov: ['ペトロフ', 'ペトロ', 'petrov', 'petrov defense'],
    overlord: ['オーバーロード', 'オバロ', 'オーバーロ', 'overlord', 'overlord armaments'],
    airaldi: ['アイラルディ', 'アイラル', 'アイラ', 'airaldi', 'airaldi holdings'],
    habsburg: ['ハプスブルク', 'ハプスブル', 'ハプス', 'habsburg', 'hg'],
    badger: ['バッジャー・タフ', 'バッジャー', 'バジャー', 'バッジャ', 'バジャ', 'badger', 'badger tuff'],
    douglas: ['ダグラス', 'ダグラ', 'd&h', 'dh', 'douglas', 'douglas harding'],
    palisade: ['パリセイド', 'パリセード', 'パリセ', 'palisade', 'palisade steelworks', 'ps'],
    belstone: ['ベルストーン', 'ベルストン', 'ベルスト', 'belstone', 'belstone armory'],
    gila: ['ギラ・ガード', 'ギラガード', 'ギラガ', 'ギラ', 'gila', 'gila guard'],
    brazos: ['ブラソス', 'ブラゾス', 'ブラソ', 'ブラゾ', 'brazos', 'brazos de arcabuz'],
    yaahl: ['ヤールギア', 'ヤール', 'ヤルギア', 'yaahl', 'yaahl gear'],
    empress: ['エンプレス', 'エンプレ', 'empress', 'empress international'],
    hana_u: ['ハナウ', 'ハナu', 'ハナユー', 'ハナ', 'hana-u', 'hana u', 'hanau'],
    wyvern: ['ワイバーン', 'ワイバン', 'ワイバ', 'wyvern', 'wyvern wear'],
    china_light: ['チャイナ・ライト', 'チャイナ', 'チャイライ', 'china light', 'china'],
    alps: ['アルプスサミット', 'アルプス', 'アルプ', 'alps', 'alps summit'],
    golan: ['ゴラン・ギア', 'ゴラン', 'golan', 'golan gear'],
    uzina: ['ウジーナ', 'ウジナ', 'uzina', 'uzina getica'],
    '511': ['5.11', '511', '5.11 tactical'],
    lengmo: ['冷漠', 'レングモ', 'レンモ', 'レング', 'lengmo'],
    electrique: ['エレクトリック', 'エレク', 'electrique', 'électrique'],
    zwiadowka: ['ズウィアドフカ', 'ズウィアドウカ', 'ズウィアド', 'ズウィア', 'ズイア', 'zwiadowka', 'zwiadówka'],
    legatus: ['レガトゥス', 'レガタス', 'レガト', 'レガタ', 'legatus'],
    richter: ['リヒター', 'リヒタ', 'r&k', 'rk', 'richter', 'richter kaiser'],
    murakami: ['ムラカミ', 'ムラカ', '村上', 'murakami'],
    urban_lookout: ['アーバンルックアウト', 'アーバン', 'ルックアウト', 'urban lookout'],
    edelweiss: ['エーデルワイス', 'エデル', 'edelweiss'],
    shiny_monkey: ['シャイニーモンキーギア', 'シャイニーモンキー', 'シャイモン', 'シャイニー', 'shiny monkey'],
    imminence: ['イミネンス・アーマメンツ', 'イミネンス', 'イミネ', '緊急装備', 'imminence'],
    royal_works: ['ロイヤルワークス', 'ロイヤル', 'ロイワ', 'royal works'],
  },
  gearset: {
    field_general: ['フィールドジェネラル', 'フィールド・ジェネラル', 'フィールドジェナラル', 'フィジェネ', 'field general'],
    striker: ['ストライカーバトルギア', 'ストライカー', 'ストライカ', 'ストバト', 'striker', "striker's", 'strikers'],
    tipping_scales: ['ティッピングスケール', 'ティッピング', 'ティッピン', 'tipping scales', 'tipping scale'],
    refactor: ['リファクター', 'リファクタ', 'リファク', 'リファクト', 'refactor'],
    apex_protocol: ['エーペックスプロトコル', 'エイペックスプロトコル', 'エーペックス', 'エイペックス', 'apex protocol'],
    hunters_fury: ['ハンターズフューリー', 'ハンターズ', 'ハンフュ', 'ハンフュー', "hunter's fury", 'hunters fury', 'hf'],
    heartbreaker: ['ハートブレイカー', 'ハートブレ', 'ハトブレ', 'heartbreaker', 'hb'],
    hotshot: ['ホットショット', 'ホトショ', 'ホットショ', 'hotshot'],
    negotiators: ['ネゴシエーター・ジレンマ', 'ネゴシエーター', 'ネゴシエータ', 'ネゴシ', 'ネゴ', 'ジレンマ', 'negotiator', "negotiator's", 'negotiators dilemma', 'nd'],
    umbra: ['アンブライニシアティブ', 'アンブラ', 'アンブ', 'umbra', 'umbra initiative'],
    eclipse: ['エクリプスプロトコル', 'エクリプス', 'エクリ', 'eclipse', 'eclipse protocol', 'ep'],
    future_initiative: ['フューチャーイニシアティブ', 'フューチャー', 'フューチャ', 'フュチャ', 'fi', 'future initiative'],
    foundry: ['ファウンダリィブルワーク', 'ファウンダリィ', 'ファウンダリー', 'ファウンダリ', 'ファウンドリ', 'ファウン', 'foundry', 'foundry bulwark', 'fb'],
    aegis: ['イージス', 'aegis'],
    ongoing: ['オンゴーイングディレクティブ', 'オンゴーイング', 'オンゴイ', 'オンゴ', 'od', 'ongoing directive', 'ongoing'],
    true_patriot: ['トゥルーパトリオット', 'トゥルパト', 'パトリオット', 'パトリオ', 'tp', 'true patriot'],
    breaking_point: ['ブレイキングポイント', 'ブレイキング', 'ブレポイ', 'ブレポ', 'breaking point', 'bp set'],
    hard_wired: ['ハードワイヤード', 'ハードワイ', 'ハドワイ', 'hw', 'hard wired', 'hardwired'],
    concentrated_company: ['コンセントレイテッド・カンパニー', 'コンセントレイテッド', 'コンセント', 'コンセ', 'concentrated company'],
    tip_of_the_spear: ['スピアーティップ', 'チップ・オブ・ザ・スピア', 'チップ', 'スピア', 'tots', 'tip of the spear'],
    aces_eights: ['エース＆エイト', 'エースアンドエイト', 'エース&エイト', 'エース', 'a&8', 'a8', 'aces and eights', 'aces & eights'],
    system_corruption: ['システムコラプション', 'シスコラ', 'system corruption', 'sc'],
    rigger: ['リガー', 'rigger'],
    cavalier: ['キャバリエ', 'キャバ', 'cavalier'],
    ortiz_exuro: ['オルティス：イクスロ', 'オルティス イクスロ', 'イクスロ', 'exuro', 'ortiz exuro'],
    virtuoso: ['ヴィルトゥオーソ', 'バーチュオッソ', 'バーチュ', 'virtuoso'],
    measured_assembly: ['メジャードアセンブリー', 'メジャードアセンブリ', 'メジャアセ', 'measured assembly'],
    ortiz_reficere: ['オルティス：レフィキオー', 'オルティス レフィキオー', 'レフィキオー', 'レフィキオ', 'reficere'],
    ember_engine: ['アンバーエンジン', 'アンバー', 'ember engine'],
    core_strength: ['コア強度', 'コア強', 'core strength'],
  },
  named_gear: {
    equalizer: ['イコライザー', 'イコラ', 'equalizer'],
    keeper: ['キーパー', 'keeper'],
    contractors_gloves: [
      'コントラクターグローブ',
      'コントラグローブ',
      'コントラクター',
      'コントラ',
      "contractor's gloves",
      "contractor's",
      'contractors gloves',
      'contractors',
      'contractor',
    ],
    foxs_prayer: [
      'フォックスの祈り',
      'フォックスニー',
      'フォックス',
      'フォクス',
      '狐膝',
      '狐',
      "fox's prayer",
      "fox's",
      'foxs prayer',
      'foxs',
      'fox prayer',
    ],
    picaros_holster: [
      'ピカロズホルスター',
      'ピカロのホルスター',
      'ピカホル',
      'ピカロズ',
      'ピカロー',
      'ピカロ',
      "picaro's holster",
      "picaro's",
      'picaros holster',
      'picaros',
      'picaro',
    ],
    chainkiller: ['チェインキラー', 'チェンキラ', 'チェインキラ', 'チェイン', 'chainkiller'],
    the_sacrifice: ['ザ・サクリファイス', 'サクリファイス', 'サクリ', 'the sacrifice', 'sacrifice'],
    the_gift: ['ザ・ギフト', 'ギフト', 'the gift'],
    force_multiplier: ['フォースマルチプライアー', 'フォースマルチプライヤー', 'フォースマルチ', 'マルチプライアー', 'マルプラ', 'force multiplier'],
    chill_out: ['チルアウト', 'チル', 'chill out', 'chillout'],
    hollow_man: ['ザ・ホローマン', 'ホローマン', 'ホロウマン', 'ホロー', 'ホロウ', 'hollow man', 'the hollow man'],
    closer: ['クローザー', 'クローザ', 'クロザ', 'closer'],
    matador: ['マタドール', 'マタドル', 'マタド', 'matador'],
    the_setup: ['ザ・セットアップ', 'セットアップ', 'セットア', 'the setup', 'setup'],
    zero_fs: ['ゼロエフス', 'ゼロエフ', 'ゼロf', "zero f's", 'zero fs'],
    emperors_guard: ['エンペラーガード', 'エンペラーズガード', 'エンペラー', 'エンペラ', "emperor's guard", 'emperors guard', "emperor's"],
    punch_drunk: ['パンチドランク', 'パンドラ', 'punch drunk'],
    nightwatcher: ['ナイトウォッチャー', 'ナイトウォッチャ', 'ナイウォ', 'nightwatcher'],
    anarchists_cookbook: ['アナーキストのクックブック', 'アナーキスト', 'クックブック', 'アナキ', "anarchist's cookbook", 'cookbook'],
    liquid_engineer: ['リキッドエンジニア', 'リキッド', 'リキエンジ', 'liquid engineer'],
    devils_due: ['デビルズデュー', 'デビルズ', 'デビデュ', "devil's due", 'devils due'],
    motherly_love: ['マザリーラブ', 'マザーリーラブ', 'マザリー', 'マザーリー', 'マザラ', 'motherly love'],
    firm_handshake: ['ファーム・ハンドシェイク', 'ファームハンドシェイク', 'ハンドシェイク', 'ファムハン', 'firm handshake'],
    claws_out: ['クローズアウト', 'クロアウ', 'claws out'],
    pristine_example: ['プリスティン・イグザンプル', 'プリスティン', 'プリス', 'pristine example'],
    turmoil: ['ターモイル', 'タモイル', 'ターモ', 'turmoil'],
    eagles_grasp: ['イーグルグラスプ', 'イググラ', "eagle's grasp", 'eagles grasp'],
    caesars_guard: ['シーザーズ・ガード', 'シーザーズ', 'シーザー', "caesar's guard", 'caesars guard'],
    door_kickers_knock: ['ドアキッカーズノック', 'ドアキッカー', 'ドアキカ', "door-kicker's knock"],
    vedmedytsya_vest: ['ヴェドメディツァベスト', 'ヴェドメディツァ', 'ヴェドメ', 'ベドメ', 'vedmedytsya'],
    deathgrips: ['デスグリップ', 'デスグリ', 'deathgrips'],
    forge: ['フォージ', 'forge', 'the forge'],
    hunter_killer: ['ハンターキラー', 'ハンキラ', 'hunter killer', 'hunter-killer'],
    pointman: ['ポイントマン', 'ポイマン', 'pointman'],
    everyday_carrier: ['エブリデイキャリア', 'エブリデイ', 'everyday carrier'],
    strategic_alignment: ['ストラテジックアラインメント', 'ストラテジック', 'strategic alignment'],
    percussive_maintenance: ['パーカッシブ・メンテナンス', 'パーカッシブ', 'percussive maintenance'],
  },
  exotic_gear: {
    beacon: ['ビーコン', 'beacon'],
    forward_observer: ['フォワード・オブザーバー', 'フォワードオブザーバー', 'オブザーバー', 'フォワオブ', 'forward observer'],
    tinkerer: ['ティンカラー', 'ティンカー', 'ティンカ', 'tinkerer'],
    catalyst: ['触媒', 'カタリスト', 'catalyst'],
    investor: ['インベスター', 'investor'],
    overdog: ['オーバードッグ', 'オバド', 'overdog'],
    exodus_gloves: ['エクソダスグローブ', 'エクソダス', 'エクソ', 'exodus gloves', 'exodus'],
    nimble_holster: ['ニンブルホルスター', 'ニンブル', 'nimble holster', 'nimble'],
    coyotes_mask: ['コヨーテマスク', 'コヨーテのマスク', 'コヨーテ', 'コヨテ', 'コヨマス', 'コヨ', 'coyote', "coyote's", "coyote's mask", 'coyotes mask'],
    memento: ['メメント', 'メメ', 'memento'],
    ninjabike_bp: [
      'ニンジャ・メッセンジャーバックパック',
      'ニンジャ・メッセンジャー',
      'ニンジャバイクバックパック',
      'ニンジャバイク',
      'ニンジャバック',
      'ニンジャbp',
      'ニンジャ',
      'ニンバ',
      '忍者バック',
      '忍者リュック',
      '忍者',
      'ninjabike',
      'ninjabike backpack',
      'nbbp',
      'ninja bp',
    ],
    ninjabike_kneepads: ['ニンジャバイク・メッセンジャーニーパッド', 'ニンジャニー', '忍者膝', 'ninjabike kneepads'],
    catharsis: ['カタルシス', 'カタル', 'カタシ', 'catharsis'],
    vile: ['ヴァイル', 'バイル', 'ビレ', 'vile'],
    waveform: ['ウェーブフォーム', 'ウエーブフォーム', 'ウェーブ', 'ウエーブ', 'waveform'],
    dodge_city: ['ドッジシティ', 'ガンスリンガーホルスター', 'ドッジ', 'ガンスリ', 'dodge city', 'gunslinger holster'],
    centurions_scabbard: ['センチュリオンの鞘', 'センチュリオン', 'センチュリ', '鞘', 'centurion', "centurion's scabbard"],
    btsu_gloves: ['btsuデータグローブ', 'btsu', 'データグローブ', 'btsu gloves'],
    tardigrade: ['ターディグレイド', 'タルディグレード', 'ターディ', 'タルディ', 'tardigrade'],
    sawyers_kneepads: ['ソイヤーのニーパッド', 'ソイヤー', 'ソーヤー', 'ソイヤ', 'sawyer', "sawyer's", "sawyer's kneepads"],
    acostas_go_bag: ['アコスタの緊急用バックパック', 'アコスタバック', 'アコスタ', 'ゴーバッグ', "acosta's go-bag", 'acosta'],
    ridgeways_pride: ['リッジウェイプライド', 'リッジウェイのプライド', 'リッジウェイ', 'リジウェ', 'リッジ', "ridgeway's pride", 'ridgeway'],
    bloody_knuckles: ['ブラッディナックルズ', 'ブラッディ', 'ブラナク', 'bloody knuckles'],
    imperial_dynasty: ['インペリアル・ダイナスティ', 'インペリアル', 'ダイナスティ', 'imperial dynasty'],
    shocker_punch: ['ショッカーパンチ', 'ショッカー', 'ショカパン', 'shocker punch'],
  },
  gear_talent: {
    obliterate: ['オブリテレイト', 'オブリタレート', 'オブリテレート', 'オブリタ', 'オブリテ', 'オブリ', '抹消', 'obliterate', 'oblit'],
    glass_cannon: ['グラスキャノン', 'グラキャノ', 'グラキャン', 'グラキャ', 'glass cannon', 'gc'],
    spotter: ['スポッター', 'スポッタ', 'スポタ', 'spotter'],
    headhunter: ['ヘッドハンター', 'ヘッドハンタ', 'ヘドハン', 'ヘッハン', 'hh', 'headhunter'],
    unbreakable: ['アンブレイカブル', 'アンブレカ', 'アンブレイ', 'アンブレ', 'unbreakable', 'unbreak'],
    intimidate: ['インティミデイト', 'インティミデート', 'インティミ', 'インテミ', 'intimidate', 'intim'],
    kinetic_momentum: ['キネティックモーメンタム', 'キネティックモメンタム', 'キネティック', 'キネティ', 'キネモメ', 'kinetic momentum', 'km'],
    focus: ['フォーカス', 'フォカス', 'focus'],
    vanguard: ['バンガード', 'バンガ', 'vanguard'],
    vigilance: ['ヴィジランス', 'ビジランス', 'ヴィジラ', 'ビジラ', 'vigilance', 'vigi'],
    unstoppable_force: ['アンストッパブル', 'アンストッパ', 'アンスト', 'unstoppable force', 'unstoppable', 'uf'],
    composure: ['コンポージャー', 'コンポージャ', 'コンポジ', 'コンポ', 'composure'],
    adrenaline_rush: ['アドレナリンラッシュ', 'アドレナリン', 'アドレナ', 'アドレ', 'アドラ', 'adrenaline rush', 'adren'],
    bloodsucker: ['ブラッドサッカー', 'ブラッドサッカ', 'ブラサカ', 'ブラサ', 'bloodsucker'],
    tech_support: ['テクニカルサポート', 'テックサポート', 'テクサポ', 'テックサポ', 'tech support'],
    combined_arms: ['コンバインドアームズ', 'コンバインド', 'コンバイン', 'combined arms'],
    creeping_death: ['クリーピングデス', 'クリーピング', 'クリデス', 'creeping death'],
    concussion: ['コンカッション', 'コンカ', 'concussion'],
    protector: ['プロテクター', 'プロテクタ', 'protector'],
    braced: ['射撃準備', 'ブレイズド', 'ブレイスド', 'braced'],
    overwatch: ['オーバーウォッチ', 'オーバーウォ', 'オバウォ', 'オバウオ', 'overwatch'],
    efficient: ['エフィシャント', 'エフィシェント', 'エフィシ', 'efficient'],
    companion: ['コンパニオン', 'コンパニ', 'companion'],
    opportunistic: ['オポチュニスティック', 'オポチュニ', 'オポチュ', '便乗屋', 'opportunistic'],
    overclock: ['オーバークロック', 'オバクロ', 'overclock'],
    safeguard: ['セーフガード', 'セフガ', 'safeguard'],
    galvanize: ['ガルバナイズ', 'ガルバ', 'galvanize'],
    wicked: ['ウィキッド', 'ウィックド', 'ウイックド', 'wicked'],
    tag_team: ['タッグチーム', 'タグチーム', 'タグチ', 'tag team'],
    shock_and_awe: ['ショック＆オー', 'ショックアンドオー', 'ショクオ', 'shock and awe'],
    empathetic_resolve: ['エンパシックリゾルブ', 'エンパシック', 'エンパ', 'empathetic resolve'],
    tamper_proof: ['タンパープルーフ', 'タンプ', 'tamper proof'],
  },
  weapon: {
    august: ['オーガスト', 'オガス', 'august'],
    st_elmos_engine: ['セント・エルモズエンジン', 'セントエルモズエンジン', 'セント・エルモ', 'セントエルモ', 'エルモズ', 'エルモ', "st. elmo's", 'st. elmo', 'st elmo', 'elmo', 'elmos'],
    bighorn: ['ビッグホーン', 'ビグホ', 'ビッグホン', 'bighorn', 'the bighorn'],
    eagle_bearer: ['イーグルベアラー', 'イーグルベアラ', 'イーグル', 'イグベ', 'eagle bearer', 'eb'],
    strega: ['ストレガ', 'strega'],
    first_bloom: ['ファーストブルーム', 'ファストブルーム', 'first bloom'],
    caretaker: ['ケアテイカー', 'ケアテ', 'caretaker'],
    ouroboros: ['ウロボロス', 'オロボロス', 'ウロボ', 'オロボ', 'ouroboros', 'ouro'],
    backfire: ['バックファイア', 'バクファ', 'バックファ', 'backfire'],
    chatterbox: ['チャッターボックス', 'チャタボ', 'チャッター', 'chatterbox'],
    scorpio: ['スコーピオ', 'スコルピオ', 'スコピオ', 'スコピ', 'scorpio'],
    sheriff: ['シェリフ', 'sheriff'],
    bluescreen: ['ブルースクリーン', 'ブルスク', 'ブルスクリ', 'bluescreen'],
    bullet_king: ['ブレットキング', 'バレットキング', 'ブレキン', 'バレキン', 'bullet king', 'bk'],
    iron_lung: ['アイアンラング', 'アイラン', 'iron lung'],
    capacitor: ['コンデンサー', 'コンデンサ', 'キャパシター', 'キャパシタ', 'カパシター', 'カパシタ', 'capacitor'],
    mosquito: ['モスキート', 'モスキ', 'mosquito'],
    lexington: ['レキシントン', 'レキシ', 'レキシン', 'lexington', 'lex'],
    rock_n_roll: ['ロックンロール', 'ロクンロ', 'ロクロ', 'ロックン', 'acs-12', 'acs12', 'acs 12', 'acs', 'rock n roll', "rock n' roll", 'rnr'],
    lefty: ['レフティ', 'レフティー', 'lefty'],
    the_mop: ['ザ・モップ', 'モップ', 'the mop', 'mop'],
    kingbreaker: ['キングブレイカー', 'キンブレ', 'キングブレ', 'kingbreaker'],
    white_death: ['ホワイトデス', 'ホワデス', 'ホワデ', 'white death'],
    sr1: ['sr-1', 'sr1'],
    mantis: ['マンティス', 'マンテス', 'mantis'],
    dark_winter: ['ダークウィンター', 'ダークウインター', 'ダクウィン', 'ダクイン', 'dark winter'],
    vector_sbr_9mm: ['ヴェクター', 'ベクター', 'ヴェクタ', 'ベクタ', 'vector'],
    pestilence: ['ペスティレンス', 'ペスチレンス', 'ペスティ', 'ペスチ', 'pestilence', 'pesti'],
    nemesis: ['ネメシス', 'ネメ', 'nemesis'],
    regulus: ['レグルス', 'レグ', 'regulus'],
    chameleon: ['カメレオン', 'カメレ', 'chameleon'],
    lady_death: ['レディーデス', 'レディデス', 'レディデ', 'lady death'],
    famas_2010: ['famas', 'ファマス'],
    police_m4: ['ポリスm4', 'ポリm4', 'police m4', 'm4'],
    gr9: ['gr9', 'gr-9'],
    classic_m1a: ['クラシックm1a', 'クラm1a', 'm1a', 'classic m1a'],
    diamondback: ['ダイアモンドバック', 'ダイヤモンドバック', 'ダイヤバック', 'diamondback'],
    ravenous: ['ザ・ラベナス', 'ラベナス', 'ラベ', 'ravenous', 'rav'],
    doctor_home: ['ドクターホーム', 'ドクホ', 'ドクター', 'doctor home'],
    m870_express: ['m870'],
    tdi_kard_custom: ['tdiケルドカスタム', 'ケルドカスタム', 'tdi「ケルド」カスタム', 'ケルド', 'カードカスタム', 'tdi', 'kard', 'kard custom'],
    busy_little_bee: ['ビジー・リトル・ビー', 'ビジーリトルビー', 'リトルビー', 'ビジービー', '蜂ピストル', 'busy little bee'],
    carbine_7: ['カービン7', 'カービン 7', 'カビ7', 'carbine 7', 'carbine7'],
    honey_badger: ['ハニーバジャー', 'ハニバ', 'ハニバジャ', 'honey badger'],
    shield_splinterer: ['シールドスプリンタラー', 'シールドスプリンター', 'シルスプ', 'shield splinterer'],
    f2000: ['f2000', 'エフ2000'],
    carnage: ['カルネージ', 'カーネイジ', 'カーネージ', 'カーネッジ', 'carnage'],
    sleipnir: ['スレイプニル', 'スレイプニール', 'スレイプ', 'sleipnir'],
    the_apartment: ['アパートメント', 'ザ・アパートメント', 'アパマン', 'the apartment'],
    cold_relations: ['コールドリレーション', 'コールドリレーションズ', 'コルリレ', 'cold relations'],
    safety_distance: ['セーフティディスタンス', 'セーフティーディスタンス', 'セフディ', 'safety distance'],
    bakers_dozen: ['ベイカーズダズン', 'ベーカーズダズン', 'ベイカーズ', 'ベイカー', 'ベーカー', "baker's dozen"],
    harmony: ['ハーモニー', 'ハモニ', 'harmony'],
    dread_edict: ['ドレッドエディクト', 'ドレッド', 'dread edict'],
    model_700: ['モデル700', 'm700', 'model 700'],
    liberty: ['リバティ', 'リバティー', 'liberty'],
    prophet: ['プロフェット', 'プロフェ', 'prophet'],
    boomstick: ['ブームスティック', 'ブムステ', 'boomstick'],
    backup_boomstick: ['バックアップブームスティック', 'バックブーム', 'backup boomstick'],
    double_barrel_sawed_off: ['ソードオフ', 'ダブルバレルソードオフ', 'sawed off'],
    test_subject: ['テストサブジェクト', 'テスサブ', 'test subject'],
    pyromaniac: ['パイロマニアック', 'パイロマ', 'パイロ', 'pyromaniac'],
    mechanical_animal: ['メカニカルアニマル', 'メカアニ', 'mechanical animal'],
    merciless: ['マーシーレス', 'マーシレス', 'マシレス', 'merciless'],
    sweet_dreams: ['スイートドリーム', 'スイートドリームス', 'スイドリ', 'sweet dreams'],
    new_reliable: ['ニューリライアブル', 'ニュリラ', 'new reliable'],
    emelines_guard: ['エミリーンガード', 'エミリーン', 'エミリン', "emeline's guard"],
    savage_wolverine: ['サベージウルヴァリン', 'ウルヴァリン', 'ウルバリン', 'savage wolverine'],
  },
  weapon_talent: {
    strained: ['ストレインド', 'ストラインド', 'ストレイン', 'strained'],
    killer: ['キラー', 'キラ', 'killer'],
    optimist: ['オプティミスト', 'オプティ', 'optimist'],
    flatline: ['フラットライン', 'フラライ', 'フラットラ', 'flatline'],
    in_sync: ['インシンク', 'インシン', 'in sync', 'in-sync', 'insync'],
    fast_hands: ['クイックハンド', 'ファストハンド', 'クイハン', 'ファスハン', 'fast hands'],
    determined: ['ディターミネーション', 'ディターミネイション', 'ディターミンド', 'ディタミンド', 'ディタミ', 'ディタ', 'determined'],
    brazen: ['ブレイズン', 'ブレズン', 'brazen'],
    preservation: ['プリザベーション', 'プリザベ', 'プリザ', 'preservation'],
    sledgehammer: ['スレッジハンマー', 'スレッジ', 'スレハン', 'sledgehammer'],
    ranger: ['レンジャー', 'レンジャ', 'ranger'],
    measured: ['メジャード', 'measured'],
    close_and_personal: ['接近戦', 'クロース＆パーソナル', 'クローズ＆パーソナル', 'クロパソ', 'クロパ', 'close and personal', 'c&p'],
    sadist: ['サディスト', 'サディ', 'sadist'],
    future_perfect: ['フューチャーパーフェクト', 'フュパ', 'フューパ', 'future perfect'],
    boomerang: ['ブーメラン', 'ブメラ', 'boomerang'],
    reformation: ['リフォーメーション', 'リフォメ', 'reformation'],
    vindictive: ['ビンディクティブ', 'ヴィンディクティブ', 'ビンディ', 'vindictive'],
    streamline: ['ストリームライン', 'ストリラ', 'streamline'],
    steady_handed: ['ステディハンド', 'ステハン', 'steady handed'],
    frenzy: ['フレンジー', 'フレジ', 'frenzy'],
    pressure_point: ['プレッシャーポイント', 'プレポ', 'pressure point'],
  },
  specialization: {
    gunner: ['ガンナー', 'ガンナ', 'ミニガン', 'gunner'],
    technician: ['テクニシャン', 'テクニシャ', 'テクニ', 'p-017', 'リンクレーザー', 'technician', 'tech'],
    firewall: ['ファイアウォール', 'ファイアーウォール', 'ファイアウォ', 'ファイウォ', 'ファウォ', '火炎放射', 'fw', 'firewall'],
    sharpshooter: ['シャープシューター', 'シャプシュ', 'シャプシ', 'シャープ', 'tac-50', 'デジタルスコープ', 'sharpshooter'],
    demolitionist: ['デモリショニスト', 'デモリショ', 'デモリ', 'm32a1', 'グレネードランチャー', 'demolitionist', 'demo'],
    survivalist: ['サバイバリスト', 'サバイバリ', 'サバイバ', 'サバリス', 'クロスボウ', 'survivalist'],
  },
  grenade: {
    riot_foam_grenade: ['ライオットフォームグレネード', 'フォームグレネード', '泡グレ', 'riot foam grenade'],
    emp_grenade: ['empグレネード', 'empグレ', 'emp grenade'],
    cluster_grenade: ['クラスターグレネード', 'クラスターグレ', 'cluster grenade'],
    flashbang_grenade: ['フラッシュバングレネード', 'フラッシュバン', 'フラバン', '閃光手榴弾', 'flashbang'],
    frag_grenade: ['フラググレネード', 'フラググレ', '破片手榴弾', 'frag grenade', 'fragmentation grenade'],
    incendiary_grenade: ['焼夷グレネード', '焼夷グレ', '焼夷手榴弾', '火グレ', 'incendiary grenade'],
    concussion: ['コンカッショングレネード', 'コンカグレ', 'concussion grenade'],
  },
  skill: {
    precision_smart_cover: ['プレシジョンスマートカバー', 'スマートカバー', 'スマカバ', 'precision smart cover', 'smart cover'],
    fortified_smart_cover: ['防御強化状態スマートカバー', '防御強化スマートカバー', '防御スマカバ', 'fortified smart cover'],
    crusader_shield: ['クルセイダーシールド', 'クルセイダー', 'クルセイダ', 'クルセ盾', 'クルセ', '半盾', '攻撃盾', 'crusader shield', 'crusader'],
    striker_shield: ['ストライカーシールド', 'ストライカーバリスティック', 'スト盾', 'ストシールド', 'striker shield'],
    bulwark_shield: ['ブルワークシールド', 'ブルワーク', 'ブルワ', 'バルワク', '大盾', 'フル盾', 'bulwark shield', 'bulwark'],
    deflector_shield: ['ディフレクターシールド', 'ディフレクター', 'ディフレクタ', '反射盾', 'deflector shield', 'deflector'],
    reviver_hive: ['リバイバーハイヴ', 'リバイバーハイブ', 'リバイバー', 'リバイバ', 'リバハイ', '蘇生ハイヴ', '蘇生ハイブ', 'reviver hive', 'reviver', 'revive hive'],
    artificer_hive: ['アーティフィサーハイヴ', 'アーティフィサーハイブ', 'アーティフィサー', 'アーティ', '盾回復ハイヴ', 'artificer hive', 'artificer'],
    restorer_hive: ['リストアラーハイヴ', 'リストアラーハイブ', 'リストアラー', 'レストアラー', '回復ハイヴ', 'restorer hive', 'restorer', 'healer hive'],
    stinger_hive: ['スティンガーハイヴ', 'スティンガーハイブ', 'スティンガー', '出血ハイヴ', 'stinger hive', 'stinger'],
    booster_hive: ['ブースターハイヴ', 'ブースターハイブ', 'ブースター', 'booster hive'],
    assault_turret: ['アサルトタレット', 'アサルトタレ', 'アサタレ', '攻撃タレット', 'assault turret'],
    artillery_turret: ['アーティレリータレット', 'アーティレリー', 'アティタレ', '迫撃砲', 'artillery turret', 'artillery'],
    sniper_turret: ['スナイパータレット', 'スナタレ', 'sniper turret'],
    incinerator_turret: ['インシネレータータレット', 'インシネレーター', '火炎タレット', 'incinerator turret'],
    striker_drone: ['ストライカードローン', 'ストドローン', 'ストドロ', '攻撃ドローン', 'striker drone'],
    fixer_drone: ['フィクサードローン', 'フィクサー', 'フィクドロ', '回復ドローン', 'fixer drone', 'fixer'],
    defender_drone: ['ディフェンダードローン', 'ディフェドロ', '防御ドローン', 'defender drone'],
    banshee_pulse: ['バンシーパルス', 'バンシー', 'バンパ', 'banshee pulse', 'banshee'],
    scanner_pulse: ['スキャナーpulse', 'スキャナーパルス', 'スキャナー', 'scanner pulse'],
    jammer_pulse: ['ジャマーpulse', 'ジャマーパルス', 'ジャマー', 'empパルス', 'jammer pulse', 'jammer'],
    achilles_pulse: ['アキレスpulse', 'アキレスパルス', 'アキレス', 'achilles pulse'],
    riot_foam: ['ライオットフォームケミランチャー', 'ライオットフォーム', 'フォームケミ', '泡ケミ', 'riot foam'],
    firestarter: ['ファイアスターター', 'ファイアースターター', '火ケミ', 'firestarter'],
    reinforcer_chem: ['レインフォーサーケミランチャー', 'レインフォーサー', '回復ケミ', 'reinforcer', 'heal chem'],
    oxidizer_chem: ['オキシダイザーケミランチャー', 'オキシダイザー', 'オキシ', 'oxidizer', 'oxi'],
    decoy: ['ホログラフディストラクション', 'デコイ', 'decoy'],
    emp_sticky: ['emp粘着爆弾', 'emp粘着', 'empスティッキー', 'emp sticky'],
    cluster_seeker: ['クラスター追尾マイン', 'クラスターシーカー', 'クラスターマイン', 'cluster seeker', 'seekers'],
    blinder_firefly: ['ブラインダーファイアフライ', 'ブラインダー', 'blinder firefly', 'blinder'],
    shock_trap: ['ショックトラップ', 'ショクトラ', 'shock trap'],
  },
  stat: {
    weapon_damage: ['武器ダメージ', '武器ダメ', '赤コア', 'wd', 'weapon damage', 'wep dmg'],
    armor: ['アーマー', '青コア', 'armor'],
    skill_tier: ['スキルクラス', 'スキルティア', '黄コア', 'st', 'skill tier'],
    chc: ['クリティカル率', 'クリ率', 'クリティカルヒット確率', 'chc', 'crit chance', 'crit hit chance', 'critical hit chance'],
    chd: ['クリティカルダメージ', 'クリダメ', 'クリティカルヒットダメージ', 'chd', 'crit damage', 'crit dmg', 'critical hit damage'],
    hsd: ['ヘッドショットダメージ', 'ヘッショダメ', 'ヘッショ', 'hsd', 'headshot damage', 'headshot dmg', 'headshot'],
    dtooc: ['カバー外のターゲットへのダメージ', 'カバー外ダメージ', 'カバー外ダメ', 'カバー外', 'dtooc', 'dttooc', 'ooc', 'damage to targets out of cover', 'out of cover'],
    dta: ['アーマーダメージ', 'アーマーダメ', 'アマダメ', 'dta', 'damage to armor', 'armor damage'],
    dth: ['HPダメージ', 'ヘルスダメージ', 'dth', 'damage to health'],
    weapon_handling: ['武器ハンドリング', 'ハンドリング', 'wh', 'weapon handling', 'handling'],
    armor_regen_flat: ['アーマー自動回復', 'アマ自動回復', 'アーマー回復', 'armor regen', 'regen'],
    armor_regen_pct: ['アーマー自動回復%', 'armor regen %'],
    hazard_prot: ['状態異常耐性', 'ハザード耐性', 'ハザプロ', 'hazpro', 'hazard protection', 'hzd'],
    explosive_res: ['爆発耐性', '爆破耐性', 'explosive resistance', 'exp res'],
    health_flat: ['HP', 'ヘルス', 'health'],
    skill_damage: ['スキルダメージ', 'スキルダメ', 'スキダメ', 'sd', 'skill damage', 'skill dmg'],
    skill_haste: ['スキルヘイスト', 'スキヘイ', 'sh', 'skill haste'],
    skill_repair: ['スキル修復', '回復スキル', 'repair skills', 'skill repair'],
    status_effects: ['ステータス効果', '状態異常', 'status effects', 'status effect'],
    pfe: ['エリート防御', 'エリ防', 'pfe', 'protection from elites'],
    incoming_repairs: ['回復量増加', '被回復量', 'incoming repairs'],
    skill_duration: ['スキル持続時間', 'スキル時間', 'skill duration'],
    armor_on_kill_pct: ['キル時アーマー回復', 'aok', 'armor on kill'],
    rate_of_fire: ['連射速度', 'rof', 'rate of fire'],
    mag_size: ['マガジンサイズ', '装弾数', 'mag size'],
    reload_speed: ['リロード速度', 'リロ速', 'reload speed'],
  },
  augment: {
    echo: ['エコー', 'echo'],
    paradox: ['パラドックス', 'パラド', 'paradox'],
    amalgam: ['アマルガム', 'アマル', 'amalgam'],
    trapper: ['トラッパー', 'trapper'],
    quantum: ['クオンタム', 'クオン', 'quantum'],
    anomaly: ['アノマリー', 'アノマ', 'anomaly'],
    synesthesia: ['シナスタジア', 'シナスタ', 'synesthesia'],
    atomize: ['アトマイズ', 'アトマ', 'atomize'],
    entropy: ['エントロピー', 'エントロ', 'entropy'],
  },
};

const GENERIC_PREFIX_BLOCKLIST = new Set([
  'ストライ', 'アーマー', 'システム', 'オーバー', 'アンダー', 'ブラック', 'ホワイト',
  'ファースト', 'セカンド', 'バックア', 'ディフェ', 'アタッカ', 'シールド', 'タレット',
  'ドローン', 'グレネー', 'スナイパ', 'アサルト', 'リロード', 'ダメージ', 'クリティ',
  'ヘッドシ', 'スキルダ', 'スキルヘ', 'タクティ', 'ミリタリ', 'カスタム', 'クラシック',
  'コンパク', 'ポリス', 'パーフェ', 'ザ・', 'プライマ', 'セカンダ', 'サイドア',
  'バックパ', 'ホルスタ', 'ニーパッ', 'スペシャ', 'チェスト', 'グローブ',
]);

function normalizeAlias(str) {
  return String(str || '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[「」『』()（）【】[\]・･\-_'"’‘.,:/\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function dedupeAliases(list) {
  const seen = new Set();
  const out = [];
  for (const raw of list) {
    if (!raw || typeof raw !== 'string') continue;
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(trimmed);
  }
  return out;
}

function addAutoVariants(nameJa, nameEn) {
  const out = [];
  if (nameJa) {
    out.push(nameJa);
    const noDot = nameJa.replace(/[・･\s]/g, '');
    if (noDot !== nameJa) out.push(noDot);
    const noCorp = nameJa.replace(/(社|グループ|インダストリーズ|ディフェンス|アーマメンツ|ギア)$/, '');
    if (noCorp.length >= 3 && noCorp !== nameJa) out.push(noCorp);
  }
  if (nameEn) {
    out.push(nameEn);
    const noThe = nameEn.replace(/^The\s+/i, '');
    if (noThe !== nameEn && noThe.length >= 4) out.push(noThe);
  }
  return out;
}

// Build entries
const entries = [];
const talentReverseLookup = {};

for (const b of BRANDS) {
  const aliases = dedupeAliases([
    ...addAutoVariants(b.nameJa, b.nameEn),
    ...(EXTRA_ALIASES.brand[b.id] || []),
  ]);
  entries.push({
    id: b.id,
    kind: 'brand',
    name_ja: b.nameJa,
    name_en: b.nameEn,
    rarity: 'brand',
    defaultCore: b.defaultCore,
    similarLogoGroup: SIMILAR_LOGO_BY_ID[b.id],
    aliases,
  });
}

for (const g of GEAR_SETS) {
  const aliases = dedupeAliases([
    ...addAutoVariants(g.nameJa, g.nameEn),
    ...(EXTRA_ALIASES.gearset[g.id] || []),
  ]);
  entries.push({
    id: g.id,
    kind: 'gearset',
    name_ja: g.nameJa,
    name_en: g.nameEn,
    rarity: 'gearset',
    defaultCore: g.defaultCore,
    sameModelGroup: SAME_MODEL_BY_ID[g.id],
    similarGearSetGroup: SIMILAR_GS_BY_ID[g.id],
    aliases,
  });
}

// Determine which named gear have unique stats not normally rollable on standard brand minor attributes
const SPECIAL_NAMED_STATS = new Set(['dta', 'dtooc', 'dth', 'weapon_damage', 'armor_regen_pct', 'ammo_capacity', 'melee_damage']);

for (const n of NAMED_GEARS) {
  const aliases = dedupeAliases([
    ...addAutoVariants(n.nameJa, n.nameEn),
    ...(EXTRA_ALIASES.named_gear[n.id] || []),
  ]);

  const namedSignature = {
    requiredSlot: n.slot,
    brandId: n.brandId,
    ...(n.fixedAttribute && SPECIAL_NAMED_STATS.has(n.fixedAttribute.stat)
      ? { uniqueStat: n.fixedAttribute.stat }
      : {}),
    ...(n.id === 'picaros_holster'
      ? { specialCoreCombo: { core: 'armor', subStat: 'weapon_damage' } }
      : {}),
    ...(n.fixedTalentId ? { perfectTalentId: n.fixedTalentId } : {}),
  };

  entries.push({
    id: n.id,
    kind: 'named_gear',
    name_ja: n.nameJa,
    name_en: n.nameEn,
    slot: n.slot,
    rarity: 'named',
    brandId: n.brandId,
    defaultCore: n.defaultCore,
    extraModSlot: Boolean(n.extraModSlot) || undefined,
    fixedAttribute: n.fixedAttribute,
    fixedTalentId: n.fixedTalentId ?? null,
    sameModelGroup: SAME_MODEL_BY_ID[n.id],
    namedSignature,
    aliases,
  });

  if (n.fixedTalentId) {
    talentReverseLookup[n.fixedTalentId] = {
      kind: 'named_gear',
      id: n.id,
      slot: n.slot,
    };
  }
}

for (const e of EXOTIC_GEARS) {
  const aliases = dedupeAliases([
    ...addAutoVariants(e.nameJa, e.nameEn),
    ...(EXTRA_ALIASES.exotic_gear[e.id] || []),
  ]);
  entries.push({
    id: e.id,
    kind: 'exotic_gear',
    name_ja: e.nameJa,
    name_en: e.nameEn,
    slot: e.slot,
    rarity: 'exotic',
    defaultCore: e.defaultCore,
    allThreeCores: Boolean(e.allThreeCores) || undefined,
    isNinjaBike: Boolean(e.isNinjaBike) || undefined,
    fixedAttributes: e.fixedAttributes,
    exoticTalentNameJa: e.talentNameJa,
    exoticTalentNameEn: e.talentNameEn,
    sameModelGroup: SAME_MODEL_BY_ID[e.id],
    aliases,
  });

  if (e.talentNameEn) {
    talentReverseLookup[normalizeAlias(e.talentNameEn)] = {
      kind: 'exotic_gear',
      id: e.id,
      slot: e.slot,
    };
  }
  if (e.talentNameJa) {
    talentReverseLookup[normalizeAlias(e.talentNameJa)] = {
      kind: 'exotic_gear',
      id: e.id,
      slot: e.slot,
    };
  }
}

for (const t of GEAR_TALENTS) {
  const aliases = dedupeAliases([
    ...addAutoVariants(t.nameJa, t.nameEn),
    ...(EXTRA_ALIASES.gear_talent[t.id] || []),
  ]);
  entries.push({
    id: t.id,
    kind: 'gear_talent',
    name_ja: t.nameJa,
    name_en: t.nameEn,
    slot: t.slot,
    isPerfect: Boolean(t.isPerfect) || undefined,
    aliases,
  });
}

for (const w of WEAPONS) {
  const aliases = dedupeAliases([
    ...addAutoVariants(w.nameJa, w.nameEn),
    ...(EXTRA_ALIASES.weapon[w.id] || []),
  ]);
  entries.push({
    id: w.id,
    kind: 'weapon',
    name_ja: w.nameJa,
    name_en: w.nameEn,
    rarity: w.rarity,
    weaponCategory: w.category,
    fixedTalentId: w.fixedTalentId ?? null,
    exoticTalentNameJa: w.exoticTalentNameJa,
    exoticTalentNameEn: w.exoticTalentNameEn,
    aliases,
  });

  if (w.exoticTalentNameEn) {
    talentReverseLookup[normalizeAlias(w.exoticTalentNameEn)] = {
      kind: 'weapon',
      id: w.id,
    };
  }
  if (w.exoticTalentNameJa) {
    talentReverseLookup[normalizeAlias(w.exoticTalentNameJa)] = {
      kind: 'weapon',
      id: w.id,
    };
  }
}

for (const wt of WEAPON_TALENTS) {
  const aliases = dedupeAliases([
    ...addAutoVariants(wt.nameJa, wt.nameEn),
    ...(EXTRA_ALIASES.weapon_talent[wt.id] || []),
  ]);
  entries.push({
    id: wt.id,
    kind: 'weapon_talent',
    name_ja: wt.nameJa,
    name_en: wt.nameEn,
    isPerfect: Boolean(wt.isPerfect) || undefined,
    aliases,
  });
}

for (const sp of SPECIALIZATIONS) {
  const aliases = dedupeAliases([
    ...addAutoVariants(sp.nameJa, sp.nameEn),
    ...(EXTRA_ALIASES.specialization[sp.id] || []),
  ]);
  entries.push({
    id: sp.id,
    kind: 'specialization',
    name_ja: sp.nameJa,
    name_en: sp.nameEn,
    aliases,
  });
}

for (const sk of SKILLS) {
  const aliases = dedupeAliases([
    ...addAutoVariants(sk.variantJa, sk.variantEn),
    ...(EXTRA_ALIASES.skill[sk.id] || []),
  ]);
  entries.push({
    id: sk.id,
    kind: 'skill',
    name_ja: sk.variantJa,
    name_en: sk.variantEn,
    aliases,
  });
}

for (const gr of GRENADES) {
  const aliases = dedupeAliases([
    ...addAutoVariants(gr.nameJa, gr.nameEn),
    ...(EXTRA_ALIASES.grenade[gr.id] || []),
  ]);
  entries.push({
    id: gr.id,
    kind: 'grenade',
    name_ja: gr.nameJa,
    name_en: gr.nameEn,
    aliases,
  });
}

for (const [statKey, meta] of Object.entries(STAT_META)) {
  const aliases = dedupeAliases([
    meta.nameJa,
    meta.nameEn,
    meta.shortJa,
    ...(EXTRA_ALIASES.stat[statKey] || []),
  ]);
  entries.push({
    id: statKey,
    kind: 'stat',
    name_ja: meta.nameJa,
    name_en: meta.nameEn,
    aliases,
  });
}

for (const aug of PROTOTYPE_AUGMENTS) {
  const aliases = dedupeAliases([
    ...addAutoVariants(aug.nameJa, aug.nameEn),
    ...(EXTRA_ALIASES.augment[aug.id] || []),
  ]);
  entries.push({
    id: aug.id,
    kind: 'augment',
    name_ja: aug.nameJa,
    name_en: aug.nameEn,
    aliases,
  });
}

// Add unique 4-char Katakana shorthand prefixes (avoiding collisions & generic prefixes)
const katakana4Counts = new Map();
for (const entry of entries) {
  if (entry.kind === 'stat' || entry.kind === 'grenade') continue;
  const cleaned = entry.name_ja.replace(/[・･\s]/g, '');
  if (/^[\u30A0-\u30FF]{5,}$/.test(cleaned)) {
    const p4 = cleaned.slice(0, 4);
    if (!GENERIC_PREFIX_BLOCKLIST.has(p4)) {
      katakana4Counts.set(p4, (katakana4Counts.get(p4) || 0) + 1);
    }
  }
}

let addedPrefixes = 0;
for (const entry of entries) {
  if (entry.kind === 'stat' || entry.kind === 'grenade') continue;
  const cleaned = entry.name_ja.replace(/[・･\s]/g, '');
  if (/^[\u30A0-\u30FF]{5,}$/.test(cleaned)) {
    const p4 = cleaned.slice(0, 4);
    if (katakana4Counts.get(p4) === 1 && !entry.aliases.includes(p4)) {
      entry.aliases.push(p4);
      addedPrefixes++;
    }
  }
}

const counts = {};
for (const entry of entries) {
  counts[entry.kind] = (counts[entry.kind] || 0) + 1;
}

const output = {
  version: '1.0.0',
  generatedAt: new Date().toISOString(),
  counts,
  similarLogoGroups: SIMILAR_LOGO_GROUPS,
  sameModelGroups: SAME_MODEL_GROUPS,
  similarGearSetGroups: SIMILAR_GEARSET_GROUPS,
  talentReverseLookup,
  entries,
};

const outPath = path.join(workspaceRoot, 'src/data/bilingualDictionary.json');
fs.writeFileSync(outPath, JSON.stringify(output, null, 2) + '\n', 'utf8');

const totalAliases = entries.reduce((sum, e) => sum + e.aliases.length, 0);
console.log(
  `Generated ${path.relative(workspaceRoot, outPath)}: ${entries.length} entries, ${totalAliases} JA/EN aliases (+${addedPrefixes} unique 4-char katakana prefixes).`
);
console.log('Counts:', counts);
