'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Ban,
  BookOpen,
  Bug,
  Check,
  ChevronDown,
  Clock,
  Crosshair,
  ExternalLink,
  Eye,
  FolderOpen,
  Globe,
  HelpCircle,
  LayoutGrid,
  Link2,
  MessageSquarePlus,
  Monitor,
  RotateCcw,
  Save,
  Shield,
  Sparkles,
  Swords,
  Wrench,
  X,
  Youtube,
  Zap,
} from 'lucide-react';
import { BRANDS, EXOTIC_GEARS, GEAR_SETS, GEAR_TALENTS, NAMED_GEARS } from '@/data/gear';
import { MAX_SHD_WATCH, PRESET_BUILDS, PRESET_CATEGORY_META, PRESET_CATEGORY_ORDER } from '@/data/presets';
import {
  createDefaultPrototype,
  getAugmentValue,
  getEffectiveGearCoreValue,
  PROTOTYPE_AUGMENTS,
} from '@/data/prototypes';
import { getSchematicById } from '@/data/schematics';
import { getDefaultGrenadeForSpec, GRENADES, SKILLS, SPECIALIZATIONS } from '@/data/skills';
import {
  CORE_META,
  formatStatValue,
  GEAR_SLOT_META,
  GEAR_SLOTS_ORDER,
  STAT_META,
  WEAPON_CATEGORY_META,
  WEAPON_SLOT_META,
} from '@/data/stats';
import { WEAPON_TALENTS, WEAPONS } from '@/data/weapons';
import {
  calculateBuild,
  DEFAULT_SIM_CONFIG,
  getGearDisplayName,
} from '@/lib/calculator';
import {
  APP_VERSION,
  buildGithubBugReportUrl,
  buildGithubFeatureRequestUrl,
  GOOGLE_FEEDBACK_FORM_URL,
} from '@/lib/feedback';
import {
  deleteBuildFromStorage,
  encodeBuildToParam,
  loadSavedBuilds,
  saveBuildToStorage,
} from '@/lib/share';
import { useLanguage } from '@/lib/i18n';
import {
  analyzeDetailScreenshot,
  applyDetailOverwriteToBuild,
  DetailTargetSlot,
} from '@/lib/vision/detailScreenParser';
import type { YoutubeImportResult } from '@/lib/youtubeImporter';
import type {
  SlotCandidateOption,
  SlotResolutionMeta,
  UnifiedBuildImportResult,
} from '@/types/unifiedImport';
import {
  CombatSimulationConfig,
  DivisionBuild,
  EquippedGear,
  EquippedWeapon,
  GearSlot,
  WeaponSlot,
} from '@/types/build';
import GearEditorModal from './GearEditorModal';
import {
  GearItemEmblem,
  GearSlotIcon,
  GrenadeIcon,
  PrototypeAugmentIcon,
  PrototypeEmblem,
  ShdPhoenixLogo,
  SkillIcon,
  SpecializationIcon,
  WeaponCategoryIcon,
} from './icons/DivisionIcons';
import { useIconMode } from './icons/IconAssetContext';
import PresetBrowserModal from './PresetBrowserModal';
import SavedBuildsModal from './SavedBuildsModal';
import ShdWatchModal from './ShdWatchModal';
import SpecSkillModal from './SpecSkillModal';
import StatsPanel from './StatsPanel';
import TalentAssetBuilderModal from './TalentAssetBuilderModal';
import WeaponEditorModal from './WeaponEditorModal';
import UnifiedImportModal from './UnifiedImportModal';
import UserGuideModal from './UserGuideModal';
import YoutubeImportModal from './YoutubeImportModal';
import YoutubeImportTray, { YT_DRAG_MIME, YoutubeDragPayload } from './YoutubeImportTray';

interface Props {
  initialBuild: DivisionBuild;
}

