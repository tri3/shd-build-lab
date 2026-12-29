import { DivisionBuild, EquippedGear, EquippedWeapon, GearSlot, PrototypeConfig, ShdWatchState, StatBonus, WeaponSlot } from '@/types/build';

const FULL_WATCH: ShdWatchState = {
  weaponDamage: 50,
  chc: 50,
  chd: 50,
  hsd: 50,
  armor: 50,
  health: 50,
  explosiveRes: 50,
  hazardProt: 50,
  skillDamage: 50,
  skillHaste: 50,
  skillRepair: 50,
  skillDuration: 50,
  accuracy: 50,
  stability: 50,
  reloadSpeed: 50,
  ammoCapacity: 50,
};

function wp(
  slot: WeaponSlot,
  weaponId: string,
  core2Value: number,
  talentId: string | null,
  mods: EquippedWeapon['mods'] = { optics: null, underbarrel: null, magazine: null, muzzle: null },
  attr3: StatBonus = { stat: 'dtooc', value: 10 },
  expertise = 15,
  prototype?: PrototypeConfig
): EquippedWeapon {
  return {
    slot,
    weaponId,
    core1Value: 15,
    core2Value,
    attribute3: attr3,
    talentId,
    mods,
    expertise,
    ...(prototype ? { prototype } : {}),
  };
}

function gr(
  slot: GearSlot,
  rarity: EquippedGear['rarity'],
  itemId: string,
  coreType: 'weapon_damage' | 'armor' | 'skill_tier',
  attributes: StatBonus[],
  mods: (StatBonus | null)[] = [],
  opts: {
    namedId?: string;
    talentId?: string | null;
    expertise?: number;
    prototype?: PrototypeConfig;
  } = {}
): EquippedGear {
  const coreVal = coreType === 'weapon_damage' ? 15 : coreType === 'armor' ? 170000 : 1;
  return {
    slot,
    rarity,
    itemId,
    ...(opts.namedId ? { namedId: opts.namedId } : {}),
    core: { type: coreType, value: coreVal },
    attributes,
    mods,
    talentId: opts.talentId ?? null,
    expertise: opts.expertise ?? 15,
    ...(opts.prototype ? { prototype: opts.prototype } : {}),
  };
}

const AR_CRIT_MODS = { optics: 'opt_chc_5', underbarrel: 'ub_chc_5', magazine: 'mag_ext_20', muzzle: 'muz_chd_5' };
const AR_CHD_MODS = { optics: 'opt_chd_5', underbarrel: 'ub_chd_5', magazine: 'mag_ext_20', muzzle: 'muz_chd_5' };
const SMG_CHD_MODS = { optics: 'opt_chd_5', underbarrel: 'ub_chd_5', magazine: 'mag_chd_5', muzzle: 'muz_chd_5' };
const HS_MMR_MODS = { optics: 'opt_digital_hsd_45', underbarrel: null, magazine: 'mag_reload_20', muzzle: 'muz_hsd_10' };
const NO_MODS = { optics: null, underbarrel: null, magazine: null, muzzle: null };

