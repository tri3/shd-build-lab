import { BRANDS, EXOTIC_GEARS, GEAR_SETS, GEAR_TALENTS, NAMED_GEARS } from '@/data/gear';
import { GEAR_SLOT_META, GEAR_SLOTS_ORDER, STAT_META } from '@/data/stats';
import { WEAPONS } from '@/data/weapons';
import {
  BILINGUAL_DICTIONARY,
  compactLookupKey,
  normalizeLookupKey,
  resolveCanonicalEntry,
} from '@/lib/core/bilingualDictionary';
import { normalizeUnifiedBuild } from '@/lib/core/buildNormalizer';
import { CoreAttributeType, GearSlot, StatKey } from '@/types/build';
import {
  BilingualDictionaryEntry,
  DictionaryEntityKind,
  RawDraftGearSlot,
  RawDraftWeaponSlot,
  RawNormalizedBuildDraft,
  UnifiedBuildImportResult,
} from '@/types/unifiedImport';

interface SpanHit {
  entry: BilingualDictionaryEntry;
  alias: string;
  start: number;
  end: number;
  score: number;
}

const SLOT_KEYWORDS: { slot: GearSlot; patterns: RegExp[] }[] = [
  { slot: 'mask', patterns: [/マスク|頭|mask/i] },
  { slot: 'backpack', patterns: [/バックパック|バック|リュック|背|bp\b|backpack/i] },
  { slot: 'chest', patterns: [/チェスト|ボディ|胴体|胴|ベスト|chest|body/i] },
  { slot: 'gloves', patterns: [/グローブ|グラブ|手袋|手|gloves?/i] },
  { slot: 'holster', patterns: [/ホルスター|ホルス|腰|holster/i] },
  { slot: 'kneepads', patterns: [/ニーパッド|ニーパ|膝|kneepads?|knees?/i] },
];

const WEAPON_SLOT_LINE_PATTERNS: { slot: 'primary' | 'secondary' | 'sidearm'; re: RegExp }[] = [
  { slot: 'primary', re: /^\s*(?:プライマリ(?:武器)?|メイン(?:武器)?|武器\s*1|primary(?:\s+weapon)?|main(?:\s+weapon)?)\s*[:：\-－]\s*(.+)$/i },
  { slot: 'secondary', re: /^\s*(?:セカンダリ(?:武器)?|サブ(?:武器)?|武器\s*2|secondary(?:\s+weapon)?|sub(?:\s+weapon)?)\s*[:：\-－]\s*(.+)$/i },
  { slot: 'sidearm', re: /^\s*(?:サイドアーム|ピストル|武器\s*3|sidearm|pistol)\s*[:：\-－]\s*(.+)$/i },
];

const GEAR_SLOT_LINE_PATTERNS: { slot: GearSlot; re: RegExp }[] = [
  { slot: 'mask', re: /^\s*(?:マスク|頭|mask)\s*[:：\-－]\s*(.+)$/i },
  { slot: 'backpack', re: /^\s*(?:バックパック|バック|リュック|bp|backpack)\s*[:：\-－]\s*(.+)$/i },
  { slot: 'chest', re: /^\s*(?:チェスト|ボディ|胴体|胴|chest)\s*[:：\-－]\s*(.+)$/i },
  { slot: 'gloves', re: /^\s*(?:グローブ|手袋|手|gloves?)\s*[:：\-－]\s*(.+)$/i },
  { slot: 'holster', re: /^\s*(?:ホルスター|ホルス|腰|holster)\s*[:：\-－]\s*(.+)$/i },
  { slot: 'kneepads', re: /^\s*(?:ニーパッド|膝|kneepads?)\s*[:：\-－]\s*(.+)$/i },
];

const AMBIGUOUS_SHORT_ALIASES = new Set([
  'ar', 'smg', 'lmg', 'mmr', 'bp', 'sc', 'st', 'sd', 'sh', 'wh', 'wd', 'gs', 'ps', 'hg',
  'fb', 'nd', 'ep', 'fi', 'tp', 'od', 'hw', 'hf', 'hb', 'gc', 'uf', 'km', 'hh', 'eb', 'bk',
  'the', 'for', 'and', 'with', 'all', 'red', 'blue', 'max', 'min', 'mod', 'set',
]);

// Safe 2-3 char uppercase/community acronyms that ARE allowed as whole-word tokens in free text
const ALLOWED_SHORT_ACRONYMS = new Set([
  'chc', 'chd', 'hsd', 'dta', 'dth', 'pfe', 'ooc', 'dtooc', 'dttooc',
  'w&h', 'd&h', 'r&k', '5.11', 'acs', 'm1a', 'gr9', 'sr1', 'm4', 'tdi',
  'btsu', 'oblit', 'vigi', 'hazpro', 'aok', 'rof',
]);