export default function BuildEditor({ initialBuild }: Props) {
  const { lang, isEn, setLang, t, pick } = useLanguage();
  const { mode: iconMode, isForcedOriginal, setMode: setIconMode } = useIconMode();
  const [build, setBuild] = useState<DivisionBuild>(initialBuild);
  const [sim, setSim] = useState<CombatSimulationConfig>(DEFAULT_SIM_CONFIG);
  const [savedBuilds, setSavedBuilds] = useState<DivisionBuild[]>([]);
  const [editingGearSlot, setEditingGearSlot] = useState<GearSlot | null>(null);
  const [editingWeaponSlot, setEditingWeaponSlot] = useState<WeaponSlot | null>(null);
  const [editingWatch, setEditingWatch] = useState(false);
  const [editingSpecSkill, setEditingSpecSkill] = useState<
    'spec' | 'skill0' | 'skill1' | 'grenade' | null
  >(null);
  const [showSavedModal, setShowSavedModal] = useState(false);
  const [showPresetBrowser, setShowPresetBrowser] = useState(false);
  const [showUnifiedModal, setShowUnifiedModal] = useState(false);
  const [showTalentBuilderModal, setShowTalentBuilderModal] = useState(false);
  const [showYoutubeModal, setShowYoutubeModal] = useState(false);
  const [showImportHelp, setShowImportHelp] = useState(false);
  const [showUserGuideModal, setShowUserGuideModal] = useState(false);
  const [isSharingUrl, setIsSharingUrl] = useState(false);
  const presetSelectRef = useRef<HTMLSelectElement | null>(null);
  const lastPresetWheelRef = useRef<number>(0);
  const activeBuildIdRef = useRef<string>(build.id);
  activeBuildIdRef.current = build.id;
  const [importSlotMeta, setImportSlotMeta] = useState<
    Partial<Record<SlotResolutionMeta['slot'], SlotResolutionMeta>>
  >({});
  const [detailUploadingSlot, setDetailUploadingSlot] = useState<DetailTargetSlot | null>(null);
  const [youtubeTrayResult, setYoutubeTrayResult] = useState<YoutubeImportResult | null>(null);
  const [trayAppliedKeys, setTrayAppliedKeys] = useState<Set<string>>(() => new Set());
  const [draggingPart, setDraggingPart] = useState<YoutubeDragPayload | null>(null);
  const [dragOverTarget, setDragOverTarget] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    setSavedBuilds(loadSavedBuilds());
  }, []);

  useEffect(() => {
    const el = presetSelectRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 2) return;
      e.preventDefault();
      const now = Date.now();
      if (now - lastPresetWheelRef.current < 120) return;
      lastPresetWheelRef.current = now;

      const curIdx = PRESET_BUILDS.findIndex((p) => p.id === activeBuildIdRef.current);
      const dir = e.deltaY > 0 ? 1 : -1;
      let nextIdx: number;
      if (curIdx === -1) {
        nextIdx = dir > 0 ? 0 : PRESET_BUILDS.length - 1;
      } else {
        nextIdx = (curIdx + dir + PRESET_BUILDS.length) % PRESET_BUILDS.length;
      }
      const nextPreset = PRESET_BUILDS[nextIdx];
      if (nextPreset) {
        setBuild(structuredClone(nextPreset));
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const handleDetailScreenshotOnSlot = (slot: DetailTargetSlot, file: File) => {
    if (!file.type.startsWith('image/')) {
      showToast(t('画像ファイル（PNG/JPG）をドロップしてください', 'Please drop an image file.'));
      return;
    }
    setDetailUploadingSlot(slot);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        if (typeof reader.result !== 'string') return;
        let savedKey: string | undefined;
        try {
          savedKey = window.localStorage.getItem('shd_division2_gemini_api_key_v1') || undefined;
        } catch {
          // Ignore storage error
        }
        const detail = await analyzeDetailScreenshot({
          imageDataUrl: reader.result,
          forcedSlot: slot,
          apiKey: savedKey,
        });
        setBuild((prev) => {
          const applied = applyDetailOverwriteToBuild(prev, detail);
          showToast(
            t(
              `詳細スクショから上書き: ${applied.summary}`,
              `Detail overwrite: ${applied.summary}`
            )
          );
          return applied.nextBuild;
        });
        setImportSlotMeta((prev) => ({
          ...prev,
          [slot]: {
            slot,
            confirmed: true,
            confidence: detail.confidence,
            source: 'detail_screen',
          },
        }));
      } catch (err) {
        showToast(
          err instanceof Error
            ? err.message
            : t('詳細スクショの解析に失敗しました', 'Detail screenshot parse failed')
        );
      } finally {
        setDetailUploadingSlot(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleApplyGearCandidate = (slot: GearSlot, cand: SlotCandidateOption) => {
    setBuild((prev) => {
      const next = structuredClone(prev);
      const cur = next.gear[slot];
      cur.rarity = cand.rarity;
      cur.itemId = cand.itemId;
      cur.namedId = cand.namedId;
      cur.customNameJa = undefined;
      cur.customNameEn = undefined;
      if (cand.rarity === 'named' && cand.namedId) {
        const nm = NAMED_GEARS.find((n) => n.id === cand.namedId);
        if (nm) {
          cur.core = { type: nm.defaultCore, value: CORE_META[nm.defaultCore].max };
          if (nm.fixedTalentId) cur.talentId = nm.fixedTalentId;
          if (nm.fixedAttribute) {
            const second =
              cur.attributes.find((a) => a.stat !== nm.fixedAttribute!.stat) ?? {
                stat: 'chd',
                value: 12,
              };
            cur.attributes = [nm.fixedAttribute, second];
          }
          if (nm.extraModSlot && cur.mods.length < 2) {
            cur.mods.push(null);
          }
        }
      } else if (cand.rarity === 'exotic') {
        const ex = EXOTIC_GEARS.find((e) => e.id === cand.itemId);
        if (ex) {
          cur.core = { type: ex.defaultCore, value: CORE_META[ex.defaultCore].max };
          cur.attributes = [...ex.fixedAttributes];
          cur.talentId = null;
          cur.prototype = undefined;
        }
      } else if (cand.rarity === 'gearset') {
        const gs = GEAR_SETS.find((g) => g.id === cand.itemId);
        if (gs) {
          cur.core = { type: gs.defaultCore, value: CORE_META[gs.defaultCore].max };
          cur.attributes = cur.attributes.slice(0, 1);
          cur.talentId = null;
        }
      } else if (cand.rarity === 'brand') {
        const br = BRANDS.find((b) => b.id === cand.itemId);
        if (br) {
          cur.core = { type: br.defaultCore, value: CORE_META[br.defaultCore].max };
        }
      }
      return next;
    });
    setImportSlotMeta((prev) => {
      const next = { ...prev };
      const curMeta = next[slot];
      if (curMeta) {
        next[slot] = { ...curMeta, candidates: undefined, conflictNote: undefined };
      }
      return next;
    });
    showToast(
      t(
        `${GEAR_SLOT_META[slot].nameJa}を「${cand.labelJa}」へ切り替えました`,
        `Switched ${GEAR_SLOT_META[slot].nameEn} to ${cand.labelEn}`
      )
    );
  };

  const calc = useMemo(() => calculateBuild(build, sim), [build, sim]);

  const spec = useMemo(
    () => SPECIALIZATIONS.find((s) => s.id === build.specializationId) || SPECIALIZATIONS[0],
    [build.specializationId]
  );

  const grenade = useMemo(() => {
    const id = build.grenadeId ?? getDefaultGrenadeForSpec(build.specializationId);
    return GRENADES.find((g) => g.id === id) || GRENADES[0];
  }, [build.grenadeId, build.specializationId]);

  const ogUrl = useMemo(() => {
    const primaryDef = WEAPONS.find((w) => w.id === build.weapons.primary.weaponId);
    const primaryWeapon =
      build.weapons.primary.customNameJa ||
      (primaryDef ? (isEn ? primaryDef.nameEn : primaryDef.nameJa) : '');
    const buildTitle = isEn && build.nameEn ? build.nameEn : build.name;
    const params = new URLSearchParams({
      name: buildTitle.slice(0, 48),
      spec: isEn ? spec.nameEn : spec.nameJa,
      weapon: primaryWeapon,
      r: String(calc.cores.red),
      b: String(calc.cores.blue),
      y: String(calc.cores.yellow),
      proto: String(calc.prototypeCount),
      armor: String(calc.totalArmor),
      chc: String(calc.effectiveChc),
      chd: String(Math.round(calc.stats.chd)),
      dps: String(calc.dps.burstDps),
      sets: [
        ...calc.activeGearSets.map((g) => `${isEn ? g.nameEn : g.nameJa}×${g.effectiveCount}`),
        ...calc.activeBrands.map((b) => `${isEn ? b.nameEn : b.nameJa}×${b.effectiveCount}`),
      ]
        .slice(0, 4)
        .join(' / '),
    });
    return `/api/og?${params.toString()}`;
  }, [isEn, build.name, build.nameEn, build.weapons.primary.weaponId, build.weapons.primary.customNameJa, spec.nameJa, spec.nameEn, calc]);

  const bugReportUrl = useMemo(() => {
    const buildTitle = isEn && build.nameEn ? build.nameEn : build.name;
    let shareUrl: string | undefined;
    if (typeof window !== 'undefined') {
      const encoded = encodeBuildToParam(build);
      if (encoded && encoded.length < 3600) {
        shareUrl = `${window.location.origin}/?b=${encoded}`;
      }
    }
    return buildGithubBugReportUrl({ buildName: buildTitle, shareUrl });
  }, [build, isEn]);

  const handleNewEmptyBuild = () => {
    const emptyWeapon = (slot: WeaponSlot): EquippedWeapon => ({
      slot,
      weaponId: '',
      core1Value: 0,
      core2Value: 0,
      attribute3: { stat: 'dtooc', value: 0 },
      talentId: null,
      mods: { optics: null, underbarrel: null, magazine: null, muzzle: null },
      expertise: 0,
    });
    const emptyGear = (slot: GearSlot): EquippedGear => ({
      slot,
      rarity: 'brand',
      itemId: '',
      core: { type: 'weapon_damage', value: 0 },
      attributes: [],
      mods: [],
      talentId: null,
      expertise: 0,
    });
    const blankBuild: DivisionBuild = {
      id: `custom-${Date.now()}`,
      name: '新規ビルド',
      nameEn: 'New Build',
      description: '',
      descriptionEn: '',
      playstyle: '',
      playstyleEn: '',
      author: build.author || 'Agent',
      updatedAt: new Date().toISOString().slice(0, 10),
      specializationId: 'gunner',
      grenadeId: 'concussion',
      weapons: {
        primary: emptyWeapon('primary'),
        secondary: emptyWeapon('secondary'),
        sidearm: emptyWeapon('sidearm'),
      },
      gear: {
        mask: emptyGear('mask'),
        backpack: emptyGear('backpack'),
        chest: emptyGear('chest'),
        gloves: emptyGear('gloves'),
        holster: emptyGear('holster'),
        kneepads: emptyGear('kneepads'),
      },
      skills: ['', ''],
      shdWatch: { ...MAX_SHD_WATCH },
    };
    setBuild(blankBuild);
    setImportSlotMeta({});
    setYoutubeTrayResult(null);
    setTrayAppliedKeys(new Set());
    showToast(
      t(
        '新規ビルド（全枠クリア）を作成しました',
        'Created a blank build (all slots cleared)'
      )
    );
  };

  const handleSave = () => {
    const idToUse = build.id.startsWith('preset-') ? `custom-${Date.now()}` : build.id;
    const toSave: DivisionBuild = { ...build, id: idToUse };
    setBuild(toSave);
    const next = saveBuildToStorage(toSave);
    setSavedBuilds(next);
    showToast(t('ビルドをブラウザに保存しました', 'Build saved to browser storage'));
  };

  const handleCopyShareUrl = async () => {
    if (isSharingUrl) return;
    setIsSharingUrl(true);
    try {
      const encoded = encodeBuildToParam(build);
      const origin = window.location.origin;
      let finalPath = `/?b=${encoded}`;
      let isShortened = encoded.startsWith('p.');

      if (!encoded.startsWith('p.')) {
        try {
          const res = await fetch('/api/share', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ param: encoded }),
            signal: AbortSignal.timeout(4000),
          });
          if (res.ok) {
            const data = (await res.json()) as { shortPath?: string | null };
            if (data.shortPath) {
              finalPath = data.shortPath;
              isShortened = true;
            }
          }
        } catch {
          // Graceful fallback to compressed `?b=z2.` URL
        }
      }

      const url = `${origin}${finalPath}`;
      window.history.replaceState(null, '', finalPath);
      try {
        await navigator.clipboard.writeText(url);
        showToast(
          isShortened
            ? t(
                `短縮共有URLをコピーしました (${url})`,
                `Short share URL copied (${url})`
              )
            : t(
                `圧縮共有URLをコピーしました (${url.length}文字)`,
                `Compressed share URL copied (${url.length} chars)`
              )
        );
      } catch {
        showToast(t('アドレスバーのURLを更新しました', 'Address bar URL updated'));
      }
    } finally {
      setIsSharingUrl(false);
    }
  };

  const handleLoadPreset = (presetId: string) => {
    const found = PRESET_BUILDS.find((p) => p.id === presetId);
    if (!found) return;
    setBuild(structuredClone(found));
    showToast(
      t(
        `プリセット「${found.name}」を読み込みました`,
        `Loaded preset "${found.nameEn || found.name}"`
      )
    );
  };

  const handleGearUpdate = (slot: GearSlot, updated: EquippedGear) => {
    setBuild((prev) => ({
      ...prev,
      gear: { ...prev.gear, [slot]: updated },
    }));
  };

  const handleWeaponUpdate = (slot: WeaponSlot, updated: EquippedWeapon) => {
    setBuild((prev) => ({
      ...prev,
      weapons: { ...prev.weapons, [slot]: updated },
    }));
  };

  // ---- YouTube Import Tray Drag & Drop Helpers ----
  const markTrayApplied = (key: string) => {
    setTrayAppliedKeys((prev) => {
      const next = new Set(prev);
      next.add(key);
      return next;
    });
  };

  const getDragPayload = (e: React.DragEvent): YoutubeDragPayload | null => {
    if (draggingPart) return draggingPart;
    try {
      const raw = e.dataTransfer.getData(YT_DRAG_MIME);
      if (raw) return JSON.parse(raw) as YoutubeDragPayload;
    } catch {
      // Ignore parse error
    }
    return null;
  };

  const canDropWeaponOnSlot = (part: YoutubeDragPayload | null, targetSlot: WeaponSlot) => {
    if (!part || part.kind !== 'weapon') return false;
    return (targetSlot === 'sidearm') === part.isPistol;
  };

  const canDropGearOnSlot = (
    part: YoutubeDragPayload | null,
    targetSlot: GearSlot
  ): 'exact' | 'adapt' | false => {
    if (!part || part.kind !== 'gear') return false;
    if (part.sourceSlot === targetSlot) return 'exact';
    if (!part.fixedSlotOnly) return 'adapt';
    return false;
  };

  const applyImportedWeapon = (
    part: Extract<YoutubeDragPayload, { kind: 'weapon' }>,
    targetSlot: WeaponSlot
  ) => {
    if ((targetSlot === 'sidearm') !== part.isPistol) {
      showToast(
        part.isPistol
          ? `「${part.labelJa}」はサイドアーム枠へドロップしてください`
          : `「${part.labelJa}」はプライマリまたはセカンダリ枠へドロップしてください`
      );
      return;
    }
    if (part.isExotic) {
      const conflictSlot = (['primary', 'secondary', 'sidearm'] as WeaponSlot[]).find((s) => {
        if (s === targetSlot) return false;
        const eq = build.weapons[s];
        if (!eq.weaponId || eq.customNameJa) return false;
        return WEAPONS.find((w) => w.id === eq.weaponId)?.rarity === 'exotic';
      });
      if (conflictSlot) {
        const conflictDef = WEAPONS.find((w) => w.id === build.weapons[conflictSlot].weaponId);
        showToast(
          `エキゾチック武器は最大1つまでです（${WEAPON_SLOT_META[conflictSlot].nameJa}の「${conflictDef?.nameJa ?? 'エキゾチック'}」を先に変更してください）`
        );
        return;
      }
    }
    const nextWeapon: EquippedWeapon = {
      ...structuredClone(part.weapon),
      slot: targetSlot,
    };
    handleWeaponUpdate(targetSlot, nextWeapon);
    markTrayApplied(`weapon:${part.sourceSlot}`);
    showToast(`「${part.labelJa}」を${WEAPON_SLOT_META[targetSlot].nameJa}に組み込みました`);
  };

  const applyImportedGear = (
    part: Extract<YoutubeDragPayload, { kind: 'gear' }>,
    targetSlot: GearSlot
  ) => {
    if (part.fixedSlotOnly && part.sourceSlot !== targetSlot) {
      showToast(
        `「${part.labelJa}」は${GEAR_SLOT_META[part.sourceSlot].nameJa}専用装備です`
      );
      return;
    }
    if (part.isExotic) {
      const conflictSlot = GEAR_SLOTS_ORDER.find(
        (s) => s !== targetSlot && build.gear[s].rarity === 'exotic'
      );
      if (conflictSlot) {
        showToast(
          `エキゾチック防具は最大1つまでです（${GEAR_SLOT_META[conflictSlot].nameJa}の「${getGearDisplayName(build.gear[conflictSlot]).nameJa}」を先に変更してください）`
        );
        return;
      }
    }

    const cloned = structuredClone(part.gear);
    const targetMeta = GEAR_SLOT_META[targetSlot];
    const adapted: EquippedGear = {
      ...cloned,
      slot: targetSlot,
      mods: targetMeta.hasModSlot
        ? cloned.mods.length > 0
          ? cloned.mods
          : [null]
        : [],
      talentId:
        targetMeta.hasTalent && cloned.rarity !== 'gearset' && cloned.rarity !== 'exotic'
          ? part.sourceSlot === targetSlot
            ? cloned.talentId
            : null
          : null,
      customTalentNameJa: part.sourceSlot === targetSlot ? cloned.customTalentNameJa : undefined,
    };
    handleGearUpdate(targetSlot, adapted);
    markTrayApplied(`gear:${part.sourceSlot}`);
    showToast(`「${part.labelJa}」を${targetMeta.nameJa}に組み込みました`);
  };

  const applyImportedSpec = (part: Extract<YoutubeDragPayload, { kind: 'spec' }>) => {
    setBuild((prev) => ({
      ...prev,
      specializationId: part.specId,
      grenadeId: getDefaultGrenadeForSpec(part.specId),
    }));
    markTrayApplied(`spec:${part.specId}`);
    showToast(`スペシャリゼーションを「${part.labelJa}」に組み込みました`);
  };

  const applyImportedGrenade = (part: Extract<YoutubeDragPayload, { kind: 'grenade' }>) => {
    const chosen = GRENADES.find((g) => g.id === part.grenadeId);
    setBuild((prev) => ({
      ...prev,
      grenadeId: part.grenadeId,
      specializationId: chosen?.specId ? chosen.specId : prev.specializationId,
    }));
    markTrayApplied(`grenade:${part.grenadeId}`);
    showToast(`グレネードを「${part.labelJa}」に組み込みました`);
  };

  const applyImportedSkill = (
    part: Extract<YoutubeDragPayload, { kind: 'skill' }>,
    targetIdx: 0 | 1
  ) => {
    const otherIdx: 0 | 1 = targetIdx === 0 ? 1 : 0;
    const chosenSkill = SKILLS.find((s) => s.id === part.skillId);
    setBuild((prev) => {
      const nextSkills: [string, string] = [...prev.skills] as [string, string];
      if (prev.skills[otherIdx] === part.skillId) {
        nextSkills[otherIdx] = prev.skills[targetIdx];
      }
      nextSkills[targetIdx] = part.skillId;
      if (chosenSkill?.specId && chosenSkill.specId !== prev.specializationId) {
        return {
          ...prev,
          skills: nextSkills,
          specializationId: chosenSkill.specId,
          grenadeId: getDefaultGrenadeForSpec(chosenSkill.specId),
        };
      }
      return { ...prev, skills: nextSkills };
    });
    markTrayApplied(`skill:${part.sourceIndex}:${part.skillId}`);
    showToast(`「${part.labelJa}」をスキル ${targetIdx + 1} に組み込みました`);
  };

  const handleQuickApplyTrayPart = (part: YoutubeDragPayload) => {
    if (part.kind === 'weapon') applyImportedWeapon(part, part.sourceSlot);
    else if (part.kind === 'gear') applyImportedGear(part, part.sourceSlot);
    else if (part.kind === 'spec') applyImportedSpec(part);
    else if (part.kind === 'grenade') applyImportedGrenade(part);
    else if (part.kind === 'skill') applyImportedSkill(part, part.sourceIndex);
  };

  const handleToggleAllPrototype = () => {
    const anyEnabled = GEAR_SLOTS_ORDER.some(
      (s) => build.gear[s].rarity !== 'exotic' && build.gear[s].prototype?.enabled
    );
    setBuild((prev) => {
      const nextGear = { ...prev.gear };
      for (const slot of GEAR_SLOTS_ORDER) {
        const g = prev.gear[slot];
        if (g.rarity === 'exotic') continue;
        nextGear[slot] = {
          ...g,
          prototype: anyEnabled
            ? { ...(g.prototype ?? createDefaultPrototype('echo', 10)), enabled: false }
            : { ...(g.prototype ?? createDefaultPrototype('echo', 10)), enabled: true },
        };
      }
      return { ...prev, gear: nextGear };
    });
    showToast(
      anyEnabled
        ? t('防具のプロトタイプ化を一括解除しました', 'Disabled Prototype on all gear')
        : t('非エキゾチック防具を一括プロトタイプ化しました', 'Enabled Prototype on all non-Exotic gear')
    );
  };

  const totalWatchPts = Object.values(build.shdWatch).reduce((s, v) => s + v, 0);

  return (
    <div className="min-h-screen overflow-x-hidden pb-14">
      {/* Toast */}
      {toast && (
        <div className="fixed right-5 bottom-5 z-50 flex items-center gap-2 rounded-lg border border-[#ff6b00]/70 bg-[#131822]/95 px-4 py-2.5 text-xs font-bold text-white shadow-2xl">
          <Check className="h-4 w-4 text-[#ff6b00]" />
          {toast}
        </div>
      )}

      {/* Top Tactical Header (Layout A: Slim 1-Row Sticky Navbar) */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#0a0d13]/94 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-4">
          {/* Left: Compact Brand Logo & Title */}
          <div className="flex shrink-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#ff6b00]/70 bg-[#ff6b00]/15 shadow-[0_0_14px_rgba(255,107,0,0.28)]">
              <ShdPhoenixLogo className="h-5 w-5 text-[#ff8c2a]" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-tactical whitespace-nowrap text-sm font-black tracking-[0.16em] text-white uppercase">
                SHD BUILD LAB
              </span>
              <span className="font-tactical hidden whitespace-nowrap text-[10px] font-bold tracking-[0.14em] text-slate-400 uppercase 2xl:inline">
                THE DIVISION 2
              </span>
            </div>
          </div>

          {/* Right: Single-Row Action Bar */}
          <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setShowPresetBrowser(true)}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-purple-500/50 bg-purple-500/15 px-2.5 py-1.5 text-xs font-bold text-purple-200 transition hover:border-purple-400 hover:bg-purple-500/25 hover:text-white"
            >
              <LayoutGrid className="h-3.5 w-3.5 shrink-0 text-purple-300" />
              <span>{t(`テンプレ集 (${PRESET_BUILDS.length})`, `Templates (${PRESET_BUILDS.length})`)}</span>
            </button>

            {/* Import Dropdown Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowImportHelp((v) => !v)}
                aria-expanded={showImportHelp}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#ff6b00]/60 bg-[#ff6b00]/15 px-2.5 py-1.5 text-xs font-bold text-orange-200 transition hover:border-[#ff6b00] hover:bg-[#ff6b00]/25 hover:text-white"
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#ff6b00]" />
                <span>{t('取り込み', 'Import')}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 shrink-0 transition-transform ${
                    showImportHelp ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {showImportHelp && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShowImportHelp(false)}
                    aria-hidden="true"
                  />
                  <div className="absolute top-full right-0 z-50 mt-2 w-[310px] max-w-[92vw] rounded-xl border border-slate-700/90 bg-slate-950/98 p-2 text-left shadow-2xl ring-1 ring-[#ff6b00]/25 backdrop-blur-md">
                    <div className="space-y-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setShowImportHelp(false);
                          setShowUnifiedModal(true);
                        }}
                        className="flex w-full items-start gap-2.5 rounded-lg border border-[#ff6b00]/30 bg-[#ff6b00]/10 p-2.5 text-left transition hover:border-[#ff6b00] hover:bg-[#ff6b00]/20"
                      >
                        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#ff6b00]" />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-orange-200">
                            {t('総合取り込み（一括反映・推奨）', 'Unified Import (Full Build)')}
                          </div>
                          <div className="mt-0.5 text-[10.5px] leading-snug text-slate-400">
                            {t(
                              'スクショ・YouTube・テキスト・音声から一括解析',
                              'Parse screenshots, YouTube, text, or voice'
                            )}
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setShowImportHelp(false);
                          setShowYoutubeModal(true);
                        }}
                        className="flex w-full items-start gap-2.5 rounded-lg border border-red-500/30 bg-red-500/10 p-2.5 text-left transition hover:border-red-400 hover:bg-red-500/20"
                      >
                        <Youtube className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-red-200">
                            {t('YouTubeトレイ（個別D&D）', 'YouTube Tray (Pick Parts)')}
                          </div>
                          <div className="mt-0.5 text-[10.5px] leading-snug text-slate-400">
                            {t(
                              '欲しい武器・防具だけドラッグ＆ドロップで追加',
                              'Drag & drop only selected gear/weapons'
                            )}
                          </div>
                        </div>
                      </button>

                      {iconMode === 'local' && (
                        <button
                          type="button"
                          onClick={() => {
                            setShowImportHelp(false);
                            setShowTalentBuilderModal(true);
                          }}
                          className="flex w-full items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5 text-left transition hover:border-amber-400 hover:bg-amber-500/20"
                        >
                          <Wrench className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-amber-200">
                              {t('タレントPNG作成（ローカル用）', 'Talent PNG Builder (Local)')}
                            </div>
                            <div className="mt-0.5 text-[10.5px] leading-snug text-slate-400">
                              {t(
                                'スクショから透過PNG切り抜き＆即時学習',
                                'Crop & train transparent talent icons'
                              )}
                            </div>
                          </div>
                        </button>
                      )}

                      <div className="border-t border-slate-800 pt-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setShowImportHelp(false);
                            setShowUserGuideModal(true);
                          }}
                          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 py-1.5 text-[11px] font-bold text-cyan-200 transition hover:bg-cyan-500/20 hover:text-white"
                        >
                          <HelpCircle className="h-3.5 w-3.5 shrink-0" />
                          <span>{t('Q&A・使い分けガイドを開く', 'Open Q&A & Guide')}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            <button
              onClick={() => setShowSavedModal(true)}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-900/90 px-2.5 py-1.5 text-xs font-bold text-slate-200 transition hover:border-slate-500 hover:text-white"
            >
              <FolderOpen className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span>{t(`保存一覧 (${savedBuilds.length})`, `Saved (${savedBuilds.length})`)}</span>
            </button>

            <button
              onClick={handleSave}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-900/90 px-2.5 py-1.5 text-xs font-bold text-slate-200 transition hover:border-[#ff6b00] hover:text-white"
            >
              <Save className="h-3.5 w-3.5 shrink-0 text-[#ff6b00]" />
              <span>{t('保存', 'Save')}</span>
            </button>

            <button
              onClick={handleCopyShareUrl}
              disabled={isSharingUrl}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#ff6b00] px-3 py-1.5 text-xs font-bold text-white shadow-[0_0_16px_rgba(255,107,0,0.28)] transition hover:bg-[#ff8528] disabled:cursor-wait disabled:opacity-70"
            >
              <Link2 className="h-3.5 w-3.5 shrink-0" />
              <span>{isSharingUrl ? t('発行中...', 'Creating...') : t('URL共有', 'Share URL')}</span>
            </button>

            <span className="hidden h-4 w-px bg-slate-800 sm:inline-block" aria-hidden="true" />

            {!isForcedOriginal && (
              <div
                className="inline-flex shrink-0 flex-nowrap items-center whitespace-nowrap rounded-md border border-slate-700/90 bg-slate-900/95 p-0.5 text-[11px] font-bold"
                role="group"
                aria-label={t('表示モード切替', 'Edition Preview Switcher')}
                title={t(
                  'ローカル用（ゲーム内アイコン）とWeb公開用（オリジナルSVGアイコン）をプレビュー切替',
                  'Switch between Local (in-game icons) and Web Public Preview (original SVG icons)'
                )}
              >
                <button
                  type="button"
                  onClick={() => {
                    setIconMode('local');
                    showToast(
                      t(
                        'ローカル用表示（ゲーム内アイコン）に切り替えました',
                        'Switched to Local Mode (In-Game Icons)'
                      )
                    );
                  }}
                  className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded px-2 py-0.5 transition ${
                    iconMode === 'local'
                      ? 'bg-emerald-600 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Monitor className="h-3 w-3 shrink-0" />
                  <span>{t('ローカル', 'Local')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIconMode('original');
                    showToast(
                      t(
                        'Web公開用プレビュー（100%オリジナルSVG）に切り替えました',
                        'Switched to Web Public Preview (100% Original SVGs)'
                      )
                    );
                  }}
                  className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded px-2 py-0.5 transition ${
                    iconMode === 'original'
                      ? 'bg-sky-600 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Eye className="h-3 w-3 shrink-0" />
                  <span>{t('Web公開', 'Web')}</span>
                </button>
              </div>
            )}

            {/* Language Switcher (JA / EN) */}
            <div
              className="inline-flex shrink-0 flex-nowrap items-center whitespace-nowrap rounded-md border border-slate-700 bg-slate-900/90 p-0.5 text-[11px] font-bold"
              role="group"
              aria-label="Language Switcher"
            >
              <Globe className="mx-1 h-3 w-3 shrink-0 text-slate-400" />
              <button
                type="button"
                onClick={() => setLang('ja')}
                className={`shrink-0 whitespace-nowrap rounded px-1.5 py-0.5 transition ${
                  lang === 'ja' ? 'bg-[#ff6b00] text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                日本語
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`shrink-0 whitespace-nowrap rounded px-1.5 py-0.5 transition ${
                  lang === 'en' ? 'bg-[#ff6b00] text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                EN
              </button>
            </div>

            {/* Q&A Help & Guide Button */}
            <button
              type="button"
              onClick={() => setShowUserGuideModal(true)}
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md border border-cyan-500/45 bg-cyan-500/12 px-2.5 py-1.5 text-[11px] font-bold text-cyan-200 transition hover:border-cyan-400 hover:bg-cyan-500/20 hover:text-white"
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
              <span>{t('Q&A ヘルプ', 'Q&A Help')}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-[1440px] space-y-4 px-4 pt-4">
        {/* Dedicated Full-Width Build Title & Quick Preset Bar */}
        <section className="shd-panel flex flex-col gap-2.5 rounded-xl px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
            <input
              type="text"
              value={isEn && build.nameEn ? build.nameEn : build.name}
              onChange={(e) =>
                setBuild((prev) =>
                  isEn
                    ? { ...prev, nameEn: e.target.value, name: e.target.value }
                    : { ...prev, name: e.target.value }
                )
              }
              aria-label={t('ビルド名', 'Build Name')}
              placeholder={t('ビルド名を入力...', 'Enter build name...')}
              className="min-w-[200px] flex-1 bg-transparent text-base font-black tracking-tight text-white placeholder-slate-500 focus:border-b focus:border-[#ff6b00] focus:outline-none sm:text-lg"
            />
            {calc.prototypeCount > 0 && (
              <span
                title={t(
                  `このビルドはプロトタイプ装備を${calc.prototypeCount}箇所採用しています`,
                  `This build uses ${calc.prototypeCount} Prototype item(s)`
                )}
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-fuchsia-400/70 bg-fuchsia-500/20 px-2.5 py-0.5 text-[10.5px] font-bold text-fuchsia-200 shadow-[0_0_10px_rgba(217,70,239,0.28)]"
              >
                <PrototypeEmblem className="h-3 w-3 shrink-0 text-fuchsia-300" />
                <span>{t(`プロト採用 ×${calc.prototypeCount}`, `PROTO ×${calc.prototypeCount}`)}</span>
              </span>
            )}
            {!isForcedOriginal && iconMode === 'original' && (
              <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-sky-500/40 bg-sky-500/15 px-2.5 py-0.5 text-[10px] font-bold text-sky-200">
                <Eye className="h-3 w-3 shrink-0 text-sky-400" />
                <span>{t('Web公開プレビュー中', 'Web Preview')}</span>
              </span>
            )}
          </div>

          <div className="flex w-full shrink-0 flex-wrap items-center gap-2 lg:w-auto">
            <button
              type="button"
              onClick={handleNewEmptyBuild}
              title={t(
                '武器・防具・スキル・メモをすべてクリアしてゼロからビルドを作成',
                'Clear all weapons, gear, skills, and notes to start from scratch'
              )}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-900/90 px-2.5 py-1.5 text-xs font-bold text-slate-300 transition hover:border-rose-400/70 hover:bg-rose-500/10 hover:text-rose-200"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" />
              <span>{t('新規（全クリア）', 'New (Clear All)')}</span>
            </button>

            <div className="relative min-w-0 flex-1 lg:w-[320px] lg:flex-initial">
              <select
                ref={presetSelectRef}
                value={PRESET_BUILDS.some((p) => p.id === build.id) ? build.id : ''}
                onChange={(e) => {
                  if (e.target.value) handleLoadPreset(e.target.value);
                }}
                title={t(
                  'マウスホイールでプリセットを順番に切り替えできます',
                  'Scroll mouse wheel to cycle through presets'
                )}
                aria-label={t('プリセットビルドを選択', 'Select Meta Preset')}
                className="w-full appearance-none truncate rounded-lg border border-slate-700 bg-slate-900/90 py-1.5 pr-8 pl-3 text-xs font-bold text-slate-200 hover:border-[#ff6b00] focus:border-[#ff6b00] focus:outline-none"
              >
                <option value="">
                  {t(`プリセット切替 (全${PRESET_BUILDS.length}件)...`, `Switch Template (${PRESET_BUILDS.length})...`)}
                </option>
                {PRESET_CATEGORY_ORDER.map((cat) => {
                  const meta = PRESET_CATEGORY_META[cat];
                  const items = PRESET_BUILDS.filter((p) => (p.presetCategory ?? 'red') === cat);
                  return (
                    <optgroup key={cat} label={pick(meta.name, meta.nameEn)}>
                      {items.map((p) => {
                        const protoCount =
                          Object.values(p.gear).filter((g) => g.rarity !== 'exotic' && g.prototype?.enabled).length +
                          Object.values(p.weapons).filter((w) => w.prototype?.enabled).length;
                        const label = pick(p.name, p.nameEn);
                        return (
                          <option key={p.id} value={p.id}>
                            {protoCount > 0 ? `[PROTO ×${protoCount}] ${label}` : label}
                          </option>
                        );
                      })}
                    </optgroup>
                  );
                })}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            </div>
          </div>
        </section>

        {/* Core Telemetry Summary Bar */}
        <section className="shd-panel grid grid-cols-2 gap-3 rounded-xl p-3.5 sm:grid-cols-3 lg:grid-cols-6">
          {/* Core Distribution */}
          <div className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-slate-950/60 px-3 py-2">
            <div>
              <div className="font-tactical text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                CORE SPLIT
              </div>
              <div className="font-mono-num mt-0.5 flex items-center gap-2 text-sm font-bold">
                <span className="flex items-center gap-0.5 text-red-400">
                  <Crosshair className="h-3.5 w-3.5" />
                  {calc.cores.red}
                </span>
                <span className="flex items-center gap-0.5 text-sky-400">
                  <Shield className="h-3.5 w-3.5" />
                  {calc.cores.blue}
                </span>
                <span
                  className="flex items-center gap-0.5 text-amber-400"
                  title={`実効スキルクラス ${calc.cores.skillTier}（合計値 ${calc.cores.rawSkillTier}）`}
                >
                  <Zap className="h-3.5 w-3.5" />
                  {calc.cores.skillTier}
                  {calc.cores.rawSkillTier !== calc.cores.skillTier && (
                    <span className="text-[10px] font-normal text-fuchsia-300/90">
                      ({calc.cores.rawSkillTier})
                    </span>
                  )}
                </span>
              </div>
            </div>
            <div className="text-right text-[10px] text-slate-400">
              {t('盾Tier', 'Shield')}
              <div className="font-mono-num text-xs font-bold text-sky-300">
                T{calc.cores.shieldTier}
              </div>
            </div>
          </div>

          {/* Armor */}
          <div className="rounded-lg border border-slate-800/80 bg-slate-950/60 px-3 py-2">
            <div className="font-tactical text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              TOTAL ARMOR
            </div>
            <div className="font-mono-num mt-0.5 text-sm font-bold text-sky-300">
              {(calc.totalArmor / 1_000_000).toFixed(2)}M
            </div>
            <div className="font-mono-num text-[10px] text-slate-500">
              {calc.totalArmor.toLocaleString()}
            </div>
          </div>

          {/* CHC / CHD */}
          <div className="rounded-lg border border-slate-800/80 bg-slate-950/60 px-3 py-2">
            <div className="font-tactical text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              CHC / CHD
            </div>
            <div className="font-mono-num mt-0.5 text-sm font-bold text-white">
              <span className={calc.chcOvercap > 0 ? 'text-amber-400' : 'text-red-400'}>
                {calc.effectiveChc}%
              </span>{' '}
              <span className="text-slate-600">/</span>{' '}
              <span className="text-amber-300">{Math.round(calc.stats.chd)}%</span>
            </div>
            <div className="text-[10px] text-slate-500">
              HSD {Math.round(calc.stats.hsd)}%
            </div>
          </div>

          {/* Burst DPS */}
          <div className="rounded-lg border border-[#ff6b00]/30 bg-[#ff6b00]/8 px-3 py-2">
            <div className="font-tactical text-[10px] font-bold tracking-wider text-[#ff8c2a] uppercase">
              {t('BURST DPS (実戦試算)', 'BURST DPS (SIM)')}
            </div>
            <div className="font-mono-num mt-0.5 text-sm font-bold text-[#ff8c2a]">
              {(calc.dps.burstDps / 1_000_000).toFixed(2)}M /s
            </div>
            <div className="font-mono-num text-[10px] text-slate-400">
              {t(`平均 ${calc.dps.averageShot.toLocaleString()} /発`, `Avg ${calc.dps.averageShot.toLocaleString()} /shot`)}
            </div>
          </div>

          {/* Sustained DPS */}
          <div className="rounded-lg border border-slate-800/80 bg-slate-950/60 px-3 py-2">
            <div className="font-tactical text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              SUSTAINED DPS
            </div>
            <div className="font-mono-num mt-0.5 text-sm font-bold text-white">
              {(calc.dps.sustainedDps / 1_000_000).toFixed(2)}M /s
            </div>
            <div className="font-mono-num text-[10px] text-slate-500">
              {calc.dps.effectiveRpm} RPM / {calc.dps.effectiveMag}
              {t('発', ' rds')}
            </div>
          </div>

          {/* SHD Watch Quick Button */}
          <button
            onClick={() => setEditingWatch(true)}
            className="flex items-center justify-between rounded-lg border border-slate-700/80 bg-slate-900/70 px-3 py-2 text-left transition hover:border-[#ff6b00]"
          >
            <div>
              <div className="font-tactical text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                SHD WATCH
              </div>
              <div className="font-mono-num mt-0.5 text-sm font-bold text-[#ff8c2a]">
                {totalWatchPts === 800 ? 'SHD 1000 MAX' : `${totalWatchPts} / 800`}
              </div>
              <div className="text-[10px] text-slate-500">
                {t('クリックで調整', 'Click to adjust')}
              </div>
            </div>
            <Clock className="h-5 w-5 text-[#ff6b00]" />
          </button>
        </section>

        {/* Main 12-Col Workspace */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          {/* Left 8 Cols: Equipment Loadout */}
          <div className="space-y-5 xl:col-span-8">
            {/* YouTube Import Drag & Drop Tray (when active) */}
            {youtubeTrayResult && (
              <YoutubeImportTray
                result={youtubeTrayResult}
                appliedKeys={trayAppliedKeys}
                onDragStartPart={(payload) => setDraggingPart(payload)}
                onDragEndPart={() => {
                  setDraggingPart(null);
                  setDragOverTarget(null);
                }}
                onQuickApplyPart={handleQuickApplyTrayPart}
                onApplyAll={() => {
                  setBuild(structuredClone(youtubeTrayResult.build));
                  setYoutubeTrayResult(null);
                  setTrayAppliedKeys(new Set());
                  showToast(`「${youtubeTrayResult.build.name}」の全パーツを一括反映しました`);
                }}
                onClose={() => {
                  setYoutubeTrayResult(null);
                  setDraggingPart(null);
                  setDragOverTarget(null);
                }}
              />
            )}

            {/* Row 1: Specialization, Grenade & 2 Skills */}
            <section className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {/* Specialization Card */}
              {(() => {
                const isSpecDropValid = draggingPart?.kind === 'spec';
                const isSpecOver = dragOverTarget === 'spec';
                return (
                  <button
                    onClick={() => setEditingSpecSkill('spec')}
                    onDragOver={(e) => {
                      if (draggingPart?.kind === 'spec') {
                        e.preventDefault();
                        e.dataTransfer.dropEffect = 'copy';
                        setDragOverTarget('spec');
                      }
                    }}
                    onDragLeave={() => {
                      if (dragOverTarget === 'spec') setDragOverTarget(null);
                    }}
                    onDrop={(e) => {
                      const part = getDragPayload(e);
                      setDragOverTarget(null);
                      setDraggingPart(null);
                      if (part?.kind === 'spec') {
                        e.preventDefault();
                        applyImportedSpec(part);
                      }
                    }}
                    className={`shd-panel-interactive flex min-h-[164px] flex-col justify-start rounded-xl p-4 text-left transition ${
                      isSpecOver
                        ? 'border-cyan-400 bg-cyan-500/15 ring-2 ring-cyan-400'
                        : isSpecDropValid
                        ? 'border-[#ff6b00] ring-2 ring-[#ff6b00]/70'
                        : draggingPart
                        ? 'opacity-50'
                        : ''
                    }`}
                  >
                <div className="flex items-start gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[#ff6b00]/45 bg-[#ff6b00]/12 text-[#ff8c2a]">
                    <SpecializationIcon specId={spec.id} className="h-7 w-7" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-tactical text-[10px] font-bold tracking-widest text-[#ff6b00] uppercase">
                        SPECIALIZATION
                      </span>
                      <Wrench className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                    </div>
                    <div className="mt-0.5 break-words text-base font-bold leading-snug text-white">
                      {pick(spec.nameJa, spec.nameEn)}
                    </div>
                    <div className="font-tactical break-words text-xs text-slate-400">
                      {isEn ? spec.nameJa : spec.nameEn} •{' '}
                      {pick(spec.signatureWeaponJa, spec.signatureWeaponEn)}
                    </div>
                  </div>
                </div>
                <div className="mt-3 space-y-2">
                  <div className="flex flex-wrap gap-1">
                    {spec.passiveBonuses.map((pb, idx) => (
                      <span
                        key={idx}
                        className="rounded bg-[#ff6b00]/15 px-1.5 py-0.5 text-[10px] font-semibold text-orange-200"
                      >
                        {pick(STAT_META[pb.stat].nameJa, STAT_META[pb.stat].nameEn)} +
                        {formatStatValue(pb.stat, pb.value)}
                      </span>
                    ))}
                  </div>
                  <ul className="space-y-0.5 text-[11px] leading-relaxed text-slate-300">
                    {(isEn && spec.perksEn ? spec.perksEn : spec.perksJa).map((perk, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#ff6b00]" />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </button>
                );
              })()}

              {/* Grenade Card */}
              {(() => {
                const grenadeReqSpec = grenade.specId
                  ? SPECIALIZATIONS.find((s) => s.id === grenade.specId)
                  : undefined;
                const grenadeSpecMatched =
                  !grenade.specId || grenade.specId === build.specializationId;
                const isGrenadeDropValid = draggingPart?.kind === 'grenade';
                const isGrenadeOver = dragOverTarget === 'grenade';
                return (
                  <button
                    onClick={() => setEditingSpecSkill('grenade')}
                    onDragOver={(e) => {
                      if (draggingPart?.kind === 'grenade') {
                        e.preventDefault();
                        e.dataTransfer.dropEffect = 'copy';
                        setDragOverTarget('grenade');
                      }
                    }}
                    onDragLeave={() => {
                      if (dragOverTarget === 'grenade') setDragOverTarget(null);
                    }}
                    onDrop={(e) => {
                      const part = getDragPayload(e);
                      setDragOverTarget(null);
                      setDraggingPart(null);
                      if (part?.kind === 'grenade') {
                        e.preventDefault();
                        applyImportedGrenade(part);
                      }
                    }}
                    className={`shd-panel-interactive flex min-h-[164px] flex-col justify-start rounded-xl p-4 text-left transition ${
                      isGrenadeOver
                        ? 'border-cyan-400 bg-cyan-500/15 ring-2 ring-cyan-400'
                        : isGrenadeDropValid
                        ? 'border-[#ff6b00] ring-2 ring-[#ff6b00]/70'
                        : draggingPart
                        ? 'opacity-50'
                        : ''
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-orange-500/40 bg-orange-500/12 text-orange-300">
                        <GrenadeIcon grenadeId={grenade.id} className="h-6 w-6" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="font-tactical text-[10px] font-bold tracking-widest text-orange-400 uppercase">
                            GRENADE
                          </span>
                          <div className="flex flex-wrap items-center gap-1">
                            <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">
                              {pick(grenade.effectJa, grenade.effectEn)}
                            </span>
                            {grenadeReqSpec ? (
                              <span
                                className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                  grenadeSpecMatched
                                    ? 'bg-emerald-500/20 text-emerald-300'
                                    : 'bg-slate-800 text-slate-400'
                                }`}
                              >
                                {t(`${grenadeReqSpec.nameJa}専用`, `${grenadeReqSpec.nameEn} Only`)}
                              </span>
                            ) : (
                              <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-slate-300">
                                {t('全特化共通', 'All Specs')}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="mt-0.5 break-words text-base font-bold leading-snug text-white">
                          {pick(grenade.nameJa, grenade.nameEn)}
                        </div>
                        <div className="font-tactical break-words text-xs text-slate-400">
                          {isEn ? grenade.nameJa : grenade.nameEn}
                        </div>
                      </div>
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-slate-300">
                      {pick(grenade.summaryJa, grenade.summaryEn)}
                    </p>
                  </button>
                );
              })()}

              {/* Skill 1 & Skill 2 */}
              {([0, 1] as const).map((idx) => {
                const rawSkillId = build.skills[idx];
                const skill = rawSkillId ? SKILLS.find((s) => s.id === rawSkillId) : undefined;
                const skillTargetKey = `skill:${idx}`;
                const isSkillDropValid = draggingPart?.kind === 'skill';
                const isSkillOver = dragOverTarget === skillTargetKey;
                const skillDropCls = isSkillOver
                  ? 'border-cyan-400 bg-cyan-500/15 ring-2 ring-cyan-400'
                  : isSkillDropValid
                  ? 'border-[#ff6b00] ring-2 ring-[#ff6b00]/70'
                  : draggingPart
                  ? 'opacity-50'
                  : '';
                const handleSkillDragOver = (e: React.DragEvent) => {
                  if (draggingPart?.kind === 'skill') {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = 'copy';
                    setDragOverTarget(skillTargetKey);
                  }
                };
                const handleSkillDrop = (e: React.DragEvent) => {
                  const part = getDragPayload(e);
                  setDragOverTarget(null);
                  setDraggingPart(null);
                  if (part?.kind === 'skill') {
                    e.preventDefault();
                    applyImportedSkill(part, idx as 0 | 1);
                  }
                };

                if (!skill) {
                  return (
                    <button
                      key={idx}
                      onClick={() => setEditingSpecSkill(idx === 0 ? 'skill0' : 'skill1')}
                      onDragOver={handleSkillDragOver}
                      onDragLeave={() => {
                        if (dragOverTarget === skillTargetKey) setDragOverTarget(null);
                      }}
                      onDrop={handleSkillDrop}
                      className={`shd-panel-interactive flex min-h-[164px] flex-col justify-between rounded-xl border-dashed p-4 text-left transition ${skillDropCls}`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-dashed border-slate-700 bg-slate-900/60 text-slate-500">
                          <Ban className="h-6 w-6" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <span className="font-tactical text-[10px] font-bold tracking-widest text-slate-400 uppercase">
                              SKILL SLOT {idx + 1}
                            </span>
                            <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-slate-400">
                              {t('未選択', 'Empty')}
                            </span>
                          </div>
                          <div className="mt-0.5 break-words text-base font-bold leading-snug text-slate-300">
                            {t('スキル未選択', 'No Skill Equipped')}
                          </div>
                          <div className="font-tactical break-words text-xs text-slate-500">
                            {isEn ? 'スキル未選択' : 'No Skill Equipped'}
                          </div>
                        </div>
                      </div>
                      <p className="mt-3 text-xs leading-relaxed text-slate-500">
                        {t(
                          'クリックしてスキルを選択できます（自由枠・未装備状態）。',
                          'Click to select a skill (slot currently empty).'
                        )}
                      </p>
                    </button>
                  );
                }
                const skillReqSpec = skill.specId
                  ? SPECIALIZATIONS.find((s) => s.id === skill.specId)
                  : undefined;
                const skillSpecMatched =
                  !skill.specId || skill.specId === build.specializationId;
                const skillIconStyle =
                  skill.role === 'offense'
                    ? 'border-red-500/40 bg-red-500/12 text-red-400'
                    : skill.role === 'defense'
                    ? 'border-sky-500/40 bg-sky-500/12 text-sky-400'
                    : skill.role === 'support'
                    ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-400'
                    : 'border-amber-500/40 bg-amber-500/12 text-amber-400';
                return (
                  <button
                    key={idx}
                    onClick={() => setEditingSpecSkill(idx === 0 ? 'skill0' : 'skill1')}
                    onDragOver={handleSkillDragOver}
                    onDragLeave={() => {
                      if (dragOverTarget === skillTargetKey) setDragOverTarget(null);
                    }}
                    onDrop={handleSkillDrop}
                    className={`shd-panel-interactive flex min-h-[164px] flex-col justify-start rounded-xl p-4 text-left transition ${skillDropCls}`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border ${skillIconStyle}`}
                      >
                        <SkillIcon familyEn={skill.familyEn} skillId={skill.id} className="h-7 w-7" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="font-tactical text-[10px] font-bold tracking-widest text-amber-400 uppercase">
                            SKILL SLOT {idx + 1}
                          </span>
                          <div className="flex flex-wrap items-center gap-1">
                            {skillReqSpec && (
                              <span
                                className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                  skillSpecMatched
                                    ? 'bg-emerald-500/20 text-emerald-300'
                                    : 'bg-slate-800 text-slate-400'
                                }`}
                              >
                                {t(`${skillReqSpec.nameJa}専用`, `${skillReqSpec.nameEn} Only`)}
                              </span>
                            )}
                            <span className="font-mono-num rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                              {skill.familyEn === 'Ballistic Shield'
                                ? `Shield T${calc.cores.shieldTier}`
                                : `Tier ${calc.cores.skillTier}`}
                            </span>
                          </div>
                        </div>
                        <div className="mt-0.5 break-words text-base font-bold leading-snug text-white">
                          {pick(skill.variantJa, skill.variantEn)}
                        </div>
                        <div className="font-tactical break-words text-xs text-slate-400">
                          {isEn ? `${skill.familyEn} (${skill.variantJa})` : `${skill.variantEn} (${skill.familyJa})`}
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 space-y-1">
                      <p className="text-xs leading-relaxed text-slate-300">
                        {pick(skill.summaryJa, skill.summaryEn)}
                      </p>
                      <p className="text-[11px] leading-relaxed text-amber-300/90">
                        {pick(skill.tierScalingJa, skill.tierScalingEn)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </section>

            {/* Row 2: Weapons (3 Slots) */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="font-tactical flex items-center gap-2 text-sm font-bold tracking-wider text-slate-300 uppercase">
                  <Swords className="h-4 w-4 text-[#ff6b00]" />
                  {t('WEAPONS // 装備武器（クリックで変更・MOD調整）', 'WEAPONS // LOADOUT (Click to Edit or Drop)')}
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                {(['primary', 'secondary', 'sidearm'] as WeaponSlot[]).map((slot) => {
                  const eq = build.weapons[slot];
                  const def = eq.weaponId ? WEAPONS.find((w) => w.id === eq.weaponId) : undefined;
                  const isSimActive = sim.activeWeaponSlot === slot;
                  const wTargetKey = `weapon:${slot}`;
                  const isWepDropValid = canDropWeaponOnSlot(draggingPart, slot);
                  const isWepOver = dragOverTarget === wTargetKey;
                  const wepDropCls = isWepOver
                    ? 'border-cyan-400 bg-cyan-500/15 ring-2 ring-cyan-400 scale-[1.01]'
                    : isWepDropValid
                    ? 'border-[#ff6b00] ring-2 ring-[#ff6b00]/75'
                    : draggingPart
                    ? 'opacity-45'
                    : '';
                  const handleWepDragOver = (e: React.DragEvent) => {
                    if (canDropWeaponOnSlot(draggingPart, slot)) {
                      e.preventDefault();
                      e.dataTransfer.dropEffect = 'copy';
                      setDragOverTarget(wTargetKey);
                    }
                  };
                  const handleWepDrop = (e: React.DragEvent) => {
                    const part = getDragPayload(e);
                    setDragOverTarget(null);
                    setDraggingPart(null);
                    if (part?.kind === 'weapon') {
                      e.preventDefault();
                      applyImportedWeapon(part, slot);
                    }
                  };

                  if (!def && !eq.customNameJa) {
                    return (
                      <button
                        key={slot}
                        onClick={() => setEditingWeaponSlot(slot)}
                        onDragOver={handleWepDragOver}
                        onDragLeave={() => {
                          if (dragOverTarget === wTargetKey) setDragOverTarget(null);
                        }}
                        onDrop={handleWepDrop}
                        className={`shd-panel-interactive relative flex min-h-[140px] flex-col justify-between overflow-hidden rounded-xl border-dashed border-slate-700/80 p-3.5 pl-4 text-left transition ${
                          isSimActive && !draggingPart ? 'ring-1 ring-[#ff6b00]/40' : ''
                        } ${wepDropCls}`}
                      >
                        <div className="absolute top-0 bottom-0 left-0 w-1 bg-slate-700" />
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-tactical text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                            {pick(WEAPON_SLOT_META[slot].nameJa, WEAPON_SLOT_META[slot].nameEn)}
                          </span>
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                              isWepOver
                                ? 'bg-cyan-500/30 text-cyan-100'
                                : isWepDropValid
                                ? 'bg-[#ff6b00]/25 text-orange-200'
                                : 'bg-slate-800/80 text-slate-500'
                            }`}
                          >
                            {isWepOver
                              ? t('ここにドロップ', 'Drop Here')
                              : isWepDropValid
                              ? t('ドロップ可', 'Drop OK')
                              : 'UNSELECTED'}
                          </span>
                        </div>
                        <div className="my-3 flex items-center gap-2.5 text-slate-500">
                          <div className="flex h-9 w-12 shrink-0 items-center justify-center rounded-lg border border-dashed border-slate-700 bg-slate-950/60">
                            <Ban className="h-4 w-4 text-slate-600" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-bold text-slate-400">
                              {t('未選択', 'Unselected')}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {t('クリックまたはD&Dで選択', 'Click or Drag & Drop')}
                            </div>
                          </div>
                        </div>
                        <div className="text-[10px] text-slate-600">
                          {t('武器が装備されていません', 'No weapon equipped')}
                        </div>
                      </button>
                    );
                  }

                  const resolvedDef = def || WEAPONS[0];
                  const displayWeaponJa = eq.customNameJa || resolvedDef.nameJa;
                  const displayWeaponEn =
                    eq.customNameEn ||
                    (eq.customNameJa
                      ? `${WEAPON_CATEGORY_META[resolvedDef.category].nameEn} (Video)`
                      : resolvedDef.nameEn);
                  const talentObj = WEAPON_TALENTS.find(
                    (tl) =>
                      tl.id ===
                      ((!eq.customNameJa && resolvedDef.fixedTalentId) || eq.talentId)
                  );
                  const talent =
                    eq.customTalentNameJa ||
                    (!eq.customNameJa && resolvedDef.rarity === 'exotic'
                      ? pick(resolvedDef.exoticTalentNameJa || '', resolvedDef.exoticTalentNameEn)
                      : talentObj
                      ? pick(talentObj.nameJa, talentObj.nameEn)
                      : undefined);
                  const stripeColor =
                    resolvedDef.rarity === 'exotic'
                      ? 'bg-[#f05d38]'
                      : resolvedDef.rarity === 'named'
                      ? 'bg-yellow-400'
                      : 'bg-amber-400';
                  const isProtoWeapon = resolvedDef.rarity !== 'exotic' && Boolean(eq.prototype?.enabled);
                  const protoAug = isProtoWeapon
                    ? PROTOTYPE_AUGMENTS.find((a) => a.id === eq.prototype!.augmentId)
                    : undefined;
                  const weaponReqSpec =
                    !eq.customNameJa && resolvedDef.specId
                      ? SPECIALIZATIONS.find((s) => s.id === resolvedDef.specId)
                      : undefined;
                  const weaponSpecMatched =
                    !weaponReqSpec || weaponReqSpec.id === build.specializationId;

                  return (
                    <button
                      key={slot}
                      onClick={() => setEditingWeaponSlot(slot)}
                      onDragOver={handleWepDragOver}
                      onDragLeave={() => {
                        if (dragOverTarget === wTargetKey) setDragOverTarget(null);
                      }}
                      onDrop={handleWepDrop}
                      className={`shd-panel-interactive relative overflow-hidden rounded-xl p-3.5 pl-4 text-left transition ${
                        isProtoWeapon
                          ? 'border-fuchsia-500/60 shadow-[0_0_16px_rgba(192,132,252,0.14)]'
                          : ''
                      } ${isSimActive && !draggingPart ? 'ring-1 ring-[#ff6b00]/60' : ''} ${wepDropCls}`}
                    >
                      {isWepDropValid && (
                        <div
                          className={`mb-2 rounded px-2 py-0.5 text-center text-[10px] font-bold ${
                            isWepOver
                              ? 'bg-cyan-500/30 text-cyan-100'
                              : 'bg-[#ff6b00]/20 text-orange-200'
                          }`}
                        >
                          {isWepOver
                            ? t('▼ ここにドロップして差し替え', '▼ Drop Here to Replace')
                            : t('ドラッグ中の武器をドロップ可', 'Drop Weapon Here')}
                        </div>
                      )}
                      <div
                        className={`absolute top-0 bottom-0 left-0 w-1 ${
                          isProtoWeapon ? 'bg-fuchsia-500' : stripeColor
                        }`}
                      />

                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="font-tactical text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                          {pick(WEAPON_SLOT_META[slot].nameJa, WEAPON_SLOT_META[slot].nameEn)}
                        </span>
                        <div className="flex flex-wrap items-center gap-1">
                          {weaponReqSpec && (
                            <span
                              className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                weaponSpecMatched
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : 'bg-slate-800 text-slate-400'
                              }`}
                            >
                              {t(`${weaponReqSpec.nameJa}専用`, `${weaponReqSpec.nameEn} Only`)}
                            </span>
                          )}
                          {isProtoWeapon && (
                            <span className="flex items-center gap-0.5 rounded bg-fuchsia-500/25 px-1.5 py-0.5 text-[10px] font-bold text-fuchsia-200">
                              <PrototypeEmblem className="h-3 w-3 text-fuchsia-300" />
                              PROTO
                            </span>
                          )}
                          {eq.expertise > 0 && (
                            <span className="font-mono-num rounded bg-[#ff6b00]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#ff8c2a]">
                              Exp +{eq.expertise}
                            </span>
                          )}
                          <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-slate-300 uppercase">
                            {WEAPON_CATEGORY_META[resolvedDef.category].nameEn}
                          </span>
                        </div>
                      </div>

                      <div className="mt-2 flex items-center gap-2.5">
                        <div
                          className={`flex h-9 w-12 shrink-0 items-center justify-center rounded-lg border ${
                            resolvedDef.rarity === 'exotic'
                              ? 'border-orange-500/45 bg-orange-500/12 text-orange-300'
                              : resolvedDef.rarity === 'named'
                              ? 'border-yellow-500/45 bg-yellow-500/10 text-yellow-200'
                              : 'border-amber-500/35 bg-amber-500/10 text-amber-200'
                          }`}
                        >
                          <WeaponCategoryIcon
                            category={resolvedDef.category}
                            weaponId={resolvedDef.id}
                            className={resolvedDef.rarity === 'exotic' ? 'h-6 w-6' : 'h-5 w-9'}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div
                            className={`truncate text-sm font-bold ${
                              resolvedDef.rarity === 'exotic'
                                ? 'text-orange-300'
                                : resolvedDef.rarity === 'named'
                                ? 'text-yellow-200'
                                : 'text-white'
                            }`}
                          >
                            {isEn ? displayWeaponEn : displayWeaponJa}
                          </div>
                          <div className="font-tactical truncate text-[11px] text-slate-400">
                            {isEn ? displayWeaponJa : displayWeaponEn}
                          </div>
                        </div>
                      </div>

                      <div className="font-mono-num mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-300">
                        <span>RPM {resolvedDef.rpm}</span>
                        <span>MAG {resolvedDef.magSize}</span>
                        <span className="text-red-300">
                          {STAT_META[eq.attribute3.stat].nameEn} +{eq.attribute3.value}%
                        </span>
                      </div>

                      {talent && (
                        <div className="mt-2 truncate rounded bg-slate-900/90 px-2 py-1 text-[11px] font-semibold text-amber-200/95">
                          ★ {talent}
                        </div>
                      )}

                      {isProtoWeapon && protoAug && (
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          <span className="font-mono-num flex items-center gap-1 rounded border border-fuchsia-500/45 bg-fuchsia-500/15 px-1.5 py-0.5 text-[10px] font-bold text-fuchsia-200">
                            <PrototypeAugmentIcon
                              augmentId={protoAug.id}
                              className="h-3.5 w-3.5 text-fuchsia-300"
                            />
                            {pick(protoAug.nameJa, protoAug.nameEn)} Lv.{eq.prototype!.augmentLevel} (+
                            {getAugmentValue(protoAug.id, eq.prototype!.augmentLevel)}%)
                          </span>
                          {(() => {
                            const sch = getSchematicById(eq.prototype?.schematicId);
                            if (sch) {
                              return (
                                <span
                                  title={pick(sch.effectJa, sch.effectEn)}
                                  className="rounded border border-purple-400/45 bg-purple-500/20 px-1.5 py-0.5 text-[10px] font-bold text-purple-200"
                                >
                                  ◆ {pick(sch.nameJa, sch.nameEn)}
                                </span>
                              );
                            }
                            if (eq.prototype?.schematicBonus) {
                              return (
                                <span className="font-mono-num rounded border border-purple-400/35 bg-purple-500/15 px-1.5 py-0.5 text-[10px] text-purple-200">
                                  {t('設計図: ', 'Schematic: ')}
                                  {pick(
                                    STAT_META[eq.prototype.schematicBonus.stat].nameJa,
                                    STAT_META[eq.prototype.schematicBonus.stat].nameEn
                                  )}{' '}
                                  +
                                  {formatStatValue(
                                    eq.prototype.schematicBonus.stat,
                                    eq.prototype.schematicBonus.value
                                  )}
                                </span>
                              );
                            }
                            return null;
                          })()}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Row 3: 6 Gear Slots (2x3 Grid mirroring Division 2 UI) */}
            <section className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-tactical flex items-center gap-2 text-sm font-bold tracking-wider text-slate-300 uppercase">
                  <Shield className="h-4 w-4 text-[#ff6b00]" />
                  {t(
                    'GEAR LOADOUT // 防具6部位（クリックで装備・プロトタイプ化・MOD変更）',
                    'GEAR LOADOUT // 6 SLOTS (Click to Edit, Prototype & Mods)'
                  )}
                </h2>
                <button
                  onClick={handleToggleAllPrototype}
                  className="flex items-center gap-1.5 rounded-lg border border-fuchsia-500/50 bg-fuchsia-500/15 px-2.5 py-1 text-[11px] font-bold text-fuchsia-200 transition hover:bg-fuchsia-500/25"
                >
                  <PrototypeEmblem className="h-3.5 w-3.5 text-fuchsia-300" />
                  {calc.prototypeCount > 0
                    ? t(`PROTOTYPE ${calc.prototypeCount}部位 (一括切替)`, `PROTOTYPE ${calc.prototypeCount} pcs (Toggle All)`)
                    : t('防具を一括プロトタイプ化', 'Prototype All Gear')}
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {GEAR_SLOTS_ORDER.map((slot) => {
                  const gear = build.gear[slot];
                  const slotMeta = GEAR_SLOT_META[slot];
                  const display = getGearDisplayName(gear);
                  const isUnconfirmedGear = !gear.itemId && !gear.customNameJa;
                  const resolvedSlotMeta = importSlotMeta[slot];

                  if (isUnconfirmedGear) {
                    return (
                      <button
                        key={slot}
                        onClick={() => setEditingGearSlot(slot)}
                        onDragOver={(e) => {
                          if (e.dataTransfer.types.includes('Files')) {
                            e.preventDefault();
                            e.dataTransfer.dropEffect = 'copy';
                            setDragOverTarget(gTargetKey);
                          }
                        }}
                        onDragLeave={() => {
                          if (dragOverTarget === gTargetKey) setDragOverTarget(null);
                        }}
                        onDrop={(e) => {
                          const imgFile = Array.from(e.dataTransfer.files || []).find((f) =>
                            f.type.startsWith('image/')
                          );
                          if (imgFile) {
                            e.preventDefault();
                            setDragOverTarget(null);
                            handleDetailScreenshotOnSlot(slot, imgFile);
                          }
                        }}
                        className="relative flex flex-col justify-between overflow-hidden rounded-xl border border-dashed border-amber-500/45 bg-slate-900/45 p-4 text-left transition hover:border-[#ff6b00] hover:bg-slate-900/75"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <GearSlotIcon slot={slot} className="h-4 w-4 text-slate-400" />
                            <span className="font-tactical text-xs font-bold tracking-wider text-slate-300 uppercase">
                              {pick(slotMeta.nameJa, slotMeta.nameEn)}
                            </span>
                          </div>
                          <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                            {detailUploadingSlot === slot
                              ? t('解析中...', 'Parsing...')
                              : t('未確定枠', 'UNCONFIRMED')}
                          </span>
                        </div>
                        <div className="my-4 flex items-center gap-2.5 text-slate-400">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-dashed border-slate-700 bg-slate-950/60">
                            <Ban className="h-4 w-4 text-slate-500" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-bold text-slate-200">
                              {t('未確定の防具スロット', 'Unconfirmed Gear Slot')}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {t(
                                'クリックで選択、または詳細スクショをドロップ',
                                'Click to select, or drop Detail Screenshot'
                              )}
                            </div>
                          </div>
                        </div>
                        {resolvedSlotMeta?.conflictNote && (
                          <div className="rounded bg-amber-500/15 px-2 py-1 text-[10px] text-amber-200">
                            {resolvedSlotMeta.conflictNote}
                          </div>
                        )}
                      </button>
                    );
                  }

                  const exoticDef =
                    gear.rarity === 'exotic'
                      ? EXOTIC_GEARS.find((e) => e.id === gear.itemId)
                      : undefined;
                  const gsDef =
                    gear.rarity === 'gearset'
                      ? GEAR_SETS.find((g) => g.id === gear.itemId)
                      : undefined;
                  const namedDef =
                    gear.rarity === 'named'
                      ? NAMED_GEARS.find((n) => n.id === gear.namedId)
                      : undefined;
                  const brandDef =
                    gear.rarity === 'brand'
                      ? BRANDS.find((b) => b.id === gear.itemId)
                      : undefined;
                  void exoticDef;
                  void gsDef;
                  void namedDef;
                  void brandDef;

                  const stripeClass =
                    gear.rarity === 'exotic'
                      ? 'bg-[#f05d38]'
                      : gear.rarity === 'gearset'
                      ? 'bg-[#10c98f]'
                      : gear.rarity === 'named'
                      ? 'bg-yellow-400'
                      : 'bg-amber-400';

                  const nameColor =
                    gear.rarity === 'exotic'
                      ? 'text-orange-300'
                      : gear.rarity === 'gearset'
                      ? 'text-emerald-300'
                      : gear.rarity === 'named'
                      ? 'text-yellow-200'
                      : 'text-amber-100';

                  const rarityLabel =
                    gear.rarity === 'exotic'
                      ? 'EXOTIC'
                      : gear.rarity === 'gearset'
                      ? 'GEAR SET'
                      : gear.rarity === 'named'
                      ? 'NAMED'
                      : 'BRAND';

                  // Talent display
                  let talentLabel: string | null = gear.customTalentNameJa || null;
                  if (!talentLabel) {
                    if (gear.rarity === 'exotic' && exoticDef) {
                      talentLabel = pick(exoticDef.talentNameJa, exoticDef.talentNameEn);
                    } else if (gear.rarity === 'gearset' && gsDef) {
                      if (slot === 'chest') talentLabel = gsDef.chestTalentNameJa;
                      if (slot === 'backpack') talentLabel = gsDef.backpackTalentNameJa;
                    } else if (slotMeta.hasTalent && gear.talentId) {
                      const gt = GEAR_TALENTS.find((tl) => tl.id === gear.talentId);
                      talentLabel = gt ? pick(gt.nameJa, gt.nameEn) : null;
                    } else if (namedDef?.fixedTalentId) {
                      const gt = GEAR_TALENTS.find((tl) => tl.id === namedDef.fixedTalentId);
                      talentLabel = gt ? pick(gt.nameJa, gt.nameEn) : null;
                    }
                  }

                  const coreMeta = CORE_META[gear.core.type];
                  const isProtoGear = gear.rarity !== 'exotic' && Boolean(gear.prototype?.enabled);
                  const protoAug = isProtoGear
                    ? PROTOTYPE_AUGMENTS.find((a) => a.id === gear.prototype!.augmentId)
                    : undefined;
                  const gTargetKey = `gear:${slot}`;
                  const gearDropMode = canDropGearOnSlot(draggingPart, slot);
                  const isGearOver = dragOverTarget === gTargetKey;
                  const gearDropCls = isGearOver
                    ? 'border-cyan-400 bg-cyan-500/15 ring-2 ring-cyan-400 scale-[1.01]'
                    : gearDropMode === 'exact'
                    ? 'border-[#ff6b00] ring-2 ring-[#ff6b00]/80'
                    : gearDropMode === 'adapt'
                    ? 'border-cyan-500/60 ring-1 ring-cyan-400/60'
                    : draggingPart
                    ? 'opacity-45'
                    : '';

                  return (
                    <button
                      key={slot}
                      onClick={() => setEditingGearSlot(slot)}
                      onDragOver={(e) => {
                        if (
                          canDropGearOnSlot(draggingPart, slot) ||
                          e.dataTransfer.types.includes('Files')
                        ) {
                          e.preventDefault();
                          e.dataTransfer.dropEffect = 'copy';
                          setDragOverTarget(gTargetKey);
                        }
                      }}
                      onDragLeave={() => {
                        if (dragOverTarget === gTargetKey) setDragOverTarget(null);
                      }}
                      onDrop={(e) => {
                        const imgFile = Array.from(e.dataTransfer.files || []).find((f) =>
                          f.type.startsWith('image/')
                        );
                        if (imgFile) {
                          e.preventDefault();
                          setDragOverTarget(null);
                          setDraggingPart(null);
                          handleDetailScreenshotOnSlot(slot, imgFile);
                          return;
                        }
                        const part = getDragPayload(e);
                        setDragOverTarget(null);
                        setDraggingPart(null);
                        if (part?.kind === 'gear') {
                          e.preventDefault();
                          applyImportedGear(part, slot);
                        }
                      }}
                      className={`shd-panel-interactive relative overflow-hidden rounded-xl p-4 pl-5 text-left transition ${
                        isProtoGear
                          ? 'border-fuchsia-500/60 shadow-[0_0_18px_rgba(192,132,252,0.14)]'
                          : ''
                      } ${gearDropCls}`}
                    >
                      {gearDropMode && (
                        <div
                          className={`mb-2 rounded px-2 py-0.5 text-center text-[10px] font-bold ${
                            isGearOver
                              ? 'bg-cyan-500/30 text-cyan-100'
                              : gearDropMode === 'exact'
                              ? 'bg-[#ff6b00]/20 text-orange-200'
                              : 'bg-cyan-500/15 text-cyan-200'
                          }`}
                        >
                          {isGearOver
                            ? t('▼ ここにドロップして組み込む', '▼ Drop Here to Equip')
                            : gearDropMode === 'exact'
                            ? t('一致部位（ドロップ可）', 'Matching Slot (Drop Here)')
                            : t('別部位へ流用ドロップ可', 'Adapt & Drop Here')}
                        </div>
                      )}
                      <div
                        className={`absolute top-0 bottom-0 left-0 w-1.5 ${
                          isProtoGear
                            ? 'bg-gradient-to-b from-fuchsia-400 via-purple-500 to-fuchsia-600'
                            : stripeClass
                        }`}
                      />

                      {/* Top meta */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <GearSlotIcon slot={slot} className="h-4 w-4 text-slate-400" />
                          <span className="font-tactical text-xs font-bold tracking-wider text-slate-400 uppercase">
                            {pick(slotMeta.nameJa, slotMeta.nameEn)}
                          </span>
                          <span className="rounded bg-slate-800/90 px-1.5 py-0.5 text-[10px] font-bold text-slate-300">
                            {rarityLabel}
                          </span>
                          {isProtoGear && (
                            <span className="flex items-center gap-0.5 rounded bg-fuchsia-500/25 px-1.5 py-0.5 text-[10px] font-bold text-fuchsia-200">
                              <PrototypeEmblem className="h-3 w-3 text-fuchsia-300" />
                              PROTOTYPE
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <label
                            onClick={(e) => e.stopPropagation()}
                            title={t(
                              'この部位の詳細スクショをドロップまたは選択して上書き',
                              'Drop or select a Detail Screenshot to overwrite this slot'
                            )}
                            className="cursor-pointer rounded border border-slate-700/80 bg-slate-900/90 px-1.5 py-0.5 text-[9px] font-bold text-slate-400 transition hover:border-cyan-500/60 hover:text-cyan-200"
                          >
                            {detailUploadingSlot === slot
                              ? t('解析中...', 'Parsing...')
                              : t('詳細SS上書き', 'Detail SS')}
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                e.target.value = '';
                                if (f) handleDetailScreenshotOnSlot(slot, f);
                              }}
                            />
                          </label>
                          {gear.expertise > 0 && (
                            <span className="font-mono-num rounded bg-[#ff6b00]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#ff8c2a]">
                              Exp +{gear.expertise}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Gear Emblem + Name */}
                      <div className="mt-2 flex items-center gap-2.5">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${
                            gear.rarity === 'exotic'
                              ? 'border-orange-500/45 bg-orange-500/12'
                              : gear.rarity === 'gearset'
                              ? 'border-emerald-500/45 bg-emerald-500/12'
                              : gear.rarity === 'named'
                              ? 'border-yellow-500/45 bg-yellow-500/10'
                              : 'border-amber-500/35 bg-amber-500/10'
                          }`}
                        >
                          <GearItemEmblem
                            rarity={gear.rarity}
                            itemId={gear.itemId}
                            className="h-7 w-7"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className={`truncate text-base font-bold ${nameColor}`}>
                            {pick(display.nameJa, display.nameEn)}
                          </div>
                          <div className="font-tactical truncate text-[11px] text-slate-400">
                            {isEn ? display.nameJa : display.nameEn}
                          </div>
                        </div>
                      </div>

                      {/* Core Attribute */}
                      <div className="mt-2.5">
                        {exoticDef?.allThreeCores ? (
                          <div className="flex flex-wrap items-center gap-1.5 rounded-md border border-orange-500/30 bg-orange-500/10 px-2.5 py-1 text-[11px] font-bold">
                            <Sparkles className="h-3.5 w-3.5 text-orange-400" />
                            <span className="text-red-400">+15% WD</span>
                            <span className="text-slate-600">/</span>
                            <span className="text-sky-400">+170K ARM</span>
                            <span className="text-slate-600">/</span>
                            <span className="text-amber-400">+1 SKILL</span>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between rounded-md bg-slate-950/75 px-2.5 py-1.5 text-xs">
                            <span className={`font-bold ${coreMeta.colorClass}`}>
                              ● {pick(coreMeta.nameJa, coreMeta.nameEn)}
                            </span>
                            {gear.core.type === 'skill_tier' && isProtoGear ? (
                              <span className="font-mono-num flex items-center gap-1 font-bold text-fuchsia-300">
                                +{getEffectiveGearCoreValue(gear)}
                                <span className="rounded bg-fuchsia-500/20 px-1 py-0.5 text-[9px] font-semibold text-fuchsia-200">
                                  PROTO
                                </span>
                              </span>
                            ) : (
                              <span className="font-mono-num font-bold text-white">
                                {gear.core.type === 'weapon_damage'
                                  ? `+${gear.core.value}%`
                                  : gear.core.type === 'armor'
                                  ? `+${gear.core.value.toLocaleString()}`
                                  : `+${gear.core.value}`}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Minor Attributes & Mods */}
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {gear.attributes.map((attr, idx) => (
                          <span
                            key={idx}
                            className="font-mono-num rounded border border-slate-800 bg-slate-900/80 px-2 py-0.5 text-[11px] text-slate-200"
                          >
                            {pick(STAT_META[attr.stat].nameJa, STAT_META[attr.stat].nameEn)}{' '}
                            <strong className="text-white">
                              +{formatStatValue(attr.stat, attr.value)}
                            </strong>
                          </span>
                        ))}
                        {gear.mods.map(
                          (mod, idx) =>
                            mod && (
                              <span
                                key={`m-${idx}`}
                                className="font-mono-num rounded border border-[#ff6b00]/35 bg-[#ff6b00]/10 px-2 py-0.5 text-[11px] text-orange-200"
                              >
                                MOD: {pick(STAT_META[mod.stat].nameJa, STAT_META[mod.stat].nameEn)} +
                                {formatStatValue(mod.stat, mod.value)}
                              </span>
                            )
                        )}
                      </div>

                      {/* Talent Badge */}
                      {talentLabel && (
                        <div className="mt-2.5 flex items-center gap-1.5 rounded border border-slate-800/90 bg-slate-950/80 px-2.5 py-1 text-xs font-semibold text-amber-200">
                          <span className="text-[#ff6b00]">★</span>
                          <span className="truncate">{talentLabel}</span>
                        </div>
                      )}

                      {/* Prototype Augment & Schematic Badges */}
                      {isProtoGear && protoAug && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          <span className="font-mono-num flex items-center gap-1 rounded border border-fuchsia-500/45 bg-fuchsia-500/15 px-2 py-0.5 text-[11px] font-bold text-fuchsia-200">
                            <PrototypeAugmentIcon
                              augmentId={protoAug.id}
                              className="h-3.5 w-3.5 text-fuchsia-300"
                            />
                            {pick(protoAug.nameJa, protoAug.nameEn)} Lv.{gear.prototype!.augmentLevel} (+
                            {getAugmentValue(protoAug.id, gear.prototype!.augmentLevel)}%)
                          </span>
                          {(() => {
                            const sch = getSchematicById(gear.prototype?.schematicId);
                            if (sch) {
                              return (
                                <span
                                  title={pick(sch.effectJa, sch.effectEn)}
                                  className="rounded border border-purple-400/45 bg-purple-500/20 px-2 py-0.5 text-[11px] font-bold text-purple-200"
                                >
                                  ◆ {pick(sch.nameJa, sch.nameEn)}
                                </span>
                              );
                            }
                            if (gear.prototype?.schematicBonus) {
                              return (
                                <span className="font-mono-num rounded border border-purple-400/35 bg-purple-500/15 px-2 py-0.5 text-[11px] text-purple-200">
                                  {t('設計図: ', 'Schematic: ')}
                                  {pick(
                                    STAT_META[gear.prototype.schematicBonus.stat].nameJa,
                                    STAT_META[gear.prototype.schematicBonus.stat].nameEn
                                  )}{' '}
                                  +
                                  {formatStatValue(
                                    gear.prototype.schematicBonus.stat,
                                    gear.prototype.schematicBonus.value
                                  )}
                                </span>
                              );
                            }
                            return null;
                          })()}
                        </div>
                      )}

                      {/* Disambiguation / Named Upgrade 1-Click Candidates & Conflict Note */}
                      {resolvedSlotMeta?.candidates && resolvedSlotMeta.candidates.length > 0 && (
                        <div
                          className="mt-2.5 flex flex-wrap items-center gap-1 border-t border-slate-800/80 pt-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span className="text-[10px] font-bold text-slate-400">
                            {t('候補切替:', 'Switch:')}
                          </span>
                          {resolvedSlotMeta.candidates.slice(0, 3).map((cand, ci) => (
                            <span
                              key={`${cand.itemId}-${cand.namedId ?? ''}-${ci}`}
                              role="button"
                              tabIndex={0}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleApplyGearCandidate(slot, cand);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  handleApplyGearCandidate(slot, cand);
                                }
                              }}
                              className={`cursor-pointer rounded border px-1.5 py-0.5 text-[10px] font-bold transition ${
                                cand.reason === 'named_upgrade'
                                  ? 'border-yellow-500/50 bg-yellow-500/15 text-yellow-200 hover:bg-yellow-500/30'
                                  : cand.reason === 'same_model'
                                  ? 'border-orange-500/50 bg-orange-500/15 text-orange-200 hover:bg-orange-500/30'
                                  : 'border-cyan-500/45 bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/30'
                              }`}
                            >
                              → {pick(cand.labelJa, cand.labelEn)}
                            </span>
                          ))}
                        </div>
                      )}

                      {resolvedSlotMeta?.conflictNote && (
                        <div className="mt-2 rounded border border-amber-500/40 bg-amber-500/10 px-2 py-1 text-[10px] text-amber-200">
                          ⚠ {resolvedSlotMeta.conflictNote}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right 4 Cols: Sticky Telemetry & DPS Simulator */}
          <div className="xl:col-span-4">
            <div className="xl:sticky xl:top-20">
              <StatsPanel
                build={build}
                calc={calc}
                sim={sim}
                ogUrl={ogUrl}
                onChangeSim={setSim}
                onUpdateMeta={(patch) => setBuild((prev) => ({ ...prev, ...patch }))}
              />
            </div>
          </div>
        </div>

        {/* Footer: Feedback & Bug Report Links */}
        <footer className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-4 text-[11px] text-slate-400">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-tactical font-bold tracking-wider text-slate-500 uppercase">
              SHD BUILD LAB {APP_VERSION} // Y8S4 SPEARFALL
            </span>
            <span className="hidden text-slate-700 sm:inline">•</span>
            <span>
              {t(
                '不具合・数値誤り・ご要望は以下からお気軽にご連絡ください',
                'Found a bug, wrong stat, or feature idea? Let us know:'
              )}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={bugReportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md border border-rose-500/40 bg-rose-500/10 px-2.5 py-1 font-bold text-rose-200 transition hover:border-rose-400 hover:bg-rose-500/20 hover:text-white"
            >
              <Bug className="h-3 w-3 shrink-0 text-rose-400" />
              <span>{t('不具合報告 (GitHub)', 'Report Bug')}</span>
              <ExternalLink className="h-3 w-3 shrink-0 opacity-70" />
            </a>
            <a
              href={buildGithubFeatureRequestUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md border border-amber-500/35 bg-amber-500/10 px-2.5 py-1 font-bold text-amber-200 transition hover:border-amber-400 hover:bg-amber-500/20 hover:text-white"
            >
              <MessageSquarePlus className="h-3 w-3 shrink-0 text-amber-300" />
              <span>{t('データ修正・要望', 'Request / Fix')}</span>
              <ExternalLink className="h-3 w-3 shrink-0 opacity-70" />
            </a>
            {GOOGLE_FEEDBACK_FORM_URL && (
              <a
                href={GOOGLE_FEEDBACK_FORM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 font-bold text-emerald-200 transition hover:border-emerald-400 hover:bg-emerald-500/20 hover:text-white"
              >
                <span>{t('匿名Googleフォーム', 'Anonymous Form')}</span>
                <ExternalLink className="h-3 w-3 shrink-0 opacity-70" />
              </a>
            )}
            <button
              type="button"
              onClick={() => setShowUserGuideModal(true)}
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 font-bold text-slate-300 transition hover:border-cyan-400 hover:text-cyan-200"
            >
              <BookOpen className="h-3 w-3 shrink-0" />
              <span>{t('Q&A ヘルプ', 'Q&A Help')}</span>
            </button>
          </div>
        </footer>
      </main>

      {/* Modals */}
      {editingGearSlot && (() => {
        const otherExoticSlot = GEAR_SLOTS_ORDER.find(
          (s) => s !== editingGearSlot && build.gear[s].rarity === 'exotic'
        );
        const otherDisp = otherExoticSlot ? getGearDisplayName(build.gear[otherExoticSlot]) : null;
        const exoticBlockedBy =
          otherExoticSlot && otherDisp
            ? {
                slotNameJa: pick(
                  GEAR_SLOT_META[otherExoticSlot].nameJa,
                  GEAR_SLOT_META[otherExoticSlot].nameEn
                ),
                itemNameJa: pick(otherDisp.nameJa, otherDisp.nameEn),
              }
            : null;
        return (
          <GearEditorModal
            gear={build.gear[editingGearSlot]}
            exoticBlockedBy={exoticBlockedBy}
            onChange={(updated) => handleGearUpdate(editingGearSlot, updated)}
            onClose={() => setEditingGearSlot(null)}
          />
        );
      })()}

      {editingWeaponSlot && (() => {
        const otherExoticWeaponSlot = (['primary', 'secondary', 'sidearm'] as WeaponSlot[]).find(
          (s) => {
            if (s === editingWeaponSlot) return false;
            const eq = build.weapons[s];
            if (eq.customNameJa) return false;
            return WEAPONS.find((w) => w.id === eq.weaponId)?.rarity === 'exotic';
          }
        );
        const otherExoticDef = otherExoticWeaponSlot
          ? WEAPONS.find((w) => w.id === build.weapons[otherExoticWeaponSlot].weaponId)
          : undefined;
        const exoticBlockedBy =
          otherExoticWeaponSlot && otherExoticDef
            ? {
                slotNameJa: pick(
                  WEAPON_SLOT_META[otherExoticWeaponSlot].nameJa,
                  WEAPON_SLOT_META[otherExoticWeaponSlot].nameEn
                ),
                itemNameJa: pick(otherExoticDef.nameJa, otherExoticDef.nameEn),
              }
            : null;
        return (
          <WeaponEditorModal
            weapon={build.weapons[editingWeaponSlot]}
            specializationId={build.specializationId}
            exoticBlockedBy={exoticBlockedBy}
            onChange={(updated) => handleWeaponUpdate(editingWeaponSlot, updated)}
            onClose={() => setEditingWeaponSlot(null)}
          />
        );
      })()}

      {editingWatch && (
        <ShdWatchModal
          watch={build.shdWatch}
          onChange={(next) => setBuild((prev) => ({ ...prev, shdWatch: next }))}
          onClose={() => setEditingWatch(false)}
        />
      )}

      {editingSpecSkill && (
        <SpecSkillModal
          mode={editingSpecSkill}
          specializationId={build.specializationId}
          grenadeId={grenade.id}
          skills={build.skills}
          onSelectSpec={(specId) =>
            setBuild((prev) => ({
              ...prev,
              specializationId: specId,
              grenadeId: getDefaultGrenadeForSpec(specId),
            }))
          }
          onSelectGrenade={(grenadeId) => {
            const chosen = GRENADES.find((g) => g.id === grenadeId);
            setBuild((prev) => {
              const nextSpecId =
                chosen?.specId && chosen.specId !== prev.specializationId
                  ? chosen.specId
                  : prev.specializationId;
              return { ...prev, grenadeId, specializationId: nextSpecId };
            });
            if (chosen?.specId && chosen.specId !== build.specializationId) {
              const linkedSpec = SPECIALIZATIONS.find((s) => s.id === chosen.specId);
              if (linkedSpec) {
                showToast(
                  `${chosen.nameJa}に合わせてスペシャリゼーションを「${linkedSpec.nameJa}」に切り替えました`
                );
              }
            }
          }}
          onSelectSkill={(idx, skillId) => {
            const otherIdx: 0 | 1 = idx === 0 ? 1 : 0;
            const chosenSkill = skillId ? SKILLS.find((s) => s.id === skillId) : undefined;
            const willMoveFromOther = Boolean(skillId && build.skills[otherIdx] === skillId);
            const prevCurrentSkill = build.skills[idx]
              ? SKILLS.find((s) => s.id === build.skills[idx])
              : undefined;
            const willSwitchSpec = Boolean(
              chosenSkill?.specId && chosenSkill.specId !== build.specializationId
            );

            setBuild((prev) => {
              const nextSkills: [string, string] = [...prev.skills] as [string, string];
              if (skillId && prev.skills[otherIdx] === skillId) {
                // Move/swap with adjacent slot so both slots never hold the same skill
                nextSkills[otherIdx] = prev.skills[idx];
              }
              nextSkills[idx] = skillId;

              if (chosenSkill?.specId && chosenSkill.specId !== prev.specializationId) {
                return {
                  ...prev,
                  skills: nextSkills,
                  specializationId: chosenSkill.specId,
                  grenadeId: getDefaultGrenadeForSpec(chosenSkill.specId),
                };
              }
              return { ...prev, skills: nextSkills };
            });

            if (willMoveFromOther && chosenSkill) {
              if (prevCurrentSkill) {
                showToast(
                  `「${chosenSkill.variantJa}」をスキル ${idx + 1} へ移動し、「${prevCurrentSkill.variantJa}」をスキル ${otherIdx + 1} へ移しました`
                );
              } else {
                showToast(
                  `「${chosenSkill.variantJa}」をスキル ${otherIdx + 1} からスキル ${idx + 1} へ移動しました`
                );
              }
            } else if (willSwitchSpec && chosenSkill?.specId) {
              const linkedSpec = SPECIALIZATIONS.find((s) => s.id === chosenSkill.specId);
              if (linkedSpec) {
                showToast(
                  `${chosenSkill.variantJa}に合わせてスペシャリゼーションを「${linkedSpec.nameJa}」に自動切替しました`
                );
              }
            }
          }}
          onClose={() => setEditingSpecSkill(null)}
        />
      )}

      {showSavedModal && (
        <SavedBuildsModal
          savedBuilds={savedBuilds}
          currentBuild={build}
          onLoad={(loaded) => {
            setBuild(structuredClone(loaded));
            showToast(`ビルド「${loaded.name}」を読み込みました`);
          }}
          onDelete={(id) => {
            const next = deleteBuildFromStorage(id);
            setSavedBuilds(next);
            showToast('保存済みビルドを削除しました');
          }}
          onImportJson={(imported) => {
            setBuild(structuredClone(imported));
            showToast(`JSONから「${imported.name}」を読み込みました`);
          }}
          onClose={() => setShowSavedModal(false)}
        />
      )}

      {showTalentBuilderModal && iconMode === 'local' && (
        <TalentAssetBuilderModal
          onSaved={(_id, total) => {
            showToast(
              t(
                `タレントPNGを保存＆自動学習しました（計 ${total} 種）`,
                `Saved & trained talent PNG (${total} total)`
              )
            );
          }}
          onClose={() => setShowTalentBuilderModal(false)}
        />
      )}

      {showUnifiedModal && (
        <UnifiedImportModal
          currentBuild={build}
          onOpenTalentBuilder={
            iconMode === 'local'
              ? () => {
                  setShowUnifiedModal(false);
                  setShowTalentBuilderModal(true);
                }
              : undefined
          }
          onApplyDetailOverwrite={(nextBuild, summary) => {
            setBuild(structuredClone(nextBuild));
            showToast(t(`詳細スクショで上書き: ${summary}`, `Detail overwrite: ${summary}`));
          }}
          onApplyUnified={(res: UnifiedBuildImportResult, mergeMode) => {
            if (mergeMode === 'replace') {
              setBuild(structuredClone(res.build));
              setImportSlotMeta(res.slotMeta);
            } else {
              setBuild((prev) => {
                const next = structuredClone(prev);
                for (const s of GEAR_SLOTS_ORDER) {
                  if (res.slotMeta[s]?.confirmed) {
                    next.gear[s] = structuredClone(res.build.gear[s]);
                  }
                }
                for (const ws of ['primary', 'secondary', 'sidearm'] as const) {
                  if (res.slotMeta[ws]?.confirmed) {
                    next.weapons[ws] = structuredClone(res.build.weapons[ws]);
                  }
                }
                if (res.slotMeta.specialization?.confirmed) {
                  next.specializationId = res.build.specializationId;
                  next.grenadeId = res.build.grenadeId;
                }
                if (res.slotMeta.skill0?.confirmed) next.skills[0] = res.build.skills[0];
                if (res.slotMeta.skill1?.confirmed) next.skills[1] = res.build.skills[1];
                return next;
              });
              setImportSlotMeta((prev) => ({ ...prev, ...res.slotMeta }));
            }
            const unconfCount = res.unconfirmedSlots.length;
            showToast(
              t(
                `「${res.build.name}」を取り込みました${unconfCount > 0 ? `（未確定枠 ${unconfCount}）` : ''}`,
                `Imported "${res.build.nameEn || res.build.name}"${unconfCount > 0 ? ` (${unconfCount} unconfirmed)` : ''}`
              )
            );
          }}
          onClose={() => setShowUnifiedModal(false)}
        />
      )}

      {showYoutubeModal && (
        <YoutubeImportModal
          onApplyBuild={(imported) => {
            setBuild(structuredClone(imported));
            setYoutubeTrayResult(null);
            setTrayAppliedKeys(new Set());
            showToast(`YouTube動画から「${imported.name}」を取り込みました`);
          }}
          onOpenTray={(ytResult) => {
            setYoutubeTrayResult(ytResult);
            setTrayAppliedKeys(new Set());
            showToast('取り込みトレイを開きました。武器・防具を下の装備欄へドラッグ＆ドロップできます');
          }}
          onClose={() => setShowYoutubeModal(false)}
        />
      )}

      {showPresetBrowser && (
        <PresetBrowserModal
          activeBuildId={build.id}
          onSelect={(preset) => {
            handleLoadPreset(preset.id);
          }}
          onClose={() => setShowPresetBrowser(false)}
        />
      )}

      {showUserGuideModal && (
        <UserGuideModal
          bugReportUrl={bugReportUrl}
          onClose={() => setShowUserGuideModal(false)}
          onOpenUnified={() => setShowUnifiedModal(true)}
          onOpenYoutubeTray={() => setShowYoutubeModal(true)}
          onOpenTalentBuilder={
            iconMode === 'local' ? () => setShowTalentBuilderModal(true) : undefined
          }
        />
      )}
    </div>
  );
}
