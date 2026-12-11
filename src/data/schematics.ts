import { PrototypeSchematicDefinition } from '@/types/build';

/**
 * Complete Y8S4 (Spearfall) Prototype Schematics Catalog (175 total, Official JP & EN):
 * - Weapon Schematics: 100 (Talent 68 / Basic 4 / Advanced 13 / Experimental 15)
 * - Brand Set Schematics: 57 (Talent 46 / Basic 2 / Advanced 3 / Experimental 6)
 * - Gear Set Schematics: 18 (Basic 3 / Advanced 10 / Experimental 5)
 */
export const PROTOTYPE_SCHEMATICS: PrototypeSchematicDefinition[] = [
  {
    "id": "weapon_talent_all_1",
    "nameJa": "アイレス",
    "nameEn": "Eyeless",
    "target": "weapon",
    "tier": "talent",
    "requiredExpertise": 0,
    "replaceTalentId": "eyeless",
    "effectJa": "タレント入れ替え ・「アイレス」",
    "effectEn": "Replace Talent: \"Eyeless\"",
    "sourceJa": "一般武器タレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_smg_2",
    "nameJa": "アウトサイダー",
    "nameEn": "Outsider",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "smg",
    "requiredExpertise": 0,
    "replaceTalentId": "outsider",
    "effectJa": "タレント入れ替え ・「アウトサイダー」",
    "effectEn": "Replace Talent: \"Outsider\"",
    "sourceJa": "サブマシンガンタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_smg_3",
    "nameJa": "アンウェイバリング",
    "nameEn": "Unwavering",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "smg",
    "requiredExpertise": 0,
    "replaceTalentId": "unwavering",
    "effectJa": "タレント入れ替え ・「アンウェイバリング」",
    "effectEn": "Replace Talent: \"Unwavering\"",
    "sourceJa": "サブマシンガンタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_lmg_4",
    "nameJa": "アンヒンジド",
    "nameEn": "Unhinged",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "lmg",
    "requiredExpertise": 0,
    "replaceTalentId": "unhinged",
    "effectJa": "タレント入れ替え ・「アンヒンジド」",
    "effectEn": "Replace Talent: \"Unhinged\"",
    "sourceJa": "ライトマシンガンタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_all_5",
    "nameJa": "イグナイテッド",
    "nameEn": "Ignited",
    "target": "weapon",
    "tier": "talent",
    "requiredExpertise": 0,
    "replaceTalentId": "ignited",
    "effectJa": "タレント入れ替え ・「イグナイテッド」",
    "effectEn": "Replace Talent: \"Ignited\"",
    "sourceJa": "一般武器タレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_all_6",
    "nameJa": "イモービライズ",
    "nameEn": "Immobilize",
    "target": "weapon",
    "tier": "talent",
    "requiredExpertise": 0,
    "replaceTalentId": "immobilize",
    "effectJa": "タレント入れ替え ・「イモービライズ」",
    "effectEn": "Replace Talent: \"Immobilize\"",
    "sourceJa": "一般武器タレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_all_7",
    "nameJa": "インシンク",
    "nameEn": "In Sync",
    "target": "weapon",
    "tier": "talent",
    "requiredExpertise": 0,
    "replaceTalentId": "in_sync",
    "effectJa": "タレント入れ替え ・「インシンク」",
    "effectEn": "Replace Talent: \"In Sync\"",
    "sourceJa": "一般武器タレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_lmg_8",
    "nameJa": "オーバーウェルム",
    "nameEn": "Overwhelm",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "lmg",
    "requiredExpertise": 0,
    "replaceTalentId": "overwhelm",
    "effectJa": "タレント入れ替え ・「オーバーウェルム」",
    "effectEn": "Replace Talent: \"Overwhelm\"",
    "sourceJa": "ライトマシンガンタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_ar_9",
    "nameJa": "オーバーフロー",
    "nameEn": "Overflowing",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "ar",
    "requiredExpertise": 0,
    "replaceTalentId": "overflowing",
    "effectJa": "タレント入れ替え ・「オーバーフロー」",
    "effectEn": "Replace Talent: \"Overflowing\"",
    "sourceJa": "アサルトライフルタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_all_10",
    "nameJa": "オプティミスト",
    "nameEn": "Optimist",
    "target": "weapon",
    "tier": "talent",
    "requiredExpertise": 0,
    "replaceTalentId": "optimist",
    "effectJa": "タレント入れ替え ・「オプティミスト」",
    "effectEn": "Replace Talent: \"Optimist\"",
    "sourceJa": "一般武器タレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_ar_11",
    "nameJa": "オンエンプティ",
    "nameEn": "On Empty",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "ar",
    "requiredExpertise": 0,
    "replaceTalentId": "on_empty",
    "effectJa": "タレント入れ替え ・「オンエンプティ」",
    "effectEn": "Replace Talent: \"On Empty\"",
    "sourceJa": "アサルトライフルタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_all_12",
    "nameJa": "キラー",
    "nameEn": "Killer",
    "target": "weapon",
    "tier": "talent",
    "requiredExpertise": 0,
    "replaceTalentId": "killer",
    "effectJa": "タレント入れ替え ・「キラー」",
    "effectEn": "Replace Talent: \"Killer\"",
    "sourceJa": "一般武器タレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_all_13",
    "nameJa": "クイックハンド",
    "nameEn": "Fast Hands",
    "target": "weapon",
    "tier": "talent",
    "requiredExpertise": 0,
    "replaceTalentId": "fast_hands",
    "effectJa": "タレント入れ替え ・「クイックハンド」",
    "effectEn": "Replace Talent: \"Fast Hands\"",
    "sourceJa": "一般武器タレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_all_14",
    "nameJa": "クロース&パーソナル",
    "nameEn": "Close & Personal",
    "target": "weapon",
    "tier": "talent",
    "requiredExpertise": 0,
    "replaceTalentId": "close_and_personal",
    "effectJa": "タレント入れ替え ・「クロース&パーソナル」",
    "effectEn": "Replace Talent: \"Close & Personal\"",
    "sourceJa": "一般武器タレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_all_15",
    "nameJa": "サディスト",
    "nameEn": "Sadist",
    "target": "weapon",
    "tier": "talent",
    "requiredExpertise": 0,
    "replaceTalentId": "sadist",
    "effectJa": "タレント入れ替え ・「サディスト」",
    "effectEn": "Replace Talent: \"Sadist\"",
    "sourceJa": "一般武器タレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_pistol_16",
    "nameJa": "サルベージ",
    "nameEn": "Salvage",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "pistol",
    "requiredExpertise": 0,
    "replaceTalentId": "salvage",
    "effectJa": "タレント入れ替え ・「サルベージ」",
    "effectEn": "Replace Talent: \"Salvage\"",
    "sourceJa": "ピストルタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_all_17",
    "nameJa": "サンダーストライク",
    "nameEn": "Thunder Strike",
    "target": "weapon",
    "tier": "talent",
    "requiredExpertise": 0,
    "replaceTalentId": "thunder_strike",
    "effectJa": "タレント入れ替え ・「サンダーストライク」",
    "effectEn": "Replace Talent: \"Thunder Strike\"",
    "sourceJa": "一般武器タレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_all_18",
    "nameJa": "スタビライズ",
    "nameEn": "Stabilize",
    "target": "weapon",
    "tier": "talent",
    "requiredExpertise": 0,
    "replaceTalentId": "stabilize",
    "effectJa": "タレント入れ替え ・「スタビライズ」",
    "effectEn": "Replace Talent: \"Stabilize\"",
    "sourceJa": "一般武器タレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_all_19",
    "nameJa": "ステディハンド",
    "nameEn": "Steady Handed",
    "target": "weapon",
    "tier": "talent",
    "requiredExpertise": 0,
    "replaceTalentId": "steady_handed",
    "effectJa": "タレント入れ替え ・「ステディハンド」",
    "effectEn": "Replace Talent: \"Steady Handed\"",
    "sourceJa": "一般武器タレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_all_20",
    "nameJa": "ストリームライン",
    "nameEn": "Streamline",
    "target": "weapon",
    "tier": "talent",
    "requiredExpertise": 0,
    "replaceTalentId": "streamline",
    "effectJa": "タレント入れ替え ・「ストリームライン」",
    "effectEn": "Replace Talent: \"Streamline\"",
    "sourceJa": "一般武器タレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_all_21",
    "nameJa": "ストレインド",
    "nameEn": "Strained",
    "target": "weapon",
    "tier": "talent",
    "requiredExpertise": 0,
    "replaceTalentId": "strained",
    "effectJa": "タレント入れ替え ・「ストレインド」",
    "effectEn": "Replace Talent: \"Strained\"",
    "sourceJa": "一般武器タレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_all_22",
    "nameJa": "スパイク",
    "nameEn": "Spike",
    "target": "weapon",
    "tier": "talent",
    "requiredExpertise": 0,
    "replaceTalentId": "spike",
    "effectJa": "タレント入れ替え ・「スパイク」",
    "effectEn": "Replace Talent: \"Spike\"",
    "sourceJa": "一般武器タレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_all_23",
    "nameJa": "スレッジハンマー",
    "nameEn": "Sledgehammer",
    "target": "weapon",
    "tier": "talent",
    "requiredExpertise": 0,
    "replaceTalentId": "sledgehammer",
    "effectJa": "タレント入れ替え ・「スレッジハンマー」",
    "effectEn": "Replace Talent: \"Sledgehammer\"",
    "sourceJa": "一般武器タレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_all_24",
    "nameJa": "ソフトスポット",
    "nameEn": "Soft Spot",
    "target": "weapon",
    "tier": "talent",
    "requiredExpertise": 0,
    "replaceTalentId": "soft_spot",
    "effectJa": "タレント入れ替え ・「ソフトスポット」",
    "effectEn": "Replace Talent: \"Soft Spot\"",
    "sourceJa": "一般武器タレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_pistol_25",
    "nameJa": "ディターミネーション",
    "nameEn": "Determined",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "pistol",
    "requiredExpertise": 0,
    "replaceTalentId": "determined",
    "effectJa": "タレント入れ替え ・「ディターミネーション」",
    "effectEn": "Replace Talent: \"Determined\"",
    "sourceJa": "ピストルタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_mmr_26",
    "nameJa": "ディターミネーション",
    "nameEn": "Determined",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "mmr",
    "requiredExpertise": 0,
    "replaceTalentId": "determined",
    "effectJa": "タレント入れ替え ・「ディターミネーション」",
    "effectEn": "Replace Talent: \"Determined\"",
    "sourceJa": "マークスマンライフルタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_rifle_27",
    "nameJa": "ディターミネーション",
    "nameEn": "Determined",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "rifle",
    "requiredExpertise": 0,
    "replaceTalentId": "determined",
    "effectJa": "タレント入れ替え ・「ディターミネーション」",
    "effectEn": "Replace Talent: \"Determined\"",
    "sourceJa": "ライフルタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_ar_28",
    "nameJa": "ニアサイテッド",
    "nameEn": "Nearsighted",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "ar",
    "requiredExpertise": 0,
    "replaceTalentId": "nearsighted",
    "effectJa": "タレント入れ替え ・「ニアサイテッド」",
    "effectEn": "Replace Talent: \"Nearsighted\"",
    "sourceJa": "アサルトライフルタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_mmr_29",
    "nameJa": "ネイキッド",
    "nameEn": "Naked",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "mmr",
    "requiredExpertise": 0,
    "replaceTalentId": "naked",
    "effectJa": "タレント入れ替え ・「ネイキッド」",
    "effectEn": "Replace Talent: \"Naked\"",
    "sourceJa": "マークスマンライフルタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_all_30",
    "nameJa": "パーペチュエーション",
    "nameEn": "Perpetuation",
    "target": "weapon",
    "tier": "talent",
    "requiredExpertise": 0,
    "replaceTalentId": "perpetuation",
    "effectJa": "タレント入れ替え ・「パーペチュエーション」",
    "effectEn": "Replace Talent: \"Perpetuation\"",
    "sourceJa": "一般武器タレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_ar_31",
    "nameJa": "バック&フォース",
    "nameEn": "Back & Forth",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "ar",
    "requiredExpertise": 0,
    "replaceTalentId": "back_and_forth",
    "effectJa": "タレント入れ替え ・「バック&フォース」",
    "effectEn": "Replace Talent: \"Back & Forth\"",
    "sourceJa": "アサルトライフルタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_smg_32",
    "nameJa": "バック&フォース",
    "nameEn": "Back & Forth",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "smg",
    "requiredExpertise": 0,
    "replaceTalentId": "back_and_forth",
    "effectJa": "タレント入れ替え ・「バック&フォース」",
    "effectEn": "Replace Talent: \"Back & Forth\"",
    "sourceJa": "サブマシンガンタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_shotgun_33",
    "nameJa": "バック&フォース",
    "nameEn": "Back & Forth",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "shotgun",
    "requiredExpertise": 0,
    "replaceTalentId": "back_and_forth",
    "effectJa": "タレント入れ替え ・「バック&フォース」",
    "effectEn": "Replace Talent: \"Back & Forth\"",
    "sourceJa": "ショットガンタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_mmr_34",
    "nameJa": "バック&フォース",
    "nameEn": "Back & Forth",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "mmr",
    "requiredExpertise": 0,
    "replaceTalentId": "back_and_forth",
    "effectJa": "タレント入れ替え ・「バック&フォース」",
    "effectEn": "Replace Talent: \"Back & Forth\"",
    "sourceJa": "マークスマンライフルタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_lmg_35",
    "nameJa": "バック&フォース",
    "nameEn": "Back & Forth",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "lmg",
    "requiredExpertise": 0,
    "replaceTalentId": "back_and_forth",
    "effectJa": "タレント入れ替え ・「バック&フォース」",
    "effectEn": "Replace Talent: \"Back & Forth\"",
    "sourceJa": "ライトマシンガンタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_rifle_36",
    "nameJa": "バック&フォース",
    "nameEn": "Back & Forth",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "rifle",
    "requiredExpertise": 0,
    "replaceTalentId": "back_and_forth",
    "effectJa": "タレント入れ替え ・「バック&フォース」",
    "effectEn": "Replace Talent: \"Back & Forth\"",
    "sourceJa": "ライフルタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_shotgun_37",
    "nameJa": "パムル",
    "nameEn": "Pummel",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "shotgun",
    "requiredExpertise": 0,
    "replaceTalentId": "pummel",
    "effectJa": "タレント入れ替え ・「パムル」",
    "effectEn": "Replace Talent: \"Pummel\"",
    "sourceJa": "ショットガンタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_shotgun_38",
    "nameJa": "パンプアップ",
    "nameEn": "Pumped Up",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "shotgun",
    "requiredExpertise": 0,
    "replaceTalentId": "pumped_up",
    "effectJa": "タレント入れ替え ・「パンプアップ」",
    "effectEn": "Replace Talent: \"Pumped Up\"",
    "sourceJa": "ショットガンタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_mmr_39",
    "nameJa": "ビハインド・ユー",
    "nameEn": "Behind You",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "mmr",
    "requiredExpertise": 0,
    "replaceTalentId": "behind_you",
    "effectJa": "タレント入れ替え ・「ビハインド・ユー」",
    "effectEn": "Replace Talent: \"Behind You\"",
    "sourceJa": "マークスマンライフルタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_rifle_40",
    "nameJa": "ビハインド・ユー",
    "nameEn": "Behind You",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "rifle",
    "requiredExpertise": 0,
    "replaceTalentId": "behind_you",
    "effectJa": "タレント入れ替え ・「ビハインド・ユー」",
    "effectEn": "Replace Talent: \"Behind You\"",
    "sourceJa": "ライフルタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_all_41",
    "nameJa": "ビンディクティブ",
    "nameEn": "Vindictive",
    "target": "weapon",
    "tier": "talent",
    "requiredExpertise": 0,
    "replaceTalentId": "vindictive",
    "effectJa": "タレント入れ替え ・「ビンディクティブ」",
    "effectEn": "Replace Talent: \"Vindictive\"",
    "sourceJa": "一般武器タレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_mmr_42",
    "nameJa": "ファーストブラッド",
    "nameEn": "First Blood",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "mmr",
    "requiredExpertise": 0,
    "replaceTalentId": "first_blood",
    "effectJa": "タレント入れ替え ・「ファーストブラッド」",
    "effectEn": "Replace Talent: \"First Blood\"",
    "sourceJa": "マークスマンライフルタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_pistol_43",
    "nameJa": "フィニッシャー",
    "nameEn": "Finisher",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "pistol",
    "requiredExpertise": 0,
    "replaceTalentId": "finisher",
    "effectJa": "タレント入れ替え ・「フィニッシャー」",
    "effectEn": "Replace Talent: \"Finisher\"",
    "sourceJa": "ピストルタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_rifle_44",
    "nameJa": "ブーメラン",
    "nameEn": "Boomerang",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "rifle",
    "requiredExpertise": 0,
    "replaceTalentId": "boomerang",
    "effectJa": "タレント入れ替え ・「ブーメラン」",
    "effectEn": "Replace Talent: \"Boomerang\"",
    "sourceJa": "ライフルタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_all_45",
    "nameJa": "フューチャーパーフェクト",
    "nameEn": "Future Perfect",
    "target": "weapon",
    "tier": "talent",
    "requiredExpertise": 0,
    "replaceTalentId": "future_perfect",
    "effectJa": "タレント入れ替え ・「フューチャーパーフェクト」",
    "effectEn": "Replace Talent: \"Future Perfect\"",
    "sourceJa": "一般武器タレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_all_46",
    "nameJa": "フラットライン",
    "nameEn": "Flatline",
    "target": "weapon",
    "tier": "talent",
    "requiredExpertise": 0,
    "replaceTalentId": "flatline",
    "effectJa": "タレント入れ替え ・「フラットライン」",
    "effectEn": "Replace Talent: \"Flatline\"",
    "sourceJa": "一般武器タレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_all_47",
    "nameJa": "プリザベーション",
    "nameEn": "Preservation",
    "target": "weapon",
    "tier": "talent",
    "requiredExpertise": 0,
    "replaceTalentId": "preservation",
    "effectJa": "タレント入れ替え ・「プリザベーション」",
    "effectEn": "Replace Talent: \"Preservation\"",
    "sourceJa": "一般武器タレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_shotgun_48",
    "nameJa": "ブレイズン",
    "nameEn": "Brazen",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "shotgun",
    "requiredExpertise": 0,
    "replaceTalentId": "brazen",
    "effectJa": "タレント入れ替え ・「ブレイズン」",
    "effectEn": "Replace Talent: \"Brazen\"",
    "sourceJa": "ショットガンタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_ar_49",
    "nameJa": "プレシジョンストライク",
    "nameEn": "Precision Strike",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "ar",
    "requiredExpertise": 0,
    "replaceTalentId": "precision_strike",
    "effectJa": "タレント入れ替え ・「プレシジョンストライク」",
    "effectEn": "Replace Talent: \"Precision Strike\"",
    "sourceJa": "アサルトライフルタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_mmr_50",
    "nameJa": "プレシジョンストライク",
    "nameEn": "Precision Strike",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "mmr",
    "requiredExpertise": 0,
    "replaceTalentId": "precision_strike",
    "effectJa": "タレント入れ替え ・「プレシジョンストライク」",
    "effectEn": "Replace Talent: \"Precision Strike\"",
    "sourceJa": "マークスマンライフルタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_lmg_51",
    "nameJa": "プレシジョンストライク",
    "nameEn": "Precision Strike",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "lmg",
    "requiredExpertise": 0,
    "replaceTalentId": "precision_strike",
    "effectJa": "タレント入れ替え ・「プレシジョンストライク」",
    "effectEn": "Replace Talent: \"Precision Strike\"",
    "sourceJa": "ライトマシンガンタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_rifle_52",
    "nameJa": "プレシジョンストライク",
    "nameEn": "Precision Strike",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "rifle",
    "requiredExpertise": 0,
    "replaceTalentId": "precision_strike",
    "effectJa": "タレント入れ替え ・「プレシジョンストライク」",
    "effectEn": "Replace Talent: \"Precision Strike\"",
    "sourceJa": "ライフルタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_all_53",
    "nameJa": "プレッシャーポイント",
    "nameEn": "Pressure Point",
    "target": "weapon",
    "tier": "talent",
    "requiredExpertise": 0,
    "replaceTalentId": "pressure_point",
    "effectJa": "タレント入れ替え ・「プレッシャーポイント」",
    "effectEn": "Replace Talent: \"Pressure Point\"",
    "sourceJa": "一般武器タレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_all_54",
    "nameJa": "ブレッドバスケット",
    "nameEn": "Breadbasket",
    "target": "weapon",
    "tier": "talent",
    "requiredExpertise": 0,
    "replaceTalentId": "breadbasket",
    "effectJa": "タレント入れ替え ・「ブレッドバスケット」",
    "effectEn": "Replace Talent: \"Breadbasket\"",
    "sourceJa": "一般武器タレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_lmg_55",
    "nameJa": "フレンジー",
    "nameEn": "Frenzy",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "lmg",
    "requiredExpertise": 0,
    "replaceTalentId": "frenzy",
    "effectJa": "タレント入れ替え ・「フレンジー」",
    "effectEn": "Replace Talent: \"Frenzy\"",
    "sourceJa": "ライトマシンガンタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_all_56",
    "nameJa": "ヘッドスクラッチャー",
    "nameEn": "Head Scratcher",
    "target": "weapon",
    "tier": "talent",
    "requiredExpertise": 0,
    "replaceTalentId": "head_scratcher",
    "effectJa": "タレント入れ替え ・「ヘッドスクラッチャー」",
    "effectEn": "Replace Talent: \"Head Scratcher\"",
    "sourceJa": "一般武器タレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_ar_57",
    "nameJa": "ボイリングポイント",
    "nameEn": "Boiling Point",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "ar",
    "requiredExpertise": 0,
    "replaceTalentId": "boiling_point",
    "effectJa": "タレント入れ替え ・「ボイリングポイント」",
    "effectEn": "Replace Talent: \"Boiling Point\"",
    "sourceJa": "アサルトライフルタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_smg_58",
    "nameJa": "ボイリングポイント",
    "nameEn": "Boiling Point",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "smg",
    "requiredExpertise": 0,
    "replaceTalentId": "boiling_point",
    "effectJa": "タレント入れ替え ・「ボイリングポイント」",
    "effectEn": "Replace Talent: \"Boiling Point\"",
    "sourceJa": "サブマシンガンタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_lmg_59",
    "nameJa": "ボイリングポイント",
    "nameEn": "Boiling Point",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "lmg",
    "requiredExpertise": 0,
    "replaceTalentId": "boiling_point",
    "effectJa": "タレント入れ替え ・「ボイリングポイント」",
    "effectEn": "Replace Talent: \"Boiling Point\"",
    "sourceJa": "ライトマシンガンタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_ar_60",
    "nameJa": "メジャード",
    "nameEn": "Measured",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "ar",
    "requiredExpertise": 0,
    "replaceTalentId": "measured",
    "effectJa": "タレント入れ替え ・「メジャード」",
    "effectEn": "Replace Talent: \"Measured\"",
    "sourceJa": "アサルトライフルタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_smg_61",
    "nameJa": "メジャード",
    "nameEn": "Measured",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "smg",
    "requiredExpertise": 0,
    "replaceTalentId": "measured",
    "effectJa": "タレント入れ替え ・「メジャード」",
    "effectEn": "Replace Talent: \"Measured\"",
    "sourceJa": "サブマシンガンタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_lmg_62",
    "nameJa": "メジャード",
    "nameEn": "Measured",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "lmg",
    "requiredExpertise": 0,
    "replaceTalentId": "measured",
    "effectJa": "タレント入れ替え ・「メジャード」",
    "effectEn": "Replace Talent: \"Measured\"",
    "sourceJa": "ライトマシンガンタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_rifle_63",
    "nameJa": "ライフルマン",
    "nameEn": "Rifleman",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "rifle",
    "requiredExpertise": 0,
    "replaceTalentId": "rifleman",
    "effectJa": "タレント入れ替え ・「ライフルマン」",
    "effectEn": "Replace Talent: \"Rifleman\"",
    "sourceJa": "ライフルタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_pistol_64",
    "nameJa": "ラッキーショット",
    "nameEn": "Lucky Shot",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "pistol",
    "requiredExpertise": 0,
    "replaceTalentId": "lucky_shot",
    "effectJa": "タレント入れ替え ・「ラッキーショット」",
    "effectEn": "Replace Talent: \"Lucky Shot\"",
    "sourceJa": "ピストルタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_mmr_65",
    "nameJa": "ラッキーショット",
    "nameEn": "Lucky Shot",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "mmr",
    "requiredExpertise": 0,
    "replaceTalentId": "lucky_shot",
    "effectJa": "タレント入れ替え ・「ラッキーショット」",
    "effectEn": "Replace Talent: \"Lucky Shot\"",
    "sourceJa": "マークスマンライフルタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_rifle_66",
    "nameJa": "ラッキーショット",
    "nameEn": "Lucky Shot",
    "target": "weapon",
    "tier": "talent",
    "weaponCategory": "rifle",
    "requiredExpertise": 0,
    "replaceTalentId": "lucky_shot",
    "effectJa": "タレント入れ替え ・「ラッキーショット」",
    "effectEn": "Replace Talent: \"Lucky Shot\"",
    "sourceJa": "ライフルタレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_all_67",
    "nameJa": "リフォーメーション",
    "nameEn": "Reformation",
    "target": "weapon",
    "tier": "talent",
    "requiredExpertise": 0,
    "replaceTalentId": "reformation",
    "effectJa": "タレント入れ替え ・「リフォーメーション」",
    "effectEn": "Replace Talent: \"Reformation\"",
    "sourceJa": "一般武器タレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_talent_all_68",
    "nameJa": "レンジャー",
    "nameEn": "Ranger",
    "target": "weapon",
    "tier": "talent",
    "requiredExpertise": 0,
    "replaceTalentId": "ranger",
    "effectJa": "タレント入れ替え ・「レンジャー」",
    "effectEn": "Replace Talent: \"Ranger\"",
    "sourceJa": "一般武器タレント・スケマティックキャッシュ"
  },
  {
    "id": "weapon_basic_all_69",
    "nameJa": "スナイプハント",
    "nameEn": "Snipe Hunt",
    "target": "weapon",
    "tier": "basic",
    "requiredExpertise": 0,
    "replaceAttributes": [
      {
        "stat": "chd",
        "value": 8
      }
    ],
    "effectJa": "特性入れ替え ・クリティカルダメージ +8.0%",
    "effectEn": "Replace Attr: Critical Hit Damage +8%",
    "sourceJa": "スターターパック スケマティックキャッシュ"
  },
  {
    "id": "weapon_basic_all_70",
    "nameJa": "スピットファイア",
    "nameEn": "Spitfire",
    "target": "weapon",
    "tier": "basic",
    "requiredExpertise": 0,
    "addedBonuses": [
      {
        "stat": "rate_of_fire",
        "value": 2.5
      }
    ],
    "effectJa": "スケマティック特性 ・連射速度 +2.5%",
    "effectEn": "Bonus: Rate of Fire +2.5%",
    "sourceJa": "スターターパック スケマティックキャッシュ"
  },
  {
    "id": "weapon_basic_all_71",
    "nameJa": "バーダー",
    "nameEn": "Birder",
    "target": "weapon",
    "tier": "basic",
    "requiredExpertise": 0,
    "replaceAttributes": [
      {
        "stat": "chc",
        "value": 7
      }
    ],
    "effectJa": "特性入れ替え ・クリティカル率 +7.0%",
    "effectEn": "Replace Attr: Critical Hit Chance +7%",
    "sourceJa": "スターターパック スケマティックキャッシュ"
  },
  {
    "id": "weapon_basic_all_72",
    "nameJa": "ロックステディ",
    "nameEn": "Rock Steady",
    "target": "weapon",
    "tier": "basic",
    "requiredExpertise": 0,
    "replaceValuesPct": [
      70,
      70
    ],
    "effectJa": "値入れ替え ・70.0% ・70.0%",
    "effectEn": "Set Roll: 70% / 70%",
    "sourceJa": "スターターパック スケマティックキャッシュ"
  },
  {
    "id": "weapon_advanced_pistol_73",
    "nameJa": "ヴァンパイア・ドロー",
    "nameEn": "Vampire Draw",
    "target": "weapon",
    "tier": "advanced",
    "weaponCategory": "pistol",
    "requiredExpertise": 10,
    "addedBonuses": [
      {
        "stat": "pistol_damage",
        "value": 10.5
      }
    ],
    "replaceAttributes": [
      {
        "stat": "armor_on_kill_pct",
        "value": 21
      }
    ],
    "effectJa": "スケマティック特性 ・ピストルダメージ +10.5% 特性入れ替え ・キルによるアーマー +21",
    "effectEn": "Bonus: Pistol Damage +10.5% | Replace Attr: Armor on Kill +21%",
    "sourceJa": "レジェンダリー「航空宇宙博物館」クリア（確定）／上級武器スケマティックキャッシュ"
  },
  {
    "id": "weapon_advanced_all_74",
    "nameJa": "エクスポージャー",
    "nameEn": "Exposure",
    "target": "weapon",
    "tier": "advanced",
    "requiredExpertise": 10,
    "addedBonuses": [
      {
        "stat": "dtooc",
        "value": 7
      }
    ],
    "effectJa": "スケマティック特性 ・カバー外のターゲットへのダメージ +7%",
    "effectEn": "Bonus: DTTOOC +7%",
    "sourceJa": "上級武器スケマティックキャッシュ"
  },
  {
    "id": "weapon_advanced_lmg_75",
    "nameJa": "スウィフト・サプレッション",
    "nameEn": "Swift Suppression",
    "target": "weapon",
    "tier": "advanced",
    "weaponCategory": "lmg",
    "requiredExpertise": 10,
    "addedBonuses": [
      {
        "stat": "lmg_damage",
        "value": 10.5
      }
    ],
    "replaceAttributes": [
      {
        "stat": "reload_speed",
        "value": 13.5
      }
    ],
    "effectJa": "スケマティック特性 ・LMGダメージ +10.5% 特性入れ替え ・リロード速度 +13.5%",
    "effectEn": "Bonus: LMG Damage +10.5% | Replace Attr: Reload Speed +13.5%",
    "sourceJa": "レジェンダリー「マニング国立動物園」クリア（確定）／上級武器スケマティックキャッシュ"
  },
  {
    "id": "weapon_advanced_mmr_76",
    "nameJa": "ステディ・プレシジョン",
    "nameEn": "Steady Precision",
    "target": "weapon",
    "tier": "advanced",
    "weaponCategory": "mmr",
    "requiredExpertise": 10,
    "addedBonuses": [
      {
        "stat": "mmr_damage",
        "value": 10.5
      }
    ],
    "replaceAttributes": [
      {
        "stat": "weapon_handling",
        "value": 13.5
      }
    ],
    "effectJa": "スケマティック特性 ・マークスマンライフルダメージ +10.5% 特性入れ替え ・安定性 +13.5%",
    "effectEn": "Bonus: Marksman Rifle Damage +10.5% | Replace Attr: Weapon Handling +13.5%",
    "sourceJa": "レジェンダリー「グランドワシントンホテル」クリア（確定）／上級武器スケマティックキャッシュ"
  },
  {
    "id": "weapon_advanced_all_77",
    "nameJa": "チルト",
    "nameEn": "Tilt",
    "target": "weapon",
    "tier": "advanced",
    "requiredExpertise": 10,
    "replaceAttributes": [
      {
        "stat": "chc",
        "value": 11
      }
    ],
    "replaceValuesPct": [
      80
    ],
    "effectJa": "特性入れ替え ・クリティカル率 +11.0% 値入れ替え ・80.0%",
    "effectEn": "Replace Attr: Critical Hit Chance +11% | Set Roll: 80%",
    "sourceJa": "上級武器スケマティックキャッシュ"
  },
  {
    "id": "weapon_advanced_all_78",
    "nameJa": "ナイトフォール",
    "nameEn": "Nightfall",
    "target": "weapon",
    "tier": "advanced",
    "requiredExpertise": 10,
    "addedBonuses": [
      {
        "stat": "dta",
        "value": 4
      }
    ],
    "replaceValuesPct": [
      80
    ],
    "effectJa": "スケマティック特性 ・アーマーへのダメージ +4.0% 値入れ替え ・80.0%",
    "effectEn": "Bonus: Damage to Armor +4% | Set Roll: 80%",
    "sourceJa": "上級武器スケマティックキャッシュ"
  },
  {
    "id": "weapon_advanced_smg_79",
    "nameJa": "バイオレントラッシュ",
    "nameEn": "Violent Rush",
    "target": "weapon",
    "tier": "advanced",
    "weaponCategory": "smg",
    "requiredExpertise": 10,
    "addedBonuses": [
      {
        "stat": "smg_damage",
        "value": 10.5
      }
    ],
    "replaceAttributes": [
      {
        "stat": "chd",
        "value": 12
      }
    ],
    "effectJa": "スケマティック特性 ・SMGダメージ +10.5% 特性入れ替え ・クリティカルダメージ +12.0%",
    "effectEn": "Bonus: SMG Damage +10.5% | Replace Attr: Critical Hit Damage +12%",
    "sourceJa": "レジェンダリー「ディストリクトユニオンアリーナ」クリア（確定）／上級武器スケマティックキャッシュ"
  },
  {
    "id": "weapon_advanced_ar_80",
    "nameJa": "バウンティフル・アサルト",
    "nameEn": "Bountiful Assault",
    "target": "weapon",
    "tier": "advanced",
    "weaponCategory": "ar",
    "requiredExpertise": 10,
    "addedBonuses": [
      {
        "stat": "ar_damage",
        "value": 10.5
      }
    ],
    "replaceAttributes": [
      {
        "stat": "mag_size",
        "value": 14
      }
    ],
    "effectJa": "スケマティック特性 ・アサルトライフルダメージ +10.5% 特性入れ替え ・装弾数 +14.0%",
    "effectEn": "Bonus: Assault Rifle Damage +10.5% | Replace Attr: Magazine Size +14%",
    "sourceJa": "レジェンダリー「タイダルベイスン」クリア（確定）／上級武器スケマティックキャッシュ"
  },
  {
    "id": "weapon_advanced_shotgun_81",
    "nameJa": "バウンティフル・ブリーチ",
    "nameEn": "Bountiful Breach",
    "target": "weapon",
    "tier": "advanced",
    "weaponCategory": "shotgun",
    "requiredExpertise": 10,
    "addedBonuses": [
      {
        "stat": "shotgun_damage",
        "value": 10.5
      }
    ],
    "replaceAttributes": [
      {
        "stat": "mag_size",
        "value": 14
      }
    ],
    "effectJa": "スケマティック特性 ・ショットガンダメージ +10.5% 特性入れ替え ・装弾数 +14.0%",
    "effectEn": "Bonus: Shotgun Damage +10.5% | Replace Attr: Magazine Size +14%",
    "sourceJa": "レジェンダリー「ルーズベルト島」クリア（確定）／上級武器スケマティックキャッシュ"
  },
  {
    "id": "weapon_advanced_all_82",
    "nameJa": "バズソー",
    "nameEn": "Buzzsaw",
    "target": "weapon",
    "tier": "advanced",
    "requiredExpertise": 10,
    "addedBonuses": [
      {
        "stat": "weapon_handling",
        "value": 10.5
      }
    ],
    "replaceAttributes": [
      {
        "stat": "status_effects",
        "value": 27
      }
    ],
    "effectJa": "スケマティック特性 ・切り替え速度 +10.5% 特性入れ替え ・ステータス効果 +27.0%",
    "effectEn": "Bonus: Weapon Handling +10.5% | Replace Attr: Status Effects +27%",
    "sourceJa": "上級武器スケマティックキャッシュ"
  },
  {
    "id": "weapon_advanced_rifle_83",
    "nameJa": "プリックリー・スティング",
    "nameEn": "Prickly Sting",
    "target": "weapon",
    "tier": "advanced",
    "weaponCategory": "rifle",
    "requiredExpertise": 10,
    "addedBonuses": [
      {
        "stat": "rifle_damage",
        "value": 10.5
      }
    ],
    "replaceAttributes": [
      {
        "stat": "hsd",
        "value": 12
      }
    ],
    "effectJa": "スケマティック特性 ・ライフルダメージ +10.5% 特性入れ替え ・ヘッドショットダメージ上昇 +12.0%",
    "effectEn": "Bonus: Rifle Damage +10.5% | Replace Attr: Headshot Damage +12%",
    "sourceJa": "レジェンダリー「キャピトル・ビル」クリア（確定）／上級武器スケマティックキャッシュ"
  },
  {
    "id": "weapon_advanced_all_84",
    "nameJa": "ライフルマン",
    "nameEn": "Rifleman",
    "target": "weapon",
    "tier": "advanced",
    "requiredExpertise": 10,
    "addedBonuses": [
      {
        "stat": "chd",
        "value": 7
      }
    ],
    "effectJa": "スケマティック特性 ・クリティカルダメージ +7.0%",
    "effectEn": "Bonus: Critical Hit Damage +7%",
    "sourceJa": "上級武器スケマティックキャッシュ"
  },
  {
    "id": "weapon_advanced_all_85",
    "nameJa": "リライアント",
    "nameEn": "Reliant",
    "target": "weapon",
    "tier": "advanced",
    "requiredExpertise": 10,
    "replaceAttributes": [
      {
        "stat": "chd",
        "value": 12
      }
    ],
    "replaceValuesPct": [
      80
    ],
    "effectJa": "特性入れ替え ・クリティカルダメージ +12.0% 値入れ替え ・80.0%",
    "effectEn": "Replace Attr: Critical Hit Damage +12% | Set Roll: 80%",
    "sourceJa": "上級武器スケマティックキャッシュ"
  },
  {
    "id": "weapon_experimental_all_86",
    "nameJa": "アフリクション",
    "nameEn": "Affliction",
    "target": "weapon",
    "tier": "experimental",
    "requiredExpertise": 30,
    "addedBonuses": [
      {
        "stat": "status_effects",
        "value": 9
      },
      {
        "stat": "skill_damage",
        "value": 9
      },
      {
        "stat": "skill_haste",
        "value": 9
      },
      {
        "stat": "skill_repair",
        "value": 9
      },
      {
        "stat": "status_effects",
        "value": 9
      },
      {
        "stat": "skill_health",
        "value": 9
      },
      {
        "stat": "skill_duration",
        "value": 9
      }
    ],
    "effectJa": "スケマティック特性 ・ステータス効果 +9.0% ・スキル効率 +9.0%",
    "effectEn": "Bonus: Status Effects +9%, Skill Efficiency +9%",
    "sourceJa": "実験グループBのスケマティックキャッシュ"
  },
  {
    "id": "weapon_experimental_all_87",
    "nameJa": "アポジー",
    "nameEn": "Apogee",
    "target": "weapon",
    "tier": "experimental",
    "requiredExpertise": 30,
    "replaceValuesPct": [
      80,
      80,
      80
    ],
    "effectJa": "値入れ替え ・80.0% ・80.0% ・80.0%",
    "effectEn": "Set Roll: 80% / 80% / 80%",
    "sourceJa": "実験グループBのスケマティックキャッシュ／ガーディアン「ソーン」のドロップ"
  },
  {
    "id": "weapon_experimental_all_88",
    "nameJa": "エレガンス",
    "nameEn": "Elegance",
    "target": "weapon",
    "tier": "experimental",
    "requiredExpertise": 30,
    "addedBonuses": [
      {
        "stat": "weapon_handling",
        "value": 8
      },
      {
        "stat": "mag_size",
        "value": 11
      }
    ],
    "effectJa": "スケマティック特性 ・武器ハンドリング +8.0% ・装弾数 +11.0%",
    "effectEn": "Bonus: Weapon Handling +8%, Magazine Size +11%",
    "sourceJa": "実験グループAのスケマティックキャッシュ"
  },
  {
    "id": "weapon_experimental_all_89",
    "nameJa": "キャスティゲーション",
    "nameEn": "Castigation",
    "target": "weapon",
    "tier": "experimental",
    "requiredExpertise": 30,
    "addedBonuses": [
      {
        "stat": "dta",
        "value": 5
      }
    ],
    "replaceAttributes": [
      {
        "stat": "dtooc",
        "value": 12
      }
    ],
    "replaceValuesPct": [
      100
    ],
    "effectJa": "スケマティック特性 ・アーマーへのダメージ +5.0% 特性入れ替え ・カバー外のターゲットへのダメージ +12% 値入れ替え ・100.0%",
    "effectEn": "Bonus: Damage to Armor +5% | Replace Attr: DTTOOC +12% | Set Roll: 100%",
    "sourceJa": "実験グループAのスケマティックキャッシュ／ガーディアン「ホロウ」のドロップ"
  },
  {
    "id": "weapon_experimental_all_90",
    "nameJa": "コニュコピア",
    "nameEn": "Cornucopia",
    "target": "weapon",
    "tier": "experimental",
    "requiredExpertise": 30,
    "addedBonuses": [
      {
        "stat": "rate_of_fire",
        "value": 5
      }
    ],
    "replaceAttributes": [
      {
        "stat": "mag_size",
        "value": 11
      }
    ],
    "effectJa": "スケマティック特性 ・連射速度 +5.0% 特性入れ替え ・装弾数 +11.0%",
    "effectEn": "Bonus: Rate of Fire +5% | Replace Attr: Magazine Size +11%",
    "sourceJa": "実験グループBのスケマティックキャッシュ"
  },
  {
    "id": "weapon_experimental_ar_91",
    "nameJa": "スウィフト・アサルト",
    "nameEn": "Swift Assault",
    "target": "weapon",
    "tier": "experimental",
    "weaponCategory": "ar",
    "requiredExpertise": 30,
    "addedBonuses": [
      {
        "stat": "weapon_handling",
        "value": 14
      },
      {
        "stat": "skill_haste",
        "value": 9
      }
    ],
    "effectJa": "スケマティック特性 ・切り替え速度 +14.0% ・スキルヘイスト +9.0%",
    "effectEn": "Bonus: Weapon Handling +14%, Skill Haste +9%",
    "sourceJa": "実験グループAのスケマティックキャッシュ"
  },
  {
    "id": "weapon_experimental_all_92",
    "nameJa": "ディファイアンス",
    "nameEn": "Defiance",
    "target": "weapon",
    "tier": "experimental",
    "requiredExpertise": 30,
    "addedBonuses": [
      {
        "stat": "pfe",
        "value": 8
      }
    ],
    "replaceAttributes": [
      {
        "stat": "hazard_prot",
        "value": 36
      }
    ],
    "replaceValuesPct": [
      100
    ],
    "effectJa": "スケマティック特性 ・対エリート防御 +8.0% 特性入れ替え ・状態異常耐性 +36.0% 値入れ替え ・100.0%",
    "effectEn": "Bonus: Protection from Elites +8% | Replace Attr: Hazard Protection +36% | Set Roll: 100%",
    "sourceJa": "実験グループAのスケマティックキャッシュ／ガーディアン「マイア」のドロップ"
  },
  {
    "id": "weapon_experimental_smg_93",
    "nameJa": "ハズマットラッシュ",
    "nameEn": "Hazmat Rush",
    "target": "weapon",
    "tier": "experimental",
    "weaponCategory": "smg",
    "requiredExpertise": 30,
    "addedBonuses": [
      {
        "stat": "rate_of_fire",
        "value": 5
      },
      {
        "stat": "hazard_prot",
        "value": 9
      }
    ],
    "effectJa": "スケマティック特性 ・連射速度 +5.0% ・状態異常耐性 +9.0%",
    "effectEn": "Bonus: Rate of Fire +5%, Hazard Protection +9%",
    "sourceJa": "実験グループAのスケマティックキャッシュ"
  },
  {
    "id": "weapon_experimental_mmr_94",
    "nameJa": "フューリアス・プレシジョン",
    "nameEn": "Furious Precision",
    "target": "weapon",
    "tier": "experimental",
    "weaponCategory": "mmr",
    "requiredExpertise": 30,
    "addedBonuses": [
      {
        "stat": "weapon_handling",
        "value": 11
      },
      {
        "stat": "rate_of_fire",
        "value": 5
      }
    ],
    "effectJa": "スケマティック特性 ・命中率 +11.0% ・連射速度 +5.0%",
    "effectEn": "Bonus: Weapon Handling +11%, Rate of Fire +5%",
    "sourceJa": "実験グループBのスケマティックキャッシュ"
  },
  {
    "id": "weapon_experimental_rifle_95",
    "nameJa": "プリサイス・スティング",
    "nameEn": "Precise Sting",
    "target": "weapon",
    "tier": "experimental",
    "weaponCategory": "rifle",
    "requiredExpertise": 30,
    "addedBonuses": [
      {
        "stat": "weapon_handling",
        "value": 11
      },
      {
        "stat": "weapon_handling",
        "value": 11
      }
    ],
    "effectJa": "スケマティック特性 ・命中率 +11.0% ・安定性 +11.0%",
    "effectEn": "Bonus: Weapon Handling +11%, Weapon Handling +11%",
    "sourceJa": "実験グループBのスケマティックキャッシュ"
  },
  {
    "id": "weapon_experimental_pistol_96",
    "nameJa": "ブレイブ・ドロー",
    "nameEn": "Brave Draw",
    "target": "weapon",
    "tier": "experimental",
    "weaponCategory": "pistol",
    "requiredExpertise": 30,
    "addedBonuses": [
      {
        "stat": "pfe",
        "value": 8
      },
      {
        "stat": "hsd",
        "value": 9
      }
    ],
    "effectJa": "スケマティック特性 ・対エリート防御 +8.0% ・ヘッドショットダメージ上昇 +9.0%",
    "effectEn": "Bonus: Protection from Elites +8%, Headshot Damage +9%",
    "sourceJa": "実験グループBのスケマティックキャッシュ"
  },
  {
    "id": "weapon_experimental_all_97",
    "nameJa": "ブレインケース",
    "nameEn": "Braincase",
    "target": "weapon",
    "tier": "experimental",
    "requiredExpertise": 30,
    "addedBonuses": [
      {
        "stat": "hsd",
        "value": 9
      },
      {
        "stat": "hsd",
        "value": 9
      }
    ],
    "effectJa": "スケマティック特性 ・ヘッドショットダメージ上昇 +9.0% ・ヘッドショットダメージ上昇 +9.0%",
    "effectEn": "Bonus: Headshot Damage +9%, Headshot Damage +9%",
    "sourceJa": "実験グループAのスケマティックキャッシュ"
  },
  {
    "id": "weapon_experimental_lmg_98",
    "nameJa": "ヘルシー・サプレッション",
    "nameEn": "Healthy Suppression",
    "target": "weapon",
    "tier": "experimental",
    "weaponCategory": "lmg",
    "requiredExpertise": 30,
    "addedBonuses": [
      {
        "stat": "armor_regen_flat",
        "value": 4163
      },
      {
        "stat": "hazard_prot",
        "value": 9
      }
    ],
    "effectJa": "スケマティック特性 ・アーマー回復 +4,163 HP 秒 ・状態異常耐性 +9.0%",
    "effectEn": "Bonus: Armor Regeneration +4,163/s, Hazard Protection +9%",
    "sourceJa": "実験グループAのスケマティックキャッシュ"
  },
  {
    "id": "weapon_experimental_all_99",
    "nameJa": "メカニズム",
    "nameEn": "Mechanism",
    "target": "weapon",
    "tier": "experimental",
    "requiredExpertise": 30,
    "replaceValuesPct": [
      100,
      100
    ],
    "effectJa": "値入れ替え ・100.0% ・100.0%",
    "effectEn": "Set Roll: 100% / 100%",
    "sourceJa": "実験グループBのスケマティックキャッシュ／ガーディアン「ヴァルチャー」のドロップ"
  },
  {
    "id": "weapon_experimental_shotgun_100",
    "nameJa": "リーチング・ブリーチ",
    "nameEn": "Reaching Breach",
    "target": "weapon",
    "tier": "experimental",
    "weaponCategory": "shotgun",
    "requiredExpertise": 30,
    "addedBonuses": [
      {
        "stat": "reload_speed",
        "value": 11
      },
      {
        "stat": "weapon_handling",
        "value": 28
      }
    ],
    "effectJa": "スケマティック特性 ・リロード速度 +11.0% ・最適射程 +28.0%",
    "effectEn": "Bonus: Reload Speed +11%, Weapon Handling +28%",
    "sourceJa": "実験グループBのスケマティックキャッシュ"
  },
  {
    "id": "brand_talent_backpack_101",
    "nameJa": "アドレナリンラッシュ",
    "nameEn": "Adrenaline Rush",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "backpack",
    "requiredExpertise": 0,
    "replaceTalentId": "adrenaline_rush",
    "effectJa": "タレント入れ替え（バックパック） ・「アドレナリンラッシュ」",
    "effectEn": "Replace Talent: \"Adrenaline Rush\" (Backpack)",
    "sourceJa": "バックパックタレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_backpack_102",
    "nameJa": "アンストッパブル",
    "nameEn": "Unstoppable Force",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "backpack",
    "requiredExpertise": 0,
    "replaceTalentId": "unstoppable_force",
    "effectJa": "タレント入れ替え（バックパック） ・「アンストッパブル」",
    "effectEn": "Replace Talent: \"Unstoppable Force\" (Backpack)",
    "sourceJa": "バックパックタレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_chest_103",
    "nameJa": "アンブレイカブル",
    "nameEn": "Unbreakable",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "chest",
    "requiredExpertise": 0,
    "replaceTalentId": "unbreakable",
    "effectJa": "タレント入れ替え（チェスト） ・「アンブレイカブル」",
    "effectEn": "Replace Talent: \"Unbreakable\" (Chest)",
    "sourceJa": "ボディアーマータレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_chest_104",
    "nameJa": "インティミデイト",
    "nameEn": "Intimidate",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "chest",
    "requiredExpertise": 0,
    "replaceTalentId": "intimidate",
    "effectJa": "タレント入れ替え（チェスト） ・「インティミデイト」",
    "effectEn": "Replace Talent: \"Intimidate\" (Chest)",
    "sourceJa": "ボディアーマータレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_backpack_105",
    "nameJa": "ウィキッド",
    "nameEn": "Wicked",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "backpack",
    "requiredExpertise": 0,
    "replaceTalentId": "wicked",
    "effectJa": "タレント入れ替え（バックパック） ・「ウィキッド」",
    "effectEn": "Replace Talent: \"Wicked\" (Backpack)",
    "sourceJa": "バックパックタレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_backpack_106",
    "nameJa": "ヴィジランス",
    "nameEn": "Vigilance",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "backpack",
    "requiredExpertise": 0,
    "replaceTalentId": "vigilance",
    "effectJa": "タレント入れ替え（バックパック） ・「ヴィジランス」",
    "effectEn": "Replace Talent: \"Vigilance\" (Backpack)",
    "sourceJa": "バックパックタレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_chest_107",
    "nameJa": "エクスプローシブ・デリバリー",
    "nameEn": "Explosive Delivery",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "chest",
    "requiredExpertise": 0,
    "replaceTalentId": "explosive_delivery",
    "effectJa": "タレント入れ替え（チェスト） ・「エクスプローシブ・デリバリー」",
    "effectEn": "Replace Talent: \"Explosive Delivery\" (Chest)",
    "sourceJa": "ボディアーマータレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_backpack_108",
    "nameJa": "エナジャイズ",
    "nameEn": "Energize",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "backpack",
    "requiredExpertise": 0,
    "replaceTalentId": "energize",
    "effectJa": "タレント入れ替え（バックパック） ・「エナジャイズ」",
    "effectEn": "Replace Talent: \"Energize\" (Backpack)",
    "sourceJa": "バックパックタレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_chest_109",
    "nameJa": "エフィシャント",
    "nameEn": "Efficient",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "chest",
    "requiredExpertise": 0,
    "replaceTalentId": "efficient",
    "effectJa": "タレント入れ替え（チェスト） ・「エフィシャント」",
    "effectEn": "Replace Talent: \"Efficient\" (Chest)",
    "sourceJa": "ボディアーマータレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_chest_110",
    "nameJa": "エントレンチ",
    "nameEn": "Entrench",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "chest",
    "requiredExpertise": 0,
    "replaceTalentId": "entrench",
    "effectJa": "タレント入れ替え（チェスト） ・「エントレンチ」",
    "effectEn": "Replace Talent: \"Entrench\" (Chest)",
    "sourceJa": "ボディアーマータレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_chest_111",
    "nameJa": "エンパシックリゾルブ",
    "nameEn": "Empathic Resolve",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "chest",
    "requiredExpertise": 0,
    "replaceTalentId": "empathetic_resolve",
    "effectJa": "タレント入れ替え（チェスト） ・「エンパシックリゾルブ」",
    "effectEn": "Replace Talent: \"Empathic Resolve\" (Chest)",
    "sourceJa": "ボディアーマータレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_chest_112",
    "nameJa": "オーバーウォッチ",
    "nameEn": "Overwatch",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "chest",
    "requiredExpertise": 0,
    "replaceTalentId": "overwatch",
    "effectJa": "タレント入れ替え（チェスト） ・「オーバーウォッチ」",
    "effectEn": "Replace Talent: \"Overwatch\" (Chest)",
    "sourceJa": "ボディアーマータレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_backpack_113",
    "nameJa": "オーバークロック",
    "nameEn": "Overclock",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "backpack",
    "requiredExpertise": 0,
    "replaceTalentId": "overclock",
    "effectJa": "タレント入れ替え（バックパック） ・「オーバークロック」",
    "effectEn": "Replace Talent: \"Overclock\" (Backpack)",
    "sourceJa": "バックパックタレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_chest_114",
    "nameJa": "オブリテレイト",
    "nameEn": "Obliterate",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "chest",
    "requiredExpertise": 0,
    "replaceTalentId": "obliterate",
    "effectJa": "タレント入れ替え（チェスト） ・「オブリテレイト」",
    "effectEn": "Replace Talent: \"Obliterate\" (Chest)",
    "sourceJa": "ボディアーマータレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_backpack_115",
    "nameJa": "オポチュニスティック",
    "nameEn": "Opportunistic",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "backpack",
    "requiredExpertise": 0,
    "replaceTalentId": "opportunistic",
    "effectJa": "タレント入れ替え（バックパック） ・「オポチュニスティック」",
    "effectEn": "Replace Talent: \"Opportunistic\" (Backpack)",
    "sourceJa": "バックパックタレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_backpack_116",
    "nameJa": "カルキュレーテッド",
    "nameEn": "Calculated",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "backpack",
    "requiredExpertise": 0,
    "replaceTalentId": "calculated",
    "effectJa": "タレント入れ替え（バックパック） ・「カルキュレーテッド」",
    "effectEn": "Replace Talent: \"Calculated\" (Backpack)",
    "sourceJa": "バックパックタレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_backpack_117",
    "nameJa": "ガルバナイズ",
    "nameEn": "Galvanize",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "backpack",
    "requiredExpertise": 0,
    "replaceTalentId": "galvanize",
    "effectJa": "タレント入れ替え（バックパック） ・「ガルバナイズ」",
    "effectEn": "Replace Talent: \"Galvanize\" (Backpack)",
    "sourceJa": "バックパックタレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_chest_118",
    "nameJa": "ガンスリンガー",
    "nameEn": "Gunslinger",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "chest",
    "requiredExpertise": 0,
    "replaceTalentId": "gunslinger",
    "effectJa": "タレント入れ替え（チェスト） ・「ガンスリンガー」",
    "effectEn": "Replace Talent: \"Gunslinger\" (Chest)",
    "sourceJa": "ボディアーマータレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_chest_119",
    "nameJa": "キネティックモーメンタム",
    "nameEn": "Kinetic Momentum",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "chest",
    "requiredExpertise": 0,
    "replaceTalentId": "kinetic_momentum",
    "effectJa": "タレント入れ替え（チェスト） ・「キネティックモーメンタム」",
    "effectEn": "Replace Talent: \"Kinetic Momentum\" (Chest)",
    "sourceJa": "ボディアーマータレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_chest_120",
    "nameJa": "グラスキャノン",
    "nameEn": "Glass Cannon",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "chest",
    "requiredExpertise": 0,
    "replaceTalentId": "glass_cannon",
    "effectJa": "タレント入れ替え（チェスト） ・「グラスキャノン」",
    "effectEn": "Replace Talent: \"Glass Cannon\" (Chest)",
    "sourceJa": "ボディアーマータレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_backpack_121",
    "nameJa": "クラッチ",
    "nameEn": "Clutch",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "backpack",
    "requiredExpertise": 0,
    "replaceTalentId": "clutch",
    "effectJa": "タレント入れ替え（バックパック） ・「クラッチ」",
    "effectEn": "Replace Talent: \"Clutch\" (Backpack)",
    "sourceJa": "バックパックタレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_backpack_122",
    "nameJa": "クリーピングデス",
    "nameEn": "Creeping Death",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "backpack",
    "requiredExpertise": 0,
    "replaceTalentId": "creeping_death",
    "effectJa": "タレント入れ替え（バックパック） ・「クリーピングデス」",
    "effectEn": "Replace Talent: \"Creeping Death\" (Backpack)",
    "sourceJa": "バックパックタレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_backpack_123",
    "nameJa": "コンカッション",
    "nameEn": "Concussion",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "backpack",
    "requiredExpertise": 0,
    "replaceTalentId": "concussion",
    "effectJa": "タレント入れ替え（バックパック） ・「コンカッション」",
    "effectEn": "Replace Talent: \"Concussion\" (Backpack)",
    "sourceJa": "バックパックタレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_backpack_124",
    "nameJa": "コンバインドアームズ",
    "nameEn": "Combined Arms",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "backpack",
    "requiredExpertise": 0,
    "replaceTalentId": "combined_arms",
    "effectJa": "タレント入れ替え（バックパック） ・「コンバインドアームズ」",
    "effectEn": "Replace Talent: \"Combined Arms\" (Backpack)",
    "sourceJa": "バックパックタレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_backpack_125",
    "nameJa": "コンパニオン",
    "nameEn": "Companion",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "backpack",
    "requiredExpertise": 0,
    "replaceTalentId": "companion",
    "effectJa": "タレント入れ替え（バックパック） ・「コンパニオン」",
    "effectEn": "Replace Talent: \"Companion\" (Backpack)",
    "sourceJa": "バックパックタレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_backpack_126",
    "nameJa": "コンポージャー",
    "nameEn": "Composure",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "backpack",
    "requiredExpertise": 0,
    "replaceTalentId": "composure",
    "effectJa": "タレント入れ替え（バックパック） ・「コンポージャー」",
    "effectEn": "Replace Talent: \"Composure\" (Backpack)",
    "sourceJa": "バックパックタレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_backpack_127",
    "nameJa": "ショック&オー",
    "nameEn": "Shock and Awe",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "backpack",
    "requiredExpertise": 0,
    "replaceTalentId": "shock_and_awe",
    "effectJa": "タレント入れ替え（バックパック） ・「ショック&オー」",
    "effectEn": "Replace Talent: \"Shock and Awe\" (Backpack)",
    "sourceJa": "バックパックタレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_chest_128",
    "nameJa": "スキルド",
    "nameEn": "Skilled",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "chest",
    "requiredExpertise": 0,
    "replaceTalentId": "skilled",
    "effectJa": "タレント入れ替え（チェスト） ・「スキルド」",
    "effectEn": "Replace Talent: \"Skilled\" (Chest)",
    "sourceJa": "ボディアーマータレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_chest_129",
    "nameJa": "スパーク",
    "nameEn": "Spark",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "chest",
    "requiredExpertise": 0,
    "replaceTalentId": "spark",
    "effectJa": "タレント入れ替え（チェスト） ・「スパーク」",
    "effectEn": "Replace Talent: \"Spark\" (Chest)",
    "sourceJa": "ボディアーマータレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_chest_130",
    "nameJa": "スポッター",
    "nameEn": "Spotter",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "chest",
    "requiredExpertise": 0,
    "replaceTalentId": "spotter",
    "effectJa": "タレント入れ替え（チェスト） ・「スポッター」",
    "effectEn": "Replace Talent: \"Spotter\" (Chest)",
    "sourceJa": "ボディアーマータレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_backpack_131",
    "nameJa": "セーフガード",
    "nameEn": "Safeguard",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "backpack",
    "requiredExpertise": 0,
    "replaceTalentId": "safeguard",
    "effectJa": "タレント入れ替え（バックパック） ・「セーフガード」",
    "effectEn": "Replace Talent: \"Safeguard\" (Backpack)",
    "sourceJa": "バックパックタレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_chest_132",
    "nameJa": "タッグチーム",
    "nameEn": "Tag Team",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "chest",
    "requiredExpertise": 0,
    "replaceTalentId": "tag_team",
    "effectJa": "タレント入れ替え（チェスト） ・「タッグチーム」",
    "effectEn": "Replace Talent: \"Tag Team\" (Chest)",
    "sourceJa": "ボディアーマータレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_chest_133",
    "nameJa": "タンパープルーフ",
    "nameEn": "Tamper Proof",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "chest",
    "requiredExpertise": 0,
    "replaceTalentId": "tamper_proof",
    "effectJa": "タレント入れ替え（チェスト） ・「タンパープルーフ」",
    "effectEn": "Replace Talent: \"Tamper Proof\" (Chest)",
    "sourceJa": "ボディアーマータレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_backpack_134",
    "nameJa": "テックサポート",
    "nameEn": "Tech Support",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "backpack",
    "requiredExpertise": 0,
    "replaceTalentId": "tech_support",
    "effectJa": "タレント入れ替え（バックパック） ・「テックサポート」",
    "effectEn": "Replace Talent: \"Tech Support\" (Backpack)",
    "sourceJa": "バックパックタレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_chest_135",
    "nameJa": "トラウマ",
    "nameEn": "Trauma",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "chest",
    "requiredExpertise": 0,
    "replaceTalentId": "trauma",
    "effectJa": "タレント入れ替え（チェスト） ・「トラウマ」",
    "effectEn": "Replace Talent: \"Trauma\" (Chest)",
    "sourceJa": "ボディアーマータレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_backpack_136",
    "nameJa": "バーサトル",
    "nameEn": "Versatile",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "backpack",
    "requiredExpertise": 0,
    "replaceTalentId": "versatile",
    "effectJa": "タレント入れ替え（バックパック） ・「バーサトル」",
    "effectEn": "Replace Talent: \"Versatile\" (Backpack)",
    "sourceJa": "バックパックタレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_chest_137",
    "nameJa": "バンガード",
    "nameEn": "Vanguard",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "chest",
    "requiredExpertise": 0,
    "replaceTalentId": "vanguard",
    "effectJa": "タレント入れ替え（チェスト） ・「バンガード」",
    "effectEn": "Replace Talent: \"Vanguard\" (Chest)",
    "sourceJa": "ボディアーマータレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_chest_138",
    "nameJa": "フォーカス",
    "nameEn": "Focus",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "chest",
    "requiredExpertise": 0,
    "replaceTalentId": "focus",
    "effectJa": "タレント入れ替え（チェスト） ・「フォーカス」",
    "effectEn": "Replace Talent: \"Focus\" (Chest)",
    "sourceJa": "ボディアーマータレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_backpack_139",
    "nameJa": "ブラッドサッカー",
    "nameEn": "Bloodsucker",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "backpack",
    "requiredExpertise": 0,
    "replaceTalentId": "bloodsucker",
    "effectJa": "タレント入れ替え（バックパック） ・「ブラッドサッカー」",
    "effectEn": "Replace Talent: \"Bloodsucker\" (Backpack)",
    "sourceJa": "バックパックタレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_chest_140",
    "nameJa": "ブレイスド",
    "nameEn": "Braced",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "chest",
    "requiredExpertise": 0,
    "replaceTalentId": "braced",
    "effectJa": "タレント入れ替え（チェスト） ・「ブレイスド」",
    "effectEn": "Replace Talent: \"Braced\" (Chest)",
    "sourceJa": "ボディアーマータレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_backpack_141",
    "nameJa": "プロテクター",
    "nameEn": "Protector",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "backpack",
    "requiredExpertise": 0,
    "replaceTalentId": "protector",
    "effectJa": "タレント入れ替え（バックパック） ・「プロテクター」",
    "effectEn": "Replace Talent: \"Protector\" (Backpack)",
    "sourceJa": "バックパックタレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_chest_142",
    "nameJa": "ヘッドハンター",
    "nameEn": "Headhunter",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "chest",
    "requiredExpertise": 0,
    "replaceTalentId": "headhunter",
    "effectJa": "タレント入れ替え（チェスト） ・「ヘッドハンター」",
    "effectEn": "Replace Talent: \"Headhunter\" (Chest)",
    "sourceJa": "ボディアーマータレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_chest_143",
    "nameJa": "マッドボマー",
    "nameEn": "Mad Bomber",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "chest",
    "requiredExpertise": 0,
    "replaceTalentId": "mad_bomber",
    "effectJa": "タレント入れ替え（チェスト） ・「マッドボマー」",
    "effectEn": "Replace Talent: \"Mad Bomber\" (Chest)",
    "sourceJa": "ボディアーマータレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_chest_144",
    "nameJa": "リアサインド",
    "nameEn": "Reassigned",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "chest",
    "requiredExpertise": 0,
    "replaceTalentId": "reassigned",
    "effectJa": "タレント入れ替え（チェスト） ・「リアサインド」",
    "effectEn": "Replace Talent: \"Reassigned\" (Chest)",
    "sourceJa": "ボディアーマータレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_backpack_145",
    "nameJa": "リーダーシップ",
    "nameEn": "Leadership",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "backpack",
    "requiredExpertise": 0,
    "replaceTalentId": "leadership",
    "effectJa": "タレント入れ替え（バックパック） ・「リーダーシップ」",
    "effectEn": "Replace Talent: \"Leadership\" (Backpack)",
    "sourceJa": "バックパックタレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_talent_chest_146",
    "nameJa": "リロード・プロテクション",
    "nameEn": "Reload Protection",
    "target": "brand",
    "tier": "talent",
    "gearSlot": "chest",
    "requiredExpertise": 0,
    "replaceTalentId": "reload_protection",
    "effectJa": "タレント入れ替え（チェスト） ・「リロード・プロテクション」",
    "effectEn": "Replace Talent: \"Reload Protection\" (Chest)",
    "sourceJa": "ボディアーマータレント・スケマティックキャッシュ"
  },
  {
    "id": "brand_basic_all_147",
    "nameJa": "応急処置",
    "nameEn": "First Aid",
    "target": "brand",
    "tier": "basic",
    "requiredExpertise": 0,
    "replaceAttributes": [
      {
        "stat": "skill_repair",
        "value": 15
      }
    ],
    "effectJa": "特性入れ替え ・スキル修復 +15.0%",
    "effectEn": "Replace Attr: Repair Skills +15%",
    "sourceJa": "スターターパック スケマティックキャッシュ"
  },
  {
    "id": "brand_basic_all_148",
    "nameJa": "シェルター",
    "nameEn": "Shelter",
    "target": "brand",
    "tier": "basic",
    "requiredExpertise": 0,
    "replaceAttributes": [
      {
        "stat": "hazard_prot",
        "value": 7.5
      }
    ],
    "effectJa": "特性入れ替え ・状態異常耐性 +7.5%",
    "effectEn": "Replace Attr: Hazard Protection +7.5%",
    "sourceJa": "スターターパック スケマティックキャッシュ"
  },
  {
    "id": "brand_advanced_all_149",
    "nameJa": "ジャックポット",
    "nameEn": "Jackpot",
    "target": "brand",
    "tier": "advanced",
    "requiredExpertise": 10,
    "replaceAttributes": [
      {
        "stat": "chd",
        "value": 13.5
      },
      {
        "stat": "chc",
        "value": 6.8
      }
    ],
    "effectJa": "特性入れ替え ・クリティカルダメージ +13.5% ・クリティカル率 +6.8%",
    "effectEn": "Replace Attr: Critical Hit Damage +13.5%, Critical Hit Chance +6.8%",
    "sourceJa": "上級装備スケマティックキャッシュ"
  },
  {
    "id": "brand_advanced_all_150",
    "nameJa": "トリビュレーション",
    "nameEn": "Tribulation",
    "target": "brand",
    "tier": "advanced",
    "requiredExpertise": 10,
    "addedBonuses": [
      {
        "stat": "status_effects",
        "value": 2.6
      }
    ],
    "effectJa": "スケマティック特性 ・ステータス効果 +2.6%",
    "effectEn": "Bonus: Status Effects +2.6%",
    "sourceJa": "上級装備スケマティックキャッシュ"
  },
  {
    "id": "brand_advanced_all_151",
    "nameJa": "ブラストシールド",
    "nameEn": "Blast Shield",
    "target": "brand",
    "tier": "advanced",
    "requiredExpertise": 10,
    "addedBonuses": [
      {
        "stat": "explosive_res",
        "value": 2.6
      }
    ],
    "effectJa": "スケマティック特性 ・爆発物耐性 +2.6%",
    "effectEn": "Bonus: Explosive Resistance +2.6%",
    "sourceJa": "上級装備スケマティックキャッシュ"
  },
  {
    "id": "brand_experimental_all_152",
    "nameJa": "アポジー",
    "nameEn": "Apogee",
    "target": "brand",
    "tier": "experimental",
    "requiredExpertise": 30,
    "replaceValuesPct": [
      80,
      80,
      80
    ],
    "effectJa": "値入れ替え ・80.0% ・80.0% ・80.0%",
    "effectEn": "Set Roll: 80% / 80% / 80%",
    "sourceJa": "実験グループBのスケマティックキャッシュ／ガーディアン「ソーン」のドロップ"
  },
  {
    "id": "brand_experimental_all_153",
    "nameJa": "オプティマイザー",
    "nameEn": "Optimizer",
    "target": "brand",
    "tier": "experimental",
    "requiredExpertise": 30,
    "addedBonuses": [
      {
        "stat": "chd",
        "value": 3.5
      }
    ],
    "augmentEfficiencyPct": 6,
    "effectJa": "スケマティック特性 ・クリティカルダメージ +3.5% ・オーグメント効率 +6.0%",
    "effectEn": "Bonus: Critical Hit Damage +3.5%, Augment Efficiency +6%",
    "sourceJa": "実験グループAのスケマティックキャッシュ"
  },
  {
    "id": "brand_experimental_all_154",
    "nameJa": "セーフガード",
    "nameEn": "Safeguard",
    "target": "brand",
    "tier": "experimental",
    "requiredExpertise": 30,
    "addedBonuses": [
      {
        "stat": "hazard_prot",
        "value": 3.5
      }
    ],
    "replaceValuesPct": [
      100
    ],
    "effectJa": "スケマティック特性 ・状態異常耐性 +3.5% 値入れ替え ・100.0%",
    "effectEn": "Bonus: Hazard Protection +3.5% | Set Roll: 100%",
    "sourceJa": "実験グループAのスケマティックキャッシュ"
  },
  {
    "id": "brand_experimental_all_155",
    "nameJa": "ハーベスター",
    "nameEn": "Harvester",
    "target": "brand",
    "tier": "experimental",
    "requiredExpertise": 30,
    "addedBonuses": [
      {
        "stat": "armor_on_kill_pct",
        "value": 0.6
      }
    ],
    "replaceAttributes": [
      {
        "stat": "incoming_repairs",
        "value": 12.5
      }
    ],
    "replaceValuesPct": [
      100
    ],
    "effectJa": "スケマティック特性 ・キルによるアーマー +5,680 特性入れ替え ・修復量 +12.5% 値入れ替え ・100.0%",
    "effectEn": "Bonus: Armor on Kill +0.6% | Replace Attr: Incoming Repairs +12.5% | Set Roll: 100%",
    "sourceJa": "実験グループBのスケマティックキャッシュ／ガーディアン「スペクター」のドロップ"
  },
  {
    "id": "brand_experimental_all_156",
    "nameJa": "メカニズム",
    "nameEn": "Mechanism",
    "target": "brand",
    "tier": "experimental",
    "requiredExpertise": 30,
    "replaceValuesPct": [
      100,
      100
    ],
    "effectJa": "値入れ替え ・100.0% ・100.0%",
    "effectEn": "Set Roll: 100% / 100%",
    "sourceJa": "実験グループBのスケマティックキャッシュ／ガーディアン「ヴァルチャー」のドロップ"
  },
  {
    "id": "brand_experimental_all_157",
    "nameJa": "ワーキングクラス",
    "nameEn": "Working Class",
    "target": "brand",
    "tier": "experimental",
    "requiredExpertise": 30,
    "replaceAttributes": [
      {
        "stat": "pfe",
        "value": 4
      },
      {
        "stat": "hazard_prot",
        "value": 15
      }
    ],
    "effectJa": "特性入れ替え ・対エリート防御 +4.0% ・状態異常耐性 +15.0%",
    "effectEn": "Replace Attr: Protection from Elites +4%, Hazard Protection +15%",
    "sourceJa": "実験グループAのスケマティックキャッシュ"
  },
  {
    "id": "gearset_basic_all_158",
    "nameJa": "ヴァウチセーフ",
    "nameEn": "Vouchsafe",
    "target": "gearset",
    "tier": "basic",
    "requiredExpertise": 0,
    "replaceAttributes": [
      {
        "stat": "hazard_prot",
        "value": 7.5
      }
    ],
    "effectJa": "特性入れ替え ・状態異常耐性 +7.5%",
    "effectEn": "Replace Attr: Hazard Protection +7.5%",
    "sourceJa": "スターターパック スケマティックキャッシュ"
  },
  {
    "id": "gearset_basic_all_159",
    "nameJa": "ペイアウト",
    "nameEn": "Payout",
    "target": "gearset",
    "tier": "basic",
    "requiredExpertise": 0,
    "replaceAttributes": [
      {
        "stat": "chd",
        "value": 9
      }
    ],
    "effectJa": "特性入れ替え ・クリティカルダメージ +9.0%",
    "effectEn": "Replace Attr: Critical Hit Damage +9%",
    "sourceJa": "スターターパック スケマティックキャッシュ"
  },
  {
    "id": "gearset_basic_all_160",
    "nameJa": "ボックスカー",
    "nameEn": "Boxcar",
    "target": "gearset",
    "tier": "basic",
    "requiredExpertise": 0,
    "replaceAttributes": [
      {
        "stat": "chc",
        "value": 4.5
      }
    ],
    "effectJa": "特性入れ替え ・クリティカル率 +4.5%",
    "effectEn": "Replace Attr: Critical Hit Chance +4.5%",
    "sourceJa": "スターターパック スケマティックキャッシュ"
  },
  {
    "id": "gearset_advanced_all_161",
    "nameJa": "ヴィガー",
    "nameEn": "Vigor",
    "target": "gearset",
    "tier": "advanced",
    "requiredExpertise": 10,
    "addedBonuses": [
      {
        "stat": "health_flat",
        "value": 4260
      }
    ],
    "effectJa": "スケマティック特性 ・HP +4,260",
    "effectEn": "Bonus: Health +4,260",
    "sourceJa": "上級装備スケマティックキャッシュ"
  },
  {
    "id": "gearset_advanced_gloves_162",
    "nameJa": "ステディ・グリップ",
    "nameEn": "Steady Grip",
    "target": "gearset",
    "tier": "advanced",
    "gearSlot": "gloves",
    "requiredExpertise": 10,
    "addedBonuses": [
      {
        "stat": "armor_flat",
        "value": 38250
      }
    ],
    "replaceAttributes": [
      {
        "stat": "weapon_handling",
        "value": 9
      }
    ],
    "effectJa": "スケマティック特性 ・アーマー +38,250 特性入れ替え ・武器ハンドリング +9.0%",
    "effectEn": "Bonus: Armor +38,250 | Replace Attr: Weapon Handling +9%",
    "sourceJa": "インカージョン「パラダイスロスト」クリア（確定）／上級装備スケマティックキャッシュ"
  },
  {
    "id": "gearset_advanced_kneepads_163",
    "nameJa": "チューナー",
    "nameEn": "Tuner",
    "target": "gearset",
    "tier": "advanced",
    "gearSlot": "kneepads",
    "requiredExpertise": 10,
    "addedBonuses": [
      {
        "stat": "armor_flat",
        "value": 38250
      }
    ],
    "augmentEfficiencyPct": 12,
    "effectJa": "スケマティック特性 ・アーマー +38,250 特性入れ替え ・オーグメント効率 +12.0%",
    "effectEn": "Bonus: Armor +38,250 | Replace Attr: Augment Efficiency +12%",
    "sourceJa": "レジェンダリー「ビューポイント博物館」クリア（確定）／上級装備スケマティックキャッシュ"
  },
  {
    "id": "gearset_advanced_backpack_164",
    "nameJa": "ディープポケット",
    "nameEn": "Deep Pockets",
    "target": "gearset",
    "tier": "advanced",
    "gearSlot": "backpack",
    "requiredExpertise": 10,
    "addedBonuses": [
      {
        "stat": "armor_flat",
        "value": 38250
      }
    ],
    "replaceAttributes": [
      {
        "stat": "mag_size",
        "value": 6
      }
    ],
    "effectJa": "スケマティック特性 ・アーマー +38,250 特性入れ替え ・装弾数 +6.0%",
    "effectEn": "Bonus: Armor +38,250 | Replace Attr: Magazine Size +6%",
    "sourceJa": "レイド「ダークアワーズ」クリア（確定）／上級装備スケマティックキャッシュ"
  },
  {
    "id": "gearset_advanced_mask_165",
    "nameJa": "ブライト・ウォード",
    "nameEn": "Blight Ward",
    "target": "gearset",
    "tier": "advanced",
    "gearSlot": "mask",
    "requiredExpertise": 10,
    "addedBonuses": [
      {
        "stat": "armor_flat",
        "value": 38250
      }
    ],
    "replaceAttributes": [
      {
        "stat": "hazard_prot",
        "value": 11.3
      }
    ],
    "effectJa": "スケマティック特性 ・アーマー +38,250 特性入れ替え ・状態異常耐性 +11.3%",
    "effectEn": "Bonus: Armor +38,250 | Replace Attr: Hazard Protection +11.3%",
    "sourceJa": "レイド「アイアンホース」クリア（確定）／上級装備スケマティックキャッシュ"
  },
  {
    "id": "gearset_advanced_all_166",
    "nameJa": "ブラックジャック",
    "nameEn": "Blackjack",
    "target": "gearset",
    "tier": "advanced",
    "requiredExpertise": 10,
    "addedBonuses": [
      {
        "stat": "chd",
        "value": 2.6
      }
    ],
    "effectJa": "スケマティック特性 ・クリティカルダメージ +2.6%",
    "effectEn": "Bonus: Critical Hit Damage +2.6%",
    "sourceJa": "上級装備スケマティックキャッシュ"
  },
  {
    "id": "gearset_advanced_all_167",
    "nameJa": "ブルーカラー",
    "nameEn": "Blue Collar",
    "target": "gearset",
    "tier": "advanced",
    "requiredExpertise": 10,
    "replaceAttributes": [
      {
        "stat": "pfe",
        "value": 3
      }
    ],
    "replaceValuesPct": [
      80
    ],
    "effectJa": "特性入れ替え ・対エリート防御 +3.0% 値入れ替え ・80.0%",
    "effectEn": "Replace Attr: Protection from Elites +3% | Set Roll: 80%",
    "sourceJa": "上級装備スケマティックキャッシュ"
  },
  {
    "id": "gearset_advanced_all_168",
    "nameJa": "マージンズ",
    "nameEn": "Margins",
    "target": "gearset",
    "tier": "advanced",
    "requiredExpertise": 10,
    "replaceAttributes": [
      {
        "stat": "skill_damage",
        "value": 3.8
      }
    ],
    "replaceValuesPct": [
      80
    ],
    "effectJa": "特性入れ替え ・スキル効率 +3.8% 値入れ替え ・80.0%",
    "effectEn": "Replace Attr: Skill Efficiency +3.8% | Set Roll: 80%",
    "sourceJa": "上級装備スケマティックキャッシュ"
  },
  {
    "id": "gearset_advanced_chest_169",
    "nameJa": "ラスト・バスティオン",
    "nameEn": "Last Bastion",
    "target": "gearset",
    "tier": "advanced",
    "gearSlot": "chest",
    "requiredExpertise": 10,
    "addedBonuses": [
      {
        "stat": "armor_flat",
        "value": 38250
      }
    ],
    "replaceAttributes": [
      {
        "stat": "incoming_repairs",
        "value": 9.4
      }
    ],
    "effectJa": "スケマティック特性 ・アーマー +38,250 特性入れ替え ・修復量 +9.4%",
    "effectEn": "Bonus: Armor +38,250 | Replace Attr: Incoming Repairs +9.4%",
    "sourceJa": "レジェンダリー「宇宙局本部」クリア（確定）／上級装備スケマティックキャッシュ"
  },
  {
    "id": "gearset_advanced_holster_170",
    "nameJa": "レディ・レスポンス",
    "nameEn": "Ready Response",
    "target": "gearset",
    "tier": "advanced",
    "gearSlot": "holster",
    "requiredExpertise": 10,
    "addedBonuses": [
      {
        "stat": "armor_flat",
        "value": 38250
      }
    ],
    "replaceAttributes": [
      {
        "stat": "weapon_handling",
        "value": 6.8
      }
    ],
    "effectJa": "スケマティック特性 ・アーマー +38,250 特性入れ替え ・切り替え速度 +6.8%",
    "effectEn": "Bonus: Armor +38,250 | Replace Attr: Weapon Handling +6.8%",
    "sourceJa": "インカージョン「ブロークンレイン」クリア（確定）／上級装備スケマティックキャッシュ"
  },
  {
    "id": "gearset_experimental_all_171",
    "nameJa": "アポジー",
    "nameEn": "Apogee",
    "target": "gearset",
    "tier": "experimental",
    "requiredExpertise": 30,
    "replaceValuesPct": [
      80,
      80,
      80
    ],
    "effectJa": "値入れ替え ・80.0% ・80.0% ・80.0%",
    "effectEn": "Set Roll: 80% / 80% / 80%",
    "sourceJa": "実験グループBのスケマティックキャッシュ／ガーディアン「ソーン」のドロップ"
  },
  {
    "id": "gearset_experimental_all_172",
    "nameJa": "スーパーチャージ",
    "nameEn": "Supercharge",
    "target": "gearset",
    "tier": "experimental",
    "requiredExpertise": 30,
    "addedBonuses": [
      {
        "stat": "skill_damage",
        "value": 3.5
      }
    ],
    "effectJa": "スケマティック特性 ・スキルダメージ +3.5%",
    "effectEn": "Bonus: Skill Damage +3.5%",
    "sourceJa": "実験グループBのスケマティックキャッシュ"
  },
  {
    "id": "gearset_experimental_all_173",
    "nameJa": "ニンブル",
    "nameEn": "Nimble",
    "target": "gearset",
    "tier": "experimental",
    "requiredExpertise": 30,
    "replaceAttributes": [
      {
        "stat": "weapon_handling",
        "value": 12
      },
      {
        "stat": "hsd",
        "value": 15
      }
    ],
    "effectJa": "特性入れ替え ・武器ハンドリング +12.0% ・ヘッドショットダメージ上昇 +15.0%",
    "effectEn": "Replace Attr: Weapon Handling +12%, Headshot Damage +15%",
    "sourceJa": "実験グループBのスケマティックキャッシュ"
  },
  {
    "id": "gearset_experimental_all_174",
    "nameJa": "バックアップ",
    "nameEn": "Backup",
    "target": "gearset",
    "tier": "experimental",
    "requiredExpertise": 30,
    "addedBonuses": [
      {
        "stat": "skill_repair",
        "value": 7
      }
    ],
    "replaceAttributes": [
      {
        "stat": "skill_damage",
        "value": 5
      }
    ],
    "replaceValuesPct": [
      100
    ],
    "effectJa": "スケマティック特性 ・スキル修復 +7.0% 特性入れ替え ・スキル効率 +5.0% 値入れ替え ・100.0%",
    "effectEn": "Bonus: Repair Skills +7% | Replace Attr: Skill Efficiency +5% | Set Roll: 100%",
    "sourceJa": "実験グループAのスケマティックキャッシュ"
  },
  {
    "id": "gearset_experimental_all_175",
    "nameJa": "メカニズム",
    "nameEn": "Mechanism",
    "target": "gearset",
    "tier": "experimental",
    "requiredExpertise": 30,
    "replaceValuesPct": [
      100,
      100
    ],
    "effectJa": "値入れ替え ・100.0% ・100.0%",
    "effectEn": "Set Roll: 100% / 100%",
    "sourceJa": "実験グループBのスケマティックキャッシュ／ガーディアン「ヴァルチャー」のドロップ"
  }
];

export function getSchematicById(id?: string | null): PrototypeSchematicDefinition | undefined {
  if (!id) return undefined;
  return PROTOTYPE_SCHEMATICS.find((s) => s.id === id);
}