export const EXPANDED_PRESET_BUILDS: DivisionBuild[] = [
  // =========================================================================
  // RED (OFFENSE / DPS) — 5 New Builds (+3 existing = 8 Red total)
  // =========================================================================
  {
    id: 'preset-red-high-chd-6r',
    presetCategory: 'red',
    presetTags: ['赤6', '高クリダメ', 'CHD', '6R', 'Providence', 'Classic DPS'],
    name: '[赤6 高クリダメ] プロヴィデンス×グルーポ×コントラクター×フォックス',
    nameEn: '[6R High CHD] All-Red Classic Crit Damage AR/Rifle',
    description:
      'クリティカルダメージを200%超まで極限強化した王道オールレッド赤6構成。プロヴィデンス3部位（ギフト＋サクリファイス）にグルーポ・コントラクター・フォックスを合わせ、レキシントン＆クラシックM1Aで距離を問わず最高峰のクリティカル火力を叩き出す。',
    descriptionEn:
      "Classic all-red 6R build pushing Critical Hit Damage past 200%. Combines 3pc Providence (The Sacrifice + The Gift) with Grupo, Contractor's Gloves, and Fox's Prayer for relentless crit output with Lexington and Classic M1A.",
    playstyle:
      '1. カバー越しにレキシントンで中距離の敵を削り、遠距離や弱点狙いはクラシックM1Aへ切替。\n2. パーフェクトグラスキャノンで被ダメも増えるため、常に遮蔽物と距離を保ちヴィジランスを維持する。\n3. 敵ラッシュ時はクルセイダーシールドで一時的に耐えつつ即座にポジションを下げて立て直す。',
    playstyleEn:
      '1. Engage mid-range targets from cover with Lexington and swap to Classic M1A for long-range picks.\n2. Respect Perfect Glass Cannon incoming damage—protect your Perfect Vigilance uptime using cover angles.\n3. Flash Crusader Shield briefly against rushers while repositioning backward.',
    author: 'SHD Template Collection',
    updatedAt: '2026-12-12',
    specializationId: 'gunner',
    grenadeId: 'riot_foam_grenade',
    weapons: {
      primary: wp('primary', 'lexington', 21, 'strained', AR_CRIT_MODS, { stat: 'dtooc', value: 10 }, 20, {
        enabled: true,
        augmentId: 'echo',
        augmentLevel: 10,
        schematicId: 'weapon_experimental_all_89',
      }),
      secondary: wp('secondary', 'classic_m1a', 17, 'boomerang', { optics: 'opt_chd_5', underbarrel: 'ub_chd_5', magazine: 'mag_chd_5', muzzle: 'muz_chd_5' }, { stat: 'dtooc', value: 10 }, 15),
      sidearm: wp('sidearm', 'tdi_kard_custom', 1, 'preservation', NO_MODS, { stat: 'dtooc', value: 10 }, 10),
    },
    gear: {
      mask: gr('mask', 'brand', 'providence', 'weapon_damage', [{ stat: 'chc', value: 6 }, { stat: 'chd', value: 12 }], [{ stat: 'chd', value: 12 }]),
      backpack: gr('backpack', 'named', 'providence', 'weapon_damage', [{ stat: 'chc', value: 6 }, { stat: 'chd', value: 12 }], [{ stat: 'chd', value: 12 }], { namedId: 'the_gift', talentId: 'perfect_vigilance' }),
      chest: gr('chest', 'named', 'providence', 'weapon_damage', [{ stat: 'chc', value: 6 }, { stat: 'chd', value: 12 }], [{ stat: 'chd', value: 12 }], { namedId: 'the_sacrifice', talentId: 'perfect_glass_cannon', prototype: { enabled: true, augmentId: 'echo', augmentLevel: 10, schematicId: 'brand_experimental_all_153' } }),
      gloves: gr('gloves', 'named', 'petrov', 'weapon_damage', [{ stat: 'dta', value: 8 }, { stat: 'chd', value: 12 }], [], { namedId: 'contractors_gloves' }),
      holster: gr('holster', 'brand', 'grupo', 'weapon_damage', [{ stat: 'chc', value: 6 }, { stat: 'chd', value: 12 }], []),
      kneepads: gr('kneepads', 'named', 'overlord', 'weapon_damage', [{ stat: 'dtooc', value: 8 }, { stat: 'chd', value: 12 }], [], { namedId: 'foxs_prayer' }),
    },
    skills: ['reviver_hive', 'crusader_shield'],
    shdWatch: { ...FULL_WATCH },
  },
  {
    id: 'preset-red-high-chc-striker',
    presetCategory: 'red',
    presetTags: ['赤6', '高クリ率', 'CHC 60%', 'ストライカー', '6R', 'Striker'],
    name: '[赤6 高クリ率] ストライカー×チェスカ×コヨーテ 安定CHC60%高速殲滅',
    nameEn: "[6R High CHC] Striker's Battlegear × Česká × Coyote's Mask",
    description:
      'クリティカル率上限60%を無理なく常時維持しつつ、ストライカー4部位＋オブリテレイト＋コヨーテマスクで全距離最高効率のDPSを叩き出す赤6鉄板ビルド。ロックンロールで一瞬でスタックを貯め、セント・エルモズエンジンで敵集団を溶かし切る。',
    descriptionEn:
      "Rock-solid 6-Red DPS locking in near-cap 60% Critical Hit Chance with 4pc Striker's Battlegear, Česká Obliterate chest, and Coyote's Mask. Stack rapidly with Rock n' Roll and shred everything with St. Elmo's Engine.",
    playstyle:
      '1. 開幕はロックンロールで大型敵や前衛を2〜3発撃ち、ストライカースタックを一気に溜める。\n2. セント・エルモズエンジンへ切替え、オブリテレイト20層＋ショック弾を絡めてエリートを連続撃破。\n3. コヨーテマスクの距離バフ（15m以内でCHD+25%）を活かせる中近距離で立ち回るのが最も高効率。',
    playstyleEn:
      "1. Open with 2–3 blasts of Rock n' Roll on heavies/frontliners to rapidly build Striker stacks.\n2. Swap to St. Elmo's Engine to chain Obliterate stacks and Shock rounds on elites.\n3. Fight within 0–25m to maximize Coyote's Mask CHD/CHC buffs.",
    author: 'SHD Template Collection',
    updatedAt: '2026-12-12',
    specializationId: 'gunner',
    grenadeId: 'riot_foam_grenade',
    weapons: {
      primary: wp('primary', 'st_elmos_engine', 21, null, NO_MODS, { stat: 'dtooc', value: 10 }, 20),
      secondary: wp('secondary', 'rock_n_roll', 12, 'perfectly_extra', { optics: 'opt_chc_5', underbarrel: 'ub_chc_5', magazine: null, muzzle: null }, { stat: 'dtooc', value: 10 }, 15),
      sidearm: wp('sidearm', 'tdi_kard_custom', 1, 'sledgehammer', NO_MODS, { stat: 'dtooc', value: 10 }, 10),
    },
    gear: {
      mask: gr('mask', 'exotic', 'coyotes_mask', 'weapon_damage', [{ stat: 'chc', value: 6 }, { stat: 'chd', value: 12 }], [{ stat: 'chd', value: 12 }]),
      backpack: gr('backpack', 'gearset', 'striker', 'weapon_damage', [{ stat: 'chc', value: 6 }], [{ stat: 'chd', value: 12 }]),
      chest: gr('chest', 'brand', 'ceska', 'weapon_damage', [{ stat: 'chc', value: 6 }, { stat: 'chd', value: 12 }], [{ stat: 'chd', value: 12 }], { talentId: 'obliterate', prototype: { enabled: true, augmentId: 'echo', augmentLevel: 10, schematicId: 'brand_experimental_all_153' } }),
      gloves: gr('gloves', 'gearset', 'striker', 'weapon_damage', [{ stat: 'chd', value: 12 }], []),
      holster: gr('holster', 'gearset', 'striker', 'weapon_damage', [{ stat: 'chc', value: 6 }], []),
      kneepads: gr('kneepads', 'gearset', 'striker', 'weapon_damage', [{ stat: 'chd', value: 12 }], []),
    },
    skills: ['crusader_shield', 'reviver_hive'],
    shdWatch: { ...FULL_WATCH },
  },
  {
    id: 'preset-red-hs-aces-primadonna',
    presetCategory: 'red',
    presetTags: ['赤6', '高HS', 'スナイパー', 'プリマドンナ', 'エース＆エイト', 'Y8S4トレンド', '非ヘッドハンター'],
    name: '[高HSスナイパー] プリマドンナ×エース＆エイト×プリスティン Y8S4精密狙撃',
    nameEn: '[High HS Sniper] Prima Donna × Aces & Eights × Pristine Example',
    description:
      'ヘッドハンター弱体化後のY8S4環境トレンドとなる「プリマドンナ × エース＆エイト4部位」の高HSスナイパー構成。プリマドンナの最大+110%増幅＆被弾時1スタック消費でダメージ全回復の保険に加え、エース＆エイト（MMR+30%・HSD+30%・デッドマンズハンド+75%増幅）＋プリスティンエグザンプル（パーフェクトフォーカス+60%）＋ヴィジランス(+25%)でキル連鎖に頼らず初弾から超高額HSダメージを叩き込む。',
    descriptionEn:
      "Y8S4 post-Headhunter-nerf marksman meta pairing Prima Donna (up to +110% amplified damage + lethal-hit absorption) with 4pc Aces & Eights (+30% MMR, +30% HSD, Dead Man's Hand +75% amp), Pristine Example (Perfect Focus +60%), and Airaldi Vigilance (+25%).",
    playstyle:
      '1. 非戦闘時に溜まるプリマドンナの5スタック（最大+110%増幅）を維持したままカバーへ入り、デコイを横へ投げてヘイトを逸らす。\n2. 8倍スコープを覗いてパーフェクトフォーカス(+60%)とヴィジランス(+25%)を乗せ、頭部を射抜いてエース＆エイトのカードを2枚ずつ高速めくり→デッドマンズ・ハンド(+75%増幅)を連発する。\n3. 仮に被弾してもプリマドンナの「…だが触るな」が1スタック消費で被ダメを全回復してくれるため、レジェンダリー環境でも強気に覗き撃ちを継続できる。',
    playstyleEn:
      "1. Enter combat with 5 Prima Donna stacks (+110% amp) and toss Decoy off-angle to keep aggro away.\n2. Stay scoped for Perfect Focus (+60%) + Vigilance (+25%), flipping 2 Aces & Eights cards per headshot to chain Dead Man's Hand (+75% amp).\n3. Prima Donna's damage-negation stack acts as a built-in safety net against stray Legendary sniper fire.",
    author: 'Y8S4 Spearfall Meta',
    updatedAt: '2026-12-16',
    specializationId: 'sharpshooter',
    grenadeId: 'flashbang_grenade',
    weapons: {
      primary: wp('primary', 'prima_donna', 111, null, NO_MODS, { stat: 'dtooc', value: 10 }, 20),
      secondary: wp('secondary', 'white_death', 137, 'determined', HS_MMR_MODS, { stat: 'dtooc', value: 10 }, 15, {
        enabled: true,
        augmentId: 'echo',
        augmentLevel: 10,
      }),
      sidearm: wp('sidearm', 'sharpshooter_93r', 10, 'in_sync', NO_MODS, { stat: 'dtooc', value: 10 }, 10),
    },
    gear: {
      mask: gr('mask', 'gearset', 'aces_eights', 'weapon_damage', [{ stat: 'hsd', value: 10 }], [{ stat: 'hsd', value: 10 }]),
      backpack: gr('backpack', 'brand', 'airaldi', 'weapon_damage', [{ stat: 'hsd', value: 10 }, { stat: 'weapon_handling', value: 8 }], [{ stat: 'hsd', value: 10 }], { talentId: 'vigilance' }),
      chest: gr('chest', 'named', 'airaldi', 'weapon_damage', [{ stat: 'hsd', value: 10 }, { stat: 'weapon_handling', value: 8 }], [{ stat: 'hsd', value: 10 }], { namedId: 'pristine_example', talentId: 'perfect_focus' }),
      gloves: gr('gloves', 'gearset', 'aces_eights', 'weapon_damage', [{ stat: 'hsd', value: 10 }], []),
      holster: gr('holster', 'gearset', 'aces_eights', 'weapon_damage', [{ stat: 'hsd', value: 10 }], []),
      kneepads: gr('kneepads', 'gearset', 'aces_eights', 'weapon_damage', [{ stat: 'hsd', value: 10 }], []),
    },
    skills: ['decoy', 'reviver_hive'],
    shdWatch: { ...FULL_WATCH },
  },
  {
    id: 'preset-red-hunters-fury-cqb',
    presetCategory: 'red',
    presetTags: ['赤6', 'CQB', 'SMG', 'ハンターズフューリー', 'ウロボロス'],
    name: '[赤6 近接CQB] ハンターズフューリー×ウロボロス×マタドール 15m無双',
    nameEn: "[6R CQB SMG] Hunter's Fury × Ouroboros × Matador",
    description:
      '15m以内で敵に被ダメ+20%＆撃破時周囲混乱＋アーマー回復を撒き散らす近距離最強殲滅ビルド。ウロボロス1485 RPMの暴力的な瞬間火力にインティミデイト＋パーフェクトアドレナリンラッシュを重ね、スポーン地点を瞬時に制圧する。',
    descriptionEn:
      "Relentless close-quarters sweeper pairing 4pc Hunter's Fury (+20% amp damage within 15m, AoE confuse & armor on kill) with Ouroboros (1485 RPM), Sokolov Intimidate chest, and Matador backpack.",
    playstyle:
      '1. ストライカーシールドを構えて10m以内に詰め、マタドールのボーナスアーマー＋インティミデイトを即起動。\n2. ウロボロスの1485RPMで最も脆い敵から先に倒し、ハンターズフューリーの範囲混乱＆アーマー回復を連鎖させる。\n3. 敵の湧き口を先読みして側面から入り、盾が割れる前に次の敵を倒して回復し続ける。',
    playstyleEn:
      "1. Push within 10m behind Striker Shield to trigger Matador bonus armor and Intimidate.\n2. Focus the squishiest target first with Ouroboros to proc Hunter's Fury AoE confuse and Armor on Kill.\n3. Flank spawn doors and chain kills before your shield breaks.",
    author: 'SHD Template Collection',
    updatedAt: '2026-12-12',
    specializationId: 'firewall',
    grenadeId: 'cluster_grenade',
    weapons: {
      primary: wp('primary', 'ouroboros', 21, null, NO_MODS, { stat: 'dtooc', value: 10 }, 20),
      secondary: wp('secondary', 'm870_express', 12, 'pummel', NO_MODS, { stat: 'dtooc', value: 10 }, 15),
      sidearm: wp('sidearm', 'firestarter_sg', 12, 'preservation', NO_MODS, { stat: 'dtooc', value: 10 }, 10),
    },
    gear: {
      mask: gr('mask', 'gearset', 'hunters_fury', 'weapon_damage', [{ stat: 'chd', value: 12 }], [{ stat: 'chd', value: 12 }]),
      backpack: gr('backpack', 'named', 'walker', 'weapon_damage', [{ stat: 'chc', value: 6 }, { stat: 'chd', value: 12 }], [{ stat: 'chd', value: 12 }], { namedId: 'matador', talentId: 'perfect_adrenaline_rush' }),
      chest: gr('chest', 'brand', 'sokolov', 'weapon_damage', [{ stat: 'chc', value: 6 }, { stat: 'chd', value: 12 }], [{ stat: 'chd', value: 12 }], { talentId: 'intimidate' }),
      gloves: gr('gloves', 'gearset', 'hunters_fury', 'weapon_damage', [{ stat: 'chd', value: 12 }], []),
      holster: gr('holster', 'gearset', 'hunters_fury', 'weapon_damage', [{ stat: 'chd', value: 12 }], []),
      kneepads: gr('kneepads', 'gearset', 'hunters_fury', 'weapon_damage', [{ stat: 'chd', value: 12 }], []),
    },
    skills: ['striker_shield', 'reviver_hive'],
    shdWatch: { ...FULL_WATCH },
  },
  {
    id: 'preset-red-negotiators-aoe',
    presetCategory: 'red',
    presetTags: ['赤6', '範囲殲滅', 'ネゴシエーター', 'クリティカル連鎖'],
    name: '[赤6 範囲クリ連鎖] ネゴシエーターズ・ジレンマ×コヨーテ 同時殲滅DPS',
    nameEn: "[6R AoE Crit] Negotiator's Dilemma × Coyote's Mask Multi-Target DPS",
    description:
      '最大3体（チェスト時5体）にクリティカルマークを付け、1体を撃つだけで残りの敵全員へクリダメ100%を同時連鎖させる最強の対集団DPS。高難度レジェンダリーの複数エリートや遮蔽物に隠れた敵を一網打尽にできる。',
    descriptionEn:
      "Multi-target crit powerhouse using 4pc Negotiator's Dilemma (with Backpack for 100% mark transfer) and Coyote's Mask. Mark elites and shred entire spawns simultaneously—even targets hiding behind cover.",
    playstyle:
      '1. 視界内のエリートや厄介な敵（ドローンオペレーター／衛生兵）に1発ずつクリティカルを当てて3体マークする。\n2. マーク後は最も撃ちやすい大型敵や露出している敵を集中射撃し、残りのマーク敵へ100%クリダメを連鎖させる。\n3. 撃破ごとにCHDが累積するため、常に3マーク状態を維持して全滅まで押し切る。',
    playstyleEn:
      '1. Tag up to 3 priority targets (medics, drone operators, elites) with crits to apply marks.\n2. Dump fire into the easiest exposed target (e.g. a Heavy) to transfer 100% crit damage to all marked enemies.\n3. Keep 3 marks active to snowball Negotiator CHD stacks.',
    author: 'SHD Template Collection',
    updatedAt: '2026-12-12',
    specializationId: 'gunner',
    grenadeId: 'riot_foam_grenade',
    weapons: {
      primary: wp('primary', 'famas_2010', 21, 'fast_hands', AR_CHD_MODS, { stat: 'dtooc', value: 10 }, 20, {
        enabled: true,
        augmentId: 'paradox',
        augmentLevel: 10,
      }),
      secondary: wp('secondary', 'gr9', 12, 'strained', { optics: 'opt_chc_5', underbarrel: 'ub_chc_5', magazine: null, muzzle: 'muz_chd_5' }, { stat: 'dtooc', value: 10 }, 15),
      sidearm: wp('sidearm', 'tdi_kard_custom', 1, 'preservation', NO_MODS, { stat: 'dtooc', value: 10 }, 10),
    },
    gear: {
      mask: gr('mask', 'exotic', 'coyotes_mask', 'weapon_damage', [{ stat: 'chc', value: 6 }, { stat: 'chd', value: 12 }], [{ stat: 'chd', value: 12 }]),
      backpack: gr('backpack', 'gearset', 'negotiators', 'weapon_damage', [{ stat: 'chd', value: 12 }], [{ stat: 'chd', value: 12 }]),
      chest: gr('chest', 'brand', 'ceska', 'weapon_damage', [{ stat: 'chc', value: 6 }, { stat: 'chd', value: 12 }], [{ stat: 'chd', value: 12 }], { talentId: 'obliterate' }),
      gloves: gr('gloves', 'gearset', 'negotiators', 'weapon_damage', [{ stat: 'chc', value: 6 }], []),
      holster: gr('holster', 'gearset', 'negotiators', 'weapon_damage', [{ stat: 'chd', value: 12 }], []),
      kneepads: gr('kneepads', 'gearset', 'negotiators', 'weapon_damage', [{ stat: 'chd', value: 12 }], []),
    },
    skills: ['crusader_shield', 'reviver_hive'],
    shdWatch: { ...FULL_WATCH },
  },

  // =========================================================================
  // BLUE (DEFENSE / TANK / HAZARD) — 5 New Builds (+3 existing = 8 Blue total)
  // =========================================================================
  {
    id: 'preset-blue-hazpro-100-tank',
    presetCategory: 'blue',
    presetTags: ['青6', '状態異常耐性100%', 'HazPro', 'キャバリエ', 'バックファイア'],
    name: '[状態異常耐性100%タンク] キャバリエ×ヤール×チェスカ 完全異常無効盾',
    nameEn: '[100% HazPro Tank] Cavalier × Yaahl × Česká Immune Frontline',
    description:
      '全防具の状態異常耐性特性＋キャバリエ2部位(30%)＋チェスカ2部位(20%)＋ヤール1部位(10%)＋SHDウォッチ(10%)で状態異常耐性100%を達成！ 炎上・出血・ショック・妨害・毒・混乱すべてを完全無効化し、バックファイアの自傷出血すらゼロで撃ち続けられる鉄壁タンク。',
    descriptionEn:
      'Achieves full 100% Hazard Protection (immune to Burn, Bleed, Shock, Disrupt, Poison, and Confuse) via Cavalier 2pc + Česká 2pc + Yaahl 1pc + Watch + gear rolls—even negating Backfire self-bleed completely.',
    playstyle:
      '1. クルセイダーシールドを構えて最前線に立ち、状態異常攻撃（炎・毒・EMP・ショック）を完全無効化しながらヘイトを集める。\n2. バックファイアを撃ち続けてCHD+200%スタックを維持（状態異常耐性100%超のためリロード時出血は完全ゼロ）。\n3. 敵に囲まれたらアドレナリンラッシュ＋インティミデイトを発動させつつ、背中のアーティフィサーハイヴで盾を自動修復する。',
    playstyleEn:
      '1. Hold the frontline with Crusader Shield and soak Burn/Shock/EMP/Poison with zero downtime.\n2. Keep firing Backfire to maintain +200% CHD stacks (100%+ Hazard Protection completely negates self-bleed).\n3. Trigger Adrenaline Rush + Intimidate up close while Artificer Hive passively repairs your shield.',
    author: 'SHD Template Collection',
    updatedAt: '2026-12-12',
    specializationId: 'technician',
    grenadeId: 'emp_grenade',
    weapons: {
      primary: wp('primary', 'backfire', 21, null, NO_MODS, { stat: 'dtooc', value: 10 }, 20),
      secondary: wp('secondary', 'm870_express', 12, 'preservation', NO_MODS, { stat: 'dtooc', value: 10 }, 15),
      sidearm: wp('sidearm', 'tdi_kard_custom', 1, 'preservation', NO_MODS, { stat: 'dtooc', value: 10 }, 10),
    },
    gear: {
      mask: gr('mask', 'named', 'yaahl', 'armor', [{ stat: 'dth', value: 10 }, { stat: 'hazard_prot', value: 10 }], [{ stat: 'pfe', value: 13 }], { namedId: 'hollow_man' }),
      backpack: gr('backpack', 'brand', 'ceska', 'armor', [{ stat: 'hazard_prot', value: 10 }, { stat: 'chd', value: 12 }], [{ stat: 'pfe', value: 13 }], { talentId: 'adrenaline_rush' }),
      chest: gr('chest', 'brand', 'ceska', 'armor', [{ stat: 'hazard_prot', value: 10 }, { stat: 'chd', value: 12 }], [{ stat: 'pfe', value: 13 }], { talentId: 'intimidate', prototype: { enabled: true, augmentId: 'quantum', augmentLevel: 10 } }),
      gloves: gr('gloves', 'gearset', 'cavalier', 'armor', [{ stat: 'hazard_prot', value: 10 }], []),
      holster: gr('holster', 'gearset', 'cavalier', 'armor', [{ stat: 'hazard_prot', value: 10 }], []),
      kneepads: gr('kneepads', 'brand', 'belstone', 'armor', [{ stat: 'hazard_prot', value: 10 }, { stat: 'armor_regen_flat', value: 4925 }], []),
    },
    skills: ['crusader_shield', 'artificer_hive'],
    shdWatch: { ...FULL_WATCH },
  },
  {
    id: 'preset-blue-anti-hunter-guardian',
    presetCategory: 'blue',
    presetTags: ['青6', '対ハンター', '対ガーディアン', '状態異常耐性100%', 'ハウル完全無効', 'PFE', 'スコーピオ'],
    name: '[対ハンター＆ガーディアン] 状態異常耐性100%＋PFE62% ハウル完全無効タンク',
    nameEn: '[Anti-Hunter & Guardian] 100% HazPro (Howl-Proof) + 62% PFE Tank',
    description:
      'カウントダウン・サミット100F・セントラルパークのハンター＆ガーディアン攻略に特化した決戦構成。キャバリエ2部位(30%)＋ヤール1部位(10%)＋SHDウォッチ(10%)＋全6部位の状態異常耐性特性(60%)で状態異常耐性100%を完全達成し、ガーディアンの「ハウル（ショック）」やハンターの電波妨害を一切受け付けない！ さらにチルアウト2MOD枠＋サバイバリスト(+10%)でPFE62%も確保。',
    descriptionEn:
      'Purpose-built for Hunters & Guardians in Countdown, Summit 100F, and Central Park. Achieves full 100% Hazard Protection (Cavalier 2pc + Yaahl 1pc + Watch + 6 rolls) to completely ignore Guardian The Howl shock and Hunter Disrupt, paired with 62% PFE via Chill Out + Survivalist.',
    playstyle:
      '1. ガーディアンの「ハウル」やハンターのEMPを状態異常耐性100%で完全に無視し、ライオットフォームで即座に足止めする。\n2. スコーピオを7発撃ち込んで毒・混乱・ショック・被ダメ+20%デバフを付与し、味方DPSが一瞬で溶かせる状態を作る。\n3. ゼロFのパーフェクトアンブレイカブルとPFE62%でハンターの近接攻撃も耐え切る。',
    playstyleEn:
      '1. Shrug off Guardian Howl shock and Hunter EMP with 100% Hazard Protection and immediately lock targets down with Riot Foam.\n2. Stack 7 Scorpio shots to apply Poison/Confuse/Shock and +20% Amplified Damage for your team.\n3. Rely on Perfect Unbreakable and 62% PFE to survive Hunter axe swings.',
    author: 'SHD Template Collection',
    updatedAt: '2026-12-16',
    specializationId: 'survivalist',
    grenadeId: 'incendiary_grenade',
    weapons: {
      primary: wp('primary', 'scorpio', 12, null, NO_MODS, { stat: 'dtooc', value: 10 }, 20),
      secondary: wp('secondary', 'lexington', 21, 'flatline', AR_CRIT_MODS, { stat: 'dtooc', value: 10 }, 15),
      sidearm: wp('sidearm', 'survivalist_d50', 10, 'perfect_sadist', NO_MODS, { stat: 'dtooc', value: 10 }, 10),
    },
    gear: {
      mask: gr('mask', 'named', 'gila', 'armor', [{ stat: 'hazard_prot', value: 10 }], [{ stat: 'pfe', value: 13 }, { stat: 'pfe', value: 13 }], { namedId: 'chill_out' }),
      backpack: gr('backpack', 'brand', 'belstone', 'armor', [{ stat: 'hazard_prot', value: 10 }, { stat: 'armor_regen_flat', value: 4925 }], [{ stat: 'pfe', value: 13 }], { talentId: 'adrenaline_rush' }),
      chest: gr('chest', 'named', 'badger', 'armor', [{ stat: 'hazard_prot', value: 10 }, { stat: 'chc', value: 6 }], [{ stat: 'pfe', value: 13 }], { namedId: 'zero_fs', talentId: 'perfect_unbreakable', prototype: { enabled: true, augmentId: 'quantum', augmentLevel: 10 } }),
      gloves: gr('gloves', 'gearset', 'cavalier', 'armor', [{ stat: 'hazard_prot', value: 10 }], []),
      holster: gr('holster', 'gearset', 'cavalier', 'armor', [{ stat: 'hazard_prot', value: 10 }], []),
      kneepads: gr('kneepads', 'brand', 'yaahl', 'armor', [{ stat: 'hazard_prot', value: 10 }, { stat: 'chd', value: 12 }], []),
    },
    skills: ['riot_foam', 'reviver_hive'],
    shdWatch: { ...FULL_WATCH },
  },
  {
    id: 'preset-blue-disrupt-bleed-dps',
    presetCategory: 'blue',
    presetTags: ['青3/赤3', '電波妨害耐性100%', '状態異常耐性80%', 'MOD換装で出血100%', 'ストライカー', '高ダメージ'],
    name: '[電波妨害耐性100%＆高火力] 状態異常80%＋妨害MOD×2 ストライカー（MOD換装で出血100%可）',
    nameEn: "[100% Disrupt Immune DPS] 80% HazPro + 2× Disrupt Mods Striker (Swap Mods for Bleed)",
    description:
      'SHDウォッチ(10%)＋ヤール1部位(10%)＋全6部位の状態異常耐性特性(60%)で「状態異常耐性80%」を確保し、装備MOD2枠へ「電波妨害耐性MOD(+10%×2)」を挿すことで電波妨害耐性100%とストライカー高火力を両立！ ※電波妨害100%と出血100%はMOD枠上同時両立できないため、バックファイア運用時はMOD2枠を「出血耐性MOD×2」へ換装して切り替える構成。',
    descriptionEn:
      'Hits 80% Hazard Protection (Watch 10% + Yaahl 10% + 6 gear rolls 60%) and caps Disrupt Resistance at 100% using 2× Disrupt Resistance Mods while keeping high Striker DPS! Swap those 2 mods to Bleed Resistance Mods when running Backfire (since 100% Disrupt and 100% Bleed cannot both fit simultaneously in 3 mod slots).',
    playstyle:
      '1. ハンター戦やブラックタスクのEMPジャマー展開中でも盾とスキルが一切止まらないため、通常通りロックンロールでストライカーを即スタック。\n2. セント・エルモズエンジン＋オブリテレイトで高火力を維持しつつ、青3＋クルセイダーシールドで前線を押し上げる。\n3. バックファイアを使いたい場合は、マスク＆バックパックのMOD2枠を「出血耐性MOD(+10%×2)」へ差し替えれば出血100%無効へ即切替可能。',
    playstyleEn:
      "1. Your shield and skills never drop under Hunter/Black Tusk EMPs—open with Rock n' Roll to build Striker stacks.\n2. Push forward with 3 Blue cores, Crusader Shield, St. Elmo's Engine, and Obliterate.\n3. Need 100% Bleed Immunity for Backfire? Simply swap the 2 Disrupt Mods on Mask/Backpack to Bleed Resistance Mods.",
    author: 'SHD Template Collection',
    updatedAt: '2026-12-16',
    specializationId: 'gunner',
    grenadeId: 'riot_foam_grenade',
    weapons: {
      primary: wp('primary', 'st_elmos_engine', 21, null, NO_MODS, { stat: 'dtooc', value: 10 }, 20),
      secondary: wp('secondary', 'rock_n_roll', 12, 'perfectly_extra', { optics: 'opt_chc_5', underbarrel: 'ub_chc_5', magazine: null, muzzle: null }, { stat: 'dtooc', value: 10 }, 15),
      sidearm: wp('sidearm', 'tdi_kard_custom', 1, 'preservation', NO_MODS, { stat: 'dtooc', value: 10 }, 10),
    },
    gear: {
      mask: gr('mask', 'brand', 'yaahl', 'weapon_damage', [{ stat: 'hazard_prot', value: 10 }, { stat: 'chc', value: 6 }], [{ stat: 'disrupt_res', value: 10 }]),
      backpack: gr('backpack', 'gearset', 'striker', 'armor', [{ stat: 'hazard_prot', value: 10 }], [{ stat: 'disrupt_res', value: 10 }]),
      chest: gr('chest', 'brand', 'ceska', 'armor', [{ stat: 'hazard_prot', value: 10 }, { stat: 'chc', value: 6 }], [{ stat: 'chd', value: 12 }], { talentId: 'obliterate', prototype: { enabled: true, augmentId: 'echo', augmentLevel: 10 } }),
      gloves: gr('gloves', 'gearset', 'striker', 'weapon_damage', [{ stat: 'hazard_prot', value: 10 }], []),
      holster: gr('holster', 'gearset', 'striker', 'weapon_damage', [{ stat: 'hazard_prot', value: 10 }], []),
      kneepads: gr('kneepads', 'gearset', 'striker', 'armor', [{ stat: 'hazard_prot', value: 10 }], []),
    },
    skills: ['crusader_shield', 'reviver_hive'],
    shdWatch: { ...FULL_WATCH },
  },
  {
    id: 'preset-blue-debuff-tank',
    presetCategory: 'blue',
    presetTags: ['青6', 'デバフばらまき', 'トゥルーパトリオット', 'スコーピオ', 'オポチュニスティック'],
    name: '[デバフばらまきタンク] トゥルーパトリオット×スコーピオ×セットアップ',
    nameEn: '[Debuff-Spreading Tank] True Patriot × Scorpio × The Setup',
    description:
      '敵集団に赤・白・青の星条旗デバフ（攻撃力低下・被ダメ増加・撃破時範囲爆破）＋スコーピオの毒/混乱/ショック/被ダメ+20%＋パーフェクトオポチュニスティック(+15%)＋レフティのパーフェクトスレッジハンマー(+40%)を多重付与して味方全体の火力を爆上げする支援デバフタンク。',
    descriptionEn:
      'Stacks massive multiplicative team debuffs: 4pc True Patriot (Red/White/Blue flags + Full Flag explosions), Scorpio (+20% amp + CC), The Setup (Perfect Opportunistic +15%), Lefty (Perfect Sledgehammer +40%), and Pointman bonus armor.',
    playstyle:
      '1. 開幕にクルセイダーシールドを展開してポイントマン（味方全員へボーナスアーマー）を配り、ライオットフォームで敵を拘束。\n2. レフティを持った状態で焼夷グレネードを当ててパーフェクトスレッジハンマー(+40%)を発動。\n3. スコーピオへ切替えて各敵へ3色フラッグ＋オポチュニスティック(+15%)＋スコーピオ(+20%)をバラ撒く。',
    playstyleEn:
      '1. Pop Crusader Shield to grant team-wide Pointman bonus armor and root priority targets with Riot Foam.\n2. Throw an Incendiary Grenade while holding Lefty to proc Perfect Sledgehammer (+40%).\n3. Tag enemies with Scorpio to layer True Patriot flags, Perfect Opportunistic (+15%), and Scorpio (+20%).',
    author: 'SHD Template Collection',
    updatedAt: '2026-12-12',
    specializationId: 'survivalist',
    grenadeId: 'incendiary_grenade',
    weapons: {
      primary: wp('primary', 'scorpio', 12, null, NO_MODS, { stat: 'dtooc', value: 10 }, 20),
      secondary: wp('secondary', 'lefty', 12, 'perfect_sledgehammer', { optics: 'opt_chc_5', underbarrel: 'ub_chc_5', magazine: 'mag_chc_5', muzzle: 'muz_chd_5' }, { stat: 'dtooc', value: 10 }, 15),
      sidearm: wp('sidearm', 'tdi_kard_custom', 1, 'sledgehammer', NO_MODS, { stat: 'dtooc', value: 10 }, 10),
    },
    gear: {
      mask: gr('mask', 'gearset', 'true_patriot', 'armor', [{ stat: 'hazard_prot', value: 10 }], [{ stat: 'pfe', value: 13 }]),
      backpack: gr('backpack', 'named', 'uzina', 'armor', [{ stat: 'hazard_prot', value: 10 }, { stat: 'armor_regen_flat', value: 4925 }], [{ stat: 'pfe', value: 13 }], { namedId: 'the_setup', talentId: 'perfect_opportunistic' }),
      chest: gr('chest', 'named', 'gila', 'armor', [{ stat: 'hazard_prot', value: 10 }, { stat: 'armor_regen_flat', value: 4925 }], [{ stat: 'pfe', value: 13 }], { namedId: 'pointman', talentId: 'perfect_vanguard' }),
      gloves: gr('gloves', 'gearset', 'true_patriot', 'armor', [{ stat: 'hazard_prot', value: 10 }], []),
      holster: gr('holster', 'gearset', 'true_patriot', 'armor', [{ stat: 'hazard_prot', value: 10 }], []),
      kneepads: gr('kneepads', 'gearset', 'true_patriot', 'armor', [{ stat: 'hazard_prot', value: 10 }], []),
    },
    skills: ['crusader_shield', 'riot_foam'],
    shdWatch: { ...FULL_WATCH },
  },
  {
    id: 'preset-blue-foundry-regen',
    presetCategory: 'blue',
    presetTags: ['青6', '不沈艦', 'アーマー回復', 'ファウンドリー', 'カタルシス', 'ブルワーク盾'],
    name: '[不沈艦リジェネ盾] ファウンドリーブルワーク×カタルシス×ベルストーン',
    nameEn: '[Unkillable Regen Tank] Foundry Bulwark × Catharsis × Belstone',
    description:
      '受けたダメージを自動修復へ変換するファウンドリーブルワーク4部位に、カタルシスの回復クラウド＋ベルストーン自動回復＋テクニシャンのアーティフィサーハイヴ（盾自動修復）を組み合わせた究極の不沈艦ブルワークタンク。',
    descriptionEn:
      'Virtually indestructible Bulwark Shield tank combining 4pc Foundry Bulwark damage-to-repair, Catharsis healing mist, Belstone armor regen, and Technician Artificer Hive passive shield repair.',
    playstyle:
      '1. ブルワークシールドを構えて敵の正面に立ち、アーティフィサーハイヴを背負ったまま自動修復を受け続ける。\n2. 盾とアーマーに被弾してカタルシススタックを溜め、回復クラウド内で味方ごと回復しつつリバティで弱点・頭部を撃ち盾を即回復。\n3. 敵の射線を味方から逸らすように斜め前へポジションを取り続けるのがコツ。',
    playstyleEn:
      '1. Frontline with Bulwark Shield while keeping Artificer Hive on your back for passive shield repair.\n2. Let Catharsis stacks build and drop healing mist while landing Liberty headshots to instantly repair your shield.\n3. Angle yourself off to the flank so enemies turn their backs to your DPS teammates.',
    author: 'SHD Template Collection',
    updatedAt: '2026-12-12',
    specializationId: 'technician',
    grenadeId: 'emp_grenade',
    weapons: {
      primary: wp('primary', 'lexington', 21, 'preservation', AR_CRIT_MODS, { stat: 'dtooc', value: 10 }, 15),
      secondary: wp('secondary', 'the_mop', 10, 'preservation', NO_MODS, { stat: 'dtooc', value: 10 }, 15),
      sidearm: wp('sidearm', 'liberty', 10, null, NO_MODS, { stat: 'dtooc', value: 10 }, 20),
    },
    gear: {
      mask: gr('mask', 'exotic', 'catharsis', 'armor', [{ stat: 'armor_regen_flat', value: 4925 }, { stat: 'incoming_repairs', value: 20 }], [{ stat: 'pfe', value: 13 }]),
      backpack: gr('backpack', 'gearset', 'foundry', 'armor', [{ stat: 'armor_regen_flat', value: 4925 }], [{ stat: 'pfe', value: 13 }]),
      chest: gr('chest', 'gearset', 'foundry', 'armor', [{ stat: 'armor_regen_flat', value: 4925 }], [{ stat: 'pfe', value: 13 }], { prototype: { enabled: true, augmentId: 'quantum', augmentLevel: 10 } }),
      gloves: gr('gloves', 'gearset', 'foundry', 'armor', [{ stat: 'armor_regen_flat', value: 4925 }], []),
      holster: gr('holster', 'gearset', 'foundry', 'armor', [{ stat: 'armor_regen_flat', value: 4925 }], []),
      kneepads: gr('kneepads', 'brand', 'belstone', 'armor', [{ stat: 'armor_regen_flat', value: 4925 }, { stat: 'explosive_res', value: 10 }], []),
    },
    skills: ['bulwark_shield', 'artificer_hive'],
    shdWatch: { ...FULL_WATCH },
  },

  // =========================================================================
  // YELLOW (SKILL / HEALER / SUPPORT) — 5 New Builds (+3 existing = 8 Yellow total)
  // =========================================================================
  {
    id: 'preset-yellow-high-skill-dmg',
    presetCategory: 'yellow',
    presetTags: ['黄6', '高スキルダメージ', '砲台', 'エンプレス', 'タレット＆ドローン', 'プロト黄×2'],
    name: '[高スキルダメージ] エンプレス3×ハナU×ワイバーン×ウェーブフォーム砲台（赤2・黄6）',
    nameEn: '[High Skill Damage] Empress × Hana-U × Wyvern × Waveform Turret/Drone (2R / 6Y)',
    description:
      'プロトタイプ黄コア2部位（1.5×2＝3.0）＋通常黄2部位(2.0)＋テクニシャン(+1.0)で丁度スキルクラス6.0に収めつつ、赤コアを2部位積んだY8S4最新型の高スキルダメージ砲台。キネティックモメンタム＋パーフェクトコンバインドアームズ＋ウェーブフォーム＋コンデンサーで砲台と銃撃の双方を最大化する。',
    descriptionEn:
      'Y8S4-tuned Skill Damage powerhouse hitting exact Skill Tier 6.0 (2 Prototype Yellows 3.0 + 2 Yellows 2.0 + Technician 1.0) while slotting 2 Red cores for stronger Capacitor gunfire alongside Kinetic Momentum, Force Multiplier, and Waveform.',
    playstyle:
      '1. 見晴らしの良い高所へアサルトタレットを設置し、ストライカードローンを厄介なスナイパーやドローン兵へ飛ばす。\n2. カバーからコンデンサーを撃ち込んで40スタック（スキルダメ+60%）とパーフェクトコンバインドアームズ(+30%)を常時維持。\n3. 敵が迫ったらハーモニーへ切替えるかタレットのターゲット指定を切り替えて各個撃破する。',
    playstyleEn:
      '1. Place Assault Turret on elevated cover and send Striker Drone onto snipers or drone operators.\n2. Fire Capacitor from cover to maintain 40 stacks (+60% Skill Damage) and Perfect Combined Arms (+30%).\n3. Re-target your turret/drone manually onto rushers or heavies.',
    author: 'SHD Template Collection',
    updatedAt: '2026-12-16',
    specializationId: 'technician',
    grenadeId: 'emp_grenade',
    weapons: {
      primary: wp('primary', 'capacitor', 12, null, NO_MODS, { stat: 'dtooc', value: 10 }, 20),
      secondary: wp('secondary', 'harmony', 17, 'perfect_in_sync', NO_MODS, { stat: 'dtooc', value: 10 }, 15),
      sidearm: wp('sidearm', 'maxim_9', 10, 'in_sync', NO_MODS, { stat: 'dtooc', value: 10 }, 10),
    },
    gear: {
      mask: gr('mask', 'brand', 'empress', 'skill_tier', [{ stat: 'skill_damage', value: 10 }, { stat: 'skill_haste', value: 12 }], [{ stat: 'skill_haste', value: 12 }], { prototype: { enabled: true, augmentId: 'synesthesia', augmentLevel: 10 } }),
      backpack: gr('backpack', 'named', 'hana_u', 'skill_tier', [{ stat: 'skill_damage', value: 10 }, { stat: 'skill_haste', value: 12 }], [{ stat: 'skill_haste', value: 12 }], { namedId: 'force_multiplier', talentId: 'perfect_combined_arms' }),
      chest: gr('chest', 'brand', 'empress', 'skill_tier', [{ stat: 'skill_damage', value: 10 }, { stat: 'skill_haste', value: 12 }], [{ stat: 'skill_haste', value: 12 }], { talentId: 'kinetic_momentum', prototype: { enabled: true, augmentId: 'synesthesia', augmentLevel: 10 } }),
      gloves: gr('gloves', 'brand', 'empress', 'weapon_damage', [{ stat: 'skill_damage', value: 10 }, { stat: 'skill_haste', value: 12 }], []),
      holster: gr('holster', 'exotic', 'waveform', 'skill_tier', [{ stat: 'skill_damage', value: 10 }, { stat: 'skill_haste', value: 12 }], []),
      kneepads: gr('kneepads', 'brand', 'wyvern', 'weapon_damage', [{ stat: 'skill_damage', value: 10 }, { stat: 'skill_haste', value: 12 }], []),
    },
    skills: ['assault_turret', 'striker_drone'],
    shdWatch: { ...FULL_WATCH },
  },
  {
    id: 'preset-yellow-cdr-hardwired',
    presetCategory: 'yellow',
    presetTags: ['黄6', 'クールダウン短縮', 'ハードワイヤード', 'クラスターマイン連打', 'BTSU'],
    name: '[CD短縮スキルマン] ハードワイヤード×BTSU×チャイナ 10秒ループ爆撃（赤1・黄6）',
    nameEn: '[Cooldown Loop Skill] Hard Wired × BTSU × China Light Seeker Spam (1R / 6Y)',
    description:
      'プロトタイプ黄コア2部位(3.0)＋通常黄3部位(3.0)で丁度スキルクラス6.0に調整しつつ赤コア1部位を確保。ハードワイヤード4部位（バックパック採用でフィードバックループCD10秒化）により、クラスター追尾マイン投擲→ハイヴ設置＆回収で瞬時にマインを連続投下する超回転爆撃ビルド。',
    descriptionEn:
      'Exact Skill Tier 6.0 (2 Prototype Yellows 3.0 + 3 Yellows 3.0) with 1 Red core. Uses 4pc Hard Wired (with Backpack for 10s Feedback Loop), BTSU Datagloves, and China Light to reset Cluster Seekers on demand.',
    playstyle:
      '1. クラスター追尾マインを投擲し、爆発に合わせてテストサブジェクト（またはコンデンサー）を撃ってインシンクを起動。\n2. フィードバックループのクールダウン（10秒）が明けるごとにリストアラーハイヴを足元へ設置→即回収し、追尾マインを瞬間リセット。\n3. 強敵ウェーブや味方の立て直し時はハイヴを破壊してBTSUオーバーチャージを全体発動させる。',
    playstyleEn:
      '1. Throw Cluster Seekers and fire Capacitor/Test Subject to proc In-Sync before detonation.\n2. Every 10s when Feedback Loop is ready, drop and pick up Restorer Hive to instantly reset Seekers.\n3. Detonate Restorer Hive to trigger group-wide BTSU Overcharge on tough waves.',
    author: 'SHD Template Collection',
    updatedAt: '2026-12-16',
    specializationId: 'demolitionist',
    grenadeId: 'frag_grenade',
    weapons: {
      primary: wp('primary', 'capacitor', 12, null, NO_MODS, { stat: 'dtooc', value: 10 }, 20),
      secondary: wp('secondary', 'test_subject', 21, 'perfect_in_sync', AR_CRIT_MODS, { stat: 'dtooc', value: 10 }, 15),
      sidearm: wp('sidearm', 'tdi_kard_custom', 1, 'in_sync', NO_MODS, { stat: 'dtooc', value: 10 }, 10),
    },
    gear: {
      mask: gr('mask', 'gearset', 'hard_wired', 'skill_tier', [{ stat: 'skill_damage', value: 10 }], [{ stat: 'skill_haste', value: 12 }]),
      backpack: gr('backpack', 'gearset', 'hard_wired', 'skill_tier', [{ stat: 'skill_damage', value: 10 }], [{ stat: 'skill_haste', value: 12 }], { prototype: { enabled: true, augmentId: 'synesthesia', augmentLevel: 10 } }),
      chest: gr('chest', 'brand', 'china_light', 'skill_tier', [{ stat: 'skill_damage', value: 10 }, { stat: 'skill_haste', value: 12 }], [{ stat: 'skill_haste', value: 12 }], { talentId: 'glass_cannon', prototype: { enabled: true, augmentId: 'synesthesia', augmentLevel: 10 } }),
      gloves: gr('gloves', 'exotic', 'btsu_gloves', 'skill_tier', [{ stat: 'skill_haste', value: 12 }, { stat: 'skill_repair', value: 20 }], []),
      holster: gr('holster', 'gearset', 'hard_wired', 'weapon_damage', [{ stat: 'skill_damage', value: 10 }], []),
      kneepads: gr('kneepads', 'gearset', 'hard_wired', 'skill_tier', [{ stat: 'skill_damage', value: 10 }], []),
    },
    skills: ['cluster_seeker', 'restorer_hive'],
    shdWatch: { ...FULL_WATCH },
  },
  {
    id: 'preset-yellow-proxy-destroyer-healer',
    presetCategory: 'yellow',
    presetTags: ['黄6', 'スキルプロキシ破壊', 'ヒーラー', 'ジャマーPulse', 'EMP', '青2・黄6'],
    name: '[スキルプロキシ破壊ヒーラー] フューチャー×BTSU×ジャマーPulse（青2・黄6）',
    nameEn: '[Proxy-Destroyer Healer] Future Initiative × BTSU × Jammer Pulse (2B / 6Y)',
    description:
      'プロトタイプ黄コア2部位(3.0)＋通常黄2部位(2.0)＋テクニシャン(+1.0)で丁度スキルクラス6.0に収めつつ、青コア2部位で耐久力も底上げした対機械特化ヒーラー。高回転ジャマーPulse＋Y8S4対機械+50%拳銃「ブラックアウト」＋BTSUオーバーチャージでブラックタスクのドローン・ロボ犬・敵スキルプロキシを一掃しながら味方を全回復＆火力+25%支援する。',
    descriptionEn:
      'Exact Skill Tier 6.0 (2 Prototype Yellows 3.0 + 2 Yellows 2.0 + Technician 1.0) plus 2 Blue cores for Legendary survivability. Vaporizes Black Tusk drones, Warhounds, and skill proxies with Jammer Pulse + BTSU Overcharge + Blackout (+50% vs proxies) while healing and buffing team damage +25%.',
    playstyle:
      '1. 味方DPSの足元にリストアラーハイヴを設置し、全員アーマー満タン（フューチャー+25%バフ）を維持する。\n2. 敵ドローンやロボ犬、敵サポートステーションが出現したら即ジャマーPulseを放ち、残った機械には拳銃「ブラックアウト」やスコーピオで追撃。\n3. ドローンラッシュ時はハイヴ破壊でBTSUオーバーチャージを発動し、広範囲・高威力のジャマーPulseで戦場の機械を一掃する。',
    playstyleEn:
      '1. Place Restorer Hive under your DPS players to keep everyone at full armor for Future Initiative (+25% team damage).\n2. Fire Jammer Pulse whenever drones, Warhounds, or enemy boxes appear, finishing proxies with Blackout or Scorpio.\n3. Detonate Restorer Hive for BTSU Overcharge to wipe entire drone waves with an Overcharged Jammer Pulse.',
    author: 'SHD Template Collection',
    updatedAt: '2026-12-16',
    specializationId: 'technician',
    grenadeId: 'emp_grenade',
    weapons: {
      primary: wp('primary', 'scorpio', 12, null, NO_MODS, { stat: 'dtooc', value: 10 }, 15),
      secondary: wp('secondary', 'lefty', 12, 'perfect_sledgehammer', NO_MODS, { stat: 'dtooc', value: 10 }, 15),
      sidearm: wp('sidearm', 'blackout_hg', 10, 'in_sync', NO_MODS, { stat: 'dtooc', value: 10 }, 15),
    },
    gear: {
      mask: gr('mask', 'gearset', 'future_initiative', 'skill_tier', [{ stat: 'skill_haste', value: 12 }], [{ stat: 'skill_haste', value: 12 }], { prototype: { enabled: true, augmentId: 'synesthesia', augmentLevel: 10 } }),
      backpack: gr('backpack', 'brand', 'alps', 'skill_tier', [{ stat: 'skill_haste', value: 12 }, { stat: 'status_effects', value: 10 }], [{ stat: 'skill_haste', value: 12 }], { talentId: 'opportunistic' }),
      chest: gr('chest', 'gearset', 'future_initiative', 'skill_tier', [{ stat: 'skill_haste', value: 12 }], [{ stat: 'skill_haste', value: 12 }], { prototype: { enabled: true, augmentId: 'synesthesia', augmentLevel: 10 } }),
      gloves: gr('gloves', 'exotic', 'btsu_gloves', 'skill_tier', [{ stat: 'skill_haste', value: 12 }, { stat: 'skill_repair', value: 20 }], []),
      holster: gr('holster', 'gearset', 'future_initiative', 'armor', [{ stat: 'skill_haste', value: 12 }], []),
      kneepads: gr('kneepads', 'gearset', 'future_initiative', 'armor', [{ stat: 'skill_haste', value: 12 }], []),
    },
    skills: ['jammer_pulse', 'restorer_hive'],
    shdWatch: { ...FULL_WATCH },
  },
  {
    id: 'preset-yellow-high-support-healer',
    presetCategory: 'yellow',
    presetTags: ['黄6', '高サポート', '高回復', 'ヒーラー', 'フューチャーイニシアティブ', '青1・黄6'],
    name: '[高サポート＆高回復ヒーラー] フューチャー×セットアップ×BTSU（青1・黄6）',
    nameEn: '[High Support & Heal] Future Initiative × The Setup × BTSU Raid Healer (1B / 6Y)',
    description:
      'プロトタイプ黄コア2部位(3.0)＋通常黄3部位(3.0)で丁度スキルクラス6.0を達成しつつ、青コア1部位で自身の生存力を高めたレイド・インカージョン最高峰の支援ヒーラー。フューチャー(+25%)＋セットアップ(+15%)＋スコーピオ(+20%)＋レフティ(+40%)＋BTSUオーバーチャージで回復と極大デバフを両立。',
    descriptionEn:
      'Exact Skill Tier 6.0 (2 Prototype Yellows 3.0 + 3 Yellows 3.0) plus 1 Blue core. Premier Raid & Incursion healer combining Future Initiative (+25%), The Setup (+15%), Scorpio (+20%), Lefty (+40%), and BTSU Overcharge.',
    playstyle:
      '1. 味方のDPS陣地にリストアラーハイヴを置き、離れた味方や被弾したタンクへレインフォーサーケミを撃って全員アーマー満タン(+25%バフ)を徹底維持。\n2. ボスフェーズ開始時にレフティ持ちで焼夷グレネード→スコーピオ7発を当てて+75%超の乗算デバフを付与。\n3. 味方の蘇生ハイヴが消費されたタイミングやボスDPSフェーズに合わせてハイヴ破壊→BTSUオーバーチャージを配る。',
    playstyleEn:
      '1. Drop Restorer Hive on your DPS stack and spot-heal distant teammates with Reinforcer Chem to maintain full-armor Future Initiative (+25%).\n2. On boss DPS phases, proc Perfect Sledgehammer with Lefty + Incendiary Grenade, then stack Scorpio + The Setup.\n3. Detonate Restorer Hive for BTSU Overcharge to refresh ally Reviver Hives or amplify boss burn.',
    author: 'SHD Template Collection',
    updatedAt: '2026-12-16',
    specializationId: 'survivalist',
    grenadeId: 'incendiary_grenade',
    weapons: {
      primary: wp('primary', 'scorpio', 12, null, NO_MODS, { stat: 'dtooc', value: 10 }, 15),
      secondary: wp('secondary', 'lefty', 12, 'perfect_sledgehammer', NO_MODS, { stat: 'dtooc', value: 10 }, 15),
      sidearm: wp('sidearm', 'tdi_kard_custom', 1, 'sledgehammer', NO_MODS, { stat: 'dtooc', value: 10 }, 10),
    },
    gear: {
      mask: gr('mask', 'gearset', 'future_initiative', 'skill_tier', [{ stat: 'skill_repair', value: 20 }], [{ stat: 'skill_repair', value: 20 }], { prototype: { enabled: true, augmentId: 'anomaly', augmentLevel: 10 } }),
      backpack: gr('backpack', 'named', 'uzina', 'skill_tier', [{ stat: 'skill_repair', value: 20 }, { stat: 'skill_haste', value: 12 }], [{ stat: 'skill_repair', value: 20 }], { namedId: 'the_setup', talentId: 'perfect_opportunistic' }),
      chest: gr('chest', 'gearset', 'future_initiative', 'skill_tier', [{ stat: 'skill_repair', value: 20 }], [{ stat: 'skill_repair', value: 20 }], { prototype: { enabled: true, augmentId: 'anomaly', augmentLevel: 10 } }),
      gloves: gr('gloves', 'exotic', 'btsu_gloves', 'skill_tier', [{ stat: 'skill_haste', value: 12 }, { stat: 'skill_repair', value: 20 }], []),
      holster: gr('holster', 'gearset', 'future_initiative', 'skill_tier', [{ stat: 'skill_repair', value: 20 }], []),
      kneepads: gr('kneepads', 'gearset', 'future_initiative', 'armor', [{ stat: 'skill_repair', value: 20 }], []),
    },
    skills: ['restorer_hive', 'reinforcer_chem'],
    shdWatch: { ...FULL_WATCH },
  },
  {
    id: 'preset-yellow-explosive-artillery',
    presetCategory: 'yellow',
    presetTags: ['黄6', '爆薬ダメージ', 'アーティレリータレット', 'デモリショニスト', '迫撃砲'],
    name: '[爆破特化スキルマン] チャイナ×グルーポ2×アーティレリー 爆薬迫撃砲',
    nameEn: '[Explosive Artillery] China Light × 2pc Grupo × Artillery Mortar',
    description:
      'デモリショニスト(+10%)＋チャイナライト(+15%)＋グルーポ2部位(+15%)の爆薬ダメージ特化に、グラスキャノン＋ショック＆オー＋アコスタ緊急用バックパックのオーバーチャージを重ね、アーティレリータレット1発で数百万の爆風ダメージを叩き込む爽快砲撃ビルド。',
    descriptionEn:
      "Stack Explosive Damage across Demolitionist (+10%), China Light (+15%), and 2pc Grupo (+15%) with Glass Cannon and Acosta's Go-Bag Overcharge to shell entire waves with multi-million Artillery Turret mortar blasts.",
    playstyle:
      '1. 開幕に敵集団へフラググレネードを投げてアコスタのオーバーチャージ（15秒間範囲＆威力大幅強化）を起動。\n2. アーティレリータレットを安全なカバーへ設置し、コンデンサーで40スタックを維持しながら敵の湧き口へ迫撃砲を連射。\n3. 遮蔽物に隠れた残党はエクスプローシブ追尾マインで掃討する。',
    playstyleEn:
      "1. Open by throwing a Frag Grenade to trigger Acosta's Go-Bag Overcharge.\n2. Deploy Artillery Turret on safe cover, stack Capacitor, and shell enemy spawn doors.\n3. Flush out survivors behind cover with Explosive Seeker Mine.",
    author: 'SHD Template Collection',
    updatedAt: '2026-12-12',
    specializationId: 'demolitionist',
    grenadeId: 'frag_grenade',
    weapons: {
      primary: wp('primary', 'capacitor', 12, null, NO_MODS, { stat: 'dtooc', value: 10 }, 20),
      secondary: wp('secondary', 'harmony', 17, 'perfect_in_sync', NO_MODS, { stat: 'dtooc', value: 10 }, 15),
      sidearm: wp('sidearm', 'diceros_special', 10, 'in_sync', NO_MODS, { stat: 'dtooc', value: 10 }, 10),
    },
    gear: {
      mask: gr('mask', 'brand', 'china_light', 'skill_tier', [{ stat: 'skill_damage', value: 10 }, { stat: 'skill_haste', value: 12 }], [{ stat: 'skill_haste', value: 12 }]),
      backpack: gr('backpack', 'exotic', 'acostas_go_bag', 'skill_tier', [{ stat: 'skill_haste', value: 12 }, { stat: 'skill_damage', value: 10 }], [{ stat: 'skill_haste', value: 12 }]),
      chest: gr('chest', 'brand', 'grupo', 'skill_tier', [{ stat: 'skill_damage', value: 10 }, { stat: 'skill_haste', value: 12 }], [{ stat: 'skill_haste', value: 12 }], { talentId: 'glass_cannon' }),
      gloves: gr('gloves', 'brand', 'grupo', 'skill_tier', [{ stat: 'skill_damage', value: 10 }, { stat: 'skill_haste', value: 12 }], []),
      holster: gr('holster', 'brand', 'wyvern', 'skill_tier', [{ stat: 'skill_damage', value: 10 }, { stat: 'skill_haste', value: 12 }], []),
      kneepads: gr('kneepads', 'brand', 'empress', 'skill_tier', [{ stat: 'skill_damage', value: 10 }, { stat: 'skill_haste', value: 12 }], []),
    },
    skills: ['artillery_turret', 'explosive_seeker'],
    shdWatch: { ...FULL_WATCH },
  },

  // =========================================================================
  // FUN / ONE-TRICK SPECIALTY BUILDS — 7 New Builds (+1 existing = 8 Fun total)
  // =========================================================================
  {
    id: 'preset-fun-gunslinger-regulus',
    presetCategory: 'fun',
    presetTags: ['1芸特化', '一撃抜刀', 'レグルス', 'ドッジシティ', '非ヘッドハンター', 'ボス蒸発'],
    name: '[1芸：一撃抜刀ボス蒸発] ドッジシティ×レグルス×サクリファイス 早撃ち王',
    nameEn: '[One-Trick: Quickdraw Boss Nuke] Dodge City × Regulus × The Sacrifice',
    description:
      'ヘッドハンター弱体化に影響されない「純粋抜刀倍率」特化型！ ドッジシティ・ガンスリンガーホルスター（+1000%抜刀ダメージ）＋サクリファイス（パーフェクトグラスキャノン+30%増幅）＋ギフト（パーフェクトヴィジランス+25%）＋アキレスPulse＋レグルス爆発ヘッドショットで、事前キル不要のまま開幕1発でボスも周囲の雑魚も蒸発させる。',
    descriptionEn:
      "Immune to the Headhunter nerf! Combines Dodge City Gunslinger's Holster (+1000% draw shot), The Sacrifice (Perfect Glass Cannon +30% amp), The Gift (+25%), Achilles Pulse, and Regulus explosive headshots to nuke bosses on the very first shot with zero prior kills.",
    playstyle:
      '1. 普段は主武器を持って移動し、ドッジシティのスタックが100（30秒）溜まるのを待つ。\n2. ボスやエリート集団へアキレスPulseを当てて弱点ハイライトを付与。\n3. レグルスへ持ち替えて頭部を1発撃ち抜き、1000%抜刀＋爆発ダメージで周囲ごと一撃蒸発させる。',
    playstyleEn:
      '1. Keep your primary weapon out between rooms so Dodge City builds to 100 stacks (30s).\n2. Pop Achilles Pulse on a boss or elite pack.\n3. Draw Regulus and land one headshot to delete the target and surrounding adds in a single blast.',
    author: 'SHD One-Trick Lab',
    updatedAt: '2026-12-16',
    specializationId: 'sharpshooter',
    grenadeId: 'flashbang_grenade',
    weapons: {
      primary: wp('primary', 'sr1', 111, 'determined', HS_MMR_MODS, { stat: 'dtooc', value: 10 }, 15),
      secondary: wp('secondary', 'm870_express', 12, 'pummel', NO_MODS, { stat: 'dtooc', value: 10 }, 15),
      sidearm: wp('sidearm', 'regulus', 10, null, NO_MODS, { stat: 'dtooc', value: 10 }, 25),
    },
    gear: {
      mask: gr('mask', 'named', 'douglas', 'weapon_damage', [{ stat: 'hsd', value: 10 }, { stat: 'weapon_handling', value: 8 }], [{ stat: 'hsd', value: 10 }], { namedId: 'punch_drunk' }),
      backpack: gr('backpack', 'named', 'providence', 'weapon_damage', [{ stat: 'hsd', value: 10 }, { stat: 'chd', value: 12 }], [{ stat: 'hsd', value: 10 }], { namedId: 'the_gift', talentId: 'perfect_vigilance' }),
      chest: gr('chest', 'named', 'providence', 'weapon_damage', [{ stat: 'hsd', value: 10 }, { stat: 'chd', value: 12 }], [{ stat: 'hsd', value: 10 }], { namedId: 'the_sacrifice', talentId: 'perfect_glass_cannon' }),
      gloves: gr('gloves', 'named', 'petrov', 'weapon_damage', [{ stat: 'dta', value: 8 }, { stat: 'hsd', value: 10 }], [], { namedId: 'contractors_gloves' }),
      holster: gr('holster', 'exotic', 'dodge_city', 'weapon_damage', [{ stat: 'hsd', value: 10 }, { stat: 'weapon_handling', value: 8 }], []),
      kneepads: gr('kneepads', 'named', 'overlord', 'weapon_damage', [{ stat: 'dtooc', value: 8 }, { stat: 'hsd', value: 10 }], [], { namedId: 'foxs_prayer' }),
    },
    skills: ['achilles_pulse', 'bulwark_shield'],
    shdWatch: { ...FULL_WATCH },
  },
  {
    id: 'preset-fun-deflector-counter',
    presetCategory: 'fun',
    presetTags: ['1芸特化', '敵弾跳ね返し', 'ディフレクターシールド', 'カウンター', 'モスキート'],
    name: '[1芸：敵弾カウンター反射盾] ディフレクター×ファウンドリー×モスキート',
    nameEn: '[One-Trick: Bullet Deflector Counter] Deflector Shield × Foundry × Mosquito',
    description:
      'モスキートで敵の攻撃をすべて自分へ引き付け、ディフレクターシールドで敵の銃弾をそのまま敵の顔面へ跳ね返して倒す究極のカウンター盾ビルド！ 全防具スキルダメージ盛り＋プロトタイプ黄コア＋アーティフィサーハイヴで盾を割らせず反撃し続ける。',
    descriptionEn:
      'Draw every bullet onto yourself with Mosquito and ricochet incoming gunfire straight back into enemy faces with a Tier 6 Skill-Damage Deflector Shield, sustained by Foundry Bulwark and Artificer Hive.',
    playstyle:
      '1. ディフレクターシールドを展開し、高レート武器を持つ敵（ミニガン・SMG・AR兵）へモスキートを当てて強制タゲ取り。\n2. 敵の正面に照準を合わせるだけで銃弾が全自動で跳ね返り、敵自身の火力で自滅させる。\n3. 側面と爆発物（グレネード）だけは盾で防げないため、常に敵を正面120°以内に収めつつメメントのトロフィーを拾う。',
    playstyleEn:
      '1. Pull out Deflector Shield and tag rapid-fire enemies (Minigun/SMG/AR) with Mosquito to force aggro.\n2. Keep your reticle on enemies to ricochet their own bullets right back into them.\n3. Keep all shooters inside your frontal cone and collect Memento trophies as you advance.',
    author: 'SHD One-Trick Lab',
    updatedAt: '2026-12-12',
    specializationId: 'technician',
    grenadeId: 'emp_grenade',
    weapons: {
      primary: wp('primary', 'lexington', 21, 'in_sync', AR_CRIT_MODS, { stat: 'dtooc', value: 10 }, 15),
      secondary: wp('secondary', 'the_mop', 10, 'preservation', NO_MODS, { stat: 'dtooc', value: 10 }, 15),
      sidearm: wp('sidearm', 'mosquito', 10, null, NO_MODS, { stat: 'dtooc', value: 10 }, 20),
    },
    gear: {
      mask: gr('mask', 'gearset', 'foundry', 'skill_tier', [{ stat: 'skill_damage', value: 10 }], [{ stat: 'pfe', value: 13 }], { prototype: { enabled: true, augmentId: 'quantum', augmentLevel: 10 } }),
      backpack: gr('backpack', 'exotic', 'memento', 'weapon_damage', [], [{ stat: 'pfe', value: 13 }]),
      chest: gr('chest', 'gearset', 'foundry', 'armor', [{ stat: 'skill_damage', value: 10 }], [{ stat: 'pfe', value: 13 }]),
      gloves: gr('gloves', 'gearset', 'foundry', 'skill_tier', [{ stat: 'skill_damage', value: 10 }], [], { prototype: { enabled: true, augmentId: 'quantum', augmentLevel: 10 } }),
      holster: gr('holster', 'named', 'richter', 'skill_tier', [{ stat: 'skill_damage', value: 10 }, { stat: 'armor_regen_flat', value: 4925 }], [], { namedId: 'forge' }),
      kneepads: gr('kneepads', 'gearset', 'foundry', 'armor', [{ stat: 'skill_damage', value: 10 }], []),
    },
    skills: ['deflector_shield', 'artificer_hive'],
    shdWatch: { ...FULL_WATCH },
  },
  {
    id: 'preset-fun-infinite-grenadier',
    presetCategory: 'fun',
    presetTags: ['1芸特化', '無限グレネード', 'コレクター', 'アトマイズ', 'フェスティバルデリバリー'],
    name: '[1芸：無限グレネード爆撃魔] コレクター×フェスティバル×アトマイズ',
    nameEn: '[One-Trick: Infinite Grenadier] Collector × Festive Delivery × Atomize',
    description:
      'エキゾチックベスト「コレクター」（グレ所持+3・範囲+50%・自動補充）＋「フェスティバルデリバリー」（花火連鎖爆発）＋プロトタイプ「アトマイズ」（グレ範囲＆威力大幅強化）＋チャイナ＆グルーポ爆薬盛りで、銃をほぼ撃たずにグレネードだけで戦場を更地にする爆撃魔ビルド！',
    descriptionEn:
      'Barely fire a single bullet! Stack Collector (+3 grenades, +50% radius, auto-refill), Festive Delivery (chain-firework blasts), Prototype Atomize, and China Light + Grupo Explosive Damage to carpet-bomb rooms with grenades.',
    playstyle:
      '1. 敵集団や湧き口へライオットフォームを当てて足を止める。\n2. レフティを持った状態でフラググレネードを投げ込み、スレッジハンマー(+40%)＋コレクター範囲+50%＋フェスティバル花火連鎖で一斉爆破。\n3. 30秒ごとの自動補充＋キルドロップで無限に投げ続けられるため、カバーから安全に爆撃し続ける。',
    playstyleEn:
      '1. Root enemy spawns with Riot Foam so nobody dodges.\n2. Throw Frag Grenades while holding Lefty to chain Perfect Sledgehammer (+40%), Collector (+50% radius), and Festive Delivery fireworks.\n3. Auto-refill and ammo drops keep your grenade supply endless from safe cover.',
    author: 'SHD One-Trick Lab',
    updatedAt: '2026-12-12',
    specializationId: 'demolitionist',
    grenadeId: 'frag_grenade',
    weapons: {
      primary: wp('primary', 'lefty', 12, 'perfect_sledgehammer', NO_MODS, { stat: 'dtooc', value: 10 }, 15),
      secondary: wp('secondary', 'lexington', 21, 'sadist', AR_CRIT_MODS, { stat: 'dtooc', value: 10 }, 15),
      sidearm: wp('sidearm', 'tdi_kard_custom', 1, 'sledgehammer', NO_MODS, { stat: 'dtooc', value: 10 }, 10),
    },
    gear: {
      mask: gr('mask', 'brand', 'china_light', 'weapon_damage', [{ stat: 'status_effects', value: 10 }, { stat: 'chd', value: 12 }], [{ stat: 'chd', value: 12 }], { prototype: { enabled: true, augmentId: 'atomize', augmentLevel: 10 } }),
      backpack: gr('backpack', 'named', 'grupo', 'weapon_damage', [{ stat: 'status_effects', value: 10 }, { stat: 'chd', value: 12 }], [{ stat: 'chd', value: 12 }], { namedId: 'festive_delivery', prototype: { enabled: true, augmentId: 'atomize', augmentLevel: 10 } }),
      chest: gr('chest', 'exotic', 'collector', 'weapon_damage', [{ stat: 'chc', value: 6 }, { stat: 'chd', value: 12 }], [{ stat: 'chd', value: 12 }]),
      gloves: gr('gloves', 'brand', 'grupo', 'weapon_damage', [{ stat: 'chc', value: 6 }, { stat: 'chd', value: 12 }], [], { prototype: { enabled: true, augmentId: 'atomize', augmentLevel: 10 } }),
      holster: gr('holster', 'brand', 'golan', 'armor', [{ stat: 'status_effects', value: 10 }, { stat: 'explosive_res', value: 10 }], [], { prototype: { enabled: true, augmentId: 'atomize', augmentLevel: 10 } }),
      kneepads: gr('kneepads', 'named', 'overlord', 'weapon_damage', [{ stat: 'dtooc', value: 8 }, { stat: 'chd', value: 12 }], [], { namedId: 'foxs_prayer' }),
    },
    skills: ['riot_foam', 'reviver_hive'],
    shdWatch: { ...FULL_WATCH },
  },
  {
    id: 'preset-fun-melee-punch',
    presetCategory: 'fun',
    presetTags: ['1芸特化', '近接パンチ', 'ブラッディナックルズ', 'クローアウト', 'レディデス'],
    name: '[1芸：鉄拳近接ワンパン] ブラッディナックルズ×クローアウト×レディデス',
    nameEn: '[One-Trick: Iron Fist Melee] Bloody Knuckles × Claws Out × Lady Death',
    description:
      'レディデス（近接+500%）＋クローアウト（近接+500%）＋ブラッディナックルズ（近接+100%）の乗算パンチで敵を殴り倒す異色の近接格闘ビルド！ 盾で突撃して一撃殴れば装甲も吹き飛び、ハンターズフューリーで周囲が混乱＆アーマー回復する爽快ネタ兼実戦ビルド。',
    descriptionEn:
      "Stack absurd melee multipliers—Lady Death (+500%), Claws Out (+500%), and Bloody Knuckles (+100%)—behind a Firewall Striker Shield and Hunter's Fury to literally punch enemies off the map.",
    playstyle:
      '1. 走りながらレディデスの移動スタックを溜め、ストライカーシールドを展開して敵の懐へ突撃。\n2. 1発殴ってブラッディナックルズを起動し、近接乗算パンチ＋レディデス至近距離射撃で撃破→ハンターズフューリーで周囲混乱＆アーマー回復。\n3. 盾を構えたまま次の混乱状態の敵へ詰めて殴り続ける。',
    playstyleEn:
      "1. Sprint to build Lady Death stacks and rush into melee range with Firewall Striker Shield.\n2. Land a melee strike to proc Bloody Knuckles and smash enemies while Hunter's Fury confuses nearby adds and heals you.\n3. Chain melee punches across confused targets.",
    author: 'SHD One-Trick Lab',
    updatedAt: '2026-12-12',
    specializationId: 'firewall',
    grenadeId: 'cluster_grenade',
    weapons: {
      primary: wp('primary', 'lady_death', 21, null, NO_MODS, { stat: 'dtooc', value: 10 }, 20),
      secondary: wp('secondary', 'm870_express', 12, 'pummel', NO_MODS, { stat: 'dtooc', value: 10 }, 15),
      sidearm: wp('sidearm', 'tdi_kard_custom', 1, 'preservation', NO_MODS, { stat: 'dtooc', value: 10 }, 10),
    },
    gear: {
      mask: gr('mask', 'gearset', 'hunters_fury', 'armor', [{ stat: 'chd', value: 12 }], [{ stat: 'pfe', value: 13 }]),
      backpack: gr('backpack', 'gearset', 'hunters_fury', 'armor', [{ stat: 'chd', value: 12 }], [{ stat: 'pfe', value: 13 }]),
      chest: gr('chest', 'gearset', 'hunters_fury', 'armor', [{ stat: 'chd', value: 12 }], [{ stat: 'pfe', value: 13 }]),
      gloves: gr('gloves', 'exotic', 'bloody_knuckles', 'weapon_damage', [{ stat: 'chc', value: 6 }, { stat: 'chd', value: 12 }], []),
      holster: gr('holster', 'named', 'wyvern', 'armor', [{ stat: 'chd', value: 12 }, { stat: 'chc', value: 6 }], [], { namedId: 'claws_out' }),
      kneepads: gr('kneepads', 'gearset', 'hunters_fury', 'armor', [{ stat: 'chd', value: 12 }], []),
    },
    skills: ['striker_shield', 'reviver_hive'],
    shdWatch: { ...FULL_WATCH },
  },
  {
    id: 'preset-fun-exuro-flamethrower',
    presetCategory: 'fun',
    presetTags: ['1芸特化', '360度火炎放射', 'オルティス・エクスロ', 'ヴァイル', '炎上', '青1・黄6'],
    name: '[1芸：360°回転火炎放射] オルティス・エクスロ×ヴァイル×パイロマニア（青1・黄6）',
    nameEn: '[One-Trick: 360° Flame Turret] Ortiz: Exuro × Vile × Pyromaniac (1B / 6Y)',
    description:
      'プロトタイプ黄コア2部位(3.0)＋通常黄3部位(3.0)で丁度スキルクラス6.0に収めつつ青コア1部位で耐久を確保！ インシネレータータレットを360°全方位回転バーナーへ魔改造する「オルティス・エクスロ」4部位に、ヴァイルマスク＋ファイアウォール炎上延長＋パイロマニア(+25%)を重ねて戦場全体を火の海にする。',
    descriptionEn:
      'Exact Skill Tier 6.0 (2 Prototype Yellows 3.0 + 3 Yellows 3.0) + 1 Blue core! Turns Incinerator Turret into a 360-degree spinning flamethrower with 4pc Ortiz: Exuro, Vile mask ticks, Firewall burn duration, and Pyromaniac (+25% vs burning).',
    playstyle:
      '1. 敵の湧き口や通路の中央へ360°インシネレータータレットを投げ込み、点火した瞬間に全方位の敵を炎上拘束する。\n2. 燃え広がった敵へパイロマニアで追撃し、炎上していない遠距離の敵にはファイアスターターケミを撃ち込んで着火。\n3. タレット回収・再設置のタイミングで距離を取りつつ、ヴァイルの継続毒ダメージで削り切る。',
    playstyleEn:
      '1. Toss the 360° Incinerator Turret into choke points or spawn lanes to ignite entire waves.\n2. Melt burning targets with Pyromaniac (+25%) and ignite distant enemies with Firestarter Chem.\n3. Reposition the turret between waves while Vile ticks finish burning adds.',
    author: 'SHD One-Trick Lab',
    updatedAt: '2026-12-16',
    specializationId: 'firewall',
    grenadeId: 'cluster_grenade',
    weapons: {
      primary: wp('primary', 'pyromaniac', 21, 'perfect_ignited', AR_CRIT_MODS, { stat: 'dtooc', value: 10 }, 20),
      secondary: wp('secondary', 'scorpio', 12, null, NO_MODS, { stat: 'dtooc', value: 10 }, 15),
      sidearm: wp('sidearm', 'firestarter_sg', 12, 'in_sync', NO_MODS, { stat: 'dtooc', value: 10 }, 10),
    },
    gear: {
      mask: gr('mask', 'exotic', 'vile', 'skill_tier', [{ stat: 'status_effects', value: 10 }, { stat: 'hazard_prot', value: 10 }], [{ stat: 'skill_haste', value: 12 }]),
      backpack: gr('backpack', 'gearset', 'ortiz_exuro', 'skill_tier', [{ stat: 'status_effects', value: 10 }], [{ stat: 'skill_haste', value: 12 }], { prototype: { enabled: true, augmentId: 'trapper', augmentLevel: 10 } }),
      chest: gr('chest', 'gearset', 'ortiz_exuro', 'skill_tier', [{ stat: 'status_effects', value: 10 }], [{ stat: 'skill_haste', value: 12 }], { prototype: { enabled: true, augmentId: 'trapper', augmentLevel: 10 } }),
      gloves: gr('gloves', 'gearset', 'ortiz_exuro', 'skill_tier', [{ stat: 'status_effects', value: 10 }], []),
      holster: gr('holster', 'brand', 'electrique', 'skill_tier', [{ stat: 'status_effects', value: 10 }, { stat: 'skill_haste', value: 12 }], []),
      kneepads: gr('kneepads', 'gearset', 'ortiz_exuro', 'armor', [{ stat: 'status_effects', value: 10 }], []),
    },
    skills: ['incinerator_turret', 'firestarter'],
    shdWatch: { ...FULL_WATCH },
  },
  {
    id: 'preset-fun-nimble-runner',
    presetCategory: 'fun',
    presetTags: ['1芸特化', 'カバー疾走回復', 'ニンブルホルスター', 'レディデス', '不死身ランナー'],
    name: '[1芸：無限カバー疾走回復] ニンブルホルスター×レディデス×ストライカー',
    nameEn: '[One-Trick: Cover-Sprint Immortal] Nimble Holster × Lady Death × Striker',
    description:
      'カバー間を走るだけで1mごとにアーマー5%即回復＆移動中の被ダメも全額回収する「ニンブルホルスター」と、走るほど威力が上がる「レディデス」を合体させた超高速ラン＆ガンビルド！ 立ち止まらず戦場を駆け回るだけでHP満タン＆超火力を維持する。',
    descriptionEn:
      "Non-stop run-and-gun! Pair Nimble Holster (heals 5% armor per meter of cover-to-cover sprint + refunds damage taken) with Lady Death (stacks +75% amplified damage while moving) and 4pc Striker's for immortal speed-clears.",
    playstyle:
      '1. カバーからカバーへ連続ダッシュ移動するだけで、ニンブルホルスターの即時アーマー全回復＋レディデスの移動スタックを同時チャージ。\n2. 敵の側面へ到着したらバンシーPulseで混乱させ、レディデスの75%増幅弾幕＋ストライカーで即撃破。\n3. 被弾したら立ち止まらず次のカバーへ走るだけでHP満タン＆弾幕再装填が完了する。',
    playstyleEn:
      '1. Chain cover-to-cover sprints to simultaneously refill armor via Nimble Holster and charge Lady Death stacks.\n2. Confuse flanks with Banshee Pulse and melt targets with +75% amplified Lady Death + Striker.\n3. Never stand still—if your armor dips, immediately cover-sprint to heal back to full.',
    author: 'SHD One-Trick Lab',
    updatedAt: '2026-12-12',
    specializationId: 'gunner',
    grenadeId: 'riot_foam_grenade',
    weapons: {
      primary: wp('primary', 'lady_death', 21, null, NO_MODS, { stat: 'dtooc', value: 10 }, 20),
      secondary: wp('secondary', 'rock_n_roll', 12, 'perfectly_extra', NO_MODS, { stat: 'dtooc', value: 10 }, 15),
      sidearm: wp('sidearm', 'tdi_kard_custom', 1, 'preservation', NO_MODS, { stat: 'dtooc', value: 10 }, 10),
    },
    gear: {
      mask: gr('mask', 'gearset', 'striker', 'weapon_damage', [{ stat: 'chd', value: 12 }], [{ stat: 'chd', value: 12 }]),
      backpack: gr('backpack', 'gearset', 'striker', 'armor', [{ stat: 'chd', value: 12 }], [{ stat: 'chd', value: 12 }]),
      chest: gr('chest', 'brand', 'sokolov', 'armor', [{ stat: 'chc', value: 6 }, { stat: 'chd', value: 12 }], [{ stat: 'chd', value: 12 }], { talentId: 'obliterate' }),
      gloves: gr('gloves', 'gearset', 'striker', 'weapon_damage', [{ stat: 'chc', value: 6 }], []),
      holster: gr('holster', 'exotic', 'nimble_holster', 'weapon_damage', [{ stat: 'chc', value: 6 }, { stat: 'chd', value: 12 }], []),
      kneepads: gr('kneepads', 'gearset', 'striker', 'weapon_damage', [{ stat: 'chd', value: 12 }], []),
    },
    skills: ['crusader_shield', 'banshee_pulse'],
    shdWatch: { ...FULL_WATCH },
  },
  {
    id: 'preset-fun-ongoing-bleed',
    presetCategory: 'fun',
    presetTags: ['1芸特化', '無限出血弾', 'オンゴーイング', 'カーネイジ', '味方火力支援'],
    name: '[1芸：無限出血ホローポイント] オンゴーイング×カーネイジ×アナーキスト',
    nameEn: "[One-Trick: Infinite Bleed Ammo] Ongoing Directive × Carnage × Anarchist's",
    description:
      '状態異常の敵を倒すたびに自分と味方全員へ「出血ホローポイント弾（増幅ダメ+35%）」を無限供給し続ける変態支援DPS！ カーネイジ（パーフェクトサディスト：出血敵へ+35%）＋アナーキスト（パーフェクトウィキッド+18%）でLMG弾幕が一切止まらない。',
    descriptionEn:
      "Feeds your entire squad infinite Hollow-Point bleed ammo (+35% amplified damage with Chest) via 4pc Ongoing Directive! Paired with Carnage (Perfect Sadist +35% vs bleeding) and Anarchist's Cookbook (Perfect Wicked +18%).",
    playstyle:
      '1. 開幕にライオットフォーム（またはブルースクリーン）で敵1体へ状態異常を付与し、その敵を倒して初回ホローポイント弾を獲得。\n2. 以後はカーネイジのホローポイント弾を撃つだけで敵が常時出血するため、撃破ごとに自分と味方全員へ出血弾が無限補充される。\n3. パーフェクトサディスト(+35%)＋パーフェクトウィキッド(+18%)＋チェストホローポイント(+35%)の3重バフを維持して制圧射撃し続ける。',
    playstyleEn:
      '1. Apply any status effect with Riot Foam (or Bluescreen) and kill that target to start your Hollow-Point ammo loop.\n2. Switch to Carnage—every hit now bleeds targets, refilling Hollow-Point ammo for you and your whole squad on every kill.\n3. Keep firing to maintain Perfect Sadist (+35%), Perfect Wicked (+18%), and Chest Hollow-Point (+35%).',
    author: 'SHD One-Trick Lab',
    updatedAt: '2026-12-12',
    specializationId: 'survivalist',
    grenadeId: 'incendiary_grenade',
    weapons: {
      primary: wp('primary', 'carnage', 12, 'perfect_sadist', { optics: 'opt_chc_5', underbarrel: 'ub_chc_5', magazine: null, muzzle: 'muz_chd_5' }, { stat: 'dtooc', value: 10 }, 20, {
        enabled: true,
        augmentId: 'paradox',
        augmentLevel: 10,
      }),
      secondary: wp('secondary', 'bluescreen', 12, null, NO_MODS, { stat: 'dtooc', value: 10 }, 15),
      sidearm: wp('sidearm', 'survivalist_d50', 10, 'perfect_sadist', NO_MODS, { stat: 'dtooc', value: 10 }, 10),
    },
    gear: {
      mask: gr('mask', 'gearset', 'ongoing', 'weapon_damage', [{ stat: 'chc', value: 6 }], [{ stat: 'chd', value: 12 }]),
      backpack: gr('backpack', 'named', 'golan', 'weapon_damage', [{ stat: 'chc', value: 6 }, { stat: 'chd', value: 12 }], [{ stat: 'chd', value: 12 }], { namedId: 'anarchists_cookbook', talentId: 'perfect_wicked' }),
      chest: gr('chest', 'gearset', 'ongoing', 'weapon_damage', [{ stat: 'chc', value: 6 }], [{ stat: 'chd', value: 12 }]),
      gloves: gr('gloves', 'named', 'petrov', 'weapon_damage', [{ stat: 'dta', value: 8 }, { stat: 'chd', value: 12 }], [], { namedId: 'contractors_gloves' }),
      holster: gr('holster', 'gearset', 'ongoing', 'weapon_damage', [{ stat: 'chc', value: 6 }], []),
      kneepads: gr('kneepads', 'gearset', 'ongoing', 'weapon_damage', [{ stat: 'chc', value: 6 }], []),
    },
    skills: ['riot_foam', 'reviver_hive'],
    shdWatch: { ...FULL_WATCH },
  },

  // =========================================================================
  // Y8S4 SPEARFALL META ADDITIONS (+4 Builds -> 36 Total: 9 per category)
  // =========================================================================
  {
    id: 'preset-red-investor-crit-6r',
    presetCategory: 'red',
    presetTags: ['Y8S4', '赤6', 'インベスター', '高クリダメ', 'Striker', 'Investor'],
    name: '[Y8S4 赤6] インベスター × ストライカー × チェスカ 高クリダメDPS',
    nameEn: '[Y8S4 6R] Investor × Striker × Česká Instant High-CHD DPS',
    description:
      '装備MOD枠の代わりに3つのサブ特性を持つエキゾチックマスク「インベスター」を赤6ストライカーに組み込んだY8S4最新火力構成。チェスカでクリ率52%を確保しつつ、スタック溜め不要で開幕から高クリダメ＆武器ハンドリングを両立。',
    descriptionEn:
      'Y8S4 all-red Striker DPS leveraging the Investor exotic mask (no mod slot, 3 customizable minor attributes) and Česká Obliterate chest for 52% CHC plus huge upfront CHD and weapon handling without kill stacks.',
    playstyle:
      '1. 開幕はロックンロールでストライカースタックを一気に溜め、レキシントン（キラー）へ切替。\n2. インベスターのサブ3枠（クリ率・クリダメ・武器ハンドリング）とチェスカ（オブリテレイト）で即座に高クリ率・高クリダメ帯へ到達。\n3. バンシーパルスで強敵を足止めしつつ、遮蔽物からピークして高速殲滅する。',
    playstyleEn:
      '1. Build Striker stacks immediately with Rock n Roll, then swap to Lexington (Killer).\n2. Investor 3 minor rolls (CHC / CHD / Weapon Handling) + Česká Obliterate deliver 52% CHC and instant high-CHD burst.\n3. Disrupt rushers with Banshee Pulse and melt priority targets from cover.',
    author: 'Y8S4 Spearfall Meta',
    updatedAt: '2026-12-28',
    specializationId: 'gunner',
    grenadeId: 'foam_grenade',
    weapons: {
      primary: wp('primary', 'lexington', 21, 'killer', AR_CRIT_MODS, { stat: 'dtooc', value: 10 }, 20),
      secondary: wp('secondary', 'rock_n_roll', 12, 'perfectly_extra', NO_MODS, { stat: 'dtooc', value: 10 }, 15),
      sidearm: wp('sidearm', 'tdi_kard_custom', 10, 'in_sync', NO_MODS, { stat: 'dtooc', value: 10 }, 10),
    },
    gear: {
      mask: gr(
        'mask',
        'exotic',
        'investor',
        'weapon_damage',
        [
          { stat: 'chc', value: 6 },
          { stat: 'chd', value: 12 },
          { stat: 'weapon_handling', value: 8 },
        ],
        []
      ),
      backpack: gr('backpack', 'gearset', 'striker', 'weapon_damage', [{ stat: 'chd', value: 12 }], [{ stat: 'chd', value: 12 }]),
      chest: gr('chest', 'brand', 'ceska', 'weapon_damage', [{ stat: 'chc', value: 6 }, { stat: 'chd', value: 12 }], [{ stat: 'chd', value: 12 }], { talentId: 'obliterate' }),
      gloves: gr('gloves', 'gearset', 'striker', 'weapon_damage', [{ stat: 'chc', value: 6 }], []),
      holster: gr('holster', 'gearset', 'striker', 'weapon_damage', [{ stat: 'chd', value: 12 }], []),
      kneepads: gr('kneepads', 'gearset', 'striker', 'weapon_damage', [{ stat: 'chc', value: 6 }], []),
    },
    skills: ['banshee_pulse', 'reviver_hive'],
    shdWatch: { ...FULL_WATCH },
  },
  {
    id: 'preset-blue-investor-vampire-regen',
    presetCategory: 'blue',
    presetTags: ['Y8S4', '青6', 'インベスター', 'リジェネ', 'Vampire Tank', 'Caduceus'],
    name: '[Y8S4 不死身] インベスター × ギラ3 × パリセイド2 ヴァンパイアリジェネタンク',
    nameEn: '[Y8S4 Vampire] Investor × Gila 3pc × Palisade 2pc Infinite Regen Tank',
    description:
      'Y8S4で話題のインベスター青特化「ヴァンパイア」不死身タンク。インベスター＋ギラガード3部位＋パリセイド2部位＋クラッチ＋カドゥケウスで、常時超高速リジェネとクリティカル吸血回復を重ねて正面から撃ち合える。',
    descriptionEn:
      'Y8S4 "Vampire" all-blue regen tank built around Investor Mask, 3pc Gila Guard, 2pc Palisade, Clutch, and Caduceus—stacking massive passive armor regeneration with crit-based sustain.',
    playstyle:
      '1. ストライカーシールドとディフェンダードローンを展開し、最前線で敵のヘイトを引き受ける。\n2. カドゥケウスでクリティカルを当て続け、常時アーマー回復＋クラッチ＋パリセイドのキル時アーマー回復でHP/アーマーを維持。\n3. 緊急時はアンブレイカブルが自動発動するため、ソロ・レジェンダリーでも安定して押し切れる。',
    playstyleEn:
      '1. Deploy Striker Shield and Defender Drone to hold frontline aggro.\n2. Land continuous crits with Caduceus to stack passive armor regen, Clutch sustain, and Palisade Armor on Kill.\n3. Unbreakable provides an automatic safety net during heavy focus fire.',
    author: 'Y8S4 Spearfall Meta',
    updatedAt: '2026-12-28',
    specializationId: 'firewall',
    grenadeId: 'cluster_grenade',
    weapons: {
      primary: wp('primary', 'caduceus', 21, null, NO_MODS, { stat: 'dtooc', value: 10 }, 20),
      secondary: wp('secondary', 'rock_n_roll', 12, 'perfectly_extra', NO_MODS, { stat: 'dtooc', value: 10 }, 15),
      sidearm: wp('sidearm', 'tdi_kard_custom', 10, 'in_sync', NO_MODS, { stat: 'dtooc', value: 10 }, 10),
    },
    gear: {
      mask: gr(
        'mask',
        'exotic',
        'investor',
        'armor',
        [
          { stat: 'armor_regen_flat', value: 4925 },
          { stat: 'chc', value: 6 },
          { stat: 'chd', value: 12 },
        ],
        []
      ),
      backpack: gr('backpack', 'brand', 'palisade', 'armor', [{ stat: 'armor_regen_flat', value: 4925 }, { stat: 'chc', value: 6 }], [{ stat: 'pfe', value: 13 }], { talentId: 'clutch' }),
      chest: gr('chest', 'brand', 'gila', 'armor', [{ stat: 'armor_regen_flat', value: 4925 }, { stat: 'chc', value: 6 }], [{ stat: 'pfe', value: 13 }], { talentId: 'unbreakable' }),
      gloves: gr('gloves', 'brand', 'gila', 'armor', [{ stat: 'armor_regen_flat', value: 4925 }, { stat: 'chd', value: 12 }], []),
      holster: gr('holster', 'brand', 'gila', 'armor', [{ stat: 'armor_regen_flat', value: 4925 }, { stat: 'chd', value: 12 }], []),
      kneepads: gr('kneepads', 'brand', 'palisade', 'armor', [{ stat: 'armor_regen_flat', value: 4925 }, { stat: 'chc', value: 6 }], []),
    },
    skills: ['striker_shield', 'defender_drone'],
    shdWatch: { ...FULL_WATCH },
  },
  {
    id: 'preset-yellow-investor-efficiency-hybrid',
    presetCategory: 'yellow',
    presetTags: ['Y8S4', '黄6', 'インベスター', 'スキル効率', 'Capacitor', 'Empress'],
    name: '[Y8S4 黄6] インベスター × エンプレス3 × ハナU2 スキル効率特化ハイブリッド',
    nameEn: '[Y8S4 6Y] Investor × Empress 3pc × Hana-U 2pc Skill Efficiency Hybrid',
    description:
      'インベスターの黄コア仕様とエンプレス3部位（スキル効率+10%）を組み合わせたスキル効率特化ハイブリッド。テクニシャン（+1）＋黄コア5でスキルクラス6を無駄なく達成しつつ、膝を赤コアにしてキャパシターの銃撃火力も底上げ。',
    descriptionEn:
      'Skill Efficiency hybrid pairing Investor Mask with 3pc Empress (+10% Skill Efficiency) and Force Multiplier. Uses Technician (+1) + 5 Yellow cores for exact Skill Tier 6 while slotting 1 Red core to boost Capacitor gun damage.',
    playstyle:
      '1. アサルトタレットを高所に設置し、ストライカードローンを展開してキネティックモメンタムを最大化。\n2. キャパシターで敵を撃ち続けてスタック40＆パーフェクトコンバインドアームズ（+30%スキルダメ）を常時維持。\n3. 高いスキル効率によりダメージ・ヘイスト・持続時間・スキルHPがすべて底上げされ、ソロでも安定周回できる。',
    playstyleEn:
      '1. Place Assault Turret on high ground and launch Striker Drone to cap Kinetic Momentum.\n2. Keep firing Capacitor to maintain 40 stacks and Perfect Combined Arms (+30% Skill Damage).\n3. Stacked Skill Efficiency boosts damage, haste, duration, and skill health simultaneously.',
    author: 'Y8S4 Spearfall Meta',
    updatedAt: '2026-12-28',
    specializationId: 'technician',
    grenadeId: 'emp_grenade',
    weapons: {
      primary: wp('primary', 'capacitor', 21, null, NO_MODS, { stat: 'dta', value: 12 }, 20),
      secondary: wp('secondary', 'lexington', 21, 'in_sync', AR_CRIT_MODS, { stat: 'dtooc', value: 10 }, 15),
      sidearm: wp('sidearm', 'tdi_kard_custom', 10, 'in_sync', NO_MODS, { stat: 'dtooc', value: 10 }, 10),
    },
    gear: {
      mask: gr(
        'mask',
        'exotic',
        'investor',
        'skill_tier',
        [
          { stat: 'skill_damage', value: 10 },
          { stat: 'skill_haste', value: 12 },
          { stat: 'chc', value: 6 },
        ],
        []
      ),
      backpack: gr('backpack', 'named', 'hana_u', 'skill_tier', [{ stat: 'skill_damage', value: 10 }, { stat: 'skill_haste', value: 12 }], [{ stat: 'skill_haste', value: 12 }], { namedId: 'force_multiplier', talentId: 'perfect_combined_arms' }),
      chest: gr('chest', 'brand', 'empress', 'skill_tier', [{ stat: 'skill_damage', value: 10 }, { stat: 'skill_haste', value: 12 }], [{ stat: 'skill_haste', value: 12 }], { talentId: 'kinetic_momentum' }),
      gloves: gr('gloves', 'brand', 'empress', 'skill_tier', [{ stat: 'skill_damage', value: 10 }, { stat: 'chc', value: 6 }], []),
      holster: gr('holster', 'brand', 'empress', 'skill_tier', [{ stat: 'skill_damage', value: 10 }, { stat: 'chd', value: 12 }], []),
      kneepads: gr('kneepads', 'brand', 'hana_u', 'weapon_damage', [{ stat: 'skill_damage', value: 10 }, { stat: 'chd', value: 12 }], []),
    },
    skills: ['assault_turret', 'striker_drone'],
    shdWatch: { ...FULL_WATCH },
  },
  {
    id: 'preset-fun-sheriff-pfe-breacher',
    presetCategory: 'fun',
    presetTags: ['Y8S4', '1芸', 'シェリフ', 'PFE', 'レジェンダリーソロ', 'Sheriff'],
    name: '[1芸：Y8S4ソロ最強格] シェリフ × PFE青ストライカー 近接突撃ブリーチャー',
    nameEn: '[One-Trick: Y8S4 Solo Breacher] Sheriff Exotic SG × PFE Blue Striker',
    description:
      'Y8S4のオープンワールド・レジェンダリー（ホワイトタスク）攻略で注目されるエキゾチックSG「シェリフ」軸のPFE突撃ビルド。パリセイド2部位（PFE 24%＋キル時アーマー回復10%）＋PFE MOD×3（39%）の合計PFE 63%＆青4ストライカーでエリート群へ正面突撃してなぎ倒す。',
    descriptionEn:
      'Y8S4 Legendary Open World solo breacher built around the Sheriff exotic shotgun. Combines 2pc Palisade (+24% PFE, +10% AoK), 3× PFE mods (+39% = 63% total PFE), and 4-blue Striker to charge straight through White Tusk elites.',
    playstyle:
      '1. ストライカーシールドを構えて敵エリートへ接近し、シェリフの散弾でストライカースタックを高速チャージ。\n2. 合計PFE 63%＋青4コアの硬さとパリセイドのキル時アーマー回復10%で、正面から撃ち合いながら連戦を維持。\n3. 中距離の敵やドローンはサブのレキシントン（フラットライン）で確実に処理する。',
    playstyleEn:
      '1. Push into elites with Striker Shield raised and rapidly build Striker stacks with Sheriff shotgun pellets.\n2. Sustain through consecutive skirmishes with 63% total PFE, 4 Blue cores, and Palisade +10% Armor on Kill.\n3. Swap to Lexington (Flatline) to clear mid-range targets and drones.',
    author: 'Y8S4 Spearfall Meta',
    updatedAt: '2026-12-28',
    specializationId: 'firewall',
    grenadeId: 'cluster_grenade',
    weapons: {
      primary: wp('primary', 'sheriff', 12, null, NO_MODS, { stat: 'dtooc', value: 10 }, 20),
      secondary: wp('secondary', 'lexington', 21, 'flatline', AR_CRIT_MODS, { stat: 'dtooc', value: 10 }, 15),
      sidearm: wp('sidearm', 'tdi_kard_custom', 10, 'in_sync', NO_MODS, { stat: 'dtooc', value: 10 }, 10),
    },
    gear: {
      mask: gr('mask', 'brand', 'palisade', 'armor', [{ stat: 'chc', value: 6 }, { stat: 'chd', value: 12 }], [{ stat: 'pfe', value: 13 }]),
      backpack: gr('backpack', 'gearset', 'striker', 'armor', [{ stat: 'chc', value: 6 }], [{ stat: 'pfe', value: 13 }]),
      chest: gr('chest', 'brand', 'palisade', 'armor', [{ stat: 'chc', value: 6 }, { stat: 'chd', value: 12 }], [{ stat: 'pfe', value: 13 }], { talentId: 'obliterate' }),
      gloves: gr('gloves', 'gearset', 'striker', 'armor', [{ stat: 'chc', value: 6 }], []),
      holster: gr('holster', 'gearset', 'striker', 'weapon_damage', [{ stat: 'chc', value: 6 }], []),
      kneepads: gr('kneepads', 'gearset', 'striker', 'weapon_damage', [{ stat: 'chd', value: 12 }], []),
    },
    skills: ['striker_shield', 'reviver_hive'],
    shdWatch: { ...FULL_WATCH },
  },
];
