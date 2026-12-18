import { BRANDS, EXOTIC_GEARS, GEAR_SETS, GEAR_TALENTS, NAMED_GEARS } from '@/data/gear';
import { MAX_SHD_WATCH } from '@/data/presets';
import { PROTOTYPE_AUGMENTS } from '@/data/prototypes';
import { PROTOTYPE_SCHEMATICS } from '@/data/schematics';
import { getDefaultGrenadeForSpec, GRENADES, SKILLS, SPECIALIZATIONS } from '@/data/skills';
import {
  CORE_META,
  GEAR_MOD_STAT_KEYS,
  GEAR_SLOT_META,
  GEAR_SLOTS_ORDER,
  STAT_META,
} from '@/data/stats';
import { WEAPON_MODS, WEAPON_TALENTS, WEAPONS } from '@/data/weapons';
import { calculateBuild } from '@/lib/calculator';
import {
  CoreAttributeType,
  DivisionBuild,
  EquippedGear,
  EquippedWeapon,
  GearSlot,
  PrototypeAugmentId,
  StatBonus,
  StatKey,
  WeaponCategory,
} from '@/types/build';
import {
  ColorblindMode,
  InventoryKeyframeWindow,
  ResolvedColorblindMode,
  SlotResolutionMeta,
  TranscriptSegment,
  UnifiedBuildImportResult,
} from '@/types/unifiedImport';
import { buildColorblindPromptBlock } from '@/lib/core/colorblindGuidance';

export interface YoutubeVideoMeta {
  videoId: string;
  url: string;
  title: string;
  channel: string;
  description: string;
  keywords: string[];
  chapters: string[];
  chapterTimestamps: { timeSec: number; title: string }[];
  transcript: string;
  transcriptSegments: TranscriptSegment[];
  transcriptLang?: string;
  thumbnailUrl: string;
  hasTranscript: boolean;
}

export type GearModStatKey =
  | 'chc'
  | 'chd'
  | 'hsd'
  | 'pfe'
  | 'incoming_repairs'
  | 'skill_haste'
  | 'skill_repair'
  | 'skill_duration';

export type ObservedStatsScreen = Partial<Record<GearModStatKey, number>>;

export interface PredictedGearMod {
  slot: GearSlot;
  modIndex: number;
  stat: GearModStatKey;
  value: number;
}

export interface YoutubeImportResult {
  method: 'gemini_video' | 'gemini_text' | 'local_dictionary';
  video: {
    videoId: string;
    url: string;
    title: string;
    channel: string;
    thumbnailUrl: string;
    hasTranscript: boolean;
    transcriptLang?: string;
    chaptersCount: number;
    descriptionSnippet: string;
    transcriptSnippet: string;
  };
  detectedItems: string[];
  assumedNotes: string[];
  observedStats?: ObservedStatsScreen;
  predictedMods?: PredictedGearMod[];
  /** Colorblind palette reported by Gemini video analysis */
  detectedColorblindMode?: ResolvedColorblindMode;
  warning?: string;
  build: DivisionBuild;
}

export function extractYoutubeVideoId(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const u = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    const host = u.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtu.be') {
      const id = u.pathname.split('/').filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host.endsWith('youtube.com')) {
      const v = u.searchParams.get('v');
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      const parts = u.pathname.split('/').filter(Boolean);
      if (['shorts', 'live', 'embed', 'v'].includes(parts[0]) && parts[1]) {
        return /^[a-zA-Z0-9_-]{11}$/.test(parts[1]) ? parts[1] : null;
      }
    }
  } catch {
    return null;
  }
  return null;
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\s+/g, ' ')
    .trim();
}

function extractBalancedJson(source: string, marker: string): string | null {
  const idx = source.indexOf(marker);
  if (idx === -1) return null;
  const start = source.indexOf('{', idx + marker.length);
  if (start === -1) return null;
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = start; i < source.length; i++) {
    const ch = source[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
    } else if (ch === '{') {
      depth++;
    } else if (ch === '}') {
      depth--;
      if (depth === 0) {
        return source.slice(start, i + 1);
      }
    }
  }
  return null;
}

/**
 * Extract transcript segments within a time window [t - windowBeforeSec, t + windowAfterSec]
 * around an inventory screen keyframe timestamp t (seconds).
 */
export function extractTranscriptWindow(
  segments: TranscriptSegment[],
  timestampSec: number,
  windowBeforeSec = 10,
  windowAfterSec = 12,
  frameDataUrl?: string
): InventoryKeyframeWindow {
  const minT = Math.max(0, timestampSec - windowBeforeSec);
  const maxT = timestampSec + windowAfterSec;
  const matchedSegments = segments.filter((seg) => {
    const segEnd = seg.startSec + Math.max(seg.durationSec, 0.5);
    return segEnd >= minT && seg.startSec <= maxT;
  });
  const nearbyTranscript = matchedSegments
    .map((s) => s.text)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();

  return {
    timestampSec,
    windowBeforeSec,
    windowAfterSec,
    frameDataUrl,
    nearbyTranscript,
    matchedSegments,
  };
}

/**
 * Parse timestamp strings like "1:25" or "01:02:15" into seconds.
 */
export function parseChapterTimestampSec(ts: string): number {
  const parts = ts.trim().split(':').map((n) => Number(n));
  if (parts.some((n) => !Number.isFinite(n))) return 0;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] ?? 0;
}

/**
 * Fetch timed caption segments + joined text supporting json3, srv3 (<p>/<s>), and legacy <text> XML.
 */
async function fetchCaptionData(
  baseUrl: string,
  headers: Record<string, string>
): Promise<{ text: string; segments: TranscriptSegment[] }> {
  // Try json3 first (most reliable on modern YouTube and includes tStartMs/dDurationMs)
  try {
    const jsonUrl = baseUrl.includes('fmt=')
      ? baseUrl.replace(/fmt=[^&]+/, 'fmt=json3')
      : `${baseUrl}&fmt=json3`;
    const res = await fetch(jsonUrl, { headers, signal: AbortSignal.timeout(7000) });
    if (res.ok) {
      const text = await res.text();
      if (text.trim().startsWith('{')) {
        const parsed = JSON.parse(text) as {
          events?: { tStartMs?: number; dDurationMs?: number; segs?: { utf8?: string }[] }[];
        };
        const segments: TranscriptSegment[] = [];
        for (const ev of parsed.events ?? []) {
          const line = (ev.segs ?? [])
            .map((s) => s.utf8 || '')
            .join('')
            .replace(/\s+/g, ' ')
            .trim();
          if (!line) continue;
          segments.push({
            startSec: Number(((ev.tStartMs ?? 0) / 1000).toFixed(2)),
            durationSec: Number(((ev.dDurationMs ?? 2000) / 1000).toFixed(2)),
            text: line,
          });
        }
        const joined = segments
          .map((s) => s.text)
          .join(' ')
          .replace(/\s+/g, ' ')
          .trim();
        if (joined.length > 20) {
          return { text: joined.slice(0, 18000), segments };
        }
      }
    }
  } catch {
    // Fall through to XML
  }

  // Fallback to XML (<text start="..." dur="..."> or <p t="..." d="...">)
  try {
    const res = await fetch(baseUrl, { headers, signal: AbortSignal.timeout(7000) });
    if (res.ok) {
      const xml = await res.text();
      const textMatches = [...xml.matchAll(/<text([^>]*)>([\s\S]*?)<\/text>/g)];
      if (textMatches.length > 0) {
        const segments: TranscriptSegment[] = [];
        for (const m of textMatches) {
          const attrs = m[1] || '';
          const startMatch = attrs.match(/start="([\d.]+)"/);
          const durMatch = attrs.match(/dur="([\d.]+)"/);
          const clean = decodeHtmlEntities(m[2]);
          if (!clean) continue;
          segments.push({
            startSec: startMatch ? Number(startMatch[1]) : 0,
            durationSec: durMatch ? Number(durMatch[1]) : 2,
            text: clean,
          });
        }
        return {
          text: segments.map((s) => s.text).join(' ').slice(0, 18000),
          segments,
        };
      }
      const pMatches = [...xml.matchAll(/<p([^>]*)>([\s\S]*?)<\/p>/g)];
      if (pMatches.length > 0) {
        const segments: TranscriptSegment[] = [];
        for (const m of pMatches) {
          const attrs = m[1] || '';
          const tMatch = attrs.match(/\bt="(\d+)"/);
          const dMatch = attrs.match(/\bd="(\d+)"/);
          const clean = decodeHtmlEntities(m[2].replace(/<[^>]+>/g, ' '));
          if (!clean) continue;
          segments.push({
            startSec: tMatch ? Number(tMatch[1]) / 1000 : 0,
            durationSec: dMatch ? Number(dMatch[1]) / 1000 : 2,
            text: clean,
          });
        }
        return {
          text: segments.map((s) => s.text).join(' ').slice(0, 18000),
          segments,
        };
      }
    }
  } catch {
    // Ignore
  }

  return { text: '', segments: [] };
}

/**
 * Fallback via YouTube InnerTube player API (works even when watch HTML strips captionTracks)
 */
async function fetchViaInnertube(videoId: string): Promise<{
  title?: string;
  author?: string;
  shortDescription?: string;
  keywords?: string[];
  captionTracks?: { baseUrl: string; languageCode: string; kind?: string }[];
} | null> {
  try {
    const res = await fetch('https://www.youtube.com/youtubei/v1/player?prettyPrint=false', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'com.google.android.youtube/19.29.37 (Linux; U; Android 14) gzip',
      },
      body: JSON.stringify({
        videoId,
        context: {
          client: {
            clientName: 'ANDROID',
            clientVersion: '19.29.37',
            hl: 'ja',
            gl: 'JP',
          },
        },
      }),
      signal: AbortSignal.timeout(7000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      videoDetails?: {
        title?: string;
        author?: string;
        shortDescription?: string;
        keywords?: string[];
      };
      captions?: {
        playerCaptionsTracklistRenderer?: {
          captionTracks?: { baseUrl: string; languageCode: string; kind?: string }[];
        };
      };
    };
    return {
      title: data.videoDetails?.title,
      author: data.videoDetails?.author,
      shortDescription: data.videoDetails?.shortDescription,
      keywords: data.videoDetails?.keywords,
      captionTracks: data.captions?.playerCaptionsTracklistRenderer?.captionTracks,
    };
  } catch {
    return null;
  }
}

