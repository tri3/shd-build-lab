import rawDictionary from '@/data/bilingualDictionary.json';
import { CoreAttributeType, GearRarity, GearSlot, StatKey } from '@/types/build';
import {
  BilingualDictionaryData,
  BilingualDictionaryEntry,
  DictionaryEntityKind,
  SameModelGroupId,
  SimilarGearSetGroupId,
  SimilarLogoGroupId,
  SlotCandidateOption,
} from '@/types/unifiedImport';

export const BILINGUAL_DICTIONARY = rawDictionary as unknown as BilingualDictionaryData;

export function normalizeLookupKey(raw: string): string {
  return String(raw || '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[「」『』()（）【】[\]・･\-_'"’‘.,:/\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function compactLookupKey(raw: string): string {
  return normalizeLookupKey(raw).replace(/\s+/g, '');
}

const byKindAndId = new Map<string, BilingualDictionaryEntry>();
const byKind = new Map<DictionaryEntityKind, BilingualDictionaryEntry[]>();
const aliasExactIndex = new Map<string, BilingualDictionaryEntry[]>();
const aliasCompactIndex = new Map<string, BilingualDictionaryEntry[]>();

for (const entry of BILINGUAL_DICTIONARY.entries) {
  byKindAndId.set(`${entry.kind}:${entry.id}`, entry);
  const list = byKind.get(entry.kind) ?? [];
  list.push(entry);
  byKind.set(entry.kind, list);

  const keys = new Set<string>([
    entry.id,
    entry.name_ja,
    entry.name_en,
    ...entry.aliases,
  ]);
  for (const k of keys) {
    const norm = normalizeLookupKey(k);
    if (norm) {
      const arr = aliasExactIndex.get(norm) ?? [];
      if (!arr.includes(entry)) arr.push(entry);
      aliasExactIndex.set(norm, arr);
    }
    const comp = compactLookupKey(k);
    if (comp) {
      const arr = aliasCompactIndex.get(comp) ?? [];
      if (!arr.includes(entry)) arr.push(entry);
      aliasCompactIndex.set(comp, arr);
    }
  }
}

export function getDictionaryEntry(
  kind: DictionaryEntityKind,
  id: string
): BilingualDictionaryEntry | undefined {
  return byKindAndId.get(`${kind}:${id}`);
}

export function getEntriesByKind(kind: DictionaryEntityKind): BilingualDictionaryEntry[] {
  return byKind.get(kind) ?? [];
}

/**
 * Resolve any JA/EN official name, shorthand alias, or ID into a canonical dictionary entry.
 * Used as the mandatory final name-normalization gate for all input sources (text, voice, YouTube, Vision).
 */
export function resolveCanonicalEntry(
  rawText: string,
  allowedKinds?: DictionaryEntityKind[],
  slotFilter?: GearSlot | 'chest' | 'backpack'
): BilingualDictionaryEntry | null {
  if (!rawText || !rawText.trim()) return null;

  const filterFn = (e: BilingualDictionaryEntry): boolean => {
    if (allowedKinds && !allowedKinds.includes(e.kind)) return false;
    if (slotFilter && e.slot && e.slot !== slotFilter) return false;
    return true;
  };

  // 1. Direct ID match
  if (allowedKinds) {
    for (const kind of allowedKinds) {
      const direct = byKindAndId.get(`${kind}:${rawText.trim()}`);
      if (direct && filterFn(direct)) return direct;
    }
  }

  const norm = normalizeLookupKey(rawText);
  const comp = compactLookupKey(rawText);

  // 2. Exact normalized alias match
  const exactHits = (aliasExactIndex.get(norm) ?? []).filter(filterFn);
  if (exactHits.length > 0) {
    return pickBestKindPriority(exactHits, allowedKinds);
  }

  // 3. Compact (whitespace-insensitive) alias match
  const compactHits = (aliasCompactIndex.get(comp) ?? []).filter(filterFn);
  if (compactHits.length > 0) {
    return pickBestKindPriority(compactHits, allowedKinds);
  }

  // 4. Longest contained alias match (safe minimum length >= 3 chars for CJK, >= 4 for Latin)
  const pool = allowedKinds
    ? allowedKinds.flatMap((k) => getEntriesByKind(k)).filter(filterFn)
    : BILINGUAL_DICTIONARY.entries.filter(filterFn);

  let best: { entry: BilingualDictionaryEntry; len: number } | null = null;
  for (const entry of pool) {
    for (const alias of entry.aliases) {
      const aComp = compactLookupKey(alias);
      const minLen = /^[a-z0-9]+$/.test(aComp) ? 4 : 3;
      if (aComp.length < minLen) continue;
      if (comp.includes(aComp) || aComp.includes(comp)) {
        const overlap = Math.min(aComp.length, comp.length);
        if (overlap < minLen) continue;
        if (!best || overlap > best.len) {
          best = { entry, len: overlap };
        }
      }
    }
  }
  return best?.entry ?? null;
}

function pickBestKindPriority(
  hits: BilingualDictionaryEntry[],
  allowedKinds?: DictionaryEntityKind[]
): BilingualDictionaryEntry {
  if (hits.length === 1) return hits[0];
  if (allowedKinds) {
    for (const k of allowedKinds) {
      const found = hits.find((h) => h.kind === k);
      if (found) return found;
    }
  }
  const defaultOrder: DictionaryEntityKind[] = [
    'exotic_gear',
    'named_gear',
    'gearset',
    'brand',
    'weapon',
    'gear_talent',
    'weapon_talent',
    'specialization',
    'skill',
    'grenade',
    'stat',
    'augment',
  ];
  for (const k of defaultOrder) {
    const found = hits.find((h) => h.kind === k);
    if (found) return found;
  }
  return hits[0];
}

export function findSimilarLogoPeers(brandId: string): BilingualDictionaryEntry[] {
  const entry = getDictionaryEntry('brand', brandId);
  if (!entry?.similarLogoGroup) return [];
  const groupIds = BILINGUAL_DICTIONARY.similarLogoGroups[entry.similarLogoGroup as SimilarLogoGroupId] ?? [];
  return groupIds
    .filter((id) => id !== brandId)
    .map((id) => getDictionaryEntry('brand', id))
    .filter((e): e is BilingualDictionaryEntry => Boolean(e));
}

export function findSameModelPeers(
  itemId: string,
  rarityFilter?: GearRarity
): BilingualDictionaryEntry[] {
  const entry = BILINGUAL_DICTIONARY.entries.find(
    (e) =>
      e.id === itemId &&
      (e.kind === 'exotic_gear' || e.kind === 'named_gear' || e.kind === 'gearset')
  );
  if (!entry?.sameModelGroup) return [];
  const groupIds = BILINGUAL_DICTIONARY.sameModelGroups[entry.sameModelGroup as SameModelGroupId] ?? [];
  return groupIds
    .filter((id) => id !== itemId)
    .map((id) =>
      BILINGUAL_DICTIONARY.entries.find(
        (e) =>
          e.id === id &&
          (e.kind === 'exotic_gear' || e.kind === 'named_gear' || e.kind === 'gearset')
      )
    )
    .filter((e): e is BilingualDictionaryEntry => {
      if (!e) return false;
      if (rarityFilter && e.rarity !== rarityFilter) return false;
      return true;
    });
}

export function findSimilarGearSetPeers(gearSetId: string): BilingualDictionaryEntry[] {
  const entry = getDictionaryEntry('gearset', gearSetId);
  if (!entry?.similarGearSetGroup) return [];
  const groupIds =
    BILINGUAL_DICTIONARY.similarGearSetGroups[entry.similarGearSetGroup as SimilarGearSetGroupId] ??
    [];
  return groupIds
    .filter((id) => id !== gearSetId)
    .map((id) => getDictionaryEntry('gearset', id))
    .filter((e): e is BilingualDictionaryEntry => Boolean(e));
}

export function inferItemFromTalent(talentIdOrName: string): {
  kind: 'named_gear' | 'exotic_gear' | 'weapon';
  id: string;
  slot?: GearSlot;
} | null {
  if (!talentIdOrName) return null;
  const direct = BILINGUAL_DICTIONARY.talentReverseLookup[talentIdOrName];
  if (direct) return direct;
  const norm = normalizeLookupKey(talentIdOrName);
  return BILINGUAL_DICTIONARY.talentReverseLookup[norm] ?? null;
}

/**
 * Evaluates Brand -> Named Gear auto-promotion (Conditions A, B, C) and returns
 * 1-click UI upgrade candidates when a slot/brand has known Named variants.
 */
export function evaluateNamedPromotion(params: {
  slot: GearSlot;
  brandId: string;
  coreType?: CoreAttributeType;
  subStats?: StatKey[];
  talentId?: string | null;
  supplementaryText?: string;
}): {
  promoted: BilingualDictionaryEntry | null;
  reason?: 'condition_a_unique_stat' | 'condition_b_perfect_talent' | 'condition_c_text_alias';
  candidates: SlotCandidateOption[];
} {
  const namedEntries = getEntriesByKind('named_gear').filter(
    (n) => n.slot === params.slot && n.brandId === params.brandId
  );
  if (namedEntries.length === 0) {
    return { promoted: null, candidates: [] };
  }

  let promoted: BilingualDictionaryEntry | null = null;
  let reason: 'condition_a_unique_stat' | 'condition_b_perfect_talent' | 'condition_c_text_alias' | undefined;

  // Condition B: Perfect talent exact match
  if (params.talentId) {
    const byTalent = namedEntries.find(
      (n) => n.fixedTalentId && n.fixedTalentId === params.talentId
    );
    if (byTalent) {
      promoted = byTalent;
      reason = 'condition_b_perfect_talent';
    }
  }

  // Condition A: Unique stat or special core+sub color combo (e.g., Picaro's blue core + red Weapon Damage)
  if (!promoted && (params.subStats?.length || params.coreType)) {
    const subs = new Set(params.subStats ?? []);
    const bySignature = namedEntries.find((n) => {
      const sig = n.namedSignature;
      if (!sig) return false;
      if (sig.uniqueStat && subs.has(sig.uniqueStat)) return true;
      if (
        sig.specialCoreCombo &&
        params.coreType === sig.specialCoreCombo.core &&
        subs.has(sig.specialCoreCombo.subStat)
      ) {
        return true;
      }
      return false;
    });
    if (bySignature) {
      promoted = bySignature;
      reason = 'condition_a_unique_stat';
    }
  }

  // Condition C: Supplementary JA/EN text or voice mentions a matching Named shorthand
  if (!promoted && params.supplementaryText) {
    const normText = normalizeLookupKey(params.supplementaryText);
    const compText = compactLookupKey(params.supplementaryText);
    for (const n of namedEntries) {
      const matched = n.aliases.some((alias) => {
        const aNorm = normalizeLookupKey(alias);
        const aComp = compactLookupKey(alias);
        if (aComp.length < 2) return false;
        if (/^[a-z0-9 ]+$/.test(aNorm)) {
          const esc = aNorm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          return new RegExp(`(?:^|[^a-z0-9])${esc}(?:$|[^a-z0-9])`, 'i').test(normText);
        }
        return compText.includes(aComp);
      });
      if (matched) {
        promoted = n;
        reason = 'condition_c_text_alias';
        break;
      }
    }
  }

  const candidates: SlotCandidateOption[] = namedEntries
    .filter((n) => n.id !== promoted?.id)
    .map((n) => ({
      labelJa: n.name_ja,
      labelEn: n.name_en,
      rarity: 'named' as const,
      itemId: n.brandId || params.brandId,
      namedId: n.id,
      talentId: n.fixedTalentId ?? null,
      confidence: 0.65,
      reason: 'named_upgrade' as const,
    }));

  return { promoted, reason, candidates };
}

/** Build 1-click UI candidates for similar brand logos / similar gearsets / same-model masks */
export function buildDisambiguationCandidates(params: {
  slot: GearSlot;
  rarity: GearRarity;
  itemId: string;
  namedId?: string;
}): SlotCandidateOption[] {
  const out: SlotCandidateOption[] = [];

  if (params.rarity === 'brand' && params.itemId) {
    for (const peer of findSimilarLogoPeers(params.itemId)) {
      out.push({
        labelJa: peer.name_ja,
        labelEn: peer.name_en,
        rarity: 'brand',
        itemId: peer.id,
        confidence: 0.55,
        reason: 'similar_logo',
      });
    }
  } else if (params.rarity === 'gearset' && params.itemId) {
    for (const peer of findSimilarGearSetPeers(params.itemId)) {
      out.push({
        labelJa: peer.name_ja,
        labelEn: peer.name_en,
        rarity: 'gearset',
        itemId: peer.id,
        confidence: 0.55,
        reason: 'similar_gearset',
      });
    }
  }

  if (params.slot === 'mask') {
    const targetId = params.namedId || params.itemId;
    if (targetId) {
      // Same-model mask peers filtered to same rarity first, then cross-rarity with lower weight
      const sameRarityPeers = findSameModelPeers(targetId, params.rarity);
      for (const peer of sameRarityPeers) {
        out.push({
          labelJa: peer.name_ja,
          labelEn: peer.name_en,
          rarity: (peer.rarity as GearRarity) || params.rarity,
          itemId: peer.kind === 'named_gear' ? peer.brandId || '' : peer.id,
          namedId: peer.kind === 'named_gear' ? peer.id : undefined,
          confidence: 0.6,
          reason: 'same_model',
        });
      }
    }
  }

  return out;
}