// Ultra-short JA shorthands allowed when followed by piece count (e.g. スト4, ハトブレ4)
const PIECE_COUNT_SHORTHANDS: { re: RegExp; kind: 'gearset' | 'brand'; id: string }[] = [
  { re: /スト(?:ライカ(?:ー)?)?\s*([1-4])(?:部位|pc|p)?/gi, kind: 'gearset', id: 'striker' },
  { re: /([1-4])\s*(?:pc|piece|部位)\s*striker'?s?/gi, kind: 'gearset', id: 'striker' },
  { re: /striker'?s?\s*([1-4])\s*(?:pc|piece)?/gi, kind: 'gearset', id: 'striker' },
  { re: /ハトブレ\s*([1-4])/gi, kind: 'gearset', id: 'heartbreaker' },
  { re: /([1-4])\s*(?:pc|piece|部位)\s*heartbreaker/gi, kind: 'gearset', id: 'heartbreaker' },
  { re: /ハンフュ(?:ー)?\s*([1-4])/gi, kind: 'gearset', id: 'hunters_fury' },
  { re: /([1-4])\s*(?:pc|piece|部位)\s*hunter'?s?\s*fury/gi, kind: 'gearset', id: 'hunters_fury' },
  { re: /ネゴ(?:シ(?:エータ(?:ー)?)?)?\s*([1-4])/gi, kind: 'gearset', id: 'negotiators' },
  { re: /エクリ(?:プス)?\s*([1-4])/gi, kind: 'gearset', id: 'eclipse' },
  { re: /アンブラ\s*([1-4])/gi, kind: 'gearset', id: 'umbra' },
  { re: /ホットショット\s*([1-4])/gi, kind: 'gearset', id: 'hotshot' },
  { re: /ファウン(?:ダリ[ィー]?)?\s*([1-4])/gi, kind: 'gearset', id: 'foundry' },
  { re: /リファクタ(?:ー)?\s*([1-4])/gi, kind: 'gearset', id: 'refactor' },
  { re: /プロビ(?:デンス)?\s*([1-3])/gi, kind: 'brand', id: 'providence' },
  { re: /([1-3])\s*(?:pc|piece|部位)\s*providence/gi, kind: 'brand', id: 'providence' },
  { re: /エンプレス\s*([1-3])/gi, kind: 'brand', id: 'empress' },
  { re: /([1-3])\s*(?:pc|piece|部位)\s*empress/gi, kind: 'brand', id: 'empress' },
  { re: /ハナ(?:u|ウ)\s*([1-3])/gi, kind: 'brand', id: 'hana_u' },
  { re: /ウォーカー\s*([1-3])/gi, kind: 'brand', id: 'walker' },
];

interface CompiledAlias {
  entry: BilingualDictionaryEntry;
  alias: string;
  lower: string;
  isAscii: boolean;
  isKatakana3: boolean;
  regex?: RegExp;
}

let cachedCompiledAliases: CompiledAlias[] | null = null;

function getCompiledAliases(): CompiledAlias[] {
  if (cachedCompiledAliases) return cachedCompiledAliases;
  const list: CompiledAlias[] = [];
  const seenKey = new Set<string>();

  for (const entry of BILINGUAL_DICTIONARY.entries) {
    for (const rawAlias of entry.aliases) {
      const alias = rawAlias.trim();
      if (!alias) continue;
      const lower = alias.normalize('NFKC').toLowerCase();
      const dedupeKey = `${entry.kind}:${entry.id}:${lower}`;
      if (seenKey.has(dedupeKey)) continue;
      seenKey.add(dedupeKey);

      const isAscii = /^[a-z0-9 .'\-&]+$/i.test(lower);
      if (isAscii) {
        if (lower.length < 2) continue;
        if (lower.length <= 3 && !ALLOWED_SHORT_ACRONYMS.has(lower)) continue;
        if (AMBIGUOUS_SHORT_ALIASES.has(lower) && !ALLOWED_SHORT_ACRONYMS.has(lower)) continue;
        const esc = lower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        list.push({
          entry,
          alias,
          lower,
          isAscii: true,
          isKatakana3: false,
          regex: new RegExp(`(?<![a-z0-9])${esc}(?![a-z0-9])`, 'gi'),
        });
      } else {
        // CJK / Japanese alias
        if (lower.length < 2) continue;
        // Single-kanji aliases like 狐 are only safe when not ambiguous; 2+ chars ok
        const isKatakana3 = /^[\u30A0-\u30FF]{2,3}$/.test(lower);
        list.push({
          entry,
          alias,
          lower,
          isAscii: false,
          isKatakana3,
        });
      }
    }
  }

  // Sort longest aliases first for greedy non-overlapping matching
  list.sort((a, b) => b.lower.length - a.lower.length);
  cachedCompiledAliases = list;
  return list;
}

function isKatakanaChar(ch: string | undefined): boolean {
  if (!ch) return false;
  const code = ch.charCodeAt(0);
  return code >= 0x30a0 && code <= 0x30ff;
}

function isNegatedAt(text: string, start: number, end: number): boolean {
  const before = text.slice(Math.max(0, start - 14), start);
  const after = text.slice(end, Math.min(text.length, end + 12));
  if (/(?:without|no|not|exclude|except)\s+$/i.test(before)) return true;
  if (/^(?:なし|無し|抜き|以外|ではなく|じゃなく|不使用|は使わない)/.test(after)) return true;
  return false;
}

function scanDictionarySpans(
  rawText: string,
  allowedKinds?: DictionaryEntityKind[]
): SpanHit[] {
  const text = rawText.normalize('NFKC');
  const lowerText = text.toLowerCase();
  const compiled = getCompiledAliases();
  const kindSet = allowedKinds ? new Set(allowedKinds) : null;

  const pass1Hits: SpanHit[] = [];
  const pass2KatakanaShortHits: SpanHit[] = [];

  for (const item of compiled) {
    if (kindSet && !kindSet.has(item.entry.kind)) continue;

    if (item.isAscii && item.regex) {
      item.regex.lastIndex = 0;
      let m: RegExpExecArray | null;
      while ((m = item.regex.exec(lowerText)) !== null) {
        const start = m.index;
        const end = start + m[0].length;
        if (isNegatedAt(text, start, end)) continue;
        pass1Hits.push({
          entry: item.entry,
          alias: item.alias,
          start,
          end,
          score: m[0].length * 2 + (item.entry.kind === 'named_gear' || item.entry.kind === 'exotic_gear' ? 4 : 0),
        });
      }
    } else {
      let idx = lowerText.indexOf(item.lower);
      while (idx !== -1) {
        const start = idx;
        const end = idx + item.lower.length;
        if (!isNegatedAt(text, start, end)) {
          const hit: SpanHit = {
            entry: item.entry,
            alias: item.alias,
            start,
            end,
            score:
              item.lower.length * 2 +
              (item.entry.kind === 'exotic_gear'
                ? 5
                : item.entry.kind === 'named_gear'
                ? 4
                : item.entry.kind === 'gearset'
                ? 2
                : 0),
          };
          if (item.isKatakana3) {
            pass2KatakanaShortHits.push(hit);
          } else {
            pass1Hits.push(hit);
          }
        }
        idx = lowerText.indexOf(item.lower, idx + 1);
      }
    }
  }

  // Pass 1: greedily accept non-overlapping longer / unambiguous spans
  pass1Hits.sort((a, b) => b.score - a.score || a.start - b.start);
  const accepted: SpanHit[] = [];
  for (const hit of pass1Hits) {
    const overlaps = accepted.some((a) => !(hit.end <= a.start || hit.start >= a.end));
    if (!overlaps) accepted.push(hit);
  }

  // Pass 2: accept 2-3 char katakana aliases ONLY when adjacent katakana is either absent
  // OR cleanly tiled against an already-accepted span (e.g. "胴グルポオブリ" tiles グルポ+オブリ,
  // while "チェスト" rejects チェス because "ト" is uncovered katakana).
  const isCoveredByAccepted = (pos: number) =>
    accepted.some((a) => pos >= a.start && pos < a.end);

  pass2KatakanaShortHits.sort((a, b) => b.score - a.score || a.start - b.start);
  for (const hit of pass2KatakanaShortHits) {
    const overlaps = accepted.some((a) => !(hit.end <= a.start || hit.start >= a.end));
    if (overlaps) continue;

    const prevCh = text[hit.start - 1];
    const nextCh = text[hit.end];
    const leftOk = !isKatakanaChar(prevCh) || isCoveredByAccepted(hit.start - 1);
    const rightOk = !isKatakanaChar(nextCh) || isCoveredByAccepted(hit.end);
    // Also allow exact tiling with another pass-2 hit (e.g. グルポ(3) + オブリ(3))
    const rightTiledWithPass2 =
      isKatakanaChar(nextCh) &&
      pass2KatakanaShortHits.some(
        (other) =>
          other !== hit &&
          other.start === hit.end &&
          (!isKatakanaChar(text[other.end]) || isCoveredByAccepted(other.end))
      );
    const leftTiledWithPass2 =
      isKatakanaChar(prevCh) &&
      pass2KatakanaShortHits.some(
        (other) =>
          other !== hit &&
          other.end === hit.start &&
          (!isKatakanaChar(text[other.start - 1]) || isCoveredByAccepted(other.start - 1))
      );

    if ((leftOk || leftTiledWithPass2) && (rightOk || rightTiledWithPass2)) {
      accepted.push(hit);
    }
  }
  accepted.sort((a, b) => a.start - b.start);
  return accepted;
}

function detectCoreSplit(text: string): { red?: number; blue?: number; yellow?: number } | undefined {
  const norm = text.normalize('NFKC');
  let red: number | undefined;
  let blue: number | undefined;
  let yellow: number | undefined;

  if (/オール赤|フル赤|赤盛り|赤6|all\s*red|full\s*red/i.test(norm)) {
    return { red: 6, blue: 0, yellow: 0 };
  }
  if (/オール青|フル青|青盛り|青6|all\s*blue|full\s*blue/i.test(norm)) {
    return { red: 0, blue: 6, yellow: 0 };
  }
  if (/オール黄|フル黄|黄盛り|黄6|all\s*yellow|full\s*yellow|skill\s*tier\s*6/i.test(norm)) {
    return { red: 0, blue: 0, yellow: 6 };
  }

  // IMPORTANT: Color-first regex BEFORE number-first regex to prevent "赤4青2" matching "4青"
  const rFirst = norm.match(/赤\s*([0-6])/);
  const bFirst = norm.match(/青\s*([0-6])/);
  const yFirst = norm.match(/黄\s*([0-6])/);

  const rEn = norm.match(/([0-6])\s*(?:red|reds|weapon\s*damage\s*cores?)/i);
  const bEn = norm.match(/([0-6])\s*(?:blue|blues|armor\s*cores?)/i);
  const yEn = norm.match(/([0-6])\s*(?:yellow|yellows|skill\s*tier\s*cores?)/i);

  if (rFirst) red = Number(rFirst[1]);
  else if (rEn) red = Number(rEn[1]);

  if (bFirst) blue = Number(bFirst[1]);
  else if (bEn) blue = Number(bEn[1]);

  if (yFirst) yellow = Number(yFirst[1]);
  else if (yEn) yellow = Number(yEn[1]);

  if (red !== undefined || blue !== undefined || yellow !== undefined) {
    return { red: red ?? 0, blue: blue ?? 0, yellow: yellow ?? 0 };
  }
  return undefined;
}

function detectSlotCoreOverride(line: string): CoreAttributeType | undefined {
  if (/赤コア|武器ダメコア|\bred\s*core\b|\bwd\s*core\b|(?:\(|\[|（)赤(?:\)|\]|）)/i.test(line)) {
    return 'weapon_damage';
  }
  if (/青コア|アーマーコア|\bblue\s*core\b|\barmor\s*core\b|(?:\(|\[|（)青(?:\)|\]|）)/i.test(line)) {
    return 'armor';
  }
  if (/黄コア|スキルコア|\byellow\s*core\b|\bskill\s*core\b|(?:\(|\[|（)黄(?:\)|\]|）)/i.test(line)) {
    return 'skill_tier';
  }
  return undefined;
}

/**
 * Find proximity slot hints on the same line (never crossing newlines!):
 * e.g. "胴グルポオブリ", "Ceska chest Oblit", "Grupo bp Vigi", "チェスト: チェスカ"
 */
function findSameLineSlotHints(
  text: string,
  hits: SpanHit[]
): Partial<Record<GearSlot, { entry: BilingualDictionaryEntry; coreType?: CoreAttributeType }>> {
  const result: Partial<Record<GearSlot, { entry: BilingualDictionaryEntry; coreType?: CoreAttributeType }>> = {};
  const lines = text.split(/\r?\n/);
  let offset = 0;

  for (const line of lines) {
    const lineStart = offset;
    const lineEnd = offset + line.length;
    offset = lineEnd + 1;

    const lineHits = hits.filter(
      (h) =>
        h.start >= lineStart &&
        h.end <= lineEnd &&
        (h.entry.kind === 'brand' || h.entry.kind === 'gearset')
    );
    if (lineHits.length === 0) continue;

    for (const h of lineHits) {
      const relStart = h.start - lineStart;
      const relEnd = h.end - lineStart;
      const before = line.slice(Math.max(0, relStart - 10), relStart);
      const after = line.slice(relEnd, Math.min(line.length, relEnd + 12));

      for (const sk of SLOT_KEYWORDS) {
        if (result[sk.slot]) continue;
        const matchedNear = sk.patterns.some((p) => p.test(before) || p.test(after));
        if (matchedNear) {
          result[sk.slot] = {
            entry: h.entry,
            coreType: detectSlotCoreOverride(before + after),
          };
          break;
        }
      }
    }
  }

  return result;
}

export interface LocalTextParseResult {
  draft: RawNormalizedBuildDraft;
  localHitCount: number;
  shouldEscalateToGemini: boolean;
}

/**
 * Stage 1: Instant local JA/EN dictionary parser (zero API calls).
 */
export function parseTextLocallyToDraft(rawText: string): LocalTextParseResult {
  const text = rawText.normalize('NFKC').trim();
  const detectedItems: string[] = [];
  const assumedNotes: string[] = [];

  const gear: Partial<Record<GearSlot, RawDraftGearSlot>> = {};
  const weapons: Partial<Record<'primary' | 'secondary' | 'sidearm', RawDraftWeaponSlot>> = {};

  // 1. Parse structured slot lines first (RHS-only matching so slot headers never false-match)
  const remainingFreeLines: string[] = [];
  for (const line of text.split(/\r?\n/)) {
    let consumed = false;

    for (const wp of WEAPON_SLOT_LINE_PATTERNS) {
      const m = line.match(wp.re);
      if (m) {
        const rhs = m[1].trim();
        const rhsHits = scanDictionarySpans(rhs, ['weapon', 'weapon_talent', 'stat']);
        const wHit = rhsHits.find((h) => h.entry.kind === 'weapon');
        const wtHit = rhsHits.find((h) => h.entry.kind === 'weapon_talent');
        const statHit = rhsHits.find(
          (h) => h.entry.kind === 'stat' && STAT_META[h.entry.id as StatKey]?.weaponAttr3Max
        );
        if (wHit) {
          weapons[wp.slot] = {
            weaponId: wHit.entry.id,
            talentId: wtHit?.entry.id ?? null,
            attribute3: statHit ? (statHit.entry.id as StatKey) : undefined,
            confidence: 0.95,
            source: 'text',
          };
          detectedItems.push(`${wp.slot}: ${wHit.entry.name_ja}`);
        } else if (rhs) {
          weapons[wp.slot] = {
            rawName: rhs.split(/[/／(（,、]/)[0].trim(),
            talentId: wtHit?.entry.id ?? null,
            confidence: 0.75,
            source: 'text',
          };
        }
        consumed = true;
        break;
      }
    }
    if (consumed) continue;

    for (const gp of GEAR_SLOT_LINE_PATTERNS) {
      const m = line.match(gp.re);
      if (m) {
        const rhs = m[1].trim();
        const rhsHits = scanDictionarySpans(rhs, [
          'exotic_gear',
          'named_gear',
          'gearset',
          'brand',
          'gear_talent',
          'stat',
        ]);
        const exHit = rhsHits.find((h) => h.entry.kind === 'exotic_gear' && h.entry.slot === gp.slot);
        const nmHit = rhsHits.find((h) => h.entry.kind === 'named_gear' && h.entry.slot === gp.slot);
        const gsHit = rhsHits.find((h) => h.entry.kind === 'gearset');
        const brHit = rhsHits.find((h) => h.entry.kind === 'brand');
        const tlHit = rhsHits.find(
          (h) => h.entry.kind === 'gear_talent' && h.entry.slot === gp.slot
        );
        const subHits = rhsHits
          .filter((h) => h.entry.kind === 'stat' && STAT_META[h.entry.id as StatKey]?.gearMinorMax)
          .map((h) => h.entry.id as StatKey);
        const coreOverride = detectSlotCoreOverride(rhs);

        if (exHit) {
          gear[gp.slot] = {
            rarity: 'exotic',
            itemId: exHit.entry.id,
            coreType: coreOverride,
            confidence: 0.96,
            source: 'text',
          };
        } else if (nmHit) {
          gear[gp.slot] = {
            rarity: 'named',
            itemId: nmHit.entry.brandId,
            namedId: nmHit.entry.id,
            coreType: coreOverride,
            attributes: subHits,
            talentId: tlHit?.entry.id ?? nmHit.entry.fixedTalentId ?? null,
            confidence: 0.96,
            source: 'text',
          };
        } else if (gsHit) {
          gear[gp.slot] = {
            rarity: 'gearset',
            itemId: gsHit.entry.id,
            coreType: coreOverride,
            attributes: subHits.slice(0, 1),
            confidence: 0.95,
            source: 'text',
          };
        } else if (brHit) {
          gear[gp.slot] = {
            rarity: 'brand',
            itemId: brHit.entry.id,
            coreType: coreOverride,
            attributes: subHits.slice(0, 2),
            talentId: tlHit?.entry.id ?? null,
            confidence: 0.95,
            source: 'text',
          };
        }
        if (gear[gp.slot]) {
          detectedItems.push(`${GEAR_SLOT_META[gp.slot].nameJa}: ${rhs.slice(0, 32)}`);
        }
        consumed = true;
        break;
      }
    }
    if (!consumed) remainingFreeLines.push(line);
  }

  const freeText = remainingFreeLines.join('\n');
  const allHits = scanDictionarySpans(freeText);

  // 2. Detect explicit piece counts (e.g. スト4, 4pc Striker, プロビ3)
  const pieceCounts: { kind: 'gearset' | 'brand'; id: string; count: number }[] = [];
  for (const rule of PIECE_COUNT_SHORTHANDS) {
    rule.re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = rule.re.exec(freeText)) !== null) {
      const count = Number(m[1]);
      if (count >= 1 && count <= 4) {
        if (!pieceCounts.some((p) => p.kind === rule.kind && p.id === rule.id)) {
          pieceCounts.push({ kind: rule.kind, id: rule.id, count });
        }
      }
    }
  }

  // 3. Collect global entities from free text
  const exoticHits = allHits.filter((h) => h.entry.kind === 'exotic_gear');
  const namedHits = allHits.filter((h) => h.entry.kind === 'named_gear');
  const gearSetHits = allHits.filter((h) => h.entry.kind === 'gearset');
  const brandHits = allHits.filter((h) => h.entry.kind === 'brand');
  const chestTalentHit = allHits.find(
    (h) => h.entry.kind === 'gear_talent' && h.entry.slot === 'chest'
  );
  const bpTalentHit = allHits.find(
    (h) => h.entry.kind === 'gear_talent' && h.entry.slot === 'backpack'
  );
  const weaponHits = allHits.filter((h) => h.entry.kind === 'weapon');
  const weaponTalentHit = allHits.find((h) => h.entry.kind === 'weapon_talent');
  const specHit = allHits.find((h) => h.entry.kind === 'specialization');
  const grenadeHit = allHits.find((h) => h.entry.kind === 'grenade');
  const skillHits = allHits.filter((h) => h.entry.kind === 'skill');
  const statHits = allHits.filter((h) => h.entry.kind === 'stat');

  // Weapons from free text (only fill empty slots)
  const nonPistolWeapons = weaponHits
    .map((h) => h.entry.id)
    .filter((id, i, arr) => arr.indexOf(id) === i && WEAPONS.find((w) => w.id === id)?.category !== 'pistol');
  const pistolWeapons = weaponHits
    .map((h) => h.entry.id)
    .filter((id, i, arr) => arr.indexOf(id) === i && WEAPONS.find((w) => w.id === id)?.category === 'pistol');

  const weaponAttr3Hit = statHits.find((h) => STAT_META[h.entry.id as StatKey]?.weaponAttr3Max);
  if (!weapons.primary && nonPistolWeapons[0]) {
    weapons.primary = {
      weaponId: nonPistolWeapons[0],
      talentId: weaponTalentHit?.entry.id ?? null,
      attribute3: weaponAttr3Hit ? (weaponAttr3Hit.entry.id as StatKey) : undefined,
      confidence: 0.9,
      source: 'text',
    };
  }
  if (!weapons.secondary) {
    const sec = nonPistolWeapons.find((id) => id !== weapons.primary?.weaponId);
    if (sec) {
      weapons.secondary = { weaponId: sec, confidence: 0.85, source: 'text' };
    }
  }
  if (!weapons.sidearm && pistolWeapons[0]) {
    weapons.sidearm = { weaponId: pistolWeapons[0], confidence: 0.85, source: 'text' };
  }

  // 4. Place Exotics in their fixed slot (first hit wins, single exotic enforced later too)
  let hasNinjaBike = false;
  for (const h of exoticHits) {
    const ex = EXOTIC_GEARS.find((e) => e.id === h.entry.id);
    if (ex && !gear[ex.slot]) {
      gear[ex.slot] = {
        rarity: 'exotic',
        itemId: ex.id,
        confidence: 0.95,
        source: 'text',
      };
      if (ex.isNinjaBike) hasNinjaBike = true;
      detectedItems.push(`${GEAR_SLOT_META[ex.slot].nameJa}: ${ex.nameJa}`);
      break;
    }
  }

  // 5. Place Named items in their fixed slots
  for (const h of namedHits) {
    const nm = NAMED_GEARS.find((n) => n.id === h.entry.id);
    if (nm && !gear[nm.slot]) {
      gear[nm.slot] = {
        rarity: 'named',
        itemId: nm.brandId,
        namedId: nm.id,
        talentId: nm.fixedTalentId ?? null,
        confidence: 0.95,
        source: 'text',
      };
      detectedItems.push(`${GEAR_SLOT_META[nm.slot].nameJa}: ${nm.nameJa}`);
    }
  }

  // 6. Place same-line proximity slot hints (e.g. "胴グルポオブリ", "Ceska chest Oblit")
  const proximityHints = findSameLineSlotHints(freeText, allHits);
  for (const [slotKey, hint] of Object.entries(proximityHints) as [
    GearSlot,
    { entry: BilingualDictionaryEntry; coreType?: CoreAttributeType }
  ][]) {
    if (gear[slotKey]) continue;
    gear[slotKey] = {
      rarity: hint.entry.kind === 'gearset' ? 'gearset' : 'brand',
      itemId: hint.entry.id,
      coreType: hint.coreType,
      talentId:
        slotKey === 'chest'
          ? chestTalentHit?.entry.id ?? null
          : slotKey === 'backpack'
          ? bpTalentHit?.entry.id ?? null
          : null,
      confidence: 0.92,
      source: 'text',
    };
    detectedItems.push(`${GEAR_SLOT_META[slotKey].nameJa}: ${hint.entry.name_ja}`);
  }

  // 7. Place Gear Sets (honoring explicit piece count like スト4 / 4pc Striker, else 4 or 3 w/ NinjaBike)
  const gsCountHint = pieceCounts.find((p) => p.kind === 'gearset');
  const primaryGsId = gsCountHint?.id ?? gearSetHits[0]?.entry.id;
  if (primaryGsId) {
    const gsDef = GEAR_SETS.find((g) => g.id === primaryGsId);
    if (gsDef) {
      const targetPieces = gsCountHint?.count ?? (hasNinjaBike ? 3 : 4);
      const alreadyPlaced = GEAR_SLOTS_ORDER.filter(
        (s) => gear[s]?.rarity === 'gearset' && gear[s]?.itemId === primaryGsId
      ).length;
      let needed = Math.max(0, targetPieces - alreadyPlaced);

      const openSlots = GEAR_SLOTS_ORDER.filter((s) => !gear[s]);
      // Reserve chest/bp for brand if a non-gearset talent was explicitly mentioned and enough slots remain
      const reserveChest = Boolean(chestTalentHit && openSlots.includes('chest') && openSlots.length > needed);
      const reserveBp = Boolean(
        bpTalentHit && openSlots.includes('backpack') && openSlots.length - (reserveChest ? 1 : 0) > needed
      );
      const order = [
        ...openSlots.filter((s) => !(reserveChest && s === 'chest') && !(reserveBp && s === 'backpack')),
        ...(reserveBp ? (['backpack'] as GearSlot[]) : []),
        ...(reserveChest ? (['chest'] as GearSlot[]) : []),
      ];

      let added = 0;
      for (const s of order) {
        if (added >= needed) break;
        gear[s] = { rarity: 'gearset', itemId: primaryGsId, confidence: 0.9, source: 'text' };
        added++;
      }
      if (added > 0) {
        detectedItems.push(`${gsDef.nameJa} (${added + alreadyPlaced}部位)`);
      }
    }
  }

  // 8. Place explicitly mentioned Brands into remaining open slots (NEVER fabricate unmentioned brands!)
  const placedBrandCounts = new Map<string, number>();
  for (const s of GEAR_SLOTS_ORDER) {
    const g = gear[s];
    if (g && (g.rarity === 'brand' || g.rarity === 'named') && g.itemId) {
      placedBrandCounts.set(g.itemId, (placedBrandCounts.get(g.itemId) ?? 0) + 1);
    }
  }

  const brandQueue: string[] = [];
  for (const pc of pieceCounts.filter((p) => p.kind === 'brand')) {
    const have = placedBrandCounts.get(pc.id) ?? 0;
    for (let i = have; i < pc.count; i++) brandQueue.push(pc.id);
  }
  for (const h of brandHits) {
    if (!placedBrandCounts.has(h.entry.id) && !brandQueue.includes(h.entry.id)) {
      brandQueue.push(h.entry.id);
    }
  }

  for (const bId of brandQueue) {
    // Prefer chest if chestTalentHit exists and chest is open, or bp if bpTalentHit exists
    const open = GEAR_SLOTS_ORDER.filter((s) => !gear[s]);
    if (open.length === 0) break;
    const preferredSlot =
      chestTalentHit && open.includes('chest')
        ? 'chest'
        : bpTalentHit && open.includes('backpack')
        ? 'backpack'
        : open[0];
    const brDef = BRANDS.find((b) => b.id === bId);
    if (!brDef) continue;
    gear[preferredSlot] = {
      rarity: 'brand',
      itemId: bId,
      talentId:
        preferredSlot === 'chest'
          ? chestTalentHit?.entry.id ?? null
          : preferredSlot === 'backpack'
          ? bpTalentHit?.entry.id ?? null
          : null,
      confidence: 0.88,
      source: 'text',
    };
    detectedItems.push(`${GEAR_SLOT_META[preferredSlot].nameJa}: ${brDef.nameJa}`);
  }

  // Apply explicit chest/backpack talents to brand pieces placed there if not already set
  if (chestTalentHit && gear.chest && gear.chest.rarity === 'brand' && !gear.chest.talentId) {
    gear.chest.talentId = chestTalentHit.entry.id;
  }
  if (bpTalentHit && gear.backpack && gear.backpack.rarity === 'brand' && !gear.backpack.talentId) {
    gear.backpack.talentId = bpTalentHit.entry.id;
  }

  // 9. Stats & build tendencies
  const preferredSubStats = statHits
    .map((h) => h.entry.id as StatKey)
    .filter((k, i, arr) => arr.indexOf(k) === i && Boolean(STAT_META[k]?.gearMinorMax));

  const preferPfeMods = statHits.some((h) => h.entry.id === 'pfe') || /pfe|エリ防|エリート防御/i.test(text);
  const preferHeadshot = preferredSubStats.includes('hsd');
  const preferSkillRepair = preferredSubStats.includes('skill_repair');
  const preferStatusEffects = preferredSubStats.includes('status_effects');
  const preferSkill =
    preferSkillRepair ||
    preferStatusEffects ||
    preferredSubStats.includes('skill_damage') ||
    /スキルビルド|skill\s*build/i.test(text);
  const preferArmorRegen = preferredSubStats.includes('armor_regen_flat');

  const coreSplitHint = detectCoreSplit(text);
  if (coreSplitHint) {
    detectedItems.push(
      `コア配分: 赤${coreSplitHint.red ?? 0} / 青${coreSplitHint.blue ?? 0} / 黄${coreSplitHint.yellow ?? 0}`
    );
  }

  const confirmedGearCount = Object.keys(gear).length;
  const confirmedWeaponCount = Object.keys(weapons).length;
  const localHitCount =
    confirmedGearCount +
    confirmedWeaponCount +
    (chestTalentHit ? 1 : 0) +
    (bpTalentHit ? 1 : 0) +
    (specHit ? 1 : 0) +
    Math.min(2, skillHits.length);

  // Determine whether contextual Gemini API parsing would add value (Stage 2 trigger)
  const hasProseLength = text.length >= 45;
  const shouldEscalateToGemini = hasProseLength && confirmedGearCount < 2 && confirmedWeaponCount === 0;

  if (confirmedGearCount < 6) {
    assumedNotes.push(
      `未記載の防具部位（${6 - confirmedGearCount}部位）は未確定枠として保持しました / ${6 - confirmedGearCount} unspecified gear slot(s) kept unconfirmed.`
    );
  }

  const draft: RawNormalizedBuildDraft = {
    buildName: buildSuggestedName(gear, weapons, 'ja'),
    buildNameEn: buildSuggestedName(gear, weapons, 'en'),
    summary: text.slice(0, 140),
    specializationId: specHit?.entry.id ?? null,
    grenadeId: grenadeHit?.entry.id ?? null,
    skills: skillHits
      .map((h) => h.entry.id)
      .filter((id, i, arr) => arr.indexOf(id) === i)
      .slice(0, 2),
    weapons,
    gear,
    coreSplitHint,
    preferPfeMods,
    preferHeadshot,
    preferSkill,
    preferSkillRepair,
    preferArmorRegen,
    preferStatusEffects,
    preferredSubStats,
    detectedItems,
    assumedNotes,
  };

  return { draft, localHitCount, shouldEscalateToGemini };
}

function buildSuggestedName(
  gear: Partial<Record<GearSlot, RawDraftGearSlot>>,
  weapons: Partial<Record<'primary' | 'secondary' | 'sidearm', RawDraftWeaponSlot>>,
  lang: 'ja' | 'en'
): string {
  const parts: string[] = [];
  const gsCounts = new Map<string, number>();
  for (const s of GEAR_SLOTS_ORDER) {
    const g = gear[s];
    if (g?.rarity === 'gearset' && g.itemId) {
      gsCounts.set(g.itemId, (gsCounts.get(g.itemId) ?? 0) + 1);
    }
  }
  const topGs = [...gsCounts.entries()].sort((a, b) => b[1] - a[1])[0];
  if (topGs) {
    const def = GEAR_SETS.find((x) => x.id === topGs[0]);
    if (def) parts.push(lang === 'en' ? `${def.nameEn} (${topGs[1]}pc)` : `${def.nameJa}${topGs[1]}`);
  }
  const exoticSlot = GEAR_SLOTS_ORDER.find((s) => gear[s]?.rarity === 'exotic' && gear[s]?.itemId);
  if (exoticSlot) {
    const ex = EXOTIC_GEARS.find((e) => e.id === gear[exoticSlot]?.itemId);
    if (ex) parts.push(lang === 'en' ? ex.nameEn : ex.nameJa);
  }
  if (weapons.primary?.weaponId) {
    const w = WEAPONS.find((x) => x.id === weapons.primary?.weaponId);
    if (w) parts.push(lang === 'en' ? w.nameEn : w.nameJa);
  }
  if (parts.length === 0) {
    return lang === 'en' ? 'Imported Text Build' : 'テキスト解析ビルド';
  }
  return parts.join(' × ').slice(0, 56);
}

/**
 * Convenience synchronous local parse -> normalized UnifiedBuildImportResult (Stage 1 only).
 */
export function parseTextLocally(
  text: string,
  source: 'text' | 'voice' = 'text'
): UnifiedBuildImportResult {
  const t0 = Date.now();
  const { draft, localHitCount } = parseTextLocallyToDraft(text);
  return normalizeUnifiedBuild(draft, {
    source,
    method: 'local_dictionary',
    allowUnconfirmed: true,
    supplementaryText: text,
    diagnostics: {
      localHitCount,
      geminiEscalatedCount: 0,
      elapsedMs: Date.now() - t0,
    },
  });
}

/**
 * Stage 2 helper: calls Gemini API for contextual JA/EN text interpretation ONLY when needed,
 * then strictly normalizes every returned name/ID through bilingualDictionary + buildNormalizer.
 */
export async function parseTextWithGeminiFallback(params: {
  text: string;
  apiKey?: string;
  source?: 'text' | 'voice';
  forceGemini?: boolean;
}): Promise<UnifiedBuildImportResult> {
  const t0 = Date.now();
  const source = params.source ?? 'text';
  const local = parseTextLocallyToDraft(params.text);

  const effectiveKey = (params.apiKey || process.env.GEMINI_API_KEY || '').trim();
  const shouldCallGemini =
    Boolean(effectiveKey) && (Boolean(params.forceGemini) || local.shouldEscalateToGemini);

  if (!shouldCallGemini) {
    return normalizeUnifiedBuild(local.draft, {
      source,
      method: 'local_dictionary',
      allowUnconfirmed: true,
      supplementaryText: params.text,
      diagnostics: {
        localHitCount: local.localHitCount,
        geminiEscalatedCount: 0,
        elapsedMs: Date.now() - t0,
      },
    });
  }

  // Build concise bilingual prompt with valid IDs (no flavor text)
  const prompt = `You are a Division 2 build parser. Extract ONLY explicitly mentioned gear, weapons, talents, cores, stats, skills, and specialization from the user's Japanese or English note. Do NOT invent unmentioned slots — leave them null.
Return strict JSON matching:
{
  "buildName": "short JA title",
  "buildNameEn": "short EN title",
  "specializationId": "id or null",
  "skills": ["skill_id_or_name"],
  "weapons": {
    "primary": { "rawName": "...", "rawTalentName": null, "attribute3": "dtooc|dta|..." } or null,
    "secondary": null,
    "sidearm": null
  },
  "gear": {
    "mask": { "rarity": "brand|gearset|named|exotic", "rawName": "...", "coreType": "weapon_damage|armor|skill_tier", "attributes": ["chc","chd"], "rawTalentName": null } or null,
    "backpack": null, "chest": null, "gloves": null, "holster": null, "kneepads": null
  },
  "coreSplitHint": { "red": 0, "blue": 0, "yellow": 0 }
}

User text:
${params.text.slice(0, 4000)}`;

  try {
    const models = ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-flash-latest'];
    let rawJson: string | undefined;
    let lastStatus = 0;

    for (const model of models) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
        effectiveKey
      )}`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.1 },
        }),
        signal: AbortSignal.timeout(25000),
      });

      if (!res.ok) {
        lastStatus = res.status;
        continue;
      }

      const data = (await res.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
      };
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) {
        rawJson = text;
        break;
      }
    }

    if (!rawJson) {
      throw new Error(lastStatus ? `Gemini API HTTP ${lastStatus}` : 'Empty Gemini response');
    }

    const cleaned = rawJson.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
    const aiDraft = JSON.parse(cleaned) as RawNormalizedBuildDraft;

    // Normalize every AI-extracted slot through bilingualDictionary + buildNormalizer
    // Merge with local draft so local exact hits are never lost
    const mergedGear: Partial<Record<GearSlot, RawDraftGearSlot | null>> = {
      ...(aiDraft.gear ?? {}),
      ...(local.draft.gear ?? {}),
    };
    const mergedWeapons: Partial<Record<'primary' | 'secondary' | 'sidearm', RawDraftWeaponSlot | null>> = {
      ...(aiDraft.weapons ?? {}),
      ...(local.draft.weapons ?? {}),
    };

    const mergedDraft: RawNormalizedBuildDraft = {
      ...aiDraft,
      ...local.draft,
      buildName: aiDraft.buildName || local.draft.buildName,
      buildNameEn: aiDraft.buildNameEn || local.draft.buildNameEn,
      specializationId: local.draft.specializationId ?? aiDraft.specializationId,
      skills:
        (local.draft.skills?.length ?? 0) > 0 ? local.draft.skills : aiDraft.skills,
      gear: mergedGear,
      weapons: mergedWeapons,
      coreSplitHint: local.draft.coreSplitHint ?? aiDraft.coreSplitHint,
    };

    return normalizeUnifiedBuild(mergedDraft, {
      source,
      method: 'gemini_text',
      allowUnconfirmed: true,
      supplementaryText: params.text,
      diagnostics: {
        localHitCount: local.localHitCount,
        geminiEscalatedCount: 1,
        elapsedMs: Date.now() - t0,
      },
    });
  } catch (err) {
    return normalizeUnifiedBuild(local.draft, {
      source,
      method: 'local_dictionary',
      allowUnconfirmed: true,
      supplementaryText: params.text,
      warning: `Gemini文脈解析に失敗したためローカル辞書結果を採用しました (${err instanceof Error ? err.message : 'API error'})`,
      diagnostics: {
        localHitCount: local.localHitCount,
        geminiEscalatedCount: 0,
        elapsedMs: Date.now() - t0,
      },
    });
  }
}

export { normalizeLookupKey, compactLookupKey, resolveCanonicalEntry };