export async function fetchYoutubeVideoMeta(videoId: string): Promise<YoutubeVideoMeta> {
  const canonicalUrl = `https://www.youtube.com/watch?v=${videoId}`;
  const thumbnailUrl = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

  const reqHeaders = {
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36',
    'Accept-Language': 'ja,en-US;q=0.9,en;q=0.8',
  };

  let title = '';
  let channel = '';
  let description = '';
  let keywords: string[] = [];
  let chapters: string[] = [];
  let chapterTimestamps: { timeSec: number; title: string }[] = [];
  let transcript = '';
  let transcriptSegments: TranscriptSegment[] = [];
  let transcriptLang: string | undefined;
  let captionTracks: { baseUrl: string; languageCode: string; kind?: string }[] = [];

  // 1. Fetch watch page HTML for playerResponse + chapters
  try {
    const res = await fetch(canonicalUrl, {
      headers: reqHeaders,
      signal: AbortSignal.timeout(9000),
    });

    if (res.ok) {
      const html = await res.text();
      const playerJsonStr = extractBalancedJson(html, 'var ytInitialPlayerResponse =');
      if (playerJsonStr) {
        const player = JSON.parse(playerJsonStr) as {
          videoDetails?: {
            title?: string;
            author?: string;
            shortDescription?: string;
            keywords?: string[];
          };
          captions?: {
            playerCaptionsTracklistRenderer?: {
              captionTracks?: {
                baseUrl: string;
                languageCode: string;
                kind?: string;
              }[];
            };
          };
        };

        title = player.videoDetails?.title || '';
        channel = player.videoDetails?.author || '';
        description = player.videoDetails?.shortDescription || '';
        keywords = player.videoDetails?.keywords ?? [];
        captionTracks =
          player.captions?.playerCaptionsTracklistRenderer?.captionTracks ?? [];
      }

      // Extract chapters from ytInitialData if present
      const chapterMatches = [...html.matchAll(/"chapterRenderer":\{"title":\{"simpleText":"([^"]+)"\}/g)];
      if (chapterMatches.length > 0) {
        chapters = [...new Set(chapterMatches.map((m) => decodeHtmlEntities(m[1])))];
      }
    }
  } catch {
    // Fallback below
  }

  // 2. If captionTracks or description missing, try InnerTube Android API
  if (captionTracks.length === 0 || !description) {
    const it = await fetchViaInnertube(videoId);
    if (it) {
      if (!title && it.title) title = it.title;
      if (!channel && it.author) channel = it.author;
      if (!description && it.shortDescription) description = it.shortDescription;
      if (keywords.length === 0 && it.keywords) keywords = it.keywords;
      if (captionTracks.length === 0 && it.captionTracks) captionTracks = it.captionTracks;
    }
  }

  // 3. Also parse timestamped chapters from description (e.g. "01:20 装備紹介")
  if (description) {
    for (const rawLine of description.split('\n')) {
      const m = rawLine.trim().match(/^(\d{1,2}:\d{2}(?::\d{2})?)\s+(.+)$/);
      if (m) {
        chapterTimestamps.push({
          timeSec: parseChapterTimestampSec(m[1]),
          title: m[2].trim(),
        });
      }
    }
    if (chapters.length === 0 && chapterTimestamps.length > 0) {
      chapters = [...new Set(chapterTimestamps.map((c) => c.title))];
    }
  }

  // 4. Fetch best caption track (prefer manual ja -> auto ja -> manual en -> auto en)
  if (captionTracks.length > 0) {
    const preferredTrack =
      captionTracks.find((t) => t.languageCode === 'ja' && t.kind !== 'asr') ||
      captionTracks.find((t) => t.languageCode === 'ja') ||
      captionTracks.find((t) => t.languageCode.startsWith('en') && t.kind !== 'asr') ||
      captionTracks.find((t) => t.languageCode.startsWith('en')) ||
      captionTracks[0];

    if (preferredTrack?.baseUrl) {
      const cap = await fetchCaptionData(preferredTrack.baseUrl, reqHeaders);
      transcript = cap.text;
      transcriptSegments = cap.segments;
      if (transcript) transcriptLang = preferredTrack.languageCode;
    }
  }

  // 5. Fallback to oEmbed if title still missing
  if (!title) {
    try {
      const oRes = await fetch(
        `https://www.youtube.com/oembed?url=${encodeURIComponent(canonicalUrl)}&format=json`,
        { signal: AbortSignal.timeout(5000) }
      );
      if (oRes.ok) {
        const oJson = (await oRes.json()) as { title?: string; author_name?: string };
        title = oJson.title || title;
        channel = oJson.author_name || channel;
      }
    } catch {
      // Ignore
    }
  }

  return {
    videoId,
    url: canonicalUrl,
    title: title || `YouTube Build (${videoId})`,
    channel: channel || 'YouTube',
    description,
    keywords,
    chapters,
    chapterTimestamps,
    transcript,
    transcriptSegments,
    transcriptLang,
    thumbnailUrl,
    hasTranscript: transcript.length > 0,
  };
}

/* =========================================================
 * AI / Structured Payload -> Validated DivisionBuild
 * ========================================================= */

interface RawExtractedGear {
  rarity?: 'brand' | 'gearset' | 'named' | 'exotic';
  itemId?: string;
  namedId?: string;
  videoNameJa?: string;
  videoNameEn?: string;
  coreType?: CoreAttributeType;
  attributes?: StatKey[];
  talentId?: string | null;
  talentNameJa?: string | null;
  modStat?: StatKey;
  expertise?: number | null;
  prototypeEnabled?: boolean;
  prototypeAugmentId?: PrototypeAugmentId | null;
  prototypeAugmentLevel?: number | null;
  schematicId?: string | null;
  schematicNameJa?: string | null;
  schematicBonusStat?: StatKey | null;
}

interface RawExtractedWeapon {
  weaponId?: string | null;
  videoNameJa?: string | null;
  videoNameEn?: string | null;
  weaponCategory?: WeaponCategory | null;
  weaponRarity?: 'highend' | 'named' | 'exotic' | null;
  attribute3Stat?: StatKey | null;
  talentId?: string | null;
  talentNameJa?: string | null;
  mods?: {
    optics?: string | null;
    underbarrel?: string | null;
    magazine?: string | null;
    muzzle?: string | null;
  } | null;
  expertise?: number | null;
  prototypeEnabled?: boolean;
  prototypeAugmentId?: PrototypeAugmentId | null;
  prototypeAugmentLevel?: number | null;
  schematicId?: string | null;
  schematicNameJa?: string | null;
  schematicBonusStat?: StatKey | null;
}

interface RawExtractedBuild {
  buildName?: string;
  summary?: string;
  specializationId?: string | null;
  grenadeId?: string | null;
  skills?: (string | null)[];
  weapons?: {
    primary?: RawExtractedWeapon | null;
    secondary?: RawExtractedWeapon | null;
    sidearm?: RawExtractedWeapon | null;
  } | null;
  gear?: Partial<Record<GearSlot, RawExtractedGear>>;
  preferPfeMods?: boolean;
  preferHeadshot?: boolean;
  preferSkill?: boolean;
  preferSkillRepair?: boolean;
  preferArmorRegen?: boolean;
  preferStatusEffects?: boolean;
  observedStats?: Partial<Record<GearModStatKey, number | null>> | null;
  detectedItems?: string[];
  assumedNotes?: string[];
}

const PLACEHOLDER_VALUE_RE =
  /^(?:null|none|n\/a|na|unknown|unselected|empty|なし|無し|不明|未確認|未選択|未装備|未設定|未記載|特になし|自由|任意|お好み|[-ー—–]+)$/i;

function cleanExplicitLabel(s?: string | null): string {
  const trimmed = (s || '').trim();
  if (!trimmed || PLACEHOLDER_VALUE_RE.test(trimmed)) return '';
  return trimmed;
}

function normalizeMatchText(s?: string | null): string {
  if (!s) return '';
  return s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/ヴ/g, 'ブ')
    .replace(/^(?:ザ・|ザ|the\s+)/i, '')
    .replace(/[\s　・'’"`「」『』()（）\[\]【】_\-.,:：/／]/g, '');
}

const SIDEARM_COMPATIBLE_IDS = new Set([
  'double_barrel_sawed_off',
  'boomstick',
  'firestarter_sg',
]);

function resolveSchematicId(
  rawId?: string | null,
  rawNameJa?: string | null,
  target?: 'weapon' | 'brand' | 'gearset',
  weaponCategory?: WeaponCategory,
  gearSlot?: GearSlot
): string | null {
  const candidates = [cleanExplicitLabel(rawId), cleanExplicitLabel(rawNameJa)].filter(Boolean);
  if (candidates.length === 0) return null;
  const pool = PROTOTYPE_SCHEMATICS.filter((s) => {
    if (target && s.target !== target) return false;
    if (target === 'weapon' && s.weaponCategory && weaponCategory && s.weaponCategory !== weaponCategory) {
      return false;
    }
    if (target && target !== 'weapon' && s.gearSlot && gearSlot && s.gearSlot !== gearSlot) {
      return false;
    }
    return true;
  });
  for (const c of candidates) {
    const exactId = pool.find((s) => s.id === c);
    if (exactId) return exactId.id;
    const nc = normalizeMatchText(c);
    if (!nc) continue;
    const exactName = pool.find((s) => normalizeMatchText(s.nameJa) === nc);
    if (exactName) return exactName.id;
  }
  return null;
}

const CATEGORY_BASE_WEAPON: Record<WeaponCategory, string> = {
  ar: 'police_m4',
  smg: 'vector_sbr_9mm',
  lmg: 'gr9',
  rifle: 'classic_m1a',
  mmr: 'sr1',
  shotgun: 'm870_express',
  pistol: 'diceros_custom',
};

function inferWeaponCategoryFromName(name?: string | null): WeaponCategory {
  if (!name) return 'ar';
  const s = name.normalize('NFKC').toLowerCase();
  if (/ピストル|ハンドガン|リボルバー|pistol|revolver|m1911|m9|pf45|px4|93r|x-?45|orbit|prophet|harvest|d50|diceros|kard|ケルド|regulus|レグルス|mosquito|モスキート/.test(s)) {
    return 'pistol';
  }
  if (/マークスマン|スナイパー|mmr|sniper|marksman|m700|model 700|m44|svd|g28|srs|sr-?1|mantis|マンティス|nemesis|ネメシス|white death|ホワイトデス/.test(s)) {
    return 'mmr';
  }
  if (/ショットガン|shotgun|m870|spas|ksg|super 90|acs-?12|sasg|six12|kuiper|mop|モップ|lefty|レフティ|scorpio|スコーピオ|sheriff|シェリフ|rock.*roll|ロックンロール/.test(s)) {
    return 'shotgun';
  }
  if (/ライトマシンガン|マシンガン|lmg|m60|m249|mg5|rpk|l86|stoner|negev|carnage|sleipnir|good times|gr-?9|pestilence|ペスティレンス|bluescreen|ブルースクリーン|bullet king|ブレットキング|iron lung|アイアンラング/.test(s)) {
    return 'lmg';
  }
  if (/サブマシンガン|smg|mp5|mp7|mpx|p90|ump|vector|ヴェクター|ベクター|t821|pp-?19|banshee|apartment|safety distance|cold relations|ouroboros|ウロボロス|backfire|バックファイア|chatterbox|チャッターボックス|lady death|レディーデス|dark winter|ダークウィンター/.test(s)) {
    return 'smg';
  }
  if (/ライフル|rifle|m1a|mk17|sig 716|lvoa|usc|m16|mdr|diamondback|ダイアモンドバック|ravenous|ラベナス|doctor home|ドクターホーム|baker|harmony|virginian|everlasting/.test(s)) {
    return 'rifle';
  }
  return 'ar';
}

function matchWeaponFromCatalog(
  raw: RawExtractedWeapon | null | undefined,
  slot: 'primary' | 'secondary' | 'sidearm'
) {
  const isSidearm = slot === 'sidearm';
  const pool = WEAPONS.filter((w) =>
    isSidearm
      ? w.category === 'pistol' || SIDEARM_COMPATIBLE_IDS.has(w.id)
      : w.category !== 'pistol'
  );
  const candidates = [
    cleanExplicitLabel(raw?.weaponId),
    cleanExplicitLabel(raw?.videoNameJa),
    cleanExplicitLabel(raw?.videoNameEn),
  ].filter(Boolean);

  if (candidates.length === 0) return null;

  // 1. Exact ID match
  for (const c of candidates) {
    const exactId = pool.find((w) => w.id === c);
    if (exactId) return exactId;
  }

  // 2. Normalized exact match against id / nameJa / nameEn / aliases
  for (const c of candidates) {
    const nc = normalizeMatchText(c);
    if (!nc) continue;
    const exactNorm = pool.find(
      (w) =>
        normalizeMatchText(w.id) === nc ||
        normalizeMatchText(w.nameJa) === nc ||
        normalizeMatchText(w.nameEn) === nc ||
        (ALIAS_MAP.weapons[w.id] ?? []).some((a) => normalizeMatchText(a) === nc)
    );
    if (exactNorm) return exactNorm;
  }

  // 3. Controlled longest normalized substring match (prevent short 2-char false hijacks)
  let best: { def: (typeof WEAPONS)[number]; score: number; ratio: number } | null = null;
  for (const c of candidates) {
    const nc = normalizeMatchText(c);
    if (nc.length < 3) continue;
    for (const w of pool) {
      const keys = [w.nameJa, w.nameEn, ...(ALIAS_MAP.weapons[w.id] ?? [])]
        .map(normalizeMatchText)
        .filter((k) => k.length >= 3);
      for (const k of keys) {
        if (nc.includes(k) || k.includes(nc)) {
          const minLen = Math.min(nc.length, k.length);
          const maxLen = Math.max(nc.length, k.length);
          const ratio = minLen / maxLen;
          if (ratio < 0.45 && minLen < 5) continue;
          if (!best || minLen > best.score || (minLen === best.score && ratio > best.ratio)) {
            best = { def: w, score: minLen, ratio };
          }
        }
      }
    }
  }

  return best?.def ?? null;
}

function resolveWeaponTalent(
  raw: RawExtractedWeapon | null | undefined,
  def: (typeof WEAPONS)[number],
  isCustomWeapon: boolean
): { talentId: string | null; customTalentNameJa?: string } {
  if (!isCustomWeapon && def.rarity === 'exotic') {
    return { talentId: null };
  }
  if (!isCustomWeapon && def.fixedTalentId) {
    return { talentId: def.fixedTalentId };
  }

  const candidates = [cleanExplicitLabel(raw?.talentId), cleanExplicitLabel(raw?.talentNameJa)].filter(
    Boolean
  );
  if (candidates.length === 0) {
    // Faithful mode: never fabricate a default talent when none was confirmed in the video
    return { talentId: null };
  }

  const nonPerfect = WEAPON_TALENTS.filter((t) => !t.isPerfect);

  for (const c of candidates) {
    const exactId = WEAPON_TALENTS.find((t) => t.id === c);
    if (exactId) {
      return { talentId: exactId.id };
    }
    const nc = normalizeMatchText(c);
    if (!nc) continue;
    const byNorm = nonPerfect.find(
      (t) =>
        normalizeMatchText(t.id) === nc ||
        normalizeMatchText(t.nameJa) === nc ||
        normalizeMatchText(t.nameEn) === nc ||
        (ALIAS_MAP.weaponTalents[t.id] ?? []).some((a) => {
          const na = normalizeMatchText(a);
          return na === nc || (na.length >= 3 && nc.includes(na));
        })
    );
    if (byNorm) return { talentId: byNorm.id };
  }

  const customTalent = cleanExplicitLabel(raw?.talentNameJa) || cleanExplicitLabel(raw?.talentId);
  if (customTalent) {
    return { talentId: null, customTalentNameJa: customTalent };
  }
  return { talentId: null };
}

function makeEmptyWeapon(slot: 'primary' | 'secondary' | 'sidearm'): EquippedWeapon {
  return {
    slot,
    weaponId: '',
    core1Value: 0,
    core2Value: 0,
    attribute3: { stat: 'dtooc', value: 0 },
    talentId: null,
    mods: { optics: null, underbarrel: null, magazine: null, muzzle: null },
    expertise: 0,
  };
}

function makeFaithfulWeapon(
  slot: 'primary' | 'secondary' | 'sidearm',
  raw?: RawExtractedWeapon | null
): EquippedWeapon {
  const matched = matchWeaponFromCatalog(raw, slot);
  const rawLabelJa = cleanExplicitLabel(raw?.videoNameJa);
  const rawLabelEn = cleanExplicitLabel(raw?.videoNameEn);
  const rawFallbackLabel = cleanExplicitLabel(raw?.weaponId);
  const hasExplicitVideoWeapon = Boolean(rawLabelJa || rawLabelEn || rawFallbackLabel);

  // Faithful mode: NEVER auto-fill undetected weapon slots with St. Elmo / Rock n' Roll / TDI Kard!
  if (!matched && !hasExplicitVideoWeapon) {
    return makeEmptyWeapon(slot);
  }

  let def: (typeof WEAPONS)[number];
  let customNameJa: string | undefined;
  let customNameEn: string | undefined;
  let isCustomWeapon = false;

  if (matched) {
    def = matched;
  } else {
    const inferredCat: WeaponCategory =
      slot === 'sidearm'
        ? 'pistol'
        : raw?.weaponCategory && raw.weaponCategory !== 'pistol'
        ? raw.weaponCategory
        : inferWeaponCategoryFromName(rawLabelJa || rawLabelEn || rawFallbackLabel);
    const baseId =
      CATEGORY_BASE_WEAPON[inferredCat] || (slot === 'sidearm' ? 'diceros_custom' : 'police_m4');
    def = WEAPONS.find((w) => w.id === baseId) || WEAPONS[0];
    customNameJa = rawLabelJa || rawLabelEn || rawFallbackLabel;
    customNameEn = rawLabelEn && rawLabelEn !== customNameJa ? rawLabelEn : undefined;
    isCustomWeapon = true;
  }

  const { talentId: validTalent, customTalentNameJa } = resolveWeaponTalent(
    raw,
    def,
    isCustomWeapon
  );

  const hasExplicitAttr3 = Boolean(
    raw?.attribute3Stat && STAT_META[raw.attribute3Stat]?.weaponAttr3Max
  );
  const attr3Stat: StatKey = hasExplicitAttr3 ? raw!.attribute3Stat! : 'dtooc';
  const attr3Val = hasExplicitAttr3 ? STAT_META[attr3Stat]?.weaponAttr3Max ?? 10 : 0;

  const validMod = (
    id: string | null | undefined,
    modSlot: 'optics' | 'underbarrel' | 'magazine' | 'muzzle'
  ) => (id && WEAPON_MODS.some((m) => m.id === id && m.slot === modSlot) ? id : null);

  const validAug = PROTOTYPE_AUGMENTS.find((a) => a.id === raw?.prototypeAugmentId)?.id;
  const resolvedSchematicId = resolveSchematicId(
    raw?.schematicId,
    raw?.schematicNameJa,
    'weapon',
    def.category
  );
  const schemStat =
    !resolvedSchematicId &&
    raw?.schematicBonusStat &&
    STAT_META[raw.schematicBonusStat]?.weaponAttr3Max
      ? raw.schematicBonusStat
      : null;

  return {
    slot,
    weaponId: def.id,
    customNameJa,
    customNameEn,
    customTalentNameJa,
    core1Value: 15,
    core2Value: def.core2Max,
    attribute3: { stat: attr3Stat, value: attr3Val },
    talentId: validTalent,
    mods:
      !isCustomWeapon && def.rarity === 'exotic'
        ? { optics: null, underbarrel: null, magazine: null, muzzle: null }
        : {
            optics: validMod(raw?.mods?.optics, 'optics'),
            underbarrel: validMod(raw?.mods?.underbarrel, 'underbarrel'),
            magazine: validMod(raw?.mods?.magazine, 'magazine'),
            muzzle: validMod(raw?.mods?.muzzle, 'muzzle'),
          },
    expertise:
      raw?.expertise != null ? Math.min(30, Math.max(0, Math.round(raw.expertise))) : 0,
    prototype:
      (!isCustomWeapon && def.rarity === 'exotic') || !raw?.prototypeEnabled
        ? undefined
        : {
            enabled: true,
            augmentId: validAug ?? 'echo',
            augmentLevel: Math.min(
              10,
              Math.max(1, Math.round(raw?.prototypeAugmentLevel ?? 10))
            ),
            schematicId: resolvedSchematicId,
            schematicBonus: schemStat
              ? { stat: schemStat, value: STAT_META[schemStat].weaponAttr3Max ?? 10 }
              : null,
          },
  };
}

function matchGearTalent(
  raw: RawExtractedGear | undefined,
  slot: GearSlot,
  defaultTalentId: string | null
): { talentId: string | null; customTalentNameJa?: string } {
  if (slot !== 'chest' && slot !== 'backpack') return { talentId: null };
  const candidates = [raw?.talentId, raw?.talentNameJa]
    .map((v) => v?.trim())
    .filter((v): v is string => Boolean(v));
  const pool = GEAR_TALENTS.filter((t) => t.slot === slot);

  for (const c of candidates) {
    const exactId = pool.find((t) => t.id === c);
    if (exactId) return { talentId: exactId.id };
    const nc = normalizeMatchText(c);
    if (!nc) continue;
    const byNorm = pool.find(
      (t) =>
        normalizeMatchText(t.id) === nc ||
        normalizeMatchText(t.nameJa) === nc ||
        normalizeMatchText(t.nameEn) === nc ||
        (ALIAS_MAP.talents[t.id] ?? []).some((a) => {
          const na = normalizeMatchText(a);
          return na === nc || (na.length >= 3 && nc.includes(na));
        })
    );
    if (byNorm) return { talentId: byNorm.id };
  }

  const customTalent = (raw?.talentNameJa || raw?.talentId || '').trim();
  if (customTalent && !['null', 'none', 'なし', '不明'].includes(customTalent.toLowerCase())) {
    return { talentId: defaultTalentId, customTalentNameJa: customTalent };
  }
  return { talentId: defaultTalentId };
}

function findMatchingExotic(candidates: string[], slot: GearSlot) {
  const pool = EXOTIC_GEARS.filter((e) => e.slot === slot);
  for (const c of candidates) {
    const exact = pool.find((e) => e.id === c);
    if (exact) return exact;
    const nc = normalizeMatchText(c);
    if (!nc) continue;
    const norm = pool.find(
      (e) =>
        normalizeMatchText(e.id) === nc ||
        normalizeMatchText(e.nameJa) === nc ||
        normalizeMatchText(e.nameEn) === nc ||
        (ALIAS_MAP.exotics[e.id] ?? []).some((a) => {
          const na = normalizeMatchText(a);
          return na === nc || (na.length >= 3 && nc.includes(na));
        })
    );
    if (norm) return norm;
  }
  return null;
}

function findMatchingNamed(candidates: string[], slot: GearSlot) {
  const pool = NAMED_GEARS.filter((n) => n.slot === slot);
  for (const c of candidates) {
    const exact = pool.find((n) => n.id === c);
    if (exact) return exact;
    const nc = normalizeMatchText(c);
    if (!nc) continue;
    const norm = pool.find(
      (n) =>
        normalizeMatchText(n.id) === nc ||
        normalizeMatchText(n.nameJa) === nc ||
        normalizeMatchText(n.nameEn) === nc ||
        (ALIAS_MAP.named[n.id] ?? []).some((a) => {
          const na = normalizeMatchText(a);
          return na === nc || (na.length >= 3 && nc.includes(na));
        })
    );
    if (norm) return norm;
  }
  return null;
}

function findMatchingGearSet(candidates: string[]) {
  for (const c of candidates) {
    const exact = GEAR_SETS.find((g) => g.id === c);
    if (exact) return exact;
    const nc = normalizeMatchText(c);
    if (!nc) continue;
    const norm = GEAR_SETS.find(
      (g) =>
        normalizeMatchText(g.id) === nc ||
        normalizeMatchText(g.nameJa) === nc ||
        normalizeMatchText(g.nameEn) === nc ||
        (ALIAS_MAP.gearSets[g.id] ?? []).some((a) => {
          const na = normalizeMatchText(a);
          return na === nc || (na.length >= 3 && nc.includes(na));
        })
    );
    if (norm) return norm;
  }
  return null;
}

function findMatchingBrand(candidates: string[]) {
  for (const c of candidates) {
    const exact = BRANDS.find((b) => b.id === c);
    if (exact) return exact;
    const nc = normalizeMatchText(c);
    if (!nc) continue;
    const norm = BRANDS.find(
      (b) =>
        normalizeMatchText(b.id) === nc ||
        normalizeMatchText(b.nameJa) === nc ||
        normalizeMatchText(b.nameEn) === nc ||
        (ALIAS_MAP.brands[b.id] ?? []).some((a) => {
          const na = normalizeMatchText(a);
          return na === nc || (na.length >= 2 && nc.includes(na));
        })
    );
    if (norm) return norm;
  }
  return null;
}

const OBSERVED_STAT_RANGES: Record<GearModStatKey, { min: number; max: number }> = {
  chc: { min: 10, max: 60 },
  chd: { min: 25, max: 450 },
  hsd: { min: 45, max: 500 },
  pfe: { min: 10, max: 80 },
  incoming_repairs: { min: 15, max: 140 },
  skill_haste: { min: 10, max: 260 },
  skill_repair: { min: 15, max: 350 },
  skill_duration: { min: 10, max: 180 },
};

const OBSERVED_MOD_STAT_KEYS = Object.keys(OBSERVED_STAT_RANGES) as GearModStatKey[];

function sanitizeObservedStats(
  raw?: Partial<Record<GearModStatKey, number | null>> | null
): ObservedStatsScreen {
  const out: ObservedStatsScreen = {};
  if (!raw) return out;
  for (const key of OBSERVED_MOD_STAT_KEYS) {
    const val = raw[key];
    if (typeof val !== 'number' || !Number.isFinite(val)) continue;
    const range = OBSERVED_STAT_RANGES[key];
    if (range && val >= range.min && val <= range.max) {
      out[key] = Number(val.toFixed(1));
    }
  }
  return out;
}

/**
 * Extract confirmed Stats-screen totals from description / notes / transcript.
 * Avoids matching single-item "+6%" rolls by requiring total-stat phrasing or realistic total ranges.
 */
function extractObservedStatsFromText(text: string): ObservedStatsScreen {
  const out: ObservedStatsScreen = {};
  if (!text) return out;
  const normalized = text.normalize('NFKC');

  const patterns: Record<GearModStatKey, RegExp[]> = {
    chc: [
      /(?:クリティカル(?:ヒット)?率|クリ率|chc|crit(?:ical)?\s*(?:hit\s*)?chance)\s*(?:は|が|:|：|=|＝|\s)?\s*(\d{1,2}(?:\.\d)?)\s*%/gi,
    ],
    chd: [
      /(?:クリティカル(?:ヒット)?ダメージ|クリダメ|chd|crit(?:ical)?\s*(?:hit\s*)?damage)\s*(?:は|が|:|：|=|＝|\s)?\s*(\d{2,3}(?:\.\d)?)\s*%/gi,
    ],
    hsd: [
      /(?:ヘッドショットダメージ|ヘドショダメ|hsd|headshot\s*damage)\s*(?:は|が|:|：|=|＝|\s)?\s*(\d{2,3}(?:\.\d)?)\s*%/gi,
    ],
    pfe: [
      /(?:対?エリート防御|pfe|protection\s*from\s*elites?)\s*(?:は|が|:|：|=|＝|\s)?\s*(\d{2}(?:\.\d)?)\s*%/gi,
    ],
    incoming_repairs: [
      /(?:回復量増加|修復量|incoming\s*repairs?)\s*(?:は|が|:|：|=|＝|\s)?\s*(\d{2,3}(?:\.\d)?)\s*%/gi,
    ],
    skill_haste: [
      /(?:スキルヘイスト|skill\s*haste)\s*(?:は|が|:|：|=|＝|\s)?\s*(\d{2,3}(?:\.\d)?)\s*%/gi,
    ],
    skill_repair: [
      /(?:スキル修復|repair\s*skills?)\s*(?:は|が|:|：|=|＝|\s)?\s*(\d{2,3}(?:\.\d)?)\s*%/gi,
    ],
    skill_duration: [
      /(?:スキル持続時間|skill\s*duration)\s*(?:は|が|:|：|=|＝|\s)?\s*(\d{2,3}(?:\.\d)?)\s*%/gi,
    ],
  };

  for (const key of OBSERVED_MOD_STAT_KEYS) {
    const range = OBSERVED_STAT_RANGES[key];
    const modMax = STAT_META[key]?.gearModMax ?? 12;
    const keyPatterns = patterns[key];
    if (!range || !keyPatterns) continue;
    for (const re of keyPatterns) {
      let m: RegExpExecArray | null;
      while ((m = re.exec(normalized)) !== null) {
        // Skip explicit single-mod / additive mentions like "+6%" or "MOD 12%"
        const prefix = normalized.slice(Math.max(0, m.index - 8), m.index);
        const rawMatch = m[0];
        const val = Number(m[1]);
        if (!Number.isFinite(val)) continue;
        // Skip single-mod roll annotations when value <= single mod max and preceded by '+' or 'MOD'
        if (val <= modMax && (/[+＋]\s*$/.test(prefix) || /mod|モッド/i.test(prefix + rawMatch))) {
          continue;
        }
        if (val >= range.min && val <= range.max) {
          // Prefer the highest realistic total mentioned if multiple matches occur
          if (out[key] === undefined || val > out[key]!) {
            out[key] = Number(val.toFixed(1));
          }
        }
      }
    }
  }
  return out;
}

/**
 * Predict equipped Gear Mods by comparing confirmed Stats-screen numbers (observedStats)
 * against the exact baseline build calculated WITHOUT unconfirmed gear mod slots.
 */
function predictGearModsFromObservedStats(
  build: DivisionBuild,
  observedStats: ObservedStatsScreen,
  openModSlots: { slot: GearSlot; modIndex: number }[]
): { predictedMods: PredictedGearMod[]; summaryNotes: string[] } {
  const predictedMods: PredictedGearMod[] = [];
  const summaryNotes: string[] = [];

  const observedKeys = OBSERVED_MOD_STAT_KEYS.filter(
    (k) => typeof observedStats[k] === 'number'
  );
  if (observedKeys.length === 0 || openModSlots.length === 0) {
    return { predictedMods, summaryNotes };
  }

  const baseline = calculateBuild(build);
  const baseByKey = {} as Record<GearModStatKey, number>;
  const deltaByKey = {} as Record<GearModStatKey, number>;

  for (const k of observedKeys) {
    const baseVal = k === 'chc' ? baseline.rawChc : baseline.stats[k] ?? 0;
    baseByKey[k] = Number(baseVal.toFixed(1));
    deltaByKey[k] = Number((observedStats[k]! - baseVal).toFixed(1));
  }

  // Only consider stats whose observed total exceeds baseline by at least 35% of one mod
  const candidateKeys = observedKeys.filter((k) => {
    const unit = STAT_META[k].gearModMax ?? 12;
    if (k === 'chc' && baseByKey[k] >= 59.5) return false;
    return deltaByKey[k] >= unit * 0.35;
  });

  if (candidateKeys.length === 0) {
    return { predictedMods, summaryNotes };
  }

  // Mod-exclusive stats (pfe, incoming_repairs, skill_duration) get higher confidence weight
  const EXCLUSIVE_MOD_STATS = new Set<GearModStatKey>(['pfe', 'incoming_repairs', 'skill_duration']);
  const maxSlots = openModSlots.length;

  // Generate all multisets of size 0..maxSlots from candidateKeys (<= 165 combinations for K=3)
  const multisets: GearModStatKey[][] = [[]];
  const gen = (startIdx: number, current: GearModStatKey[]) => {
    if (current.length > 0) multisets.push([...current]);
    if (current.length === maxSlots) return;
    for (let i = startIdx; i < candidateKeys.length; i++) {
      current.push(candidateKeys[i]);
      gen(i, current);
      current.pop();
    }
  };
  gen(0, []);

  // Score each multiset against ALL observedStats
  let bestCombo: GearModStatKey[] = [];
  let bestScore = Number.POSITIVE_INFINITY;

  const scoreCombo = (combo: GearModStatKey[]): number => {
    const counts: Partial<Record<GearModStatKey, number>> = {};
    for (const k of combo) counts[k] = (counts[k] ?? 0) + 1;

    let totalErr = 0;
    for (const k of observedKeys) {
      const obs = observedStats[k]!;
      const base = baseByKey[k];
      const count = counts[k] ?? 0;
      const maxRoll = STAT_META[k].gearModMax ?? 12;
      // Typical effective roll range per mod (e.g. PFE 11-13%, CHD 10-12%, CHC 5-6%)
      const minRoll = k === 'pfe' ? 11 : Number((maxRoll * 0.8).toFixed(1));
      const addedMin = count * minRoll;
      const addedMax = count * maxRoll;
      const weight = EXCLUSIVE_MOD_STATS.has(k) ? 1.4 : 1.0;

      if (k === 'chc') {
        const predMin = Math.min(60, base + addedMin);
        const predMax = Math.min(60, base + addedMax);
        const dist = obs < predMin ? predMin - obs : obs > predMax ? obs - predMax : 0;
        // Penalize unnecessary overcap (>63% raw CHC)
        const overcapPenalty = count > 0 && base + addedMax > 63.5 ? (base + addedMax - 63.5) / 6 * 0.35 : 0;
        totalErr += (dist / maxRoll) * weight + overcapPenalty;
      } else {
        const predMin = base + addedMin;
        const predMax = base + addedMax;
        let dist = 0;
        if (obs < predMin) dist = predMin - obs;
        else if (obs > predMax) dist = obs - predMax;
        else {
          // Inside realistic roll range: slight preference for rolls close to max (or 12%/13% for PFE)
          const avgRoll = count > 0 ? (obs - base) / count : maxRoll;
          dist = Math.abs(maxRoll - avgRoll) * 0.08;
        }
        totalErr += (dist / maxRoll) * weight;
      }
    }

    // Tiny regularization so we don't add superfluous mods that don't reduce error
    return totalErr + combo.length * 0.02;
  };

  for (const combo of multisets) {
    const s = scoreCombo(combo);
    if (s < bestScore) {
      bestScore = s;
      bestCombo = combo;
    }
  }

  if (bestCombo.length === 0) {
    return { predictedMods, summaryNotes };
  }

  // Compute exact realistic per-mod roll values matching observed deltas (e.g. PFE 36% -> 12/12/12, 38% -> 13/13/12)
  const groupedCounts: Partial<Record<GearModStatKey, number>> = {};
  for (const k of bestCombo) groupedCounts[k] = (groupedCounts[k] ?? 0) + 1;

  const assignedList: { stat: GearModStatKey; value: number }[] = [];
  for (const [k, count] of Object.entries(groupedCounts) as [GearModStatKey, number][]) {
    const maxRoll = STAT_META[k].gearModMax ?? 12;
    const minRoll = k === 'pfe' ? 11 : Number((maxRoll * 0.75).toFixed(1));
    const delta = Math.max(0, deltaByKey[k]);

    if (k === 'pfe' && delta >= count * 11 && delta <= count * 13) {
      // Exact integer decomposition into 11/12/13% PFE mods (e.g. 38 -> 13, 13, 12)
      let rem = Math.round(delta);
      const rolls: number[] = [];
      for (let i = 0; i < count; i++) {
        const left = count - i;
        const v = Math.min(13, Math.max(11, Math.ceil(rem / left)));
        rolls.push(v);
        rem -= v;
      }
      for (const v of rolls) assignedList.push({ stat: k, value: v });
    } else if (k === 'chc' && observedStats.chc! >= 59.5) {
      // Capped at 60%: assume max 6% CHC mods
      for (let i = 0; i < count; i++) assignedList.push({ stat: k, value: maxRoll });
    } else {
      // Split delta evenly into realistic 0.5-step rolls clamped to [minRoll, maxRoll]
      const rawPerMod = delta / count;
      const clamped = Math.min(maxRoll, Math.max(minRoll, Math.round(rawPerMod * 2) / 2));
      for (let i = 0; i < count; i++) assignedList.push({ stat: k, value: clamped });
    }
  }

  // Assign predicted mods into the open gear mod slots
  assignedList.forEach((mod, idx) => {
    const target = openModSlots[idx];
    if (!target) return;
    build.gear[target.slot].mods[target.modIndex] = { stat: mod.stat, value: mod.value };
    predictedMods.push({
      slot: target.slot,
      modIndex: target.modIndex,
      stat: mod.stat,
      value: mod.value,
    });
  });

  // Build readable Japanese summary notes
  const byStatSummary = (Object.entries(groupedCounts) as [GearModStatKey, number][]).map(
    ([k, count]) => {
      const vals = assignedList.filter((a) => a.stat === k).map((a) => a.value);
      const uniqueVals = [...new Set(vals)];
      const valLabel =
        uniqueVals.length === 1
          ? `+${uniqueVals[0]}%×${count}`
          : vals.map((v) => `+${v}%`).join('/');
      return `${STAT_META[k].nameJa}(${valLabel}｜観測${observedStats[k]}%/基準${baseByKey[k]}%)`;
    }
  );
  summaryNotes.push(`ステータス画面から装備MOD予測: ${byStatSummary.join(' / ')}`);

  return { predictedMods, summaryNotes };
}

interface BuildExtractionOutput {
  build: DivisionBuild;
  observedStats: ObservedStatsScreen;
  predictedMods: PredictedGearMod[];
  modPredictionNotes: string[];
}

function buildFromExtracted(raw: RawExtractedBuild, meta: YoutubeVideoMeta): BuildExtractionOutput {
  const specId =
    SPECIALIZATIONS.find((s) => s.id === raw.specializationId)?.id ?? 'gunner';

  const rawGrenade = GRENADES.find((g) => g.id === raw.grenadeId);
  const grenadeId =
    rawGrenade && (!rawGrenade.specId || rawGrenade.specId === specId)
      ? rawGrenade.id
      : getDefaultGrenadeForSpec(specId);

  const skill0 = SKILLS.find((s) => s.id === raw.skills?.[0])?.id ?? '';
  const rawSkill1 = SKILLS.find((s) => s.id === raw.skills?.[1])?.id ?? '';
  const skill1 = rawSkill1 && rawSkill1 === skill0 ? '' : rawSkill1;

  // Weapons — 100% faithful to video (never auto-fill unconfirmed slots with fake defaults!)
  const wPrimary = makeFaithfulWeapon('primary', raw.weapons?.primary);
  let wSecondary = makeFaithfulWeapon('secondary', raw.weapons?.secondary);
  let wSidearm = makeFaithfulWeapon('sidearm', raw.weapons?.sidearm);

  let exoticWeaponUsed =
    Boolean(wPrimary.weaponId) &&
    !wPrimary.customNameJa &&
    WEAPONS.find((w) => w.id === wPrimary.weaponId)?.rarity === 'exotic';
  if (
    wSecondary.weaponId &&
    !wSecondary.customNameJa &&
    WEAPONS.find((w) => w.id === wSecondary.weaponId)?.rarity === 'exotic'
  ) {
    if (exoticWeaponUsed) {
      // Keep the video weapon's name visible as a custom non-exotic if both slots somehow had exotics
      const secDef = WEAPONS.find((w) => w.id === wSecondary.weaponId);
      wSecondary = makeFaithfulWeapon('secondary', {
        ...raw.weapons?.secondary,
        weaponId: undefined,
        videoNameJa: raw.weapons?.secondary?.videoNameJa || secDef?.nameJa,
        videoNameEn: raw.weapons?.secondary?.videoNameEn || secDef?.nameEn,
        weaponCategory: secDef?.category,
      });
    } else {
      exoticWeaponUsed = true;
    }
  }
  if (
    wSidearm.weaponId &&
    !wSidearm.customNameJa &&
    WEAPONS.find((w) => w.id === wSidearm.weaponId)?.rarity === 'exotic'
  ) {
    if (exoticWeaponUsed) {
      const sideDef = WEAPONS.find((w) => w.id === wSidearm.weaponId);
      wSidearm = makeFaithfulWeapon('sidearm', {
        ...raw.weapons?.sidearm,
        weaponId: undefined,
        videoNameJa: raw.weapons?.sidearm?.videoNameJa || sideDef?.nameJa,
        videoNameEn: raw.weapons?.sidearm?.videoNameEn || sideDef?.nameEn,
        weaponCategory: 'pistol',
      });
    }
  }

  // Gear (enforce max 1 exotic gear, preserve exact video item names if not in catalog)
  let exoticGearUsed = false;
  const gearRecord = {} as Record<GearSlot, EquippedGear>;

  const defaultAttr1: StatKey = raw.preferSkillRepair
    ? 'skill_repair'
    : raw.preferStatusEffects
    ? 'status_effects'
    : raw.preferSkill
    ? 'skill_damage'
    : raw.preferHeadshot
    ? 'hsd'
    : raw.preferArmorRegen
    ? 'armor_regen_flat'
    : 'chc';
  const defaultAttr2: StatKey = raw.preferSkillRepair
    ? 'skill_haste'
    : raw.preferStatusEffects
    ? 'skill_haste'
    : raw.preferSkill
    ? 'skill_haste'
    : raw.preferHeadshot
    ? 'weapon_handling'
    : raw.preferArmorRegen
    ? 'hazard_prot'
    : 'chd';
  const defaultModStat: StatKey = raw.preferPfeMods
    ? 'pfe'
    : raw.preferSkillRepair
    ? 'skill_repair'
    : raw.preferSkill
    ? 'skill_haste'
    : raw.preferHeadshot
    ? 'hsd'
    : 'chd';

  const observedStats = sanitizeObservedStats(raw.observedStats);
  const hasObservedStats = Object.keys(observedStats).length > 0;
  const openModSlots: { slot: GearSlot; modIndex: number }[] = [];

  for (const slot of GEAR_SLOTS_ORDER) {
    const slotMeta = GEAR_SLOT_META[slot];
    const rg = raw.gear?.[slot];

    const candidates = [rg?.namedId, rg?.itemId, rg?.videoNameJa, rg?.videoNameEn]
      .map((v) => v?.trim())
      .filter((v): v is string => Boolean(v));
    const videoNameJa = (rg?.videoNameJa || '').trim();
    const videoNameEn = (rg?.videoNameEn || '').trim();

    const validRawAttrs = (rg?.attributes ?? []).filter(
      (st) => STAT_META[st]?.gearMinorMax !== undefined
    );

    let attributes: StatBonus[] =
      validRawAttrs.length >= 2
        ? validRawAttrs.slice(0, 2).map((st) => ({
            stat: st,
            value: STAT_META[st].gearMinorMax ?? 10,
          }))
        : [
            { stat: validRawAttrs[0] ?? defaultAttr1, value: STAT_META[validRawAttrs[0] ?? defaultAttr1].gearMinorMax ?? 10 },
            { stat: defaultAttr2, value: STAT_META[defaultAttr2].gearMinorMax ?? 12 },
          ];

    let rarity: EquippedGear['rarity'] = rg?.rarity ?? 'brand';
    let itemId = rg?.itemId ?? 'ceska';
    let namedId: string | undefined = rg?.namedId;
    let customNameJa: string | undefined;
    let customNameEn: string | undefined;
    let customTalentNameJa: string | undefined;
    let coreType: CoreAttributeType = rg?.coreType ?? 'weapon_damage';
    let talentId: string | null =
      slot === 'chest' ? 'obliterate' : slot === 'backpack' ? 'vigilance' : null;
    let extraMod = false;

    // Cross-rarity intelligent catalog matching:
    // Respect declared rarity first, then fall back across other pools before treating as custom video item
    const matchedExotic = findMatchingExotic(candidates, slot);
    const matchedNamed = findMatchingNamed(candidates, slot);
    const matchedGearSet = findMatchingGearSet(candidates);
    const matchedBrand = findMatchingBrand(candidates);

    let resolved = false;

    if (matchedExotic && (!exoticGearUsed) && (rg?.rarity === 'exotic' || !matchedNamed)) {
      exoticGearUsed = true;
      rarity = 'exotic';
      itemId = matchedExotic.id;
      namedId = undefined;
      coreType = matchedExotic.defaultCore;
      attributes = [...matchedExotic.fixedAttributes];
      talentId = null;
      resolved = true;
    }

    if (!resolved && matchedNamed) {
      rarity = 'named';
      itemId = matchedNamed.brandId;
      namedId = matchedNamed.id;
      coreType = rg?.coreType ?? matchedNamed.defaultCore;
      extraMod = Boolean(matchedNamed.extraModSlot);
      if (matchedNamed.fixedAttribute) {
        const secondStat = validRawAttrs[0] ?? defaultAttr2;
        attributes = [
          matchedNamed.fixedAttribute,
          { stat: secondStat, value: STAT_META[secondStat].gearMinorMax ?? 12 },
        ];
      }
      if (matchedNamed.fixedTalentId) {
        talentId = matchedNamed.fixedTalentId;
      } else {
        const t = matchGearTalent(rg, slot, talentId);
        talentId = t.talentId;
        customTalentNameJa = t.customTalentNameJa;
      }
      resolved = true;
    }

    if (!resolved && matchedGearSet && (rg?.rarity === 'gearset' || !matchedBrand)) {
      rarity = 'gearset';
      itemId = matchedGearSet.id;
      namedId = undefined;
      coreType = rg?.coreType ?? matchedGearSet.defaultCore;
      const singleStat = validRawAttrs[0] ?? (raw.preferSkill ? 'skill_damage' : defaultAttr2);
      attributes = [
        { stat: singleStat, value: STAT_META[singleStat].gearMinorMax ?? 12 },
      ];
      talentId = null;
      resolved = true;
    }

    if (!resolved && matchedBrand) {
      // Check if video specified a custom named item belonging to this brand (not in NAMED_GEARS)
      const isUncatalogedNamed =
        rg?.rarity === 'named' &&
        Boolean(videoNameJa || videoNameEn) &&
        normalizeMatchText(videoNameJa) !== normalizeMatchText(matchedBrand.nameJa) &&
        normalizeMatchText(videoNameEn) !== normalizeMatchText(matchedBrand.nameEn);

      rarity = 'brand';
      itemId = matchedBrand.id;
      namedId = undefined;
      coreType = rg?.coreType ?? matchedBrand.defaultCore;
      if (isUncatalogedNamed) {
        customNameJa = videoNameJa || videoNameEn;
        customNameEn = videoNameEn && videoNameEn !== customNameJa ? videoNameEn : undefined;
      }
      const t = matchGearTalent(rg, slot, talentId);
      talentId = t.talentId;
      customTalentNameJa = t.customTalentNameJa;
      resolved = true;
    }

    if (!resolved) {
      // Item from video was NOT in our catalog — NEVER silently replace it with Ceska/Unit Alloys!
      const fallbackLabel = videoNameJa || videoNameEn || rg?.namedId || rg?.itemId || '';
      const neutralBrand =
        coreType === 'armor'
          ? 'gila'
          : coreType === 'skill_tier'
          ? 'empress'
          : 'ceska';
      rarity = 'brand';
      itemId = neutralBrand;
      namedId = undefined;
      if (fallbackLabel && !['ceska', 'unit_alloys', 'unknown', '不明'].includes(fallbackLabel.toLowerCase())) {
        customNameJa = fallbackLabel;
        customNameEn = videoNameEn && videoNameEn !== customNameJa ? videoNameEn : undefined;
      }
      const t = matchGearTalent(rg, slot, talentId);
      talentId = t.talentId;
      customTalentNameJa = t.customTalentNameJa;
    }

    const explicitModStat =
      rg?.modStat && STAT_META[rg.modStat]?.gearModMax ? rg.modStat : null;
    const modSlotCount = slotMeta.hasModSlot ? (extraMod ? 2 : 1) : 0;
    const mods: (StatBonus | null)[] = [];
    for (let mi = 0; mi < modSlotCount; mi++) {
      if (explicitModStat) {
        mods.push({ stat: explicitModStat, value: STAT_META[explicitModStat].gearModMax ?? 12 });
      } else if (hasObservedStats) {
        // Leave open for the Stats-screen residual solver to predict accurately
        mods.push(null);
        openModSlots.push({ slot, modIndex: mi });
      } else {
        mods.push({ stat: defaultModStat, value: STAT_META[defaultModStat].gearModMax ?? 12 });
      }
    }

    const validAug = PROTOTYPE_AUGMENTS.find((a) => a.id === rg?.prototypeAugmentId)?.id;
    const gearSchTarget = rarity === 'gearset' ? 'gearset' : 'brand';
    const resolvedGearSchematicId = resolveSchematicId(
      rg?.schematicId,
      rg?.schematicNameJa,
      gearSchTarget,
      undefined,
      slot
    );
    const schemStat =
      !resolvedGearSchematicId &&
      rg?.schematicBonusStat &&
      STAT_META[rg.schematicBonusStat]?.gearMinorMax
        ? rg.schematicBonusStat
        : null;

    gearRecord[slot] = {
      slot,
      rarity,
      itemId,
      namedId,
      customNameJa,
      customNameEn,
      customTalentNameJa,
      core: { type: coreType, value: CORE_META[coreType].max },
      attributes,
      mods,
      talentId,
      expertise: rg?.expertise != null ? Math.min(30, Math.max(0, Math.round(rg.expertise))) : 0,
      prototype:
        rarity !== 'exotic' && rg?.prototypeEnabled
          ? {
              enabled: true,
              augmentId: validAug ?? 'echo',
              augmentLevel: Math.min(
                10,
                Math.max(1, Math.round(rg?.prototypeAugmentLevel ?? 10))
              ),
              schematicId: resolvedGearSchematicId,
              schematicBonus: schemStat
                ? { stat: schemStat, value: STAT_META[schemStat].gearMinorMax ?? 12 }
                : null,
            }
          : undefined,
    };
  }

  const build: DivisionBuild = {
    id: `yt-${meta.videoId}-${Date.now()}`,
    name: (raw.buildName || meta.title).slice(0, 56),
    description:
      raw.summary ||
      `YouTube動画「${meta.title}」(${meta.channel}) から自動取り込み。\n元動画: ${meta.url}`,
    author: meta.channel || 'YouTube Import',
    updatedAt: new Date().toISOString().slice(0, 10),
    specializationId: specId,
    grenadeId,
    weapons: {
      primary: wPrimary,
      secondary: wSecondary,
      sidearm: wSidearm,
    },
    gear: gearRecord,
    skills: [skill0, skill1],
    shdWatch: { ...MAX_SHD_WATCH },
  };

  let predictedMods: PredictedGearMod[] = [];
  let modPredictionNotes: string[] = [];
  if (hasObservedStats && openModSlots.length > 0) {
    const solved = predictGearModsFromObservedStats(build, observedStats, openModSlots);
    predictedMods = solved.predictedMods;
    modPredictionNotes = solved.summaryNotes;
  }

  return { build, observedStats, predictedMods, modPredictionNotes };
}

/* =========================================================
 * Gemini Multimodal + Text Extractor (Enhanced Vision Prompt)
 * ========================================================= */

function buildGeminiCatalogPrompt(
  meta: YoutubeVideoMeta,
  extraNotes?: string,
  colorblindMode: ColorblindMode = 'auto'
): string {
  const catalog = {
    specializations: SPECIALIZATIONS.map((s) => `${s.id}:${s.nameJa}/${s.nameEn}(${s.signatureWeaponJa})`),
    grenades: GRENADES.map((g) => `${g.id}:${g.nameJa}/${g.nameEn}${g.specId ? `(spec=${g.specId})` : ''}`),
    skills: SKILLS.map((s) => `${s.id}:${s.variantJa}/${s.variantEn}`),
    weapons: WEAPONS.map((w) => `${w.id}(${w.category},${w.rarity}):${w.nameJa}/${w.nameEn}`),
    weaponTalents: WEAPON_TALENTS.filter((t) => !t.isPerfect).map(
      (t) => `${t.id}:${t.nameJa}/${t.nameEn}`
    ),
    weaponMods: WEAPON_MODS.map((m) => `${m.id}(${m.slot}):${m.nameJa}`),
    brands: BRANDS.map((b) => `${b.id}:${b.nameJa}/${b.nameEn}`),
    gearSets: GEAR_SETS.map((g) => `${g.id}:${g.nameJa}/${g.nameEn}`),
    namedGear: NAMED_GEARS.map((n) => `${n.id}(slot=${n.slot},brand=${n.brandId}):${n.nameJa}/${n.nameEn}`),
    exoticGear: EXOTIC_GEARS.map((e) => `${e.id}(slot=${e.slot}):${e.nameJa}/${e.nameEn}`),
    gearTalents: GEAR_TALENTS.filter((t) => !t.isPerfect).map(
      (t) => `${t.id}(${t.slot}):${t.nameJa}/${t.nameEn}`
    ),
    prototypeAugments: PROTOTYPE_AUGMENTS.map((a) => `${a.id}:${a.nameJa}/${a.nameEn}`),
    gearMinorStats: ['chc', 'chd', 'hsd', 'weapon_handling', 'armor_regen_flat', 'hazard_prot', 'explosive_res', 'health_flat', 'skill_damage', 'skill_haste', 'skill_repair', 'status_effects'],
    gearModStats: GEAR_MOD_STAT_KEYS,
    weaponAttr3Stats: ['dtooc', 'dta', 'dth', 'chc', 'chd', 'hsd', 'rate_of_fire', 'mag_size', 'reload_speed'],
  };

  return `あなたは『ディビジョン2 (The Division 2)』の専門ビルドアナリストです。
提供されたYouTube動画（映像・音声）およびメタデータ・チャプター・字幕から、動画の**メインで紹介されている最終ビルド**を**一切の推測補完なしに忠実に**抽出し、指定JSONのみで出力してください。

【絶対厳守ルール（無補完・忠実抽出）】
1. **動画内で実際に確認できたものだけを出力すること。確認できなかった項目を定番装備や推測値で勝手に埋めることは厳禁！**
   - **武器3枠 (primary / secondary / sidearm)**:
     - 動画のインベントリ画面・テロップ・音声・概要欄で**実際に確認できた枠だけ**オブジェクトを出力すること。
     - 動画で紹介されていない・画面に映っていない武器枠（例: セカンダリやサイドアームに触れていない場合）は **必ず null にする**こと（セント・エルモズエンジン、ロックンロール、TDIケルドカスタム等の定番武器で補完しないこと！）。
     - 確認できた武器は **videoNameJa（と分かれば videoNameEn）に動画内の実際の武器名をそのまま記載**し、カタログに一致するIDがあれば weaponId に設定すること。
     - 武器タレント・第3特性(attribute3Stat)・MOD・熟練度(expertise)・プロトタイプ・スケマティック(schematicNameJa)も**動画で確認できた項目だけ記載し、未確認の項目はすべて null にすること**。
   - **防具6部位**: 映像やテキストで確認できた装備名/ブランド名/セット名を videoNameJa / videoNameEn とカタログIDへ忠実に反映。プロトタイプ（紫枠）・オーグメント・スケマティック(schematicNameJa)も確認できた部位のみ有効化すること。防具MOD(modStat)は直接確認できた部位だけ設定し、未確認の部位は null にすること。
   - **ステータス画面の数値 (observedStats)**: 動画内でステータス画面（Statsタブ）が表示された、または音声・概要欄で合計ステータス値（クリティカル率 chc / クリティカルダメージ chd / ヘッドショットダメージ hsd / エリート防御 pfe / 回復量増加 incoming_repairs / スキルヘイスト skill_haste / スキル修復 skill_repair / スキル持続時間 skill_duration）が明言されている場合は、**必ず observedStats にその実数値を記載すること**（未確認の項目は null）。アプリ側でステータス画面との差分から装備MODを自動逆算・予測します！
   - **スペシャリゼーション**: 画面左上のシグネチャーウェポンまたは発言で確認できたもの（未確認なら null）。
   - **スキル2枠**: 確認できたスキルのみ配列に入れる（1つしか確認できなければ1要素、未確認なら空配列 []。勝手にクルセイダーシールドやリバイバーハイヴで埋めないこと！）。
   - **グレネード**: 確認できたもののみ（未確認なら null）。
2. 比較用や過去の装備（「以前は〇〇だった」「〇〇の代わりに△△」）は除外し、メイン構成のみを抽出すること。
3. エキゾチック武器は最大1つ、エキゾチック防具は最大1つまで。
4. detectedItems には動画内で確認できた要素を具体的に列挙し、assumedNotes には「動画内で未確認のため未選択のまま保持した枠」を正直に記載すること。
5. 【色覚設定・ギアセット／プロトタイプ色反転対応】投稿者がゲーム内の色覚モード（1型/2型/3型）を使用していると、ギアセットが水色・青・紫になり、逆にプロトタイプ装備が緑・ティール系になるなど「ギアセットとプロトタイプの色が反転」する場合があります。背景色だけでレアリティやプロトタイプ有無・コア色を判断せず、装備名テキスト・オーグメント名・タレント名・エンブレム形状（ギアセット透かし＋特性1枠 vs ブランドロゴ＋特性2枠）・コアアイコン形状（照準=赤/盾=青/バッテリー=黄）を必ず優先すること。
${buildColorblindPromptBlock(colorblindMode)}
【動画メタデータ】
タイトル: ${meta.title}
チャンネル: ${meta.channel}
タグ: ${meta.keywords.slice(0, 20).join(', ')}
チャプター: ${meta.chapters.slice(0, 20).join(' / ')}
概要欄:
${meta.description.slice(0, 4000)}

字幕:
${meta.transcript.slice(0, 9000)}
${extraNotes ? `\nユーザー補足メモ:\n${extraNotes.slice(0, 2000)}` : ''}

【有効IDカタログ】
${JSON.stringify(catalog)}

【出力JSONスキーマ（未確認の枠・項目は必ず null にすること）】
{
  "buildName": "日本語の簡潔なビルド名 (40文字以内)",
  "summary": "ビルドの強み・運用ポイント (日本語120文字以内)",
  "specializationId": "spec_id_or_null",
  "grenadeId": "grenade_id_or_null",
  "skills": ["confirmed_skill_id_1", "confirmed_skill_id_2"],
  "weapons": {
    "primary": { "weaponId": "catalog_id_or_null", "videoNameJa": "動画内の正確な武器名(日本語)", "videoNameEn": "English weapon name or null", "weaponCategory": "ar|smg|lmg|rifle|mmr|shotgun|pistol", "attribute3Stat": null, "talentId": null, "talentNameJa": null, "mods": { "optics": null, "underbarrel": null, "magazine": null, "muzzle": null }, "expertise": null, "prototypeEnabled": false, "prototypeAugmentId": null, "prototypeAugmentLevel": null, "schematicNameJa": null },
    "secondary": null,
    "sidearm": null
  },
  "gear": {
    "mask": { "rarity": "brand|gearset|named|exotic", "itemId": "catalog_id_or_empty", "namedId": null, "videoNameJa": "動画内の装備名/ブランド名/セット名", "videoNameEn": null, "coreType": "weapon_damage|armor|skill_tier", "attributes": [], "modStat": null, "expertise": null, "prototypeEnabled": false, "prototypeAugmentId": null, "prototypeAugmentLevel": null, "schematicNameJa": null },
    "backpack": null,
    "chest": null,
    "gloves": null,
    "holster": null,
    "kneepads": null
  },
  "preferPfeMods": false,
  "preferHeadshot": false,
  "preferSkill": false,
  "preferSkillRepair": false,
  "preferArmorRegen": false,
  "preferStatusEffects": false,
  "observedStats": { "chc": null, "chd": null, "hsd": null, "pfe": null, "incoming_repairs": null, "skill_haste": null, "skill_repair": null, "skill_duration": null },
  "detectedItems": ["動画で確認できた具体的な武器・装備・コア・タレント・オーグメント・スケマティック"],
  "assumedNotes": ["動画内で未確認のため未選択のまま保持した枠"],
  "detectedColorblindMode": "default|protanopia|deuteranopia|tritanopia"
}`;
}

async function callGeminiApi(
  apiKey: string,
  meta: YoutubeVideoMeta,
  includeVideoFile: boolean,
  extraNotes?: string,
  colorblindMode: ColorblindMode = 'auto'
): Promise<RawExtractedBuild> {
  const prompt = buildGeminiCatalogPrompt(meta, extraNotes, colorblindMode);
  const parts: Record<string, unknown>[] = [];
  if (includeVideoFile) {
    parts.push({
      file_data: {
        file_uri: meta.url,
      },
    });
  }
  parts.push({ text: prompt });

  const models = [
    'gemini-flash-latest',
    'gemini-flash-lite-latest',
    'gemini-3.5-flash-lite',
    'gemini-3.8-flash',
  ];
  let lastErr: Error = new Error('Gemini API call failed');

  for (const model of models) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
      apiKey
    )}`;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts }],
            generationConfig: {
              responseMimeType: 'application/json',
              temperature: 0.1,
            },
          }),
          signal: AbortSignal.timeout(includeVideoFile ? 90000 : 35000),
        });

        if (!res.ok) {
          const errText = await res.text().catch(() => '');
          lastErr = new Error(`Gemini ${model} (${res.status}): ${errText.slice(0, 180)}`);
          if (res.status === 503 && attempt === 0) {
            await new Promise((r) => setTimeout(r, 1500));
            continue;
          }
          break;
        }

        const data = (await res.json()) as {
          candidates?: { content?: { parts?: { text?: string }[] } }[];
        };
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) {
          lastErr = new Error(`Gemini ${model} returned empty response`);
          break;
        }

        const cleaned = text.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
        return JSON.parse(cleaned) as RawExtractedBuild;
      } catch (e) {
        lastErr = e instanceof Error ? e : new Error(String(e));
        break;
      }
    }
  }

  throw lastErr;
}

/* =========================================================
 * Weighted, Slot-Aware, ASR-Resilient Local Extractor
 * ========================================================= */

const ALIAS_MAP: {
  weapons: Record<string, string[]>;
  weaponTalents: Record<string, string[]>;
  gearSets: Record<string, string[]>;
  exotics: Record<string, string[]>;
  named: Record<string, string[]>;
  brands: Record<string, string[]>;
  talents: Record<string, string[]>;
  specs: Record<string, string[]>;
  grenades: Record<string, string[]>;
  skills: Record<string, string[]>;
  augments: Record<PrototypeAugmentId, string[]>;
} = {
  weapons: {
    august: ['オーガスト', 'august'],
    st_elmos_engine: ['セント・エルモズエンジン', 'セントエルモズエンジン', 'セント・エルモ', 'セントエルモ', 'エルモズ', 'エルモ', 'st. elmo', 'st elmo', 'elmo'],
    bighorn: ['ビッグホーン', 'bighorn', 'the bighorn'],
    eagle_bearer: ['イーグルベアラー', 'イーグルベアラ', 'eagle bearer'],
    strega: ['ストレガ', 'strega'],
    first_bloom: ['ファーストブルーム', 'first bloom'],
    caretaker: ['ケアテイカー', 'caretaker'],
    ouroboros: ['ウロボロス', 'オロボロス', 'ウロボ', 'ouroboros'],
    backfire: ['バックファイア', 'backfire'],
    chatterbox: ['チャッターボックス', 'chatterbox'],
    scorpio: ['スコーピオ', 'スコルピオ', 'scorpio'],
    sheriff: ['シェリフ', 'sheriff'],
    bluescreen: ['ブルースクリーン', 'ブルスク', 'bluescreen'],
    bullet_king: ['ブレットキング', 'bullet king'],
    iron_lung: ['アイアンラング', 'iron lung'],
    capacitor: ['コンデンサー', 'キャパシター', 'capacitor'],
    mosquito: ['モスキート', 'mosquito'],
    lexington: ['レキシントン', 'lexington'],
    rock_n_roll: ['ロックンロール', 'acs-12', 'acs12', 'acs 12', 'rock n roll', "rock n' roll"],
    lefty: ['レフティ', 'lefty'],
    the_mop: ['ザ・モップ', 'モップ', 'the mop'],
    kingbreaker: ['キングブレイカー', 'kingbreaker'],
    white_death: ['ホワイトデス', 'white death'],
    sr1: ['sr-1', 'sr1'],
    mantis: ['マンティス', 'mantis'],
    dark_winter: ['ダークウィンター', 'dark winter'],
    vector_sbr_9mm: ['ヴェクター', 'ベクター', 'vector'],
    pestilence: ['ペスティレンス', 'pestilence'],
    nemesis: ['ネメシス', 'nemesis'],
    regulus: ['レグルス', 'regulus'],
    chameleon: ['カメレオン', 'chameleon'],
    lady_death: ['レディーデス', 'レディデス', 'lady death'],
    famas_2010: ['famas', 'ファマス'],
    police_m4: ['ポリスm4', 'police m4'],
    gr9: ['gr9', 'gr-9'],
    classic_m1a: ['クラシックm1a', 'm1a'],
    diamondback: ['ダイアモンドバック', 'ダイヤモンドバック', 'diamondback'],
    ravenous: ['ザ・ラベナス', 'ラベナス', 'ravenous'],
    doctor_home: ['ドクターホーム', 'doctor home'],
    m870_express: ['m870'],
    tdi_kard_custom: ['ケルド', 'カードカスタム', 'tdi', 'kard'],
    busy_little_bee: ['ビジー・リトル・ビー', 'ビジーリトルビー', 'busy little bee'],
    diceros_custom: ['d50'],
  },
  weaponTalents: {
    strained: ['ストレインド', 'ストラインド', 'strained'],
    killer: ['キラー', 'killer'],
    optimist: ['オプティミスト', 'optimist'],
    flatline: ['フラットライン', 'flatline'],
    in_sync: ['インシンク', 'in sync', 'in-sync'],
    fast_hands: ['クイックハンド', 'ファストハンド', 'fast hands'],
    determined: ['ディターミネーション', 'ディターミネイション', 'ディターミンド', 'ディタミンド', 'determined'],
    brazen: ['ブレイズン', 'brazen'],
    preservation: ['プリザベーション', 'preservation'],
    sledgehammer: ['スレッジハンマー', 'sledgehammer'],
  },
  gearSets: {
    field_general: ['フィールドジェネラル', 'フィールド・ジェネラル', 'フィールドジェナラル', 'field general'],
    striker: ['ストライカーバトルギア', 'ストライカー', 'ストライカ', 'striker'],
    tipping_scales: ['ティッピングスケール', 'ティッピング', 'tipping scales', 'tipping scale'],
    refactor: ['リファクター', 'リファクト', 'refactor'],
    apex_protocol: ['エーペックスプロトコル', 'エイペックスプロトコル', 'エーペックス', 'apex protocol'],
    hunters_fury: ['ハンターズフューリー', 'ハンターズ', 'ハンフュ', "hunter's fury", 'hunters fury'],
    heartbreaker: ['ハートブレイカー', 'ハトブレ', 'heartbreaker'],
    hotshot: ['ホットショット', 'hotshot'],
    negotiators: ['ネゴシエーター・ジレンマ', 'ネゴシエーター', 'negotiator'],
    umbra: ['アンブライニシアティブ', 'アンブラ', 'umbra'],
    eclipse: ['エクリプスプロトコル', 'エクリプス', 'eclipse'],
    future_initiative: ['フューチャーイニシアティブ', 'フューチャー', 'future initiative'],
    foundry: ['ファウンダリィブルワーク', 'ファウンダリィ', 'ファウンドリ', 'foundry'],
    aegis: ['イージス', 'aegis'],
    ongoing: ['オンゴーイングディレクティブ', 'オンゴーイング', 'ongoing directive', 'ongoing'],
    true_patriot: ['トゥルーパトリオット', 'パトリオット', 'true patriot'],
    breaking_point: ['ブレイキングポイント', 'breaking point'],
    hard_wired: ['ハードワイヤード', 'hard wired', 'hardwired'],
    concentrated_company: ['コンセントレイテッド・カンパニー', 'コンセントレイテッド', 'concentrated company'],
  },
  exotics: {
    beacon: ['ビーコン', 'beacon'],
    forward_observer: ['フォワード・オブザーバー', 'フォワードオブザーバー', 'オブザーバー', 'forward observer'],
    tinkerer: ['ティンカラー', 'ティンカー', 'tinkerer'],
    catalyst: ['触媒', 'カタリスト', 'catalyst'],
    overdog: ['オーバードッグ', 'overdog'],
    exodus_gloves: ['エクソダスグローブ', 'エクソダス', 'exodus gloves', 'exodus'],
    nimble_holster: ['ニンブルホルスター', 'ニンブル', 'nimble holster', 'nimble'],
    coyotes_mask: ['コヨーテマスク', 'コヨーテのマスク', 'コヨーテ', 'coyote'],
    memento: ['メメント', 'memento'],
    ninjabike_bp: ['ニンジャ・メッセンジャー', 'ニンジャバイク', 'ニンジャ', 'ninjabike'],
    catharsis: ['カタルシス', 'catharsis'],
    vile: ['ヴァイル', 'ビレ', 'vile'],
    waveform: ['ウェーブフォーム', 'waveform'],
    dodge_city: ['ドッジシティ', 'ガンスリンガーホルスター', 'dodge city'],
    centurions_scabbard: ['センチュリオンの鞘', 'センチュリオン', 'centurion'],
    btsu_gloves: ['btsu'],
    tardigrade: ['ターディグレイド', 'タルディグレード', 'tardigrade'],
    sawyers_kneepads: ['ソイヤー', 'ソーヤー', 'sawyer'],
  },
  named: {
    equalizer: ['イコライザー', 'equalizer'],
    keeper: ['キーパー', 'keeper'],
    contractors_gloves: ['コントラクターグローブ', 'コントラクター', 'contractor'],
    foxs_prayer: ['フォックスの祈り', 'フォックス', "fox's prayer", 'foxs prayer'],
    picaros_holster: ['ピカロズホルスター', 'ピカロズ', 'ピカロー', 'picaro'],
    chainkiller: ['チェインキラー', 'chainkiller'],
    the_sacrifice: ['ザ・サクリファイス', 'サクリファイス', 'sacrifice'],
    the_gift: ['ザ・ギフト', 'ギフト', 'the gift'],
    force_multiplier: ['フォースマルチプライアー', 'フォースマルチプライヤー', 'force multiplier'],
    chill_out: ['チルアウト', 'chill out'],
    hollow_man: ['ザ・ホローマン', 'ホロウマン', 'hollow man'],
    closer: ['クローザー', 'closer'],
    matador: ['マタドール', 'matador'],
    the_setup: ['ザ・セットアップ', 'セットアップ', 'the setup'],
    zero_fs: ['ゼロエフス', 'ゼロf', "zero f's", 'zero fs'],
    emperors_guard: ['エンペラーガード', 'エンペラーズガード', "emperor's guard", 'emperors guard'],
    punch_drunk: ['パンチドランク', 'punch drunk'],
    nightwatcher: ['ナイトウォッチャー', 'nightwatcher'],
  },
  brands: {
    unit_alloys: ['ユニット合金', 'unit alloys', 'unit alloy'],
    ceska: ['チェスカ・ヴィーロバ', 'チェスカ', 'ceska', 'česká'],
    grupo: ['グルーポソンブラ', 'グルーポ', 'grupo'],
    fenris: ['フェンリスグループ', 'フェンリス', 'fenris'],
    sokolov: ['ソコロフ', 'sokolov'],
    providence: ['プロビデンス', 'providence'],
    walker: ['ウォーカー・ハリス', 'ウォーカー', 'walker'],
    petrov: ['ペトロフ', 'petrov'],
    overlord: ['オーバーロード', 'overlord'],
    airaldi: ['アイラルディ', 'airaldi'],
    habsburg: ['ハプスブルク', 'habsburg'],
    badger: ['バッジャー・タフ', 'バッジャー', 'バジャー', 'badger'],
    douglas: ['ダグラス', 'douglas'],
    palisade: ['パリセイド', 'パリセード', 'palisade'],
    belstone: ['ベルストーン', 'belstone'],
    gila: ['ギラ・ガード', 'ギラガード', 'ギラ', 'gila'],
    brazos: ['ブラソス', 'ブラゾス', 'brazos'],
    yaahl: ['ヤールギア', 'ヤール', 'yaahl'],
    empress: ['エンプレス', 'empress'],
    hana_u: ['ハナウ', 'ハナu', 'hana-u', 'hana u'],
    wyvern: ['ワイバーン', 'wyvern'],
    china_light: ['チャイナ・ライト', 'チャイナ', 'china light'],
    alps: ['アルプスサミット', 'アルプス', 'alps'],
    golan: ['ゴラン・ギア', 'ゴラン', 'golan'],
    uzina: ['ウジーナ', 'ウジナ', 'uzina'],
    '511': ['5.11'],
    lengmo: ['冷漠', 'レングモ', 'レンモ', 'lengmo'],
    electrique: ['エレクトリック', 'electrique', 'électrique'],
    zwiadowka: ['ズウィアドフカ', 'ズウィアドウカ', 'ズウィア', 'zwiadowka', 'zwiadówka'],
    legatus: ['レガトゥス', 'レガタス', 'legatus'],
    richter: ['リヒター', 'r&k', 'richter'],
    murakami: ['ムラカミ', '村上', 'murakami'],
    urban_lookout: ['アーバンルックアウト', 'urban lookout'],
  },
  talents: {
    obliterate: ['オブリテレイト', 'オブリタレート', 'オブリタ', 'obliterate'],
    glass_cannon: ['グラスキャノン', 'glass cannon'],
    spotter: ['スポッター', 'spotter'],
    headhunter: ['ヘッドハンター', 'headhunter'],
    unbreakable: ['アンブレイカブル', 'unbreakable'],
    intimidate: ['インティミデイト', 'インティミデート', 'intimidate'],
    kinetic_momentum: ['キネティックモーメンタム', 'キネティックモメンタム', 'キネティック', 'kinetic momentum'],
    focus: ['フォーカス', 'focus'],
    vanguard: ['バンガード', 'vanguard'],
    vigilance: ['ヴィジランス', 'ビジランス', 'vigilance'],
    unstoppable_force: ['アンストッパブル', 'unstoppable'],
    composure: ['コンポージャー', 'composure'],
    adrenaline_rush: ['アドレナリンラッシュ', 'アドレナリン', 'adrenaline rush'],
    bloodsucker: ['ブラッドサッカー', 'bloodsucker'],
    tech_support: ['テクニカルサポート', 'テックサポート', 'tech support'],
    combined_arms: ['コンバインドアームズ', 'combined arms'],
    creeping_death: ['クリーピングデス', 'creeping death'],
    concussion: ['コンカッション', 'concussion'],
    protector: ['プロテクター', 'protector'],
  },
  specs: {
    gunner: ['ガンナー', 'ミニガン', 'gunner'],
    technician: ['テクニシャン', 'p-017', 'リンクレーザー', 'technician'],
    firewall: ['ファイアウォール', 'ファイアーウォール', '火炎放射', 'firewall'],
    sharpshooter: ['シャープシューター', 'tac-50', 'デジタルスコープ', 'sharpshooter'],
    demolitionist: ['デモリショニスト', 'm32a1', 'グレネードランチャー', 'demolitionist'],
    survivalist: ['サバイバリスト', 'クロスボウ', 'survivalist'],
  },
  grenades: {
    riot_foam_grenade: ['ライオットフォームグレネード', 'フォームグレネード', 'riot foam grenade'],
    emp_grenade: ['empグレネード', 'emp grenade'],
    cluster_grenade: ['クラスターグレネード', 'cluster grenade'],
    flashbang_grenade: ['フラッシュバングレネード', 'フラッシュバン', '閃光手榴弾', 'flashbang'],
    frag_grenade: ['フラググレネード', '破片手榴弾', 'frag grenade', 'fragmentation grenade'],
    incendiary_grenade: ['焼夷グレネード', '焼夷手榴弾', 'incendiary grenade'],
    concussion: ['コンカッショングレネード', 'コンカッション', 'concussion grenade'],
  },
  skills: {
    precision_smart_cover: ['プレシジョンスマートカバー', 'プレシジョン・スマートカバー', 'スマートカバー', 'スマカバ', 'precision smart cover', 'smart cover'],
    fortified_smart_cover: ['防御強化状態スマートカバー', '防御強化スマートカバー', 'fortified smart cover'],
    howl_pulse: ['ハウルpulse', 'ハウルパルス', 'ハウル', 'the howl', 'howl pulse'],
    leech_hive: ['リーチハイヴ', 'リーチハイブ', 'leech hive'],
    corrosive_trap: ['コロッシブトラップ', 'コローシブトラップ', 'corrosive trap'],
    blackout_seeker: ['ブラックアウトシーカー', 'ブラックアウト追尾マイン', 'blackout seeker'],
    trophy_system_drone: ['トロフィーシステムドローン', 'トロフィーシステム', 'トロフィードローン', 'trophy system'],
    gas_bomber_drone: ['ガスボマードローン', 'ガスボンバードローン', 'ガスドローン', 'gas bomber'],
    crusader_shield: ['クルセイダー', 'crusader'],
    striker_shield: ['ストライカーシールド', 'ストライカーバリスティック', 'striker shield'],
    bulwark_shield: ['ブルワーク', 'バルワク', 'bulwark'],
    deflector_shield: ['ディフレクター', 'deflector'],
    reviver_hive: ['リバイバー', '蘇生ハイヴ', 'reviver'],
    artificer_hive: ['アーティフィサー', 'artificer'],
    restorer_hive: ['リストアラー', 'レストアラー', 'リペアハイヴ', 'restorer'],
    stinger_hive: ['スティンガー', 'stinger'],
    booster_hive: ['ブースターハイヴ', 'ブースターハイブ', 'booster hive'],
    assault_turret: ['アサルトタレット', 'タレット', 'assault turret'],
    artillery_turret: ['アーティレリー', 'アーティラリー', 'artillery'],
    sniper_turret: ['スナイパータレット', 'sniper turret'],
    incinerator_turret: ['インシネレーター', 'incinerator'],
    striker_drone: ['ストライカードローン', '攻撃ドローン', 'striker drone'],
    fixer_drone: ['フィクサードローン', 'フィクサー', '回復ドローン', 'fixer'],
    defender_drone: ['ディフェンダードローン', 'defender drone'],
    bombardier_drone: ['ボンバルディエ', 'bombardier'],
    tactician_drone: ['タクティシャンドローン', 'tactician drone'],
    banshee_pulse: ['バンシー', 'banshee'],
    scanner_pulse: ['スキャナーpulse', 'スキャナーパルス', 'スキャナー', 'scanner pulse'],
    jammer_pulse: ['ジャマーpulse', 'ジャマーパルス', 'ジャマー', 'jammer'],
    achilles_pulse: ['アキレスpulse', 'アキレスパルス', 'アキレス', 'achilles'],
    remote_pulse: ['リモートpulse', 'リモートパルス', 'remote pulse'],
    riot_foam: ['ライオットフォーム', 'フォーム', 'riot foam'],
    firestarter: ['ファイアスターター', 'ファイアースターター', 'firestarter'],
    reinforcer_chem: ['レインフォーサー', '回復ケミ', 'reinforcer'],
    oxidizer_chem: ['オキシダイザー', 'oxidizer'],
    decoy: ['ホログラフディストラクション', 'デコイ', 'decoy'],
    emp_sticky: ['emp粘着爆弾', 'emp sticky'],
    explosive_sticky: ['エクスプローシブ粘着爆弾', '爆発粘着爆弾', 'explosive sticky'],
    burn_sticky: ['炎上粘着爆弾', 'バーン粘着', 'burn sticky'],
    cluster_seeker: ['クラスター追尾マイン', 'クラスターシーカー', 'cluster seeker'],
    explosive_seeker: ['エクスプローシブ追尾マイン', 'explosive seeker'],
    airburst_seeker: ['エアバースト追尾マイン', 'airburst seeker'],
    mender_seeker: ['メンダー追尾マイン', 'mender seeker'],
    blinder_firefly: ['ブラインダーファイアフライ', 'ブラインダー', 'blinder firefly'],
    demolisher_firefly: ['デモリッシャーファイアフライ', 'デモリッシャー', 'demolisher firefly'],
    burster_firefly: ['バースターファイアフライ', 'burster firefly'],
    shock_trap: ['ショックトラップ', 'shock trap'],
    repair_trap: ['リペアトラップ', 'repair trap'],
    shrapnel_trap: ['シュラプネルトラップ', 'shrapnel trap'],
  },
  augments: {
    echo: ['エコー', 'echo'],
    paradox: ['パラドックス', 'paradox'],
    amalgam: ['アマルガム', 'amalgam'],
    trapper: ['トラッパー', 'trapper'],
    quantum: ['クオンタム', 'quantum'],
    anomaly: ['アノマリー', 'anomaly'],
    synesthesia: ['シナスタジア', 'synesthesia'],
    atomize: ['アトマイズ', 'atomize'],
    entropy: ['エントロピー', 'entropy'],
  },
};

// Ambiguous weapon names that frequently collide with common words, talents, or skills in free text
// (still matched 100% by matchWeaponFromCatalog when explicitly named in structured lines or Gemini JSON!)
const AMBIGUOUS_FREE_TEXT_WEAPON_ALIASES = new Set([
  '焼夷弾',
  'incendiary',
  'ファイアースターター',
  'ファイアスターター',
  'firestarter',
  'ラッド',
  'lud',
  'デア',
  'dare',
  'クーラー',
  'cooler',
  'サージ',
  'surge',
  'ドリル',
  'drill',
  'フロス',
  'floss',
  'ソーン',
  'thorn',
  'レリック',
  'relic',
  'スウィフト',
  'swift',
  'ハーベスト',
  'harvest',
  'オービット',
  'orbit',
  'ラスティ',
  'rusty',
  'パハン',
  'pakhan',
  'the drill',
]);

// Auto-hydrate ALIAS_MAP with every item from the complete Y8S4 catalog so local dictionary
// extraction automatically covers all 37 brands, 30 gear sets, 74 named gears, 36 exotic gears,
// 238 weapons, and all weapon/gear talents without drifting out of sync.
(function hydrateAliasMapFromCatalog() {
  const mergeAliases = (
    target: Record<string, string[]>,
    id: string,
    names: (string | undefined)[],
    blocklist?: Set<string>
  ) => {
    const existing = target[id] ?? [];
    const seen = new Set(existing.map((s) => s.toLowerCase()));
    const next = [...existing];
    for (const raw of names) {
      const s = raw?.trim();
      if (!s || s.length < 2) continue;
      if (blocklist?.has(s.toLowerCase())) continue;
      if (!seen.has(s.toLowerCase())) {
        seen.add(s.toLowerCase());
        next.push(s);
      }
    }
    target[id] = next;
  };

  for (const w of WEAPONS) {
    mergeAliases(ALIAS_MAP.weapons, w.id, [w.nameJa, w.nameEn], AMBIGUOUS_FREE_TEXT_WEAPON_ALIASES);
  }
  for (const b of BRANDS) mergeAliases(ALIAS_MAP.brands, b.id, [b.nameJa, b.nameEn]);
  for (const g of GEAR_SETS) mergeAliases(ALIAS_MAP.gearSets, g.id, [g.nameJa, g.nameEn]);
  for (const n of NAMED_GEARS) mergeAliases(ALIAS_MAP.named, n.id, [n.nameJa, n.nameEn]);
  for (const e of EXOTIC_GEARS) mergeAliases(ALIAS_MAP.exotics, e.id, [e.nameJa, e.nameEn]);
  for (const t of GEAR_TALENTS) mergeAliases(ALIAS_MAP.talents, t.id, [t.nameJa, t.nameEn]);
  for (const t of WEAPON_TALENTS) mergeAliases(ALIAS_MAP.weaponTalents, t.id, [t.nameJa, t.nameEn]);

  // Common Japanese community & ASR abbreviations for weapons, gear sets & brands
  mergeAliases(ALIAS_MAP.weapons, 'carbine_7', ['カービン7', 'カービン 7', 'carbine 7', 'carbine7']);
  mergeAliases(ALIAS_MAP.weapons, 'honey_badger', ['ハニーバジャー', 'ハニバ', 'honey badger']);
  mergeAliases(ALIAS_MAP.weapons, 'shield_splinterer', ['シールドスプリンター', 'shield splinterer']);
  mergeAliases(ALIAS_MAP.weapons, 'f2000', ['f2000', 'エフ2000']);
  mergeAliases(ALIAS_MAP.weapons, 'carnage', ['カルネージ', 'カーネイジ', 'カーネージ', 'carnage']);
  mergeAliases(ALIAS_MAP.weapons, 'sleipnir', ['スレイプニル', 'スレイプニール', 'sleipnir']);
  mergeAliases(ALIAS_MAP.weapons, 'the_apartment', ['アパートメント', 'ザ・アパートメント', 'the apartment']);
  mergeAliases(ALIAS_MAP.weapons, 'cold_relations', ['コールドリレーション', 'コールドリレーションズ', 'cold relations']);
  mergeAliases(ALIAS_MAP.weapons, 'safety_distance', ['セーフティディスタンス', 'セーフティーディスタンス', 'safety distance']);
  mergeAliases(ALIAS_MAP.weapons, 'bakers_dozen', ['ベイカーズダズン', 'ベーカーズダズン', "baker's dozen"]);
  mergeAliases(ALIAS_MAP.weapons, 'harmony', ['ハーモニー', 'harmony']);
  mergeAliases(ALIAS_MAP.weapons, 'dread_edict', ['ドレッドエディクト', 'dread edict']);
  mergeAliases(ALIAS_MAP.weapons, 'model_700', ['モデル700', 'm700', 'model 700']);
  mergeAliases(ALIAS_MAP.weapons, 'liberty', ['リバティ', 'リバティー', 'liberty']);
  mergeAliases(ALIAS_MAP.weapons, 'prophet', ['プロフェット', 'prophet']);
  mergeAliases(ALIAS_MAP.weapons, 'boomstick', ['ブームスティック', 'バックアップブームスティック', 'backup boomstick']);
  mergeAliases(ALIAS_MAP.weapons, 'double_barrel_sawed_off', ['ソードオフ', 'ダブルバレルソードオフ', 'sawed off']);
  mergeAliases(ALIAS_MAP.weapons, 'capacitor', ['カパシター']);
  mergeAliases(ALIAS_MAP.weapons, 'tdi_kard_custom', ['tdiケルドカスタム', 'ケルドカスタム', 'tdi「ケルド」カスタム']);
  mergeAliases(ALIAS_MAP.gearSets, 'system_corruption', ['シスコラ']);
  mergeAliases(ALIAS_MAP.gearSets, 'virtuoso', ['バーチュオッソ']);
  mergeAliases(ALIAS_MAP.gearSets, 'ortiz_exuro', ['イクスロ', 'オルティス イクスロ']);
  mergeAliases(ALIAS_MAP.gearSets, 'ortiz_reficere', ['レフィキオー', 'オルティス レフィキオー']);
  mergeAliases(ALIAS_MAP.gearSets, 'measured_assembly', ['メジャード']);
  mergeAliases(ALIAS_MAP.gearSets, 'aces_eights', ['エースアンドエイト', 'エース&エイト']);
  mergeAliases(ALIAS_MAP.brands, 'edelweiss', ['エーデルワイス']);
  mergeAliases(ALIAS_MAP.brands, 'shiny_monkey', ['シャイニーモンキーギア']);
})();

interface WeightedSegment {
  text: string;
  weight: number;
}

const NEGATIVE_AFTER_RE = /^[\s　]{0,6}(?:ではなく|じゃなく|じゃなくて|なし|無し|を使わず|の代わりに|より|instead of|not using)/i;
const NEGATIVE_BEFORE_RE = /(?:without|instead of|no|not)\s+$/i;

function countWeightedOccurrences(
  segments: WeightedSegment[],
  aliases: string[]
): { score: number; count: number; firstPos: number } {
  let score = 0;
  let count = 0;
  let firstPos = Number.MAX_SAFE_INTEGER;
  let offset = 0;

  for (const seg of segments) {
    const lower = seg.text.normalize('NFKC').toLowerCase();
    for (const alias of aliases) {
      const a = alias.normalize('NFKC').toLowerCase();
      if (!a) continue;
      // Enforce word boundaries for ASCII aliases and short Katakana aliases to prevent substring false positives
      const isAsciiWord = /^[a-z0-9.\- ]+$/.test(a);
      const isShortKatakana = a.length <= 5 && /^[\u30a0-\u30ffー・]+$/.test(a);
      let pos = 0;
      while ((pos = lower.indexOf(a, pos)) !== -1) {
        let valid = true;
        const prevCh = pos > 0 ? lower[pos - 1] : ' ';
        const nextCh = pos + a.length < lower.length ? lower[pos + a.length] : ' ';
        if (isAsciiWord) {
          if (/[a-z0-9]/.test(prevCh) || /[a-z0-9]/.test(nextCh)) valid = false;
        } else if (isShortKatakana) {
          if (/[\u30a0-\u30ffー]/.test(prevCh) || /[\u30a0-\u30ffー]/.test(nextCh)) valid = false;
        }
        if (valid) {
          const before = lower.slice(Math.max(0, pos - 20), pos);
          const after = lower.slice(pos + a.length, pos + a.length + 20);
          const negated = NEGATIVE_AFTER_RE.test(after) || NEGATIVE_BEFORE_RE.test(before);
          if (!negated) {
            score += seg.weight;
            count += 1;
            if (offset + pos < firstPos) firstPos = offset + pos;
          } else {
            score -= seg.weight * 0.5;
          }
        }
        pos += a.length;
      }
    }
    offset += lower.length + 1;
  }

  return { score, count, firstPos };
}

function rankMatches(
  segments: WeightedSegment[],
  dict: Record<string, string[]>
): { id: string; score: number; count: number }[] {
  const hits: { id: string; score: number; count: number; firstPos: number }[] = [];
  for (const [id, aliases] of Object.entries(dict)) {
    const res = countWeightedOccurrences(segments, aliases);
    if (res.score > 0 && res.count > 0) {
      hits.push({ id, ...res });
    }
  }
  hits.sort((a, b) => b.score - a.score || a.firstPos - b.firstPos);
  return hits.map(({ id, score, count }) => ({ id, score, count }));
}

const SLOT_KEYWORDS: Record<GearSlot, string[]> = {
  mask: ['マスク', 'mask', '頭'],
  backpack: ['バックパック', 'バック', 'リュック', 'backpack', 'bp'],
  chest: ['チェスト', 'ボディアーマー', 'ボディ', '胴', 'chest'],
  gloves: ['グローブ', '手', 'gloves', 'glove'],
  holster: ['ホルスター', 'holster'],
  kneepads: ['ニーパッド', 'ニーパット', '膝', 'kneepads', 'kneepad'],
};

/**
 * Look for explicit slot->brand or slot->gearset mentions within a local 28-char window
 * e.g. "チェストはパリセイド", "マスク：チェスカ", "Chest: Palisade"
 */
function findSlotContextHints(
  fullText: string
): Partial<Record<GearSlot, { rarity: 'brand' | 'gearset'; itemId: string }>> {
  const lower = fullText.toLowerCase();
  const hints: Partial<Record<GearSlot, { rarity: 'brand' | 'gearset'; itemId: string }>> = {};

  for (const slot of GEAR_SLOTS_ORDER) {
    for (const kw of SLOT_KEYWORDS[slot]) {
      let pos = 0;
      while ((pos = lower.indexOf(kw.toLowerCase(), pos)) !== -1) {
        const win = lower.slice(Math.max(0, pos - 16), Math.min(lower.length, pos + kw.length + 28));
        // Check brands first (specific piece mentions are usually the 1-2 non-gearset brand slots)
        for (const [bId, aliases] of Object.entries(ALIAS_MAP.brands)) {
          if (aliases.some((a) => win.includes(a.toLowerCase()))) {
            if (!hints[slot]) hints[slot] = { rarity: 'brand', itemId: bId };
          }
        }
        if (!hints[slot]) {
          for (const [gsId, aliases] of Object.entries(ALIAS_MAP.gearSets)) {
            if (aliases.some((a) => win.includes(a.toLowerCase()))) {
              hints[slot] = { rarity: 'gearset', itemId: gsId };
            }
          }
        }
        pos += kw.length;
      }
    }
  }
  return hints;
}

interface StructuredWeaponEntry {
  name: string;
  talentHint?: string;
}

/**
 * Parse explicit structured lines & section lists in video description / user notes, e.g.:
 *   プライマリ: カービン7 (フラットライン) / メイン：ビッグホーン
 *   武器: レキシントン / ロックンロール / TDIケルドカスタム
 *   【武器】\n・レキシントン（キラー）\n・スコーピオ
 *   マスク：イミネンス・アーマメンツ / グローブ: コントラクターグローブ
 * Preserves exact video item names even when not present in the built-in catalog.
 */
function parseStructuredSlotLines(text: string): {
  weapons: Partial<Record<'primary' | 'secondary' | 'sidearm', StructuredWeaponEntry>>;
  gear: Partial<Record<GearSlot, string>>;
} {
  const weapons: Partial<Record<'primary' | 'secondary' | 'sidearm', StructuredWeaponEntry>> = {};
  const gear: Partial<Record<GearSlot, string>> = {};

  const parseWeaponToken = (raw: string): StructuredWeaponEntry | null => {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    // Extract optional talent inside parentheses like "レキシントン(フラットライン)"
    let talentHint: string | undefined;
    const paren = trimmed.match(/[\(（]([^\)）]{2,30})[\)）]/);
    if (paren) {
      const inner = paren[1].trim();
      const hit = WEAPON_TALENTS.find(
        (t) =>
          normalizeMatchText(t.nameJa) === normalizeMatchText(inner) ||
          normalizeMatchText(t.nameEn) === normalizeMatchText(inner) ||
          (ALIAS_MAP.weaponTalents[t.id] ?? []).some(
            (a) => normalizeMatchText(a) === normalizeMatchText(inner)
          )
      );
      if (hit) talentHint = hit.id;
    }
    const name = cleanExplicitLabel(
      trimmed
        .replace(/[\(（][^\)）]*[\)）]/g, '')
        .replace(/\s*(?:\||｜|・タレント|タレント[:：]?|コア[:：]?).*$/i, '')
        .trim()
        .slice(0, 48)
    );
    if (!name || name.length < 2) return null;
    return { name, talentHint };
  };

  const assignWeaponEntry = (entry: StructuredWeaponEntry) => {
    const pistolHit = matchWeaponFromCatalog({ videoNameJa: entry.name }, 'sidearm');
    const isPistol = Boolean(pistolHit) || inferWeaponCategoryFromName(entry.name) === 'pistol';
    if (isPistol && !weapons.sidearm) {
      weapons.sidearm = entry;
    } else if (!weapons.primary) {
      weapons.primary = entry;
    } else if (!weapons.secondary) {
      weapons.secondary = entry;
    } else if (!weapons.sidearm) {
      weapons.sidearm = entry;
    }
  };

  const cleanGearVal = (raw: string): string =>
    cleanExplicitLabel(
      raw
        .replace(/[\(（][^\)）]*[\)）]/g, '')
        .replace(/\s*(?:\/|／|\||｜|・タレント|タレント|コア).*$/i, '')
        .trim()
        .slice(0, 40)
    );

  let inWeaponSection = false;
  const lines = text.split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      inWeaponSection = false;
      continue;
    }
    if (line.length > 160) continue;

    // Detect section headers like 【武器】 / ■使用武器 / Weapons:
    if (/^(?:[【\[■◆▶●★☆#\s]*)(?:使用)?(?:武器|weapons?)(?:一覧|構成)?(?:[】\]\s:：]*)$/i.test(line)) {
      inWeaponSection = true;
      continue;
    }
    if (/^(?:[【\[■◆▶●★☆#\s]*)(?:防具|ギア|装備|スキル|スペシャリゼーション|特化|グレネード|ギア構成|mod|タイムスタンプ|チャプター)/i.test(line)) {
      inWeaponSection = false;
    }

    const m = line.match(
      /^(?:[-・*•■◆▶●※\d.)①②③\s]*)([^:：=＝→]+?)\s*[:：=＝→]\s*(.+)$/
    );
    if (m) {
      const label = m[1].trim().toLowerCase();
      const rawRhs = m[2].trim();

      if (/^(?:プライマリ[ー]?|メイン(?:武器)?|primary|main(?:\s*weapon)?|weapon\s*1|武器\s*[1①]|1枠目|第1武器)$/.test(label)) {
        const entry = parseWeaponToken(rawRhs.split(/[\/／]/)[0]);
        if (entry && !weapons.primary) weapons.primary = entry;
        continue;
      }
      if (/^(?:セカンダリ[ー]?|サブ(?:武器)?|secondary|sub(?:\s*weapon)?|weapon\s*2|武器\s*[2②]|2枠目|第2武器)$/.test(label)) {
        const entry = parseWeaponToken(rawRhs.split(/[\/／]/)[0]);
        if (entry && !weapons.secondary) weapons.secondary = entry;
        continue;
      }
      if (/^(?:サイドアーム|ハンドガン|ピストル|sidearm|handgun|pistol|weapon\s*3|武器\s*[3③]|3枠目|第3武器)$/.test(label)) {
        const entry = parseWeaponToken(rawRhs.split(/[\/／]/)[0]);
        if (entry && !weapons.sidearm) weapons.sidearm = entry;
        continue;
      }
      if (/^(?:使用)?(?:武器|weapons?)$/.test(label)) {
        const tokens = rawRhs.split(/[\/／、,，+＋]/);
        for (const tok of tokens) {
          const entry = parseWeaponToken(tok);
          if (entry) assignWeaponEntry(entry);
        }
        continue;
      }

      const val = cleanGearVal(rawRhs);
      if (!val || val.length < 2) continue;
      if (/^(?:マスク|頭|mask)$/.test(label)) {
        if (!gear.mask) gear.mask = val;
      } else if (/^(?:バックパック|バック|リュック|backpack|bp)$/.test(label)) {
        if (!gear.backpack) gear.backpack = val;
      } else if (/^(?:チェスト|ボディアーマー|ボディ|胴|chest)$/.test(label)) {
        if (!gear.chest) gear.chest = val;
      } else if (/^(?:グローブ|手|gloves?)$/.test(label)) {
        if (!gear.gloves) gear.gloves = val;
      } else if (/^(?:ホルスター|holster)$/.test(label)) {
        if (!gear.holster) gear.holster = val;
      } else if (/^(?:ニーパッド|ニーパット|膝|kneepads?)$/.test(label)) {
        if (!gear.kneepads) gear.kneepads = val;
      }
      continue;
    }

    // Bullet item inside a 【武器】 section
    if (inWeaponSection && /^[-・*•▶●①②③\d.)\s]+/.test(line)) {
      const stripped = line.replace(/^[-・*•▶●①②③\d.)\s]+/, '');
      const entry = parseWeaponToken(stripped.split(/[\/／]/)[0]);
      if (entry) assignWeaponEntry(entry);
    }
  }
  return { weapons, gear };
}

function extractLocally(meta: YoutubeVideoMeta, extraNotes?: string): RawExtractedBuild {
  // Weight sources: user notes (6) > title (5) > chapters (4) > description (3) > keywords (2) > transcript (1)
  const segments: WeightedSegment[] = [
    ...(extraNotes ? [{ text: extraNotes, weight: 6 }] : []),
    { text: meta.title, weight: 5 },
    ...(meta.chapters.length > 0 ? [{ text: meta.chapters.join(' '), weight: 4 }] : []),
    ...(meta.description ? [{ text: meta.description, weight: 3 }] : []),
    ...(meta.keywords.length > 0 ? [{ text: meta.keywords.join(' '), weight: 2 }] : []),
    ...(meta.transcript ? [{ text: meta.transcript, weight: 1 }] : []),
  ];
  const fullText = segments.map((s) => s.text).join('\n');

  const detectedItems: string[] = [];
  const assumedNotes: string[] = [];

  const matchedWeapons = rankMatches(segments, ALIAS_MAP.weapons);
  const matchedWeaponTalents = rankMatches(segments, ALIAS_MAP.weaponTalents);
  const matchedGearSets = rankMatches(segments, ALIAS_MAP.gearSets);
  const matchedExotics = rankMatches(segments, ALIAS_MAP.exotics);
  const matchedNamed = rankMatches(segments, ALIAS_MAP.named);
  const matchedBrands = rankMatches(segments, ALIAS_MAP.brands);
  const matchedTalents = rankMatches(segments, ALIAS_MAP.talents);
  const matchedSpecs = rankMatches(segments, ALIAS_MAP.specs);
  const matchedGrenades = rankMatches(segments, ALIAS_MAP.grenades);
  const matchedSkills = rankMatches(segments, ALIAS_MAP.skills);
  const matchedAugments = rankMatches(segments, ALIAS_MAP.augments);

  const preferPfeMods = /pfe|エリート防御|protection from elites/i.test(fullText);
  const preferHeadshot = /ヘッドショット|ワンショット|ワンパン|headshot|headhunter|ヘッドハンター|オーガスト/i.test(
    fullText
  );
  const preferSkillRepair =
    matchedGearSets[0]?.id === 'future_initiative' ||
    /ヒーラー|スキル修復|回復ビルド|repair skills/i.test(fullText);
  const preferStatusEffects =
    matchedGearSets[0]?.id === 'eclipse' || /状態異常ビルド|ステータス効果特化|status effect/i.test(fullText);
  const preferArmorRegen = /アーマー自動回復|アーマー回復特化|armor regen/i.test(fullText);
  const preferSkill =
    preferSkillRepair ||
    preferStatusEffects ||
    matchedGearSets[0]?.id === 'refactor' ||
    /スキルビルド|スキル火力|スキルマン|skill build|タレット.*ドローン/i.test(fullText);

  if (preferPfeMods) detectedItems.push('MOD方針: エリート防御 (PFE)');
  if (preferHeadshot) detectedItems.push('特性傾向: ヘッドショットダメージ重視');
  if (preferSkillRepair) detectedItems.push('特性傾向: スキル修復・ヒーラー');
  else if (preferSkill) detectedItems.push('特性傾向: スキルダメージ・スキルヘイスト');

  // Spec (also infer from spec-exclusive skill or grenade if not explicitly named)
  const inferredSpecFromSkill = matchedSkills.some((m) => m.id === 'artificer_hive')
    ? 'technician'
    : matchedSkills.some((m) => m.id === 'banshee_pulse')
    ? 'gunner'
    : matchedSkills.some((m) => m.id === 'striker_shield')
    ? 'firewall'
    : matchedSkills.some((m) => m.id === 'artillery_turret')
    ? 'demolitionist'
    : undefined;
  const inferredSpecFromGrenade = matchedGrenades[0]
    ? GRENADES.find((g) => g.id === matchedGrenades[0].id)?.specId
    : undefined;

  const specializationId =
    matchedSpecs[0]?.id ??
    inferredSpecFromSkill ??
    inferredSpecFromGrenade ??
    (preferSkill || matchedGearSets[0]?.id === 'field_general'
      ? 'technician'
      : preferHeadshot
      ? 'sharpshooter'
      : 'gunner');
  if (matchedSpecs[0] || inferredSpecFromSkill || inferredSpecFromGrenade) {
    const s = SPECIALIZATIONS.find((x) => x.id === specializationId);
    if (s) detectedItems.push(`スペシャリゼーション: ${s.nameJa}`);
  } else {
    assumedNotes.push('スペシャリゼーションはビルド傾向から自動補完しました');
  }

  // Grenade
  const grenadeId = matchedGrenades[0]?.id ?? getDefaultGrenadeForSpec(specializationId);
  if (matchedGrenades[0]) {
    const gr = GRENADES.find((g) => g.id === grenadeId);
    if (gr) detectedItems.push(`グレネード: ${gr.nameJa}`);
  } else {
    const gr = GRENADES.find((g) => g.id === grenadeId);
    assumedNotes.push(
      `グレネードはスペシャリゼーション標準（${gr?.nameJa ?? 'コンカッショングレネード'}）で自動補完しました`
    );
  }

  // Skills (faithful: leave unconfirmed slots empty '' instead of fabricating skills)
  const skills: string[] = matchedSkills.map((m) => m.id).slice(0, 2);
  if (skills.length > 0) {
    detectedItems.push(
      `スキル: ${skills
        .map((id) => SKILLS.find((s) => s.id === id)?.variantJa || id)
        .join(' / ')}`
    );
  } else {
    assumedNotes.push('スキル：動画テキスト上で未確認のため未選択のまま保持');
  }

  // Structured slot lines (highest priority: user notes -> description)
  const structured = parseStructuredSlotLines(
    [extraNotes ?? '', meta.description].filter(Boolean).join('\n')
  );

  // Weapons — 100% faithful (explicit slot lines > weighted mentions; NEVER fabricate undetected weapons!)
  const nonPistolWeapons = matchedWeapons
    .map((m) => m.id)
    .filter((id) => WEAPONS.find((w) => w.id === id)?.category !== 'pistol');
  const pistolWeapons = matchedWeapons
    .map((m) => m.id)
    .filter((id) => {
      const w = WEAPONS.find((x) => x.id === id);
      return w?.category === 'pistol' || (w ? SIDEARM_COMPATIBLE_IDS.has(w.id) : false);
    });

  const primaryTalentId = matchedWeaponTalents[0]?.id ?? null;

  const makeSlotWeapon = (
    slot: 'primary' | 'secondary' | 'sidearm',
    explicitEntry: StructuredWeaponEntry | undefined,
    fallbackMatchedId: string | undefined
  ): RawExtractedWeapon | null => {
    const slotJa =
      slot === 'primary'
        ? 'プライマリ武器'
        : slot === 'secondary'
        ? 'セカンダリ武器'
        : 'サイドアーム';

    if (explicitEntry) {
      const catHit = matchWeaponFromCatalog({ videoNameJa: explicitEntry.name }, slot);
      const talentId =
        explicitEntry.talentHint ?? (slot === 'primary' ? primaryTalentId : null);
      if (catHit) {
        detectedItems.push(`${slotJa}: ${catHit.nameJa}`);
        return {
          weaponId: catHit.id,
          videoNameJa: catHit.nameJa,
          talentId,
        };
      }
      detectedItems.push(`${slotJa}: ${explicitEntry.name}`);
      return {
        videoNameJa: explicitEntry.name,
        weaponCategory:
          slot === 'sidearm' ? 'pistol' : inferWeaponCategoryFromName(explicitEntry.name),
        talentId,
      };
    }

    if (fallbackMatchedId) {
      const w = WEAPONS.find((x) => x.id === fallbackMatchedId);
      if (w) {
        detectedItems.push(`${slotJa}: ${w.nameJa}`);
      }
      return {
        weaponId: fallbackMatchedId,
        talentId: slot === 'primary' ? primaryTalentId : null,
      };
    }

    assumedNotes.push(`${slotJa}：動画内で未確認のため未選択のまま保持`);
    return null;
  };

  const primaryRaw = makeSlotWeapon('primary', structured.weapons.primary, nonPistolWeapons[0]);
  const secondaryRaw = makeSlotWeapon(
    'secondary',
    structured.weapons.secondary,
    nonPistolWeapons.find((id) => id !== primaryRaw?.weaponId)
  );
  const sidearmRaw = makeSlotWeapon(
    'sidearm',
    structured.weapons.sidearm,
    pistolWeapons.find((id) => id !== primaryRaw?.weaponId && id !== secondaryRaw?.weaponId)
  );

  if (primaryTalentId) {
    const wt = WEAPON_TALENTS.find((t) => t.id === primaryTalentId);
    if (wt) detectedItems.push(`武器タレント: ${wt.nameJa}`);
  }

  // Gear placement with structured slot lines + slot-context awareness!
  const gear: Partial<Record<GearSlot, RawExtractedGear>> = {};
  const slotHints = findSlotContextHints(fullText);

  const chestTalent = matchedTalents.find(
    (m) => GEAR_TALENTS.find((t) => t.id === m.id)?.slot === 'chest'
  )?.id;
  const bpTalent = matchedTalents.find(
    (m) => GEAR_TALENTS.find((t) => t.id === m.id)?.slot === 'backpack'
  )?.id;
  if (chestTalent) {
    const t = GEAR_TALENTS.find((x) => x.id === chestTalent);
    if (t) detectedItems.push(`チェストタレント: ${t.nameJa}`);
  }
  if (bpTalent) {
    const t = GEAR_TALENTS.find((x) => x.id === bpTalent);
    if (t) detectedItems.push(`バックパックタレント: ${t.nameJa}`);
  }

  // 0. Honor explicit structured slot lines FIRST (e.g. "マスク: イミネンス・アーマメンツ")
  let hasNinjaBike = false;
  let exoticPlaced = false;
  for (const slot of GEAR_SLOTS_ORDER) {
    const label = structured.gear[slot];
    if (!label) continue;
    const ex = !exoticPlaced ? findMatchingExotic([label], slot) : null;
    if (ex) {
      gear[slot] = { rarity: 'exotic', itemId: ex.id, videoNameJa: ex.nameJa, coreType: ex.defaultCore };
      exoticPlaced = true;
      if (ex.isNinjaBike) hasNinjaBike = true;
      detectedItems.push(`部位指定エキゾチック: ${GEAR_SLOT_META[slot].nameJa} → ${ex.nameJa}`);
      continue;
    }
    const nm = findMatchingNamed([label], slot);
    if (nm) {
      gear[slot] = {
        rarity: 'named',
        itemId: nm.brandId,
        namedId: nm.id,
        videoNameJa: nm.nameJa,
        coreType: nm.defaultCore,
        talentId: nm.fixedTalentId,
      };
      detectedItems.push(`部位指定ネームド: ${GEAR_SLOT_META[slot].nameJa} → ${nm.nameJa}`);
      continue;
    }
    const gs = findMatchingGearSet([label]);
    if (gs) {
      gear[slot] = { rarity: 'gearset', itemId: gs.id, videoNameJa: gs.nameJa, coreType: gs.defaultCore };
      detectedItems.push(`部位指定ギアセット: ${GEAR_SLOT_META[slot].nameJa} → ${gs.nameJa}`);
      continue;
    }
    const br = findMatchingBrand([label]);
    if (br) {
      gear[slot] = {
        rarity: 'brand',
        itemId: br.id,
        videoNameJa: br.nameJa,
        coreType: br.defaultCore,
        talentId:
          slot === 'chest'
            ? chestTalent ?? 'obliterate'
            : slot === 'backpack'
            ? bpTalent ?? 'vigilance'
            : null,
      };
      detectedItems.push(`部位指定ブランド: ${GEAR_SLOT_META[slot].nameJa} → ${br.nameJa}`);
      continue;
    }
    // Custom item not in catalog — preserve its exact name!
    gear[slot] = {
      rarity: 'brand',
      itemId: '',
      videoNameJa: label,
      coreType: preferSkill ? 'skill_tier' : preferArmorRegen ? 'armor' : 'weapon_damage',
      talentId:
        slot === 'chest'
          ? chestTalent ?? 'obliterate'
          : slot === 'backpack'
          ? bpTalent ?? 'vigilance'
          : null,
    };
    detectedItems.push(`部位指定装備: ${GEAR_SLOT_META[slot].nameJa} → ${label}`);
  }

  // 1. Place highest-scoring Exotic gear in its fixed slot (if not already placed)
  if (!exoticPlaced && matchedExotics[0]) {
    const ex = EXOTIC_GEARS.find((e) => e.id === matchedExotics[0].id);
    if (ex && !gear[ex.slot]) {
      gear[ex.slot] = { rarity: 'exotic', itemId: ex.id, coreType: ex.defaultCore };
      hasNinjaBike = Boolean(ex.isNinjaBike);
      exoticPlaced = true;
      detectedItems.push(`エキゾチック防具: ${ex.nameJa}`);
    }
  }

  const primaryGearSet = matchedGearSets[0]
    ? GEAR_SETS.find((g) => g.id === matchedGearSets[0].id)
    : undefined;
  const targetGsPieces = primaryGearSet ? (hasNinjaBike ? 3 : 4) : 0;

  // 2. Place matched Named items (leave room for primary Gear Set if detected; otherwise allow up to 6)
  const maxNamedToPlace = primaryGearSet ? 2 : 6;
  let namedPlaced = 0;
  for (const nmHit of matchedNamed) {
    if (namedPlaced >= maxNamedToPlace) break;
    const nm = NAMED_GEARS.find((n) => n.id === nmHit.id);
    if (nm && !gear[nm.slot]) {
      gear[nm.slot] = {
        rarity: 'named',
        itemId: nm.brandId,
        namedId: nm.id,
        coreType: nm.defaultCore,
        talentId: nm.fixedTalentId,
      };
      namedPlaced++;
      detectedItems.push(`ネームド防具: ${nm.nameJa}`);
    }
  }

  // 3. Honor explicit slot-brand hints (e.g. "チェストはパリセイド") before filling Gear Set
  const alreadyPlacedGs = primaryGearSet
    ? Object.values(gear).filter((g) => g?.rarity === 'gearset' && g.itemId === primaryGearSet.id).length
    : 0;
  const remainingGsNeeded = Math.max(0, targetGsPieces - alreadyPlacedGs);

  for (const [slotKey, hint] of Object.entries(slotHints) as [
    GearSlot,
    { rarity: 'brand' | 'gearset'; itemId: string }
  ][]) {
    if (gear[slotKey]) continue;
    // Keep enough open slots for remaining primary gear set pieces
    const remainingOpenAfter = GEAR_SLOTS_ORDER.filter((s) => !gear[s]).length - 1;
    if (hint.rarity === 'brand' && remainingOpenAfter >= remainingGsNeeded) {
      const br = BRANDS.find((b) => b.id === hint.itemId);
      if (br) {
        gear[slotKey] = {
          rarity: 'brand',
          itemId: br.id,
          coreType: br.defaultCore,
          talentId:
            slotKey === 'chest'
              ? chestTalent ?? 'obliterate'
              : slotKey === 'backpack'
              ? bpTalent ?? 'vigilance'
              : null,
        };
        detectedItems.push(`部位指定ブランド: ${GEAR_SLOT_META[slotKey].nameJa} → ${br.nameJa}`);
      }
    }
  }

  // 4. Place primary Gear Set into remainingGsNeeded open slots
  if (primaryGearSet && remainingGsNeeded > 0) {
    const openSlots = GEAR_SLOTS_ORDER.filter((s) => !gear[s]);
    // If a non-gearset chest talent was explicitly mentioned, reserve chest for a brand piece
    const reserveChest = Boolean(chestTalent && openSlots.includes('chest') && openSlots.length > remainingGsNeeded);
    const reserveBp = Boolean(bpTalent && openSlots.includes('backpack') && openSlots.length - (reserveChest ? 1 : 0) > remainingGsNeeded);

    const preferredOrder = [
      ...openSlots.filter(
        (s) => !(reserveChest && s === 'chest') && !(reserveBp && s === 'backpack')
      ),
      ...(reserveBp ? (['backpack'] as GearSlot[]) : []),
      ...(reserveChest ? (['chest'] as GearSlot[]) : []),
    ];

    let placed = 0;
    for (const s of preferredOrder) {
      if (placed >= remainingGsNeeded) break;
      gear[s] = { rarity: 'gearset', itemId: primaryGearSet.id, coreType: primaryGearSet.defaultCore };
      placed++;
    }
    detectedItems.push(`ギアセット: ${primaryGearSet.nameJa} (${placed + alreadyPlacedGs}部位)`);
  }

  // 5. Fill remaining open slots with top-ranked Brands
  const usedBrands = new Set(
    Object.values(gear)
      .filter((g) => g?.rarity === 'brand' || g?.rarity === 'named')
      .map((g) => g!.itemId)
  );
  const candidateBrands = matchedBrands
    .map((m) => m.id)
    .filter((id) => !usedBrands.has(id));
  let brandCursor = 0;

  for (const s of GEAR_SLOTS_ORDER) {
    if (gear[s]) continue;
    const bId =
      candidateBrands[brandCursor] ??
      matchedBrands[brandCursor]?.id ??
      (preferSkill ? 'empress' : brandCursor === 0 ? 'ceska' : 'grupo');
    brandCursor++;
    const br = BRANDS.find((b) => b.id === bId) ?? BRANDS[0];
    gear[s] = {
      rarity: 'brand',
      itemId: br.id,
      coreType: br.defaultCore,
      talentId:
        s === 'chest'
          ? chestTalent ?? 'obliterate'
          : s === 'backpack'
          ? bpTalent ?? 'vigilance'
          : null,
    };
    if (matchedBrands.some((m) => m.id === bId)) {
      detectedItems.push(`ブランド: ${br.nameJa} (${GEAR_SLOT_META[s].nameJa})`);
    }
  }

  // 6. Core split detection (e.g. 赤4青2 / 青3黄2赤1 / フル赤 / 赤6 / 4 red 2 blue)
  const redMatch = fullText.match(/赤\s*([0-6])|([0-6])\s*red|フル赤|赤盛り/i);
  const blueMatch = fullText.match(/青\s*([0-6])|([0-6])\s*blue|フル青|青盛り/i);
  const yellowMatch = fullText.match(/黄\s*([0-6])|([0-6])\s*yellow|フル黄|黄盛り/i);
  if (redMatch || blueMatch || yellowMatch) {
    let rNeed = redMatch ? Number(redMatch[1] ?? redMatch[2] ?? 6) : 0;
    let bNeed = blueMatch ? Number(blueMatch[1] ?? blueMatch[2] ?? 6) : 0;
    let yNeed = yellowMatch ? Number(yellowMatch[1] ?? yellowMatch[2] ?? 6) : 0;
    if (rNeed + bNeed + yNeed > 0) {
      detectedItems.push(`コア配分検出: 赤${rNeed} / 青${bNeed} / 黄${yNeed}`);
      // Account for all-3-cores exotics (Memento / NinjaBike)
      for (const s of GEAR_SLOTS_ORDER) {
        const g = gear[s];
        if (g?.rarity === 'exotic') {
          const ex = EXOTIC_GEARS.find((e) => e.id === g.itemId);
          if (ex?.allThreeCores) {
            rNeed = Math.max(0, rNeed - 1);
            bNeed = Math.max(0, bNeed - 1);
            yNeed = Math.max(0, yNeed - 1);
          } else if (ex?.defaultCore === 'weapon_damage') {
            rNeed = Math.max(0, rNeed - 1);
          } else if (ex?.defaultCore === 'armor') {
            bNeed = Math.max(0, bNeed - 1);
          } else if (ex?.defaultCore === 'skill_tier') {
            yNeed = Math.max(0, yNeed - 1);
          }
        }
      }
      for (const s of GEAR_SLOTS_ORDER) {
        const g = gear[s];
        if (!g || g.rarity === 'exotic') continue;
        if (bNeed > 0) {
          g.coreType = 'armor';
          bNeed--;
        } else if (yNeed > 0) {
          g.coreType = 'skill_tier';
          yNeed--;
        } else if (rNeed > 0) {
          g.coreType = 'weapon_damage';
          rNeed--;
        }
      }
    }
  } else {
    assumedNotes.push('コア配分・サブ特性は各装備の標準／メタ構成で自動補完しました');
  }

  // 7. Prototype Augments detection
  const protoMentioned = /プロトタイプ|オーグメント|スケマティック|prototype|augment/i.test(
    fullText
  );
  if (protoMentioned || matchedAugments.length > 0) {
    const augs: PrototypeAugmentId[] =
      matchedAugments.length > 0
        ? (matchedAugments.map((m) => m.id) as PrototypeAugmentId[])
        : ['echo'];
    let idx = 0;
    for (const s of GEAR_SLOTS_ORDER) {
      const g = gear[s];
      if (!g || g.rarity === 'exotic') continue;
      if (idx < Math.max(3, augs.length)) {
        g.prototypeEnabled = true;
        g.prototypeAugmentId = augs[idx % augs.length];
        g.prototypeAugmentLevel = 10;
        idx++;
      }
    }
    detectedItems.push(
      `プロトタイプ・オーグメント: ${augs
        .map((id) => PROTOTYPE_AUGMENTS.find((a) => a.id === id)?.nameJa || id)
        .join(' / ')}`
    );
  }

  if (!meta.hasTranscript && meta.description.length < 40) {
    assumedNotes.push(
      '動画の字幕・概要欄が取得できなかったためタイトル中心の推測です（GEMINI_API_KEYを設定すると映像内の装備画面から直接読み取れます）'
    );
  }

  const observedStats = extractObservedStatsFromText(
    [extraNotes ?? '', meta.description, meta.transcript].filter(Boolean).join('\n')
  );
  if (Object.keys(observedStats).length > 0) {
    detectedItems.push(
      `ステータス数値検出: ${(Object.entries(observedStats) as [GearModStatKey, number][])
        .map(([k, v]) => `${STAT_META[k].nameJa} ${v}%`)
        .join(' / ')}`
    );
  }

  return {
    buildName: meta.title.slice(0, 48),
    summary: `YouTube動画「${meta.title}」(${meta.channel}) より取り込み。\n元動画: ${meta.url}`,
    specializationId,
    grenadeId,
    skills,
    weapons: {
      primary: primaryRaw,
      secondary: secondaryRaw,
      sidearm: sidearmRaw,
    },
    gear,
    preferPfeMods,
    preferHeadshot,
    preferSkill,
    preferSkillRepair,
    preferArmorRegen,
    preferStatusEffects,
    observedStats,
    detectedItems,
    assumedNotes,
  };
}

export async function importBuildFromYoutube(params: {
  url: string;
  apiKey?: string;
  extraNotes?: string;
  mode?: 'auto' | 'gemini' | 'local';
  colorblindMode?: ColorblindMode;
}): Promise<YoutubeImportResult> {
  const videoId = extractYoutubeVideoId(params.url);
  if (!videoId) {
    throw new Error(
      '有効なYouTube URLを入力してください（例: https://www.youtube.com/watch?v=... または https://youtu.be/...）'
    );
  }

  const meta = await fetchYoutubeVideoMeta(videoId);
  const effectiveKey = (params.apiKey || process.env.GEMINI_API_KEY || '').trim();
  const mode = params.mode || 'auto';

  let raw: RawExtractedBuild | null = null;
  let method: YoutubeImportResult['method'] = 'local_dictionary';
  let warning: string | undefined;

  if (mode !== 'local' && effectiveKey) {
    try {
      raw = await callGeminiApi(effectiveKey, meta, true, params.extraNotes, params.colorblindMode);
      method = 'gemini_video';
    } catch (videoErr) {
      try {
        raw = await callGeminiApi(effectiveKey, meta, false, params.extraNotes, params.colorblindMode);
        method = 'gemini_text';
        warning = `映像直接解析がスキップされたため、字幕・概要欄からGeminiで解析しました（${
          videoErr instanceof Error ? videoErr.message : 'Video parse skipped'
        }）`;
      } catch (textErr) {
        warning = `Gemini API呼び出しに失敗したため、ローカル辞書解析にフォールバックしました（${
          textErr instanceof Error ? textErr.message : 'API error'
        }）`;
      }
    }
  } else if (mode === 'gemini' && !effectiveKey) {
    warning =
      'GEMINI_API_KEYが未設定のためローカル辞書解析で実行しました。映像からの高精度読み取りを行うにはAPIキーを設定してください。';
  }

  if (!raw) {
    raw = extractLocally(meta, params.extraNotes);
    method = 'local_dictionary';
  } else {
    // Supplement Gemini's observedStats with any explicit stats written in user notes / description
    const textStats = extractObservedStatsFromText(
      [params.extraNotes ?? '', meta.description].filter(Boolean).join('\n')
    );
    const geminiStats = sanitizeObservedStats(raw.observedStats);
    raw.observedStats = { ...textStats, ...geminiStats };
  }

  const { build, observedStats, predictedMods, modPredictionNotes } = buildFromExtracted(raw, meta);
  const detectedItems = [...(raw.detectedItems ?? []), ...modPredictionNotes];
  const assumedNotes = [...(raw.assumedNotes ?? [])];
  const cbRaw = (raw as { detectedColorblindMode?: string }).detectedColorblindMode;
  const detectedColorblindMode =
    cbRaw === 'protanopia' || cbRaw === 'deuteranopia' || cbRaw === 'tritanopia' ? cbRaw : undefined;
  if (detectedColorblindMode) {
    detectedItems.push(
      `色覚モード検出: ${detectedColorblindMode}（背景色ではなく名称・アイコン形状優先で照合）`
    );
  }

  return {
    method,
    video: {
      videoId: meta.videoId,
      url: meta.url,
      title: meta.title,
      channel: meta.channel,
      thumbnailUrl: meta.thumbnailUrl,
      hasTranscript: meta.hasTranscript,
      transcriptLang: meta.transcriptLang,
      chaptersCount: meta.chapters.length,
      descriptionSnippet: meta.description.slice(0, 600),
      transcriptSnippet: meta.transcript.slice(0, 800),
    },
    detectedItems,
    assumedNotes,
    observedStats: Object.keys(observedStats).length > 0 ? observedStats : undefined,
    predictedMods: predictedMods.length > 0 ? predictedMods : undefined,
    detectedColorblindMode,
    warning,
    build,
  };
}

/**
 * Unified interface wrapper for YouTube imports, including keyframe time-window
 * transcript slices ready for Phase 2 multimodal merging.
 */
export async function importYoutubeToUnified(params: {
  url: string;
  apiKey?: string;
  extraNotes?: string;
  mode?: 'auto' | 'gemini' | 'local';
  keyframeTimestampsSec?: number[];
  colorblindMode?: ColorblindMode;
}): Promise<UnifiedBuildImportResult> {
  const t0 = Date.now();
  const videoId = extractYoutubeVideoId(params.url);
  if (!videoId) {
    throw new Error(
      '有効なYouTube URLを入力してください / Please enter a valid YouTube URL.'
    );
  }

  const meta = await fetchYoutubeVideoMeta(videoId);
  const ytRes = await importBuildFromYoutube(params);

  // Build keyframe time-windows from explicit timestamps or build-related chapters
  const buildChapterTimes = meta.chapterTimestamps
    .filter((c) => /装備|ビルド|構成|解説|防具|武器|build|gear|loadout|overview|breakdown/i.test(c.title))
    .map((c) => c.timeSec);
  const candidateTimes =
    params.keyframeTimestampsSec && params.keyframeTimestampsSec.length > 0
      ? params.keyframeTimestampsSec
      : buildChapterTimes.slice(0, 4);

  const keyframeWindows: InventoryKeyframeWindow[] = candidateTimes.map((ts) =>
    extractTranscriptWindow(meta.transcriptSegments, ts, 10, 14)
  );

  const slotMeta: Partial<Record<SlotResolutionMeta['slot'], SlotResolutionMeta>> = {};
  const unconfirmedSlots: SlotResolutionMeta['slot'][] = [];

  for (const slot of GEAR_SLOTS_ORDER) {
    const g = ytRes.build.gear[slot];
    const confirmed = Boolean(g.itemId || g.customNameJa);
    slotMeta[slot] = {
      slot,
      confirmed,
      confidence: confirmed ? (ytRes.method === 'gemini_video' ? 0.92 : 0.8) : 0,
      source: confirmed ? 'youtube' : 'unconfirmed',
    };
    if (!confirmed) unconfirmedSlots.push(slot);
  }

  for (const wSlot of ['primary', 'secondary', 'sidearm'] as const) {
    const w = ytRes.build.weapons[wSlot];
    const confirmed = Boolean(w.weaponId || w.customNameJa);
    slotMeta[wSlot] = {
      slot: wSlot,
      confirmed,
      confidence: confirmed ? 0.88 : 0,
      source: confirmed ? 'youtube' : 'unconfirmed',
    };
    if (!confirmed) unconfirmedSlots.push(wSlot);
  }

  for (let i = 0; i < 2; i++) {
    const key = i === 0 ? 'skill0' : 'skill1';
    const confirmed = Boolean(ytRes.build.skills[i]);
    slotMeta[key] = {
      slot: key,
      confirmed,
      confidence: confirmed ? 0.85 : 0,
      source: confirmed ? 'youtube' : 'unconfirmed',
    };
    if (!confirmed) unconfirmedSlots.push(key);
  }

  slotMeta.specialization = {
    slot: 'specialization',
    confirmed: Boolean(ytRes.build.specializationId),
    confidence: ytRes.build.specializationId ? 0.85 : 0,
    source: ytRes.build.specializationId ? 'youtube' : 'unconfirmed',
  };

  return {
    source: 'youtube',
    method: ytRes.method,
    build: ytRes.build,
    slotMeta,
    unconfirmedSlots,
    detectedItems: ytRes.detectedItems,
    assumedNotes: ytRes.assumedNotes,
    conflicts: [],
    observedStats: ytRes.observedStats,
    predictedMods: ytRes.predictedMods,
    keyframeWindows: keyframeWindows.length > 0 ? keyframeWindows : undefined,
    warning: ytRes.warning,
    video: {
      videoId: meta.videoId,
      url: meta.url,
      title: meta.title,
      channel: meta.channel,
      thumbnailUrl: meta.thumbnailUrl,
      hasTranscript: meta.hasTranscript,
      transcriptLang: meta.transcriptLang,
      transcriptSegmentsCount: meta.transcriptSegments.length,
    },
    diagnostics: {
      localHitCount: ytRes.detectedItems.length,
      geminiEscalatedCount: ytRes.method === 'local_dictionary' ? 0 : 1,
      elapsedMs: Date.now() - t0,
      detectedColorblindMode: ytRes.detectedColorblindMode,
    },
  };
}
