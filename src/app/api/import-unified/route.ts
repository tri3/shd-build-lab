import { NextResponse } from 'next/server';
import { BRANDS, EXOTIC_GEARS, GEAR_SETS, GEAR_TALENTS, NAMED_GEARS } from '@/data/gear';
import { WEAPON_MODS, WEAPON_TALENTS, WEAPONS } from '@/data/weapons';
import { BILINGUAL_DICTIONARY, resolveCanonicalEntry } from '@/lib/core/bilingualDictionary';
import { buildColorblindPromptBlock } from '@/lib/core/colorblindGuidance';
import { parseTextWithGeminiFallback } from '@/lib/importers/textBuildParser';
import { DetailTargetSlot, ParsedDetailSlotResult, parseDetailScreenText } from '@/lib/vision/detailScreenParser';
import { importYoutubeToUnified } from '@/lib/youtubeImporter';
import { CoreAttributeType, GearRarity, GearSlot, StatBonus, StatKey } from '@/types/build';
import { ColorblindMode } from '@/types/unifiedImport';

export const runtime = 'nodejs';
export const maxDuration = 90;

export async function GET() {
  return NextResponse.json({
    serverGeminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    dictionaryVersion: BILINGUAL_DICTIONARY.version,
    dictionaryCounts: BILINGUAL_DICTIONARY.counts,
  });
}

interface EscalatedCropPayload {
  slot: GearSlot | 'primary' | 'secondary' | 'sidearm';
  rarity: GearRarity | 'weapon';
  cropDataUrl: string;
  featureDataUrl?: string;
  talentCropDataUrl?: string;
}

interface UnifiedImportRequestBody {
  action?: 'text' | 'voice' | 'youtube' | 'vision_overview' | 'vision_detail';
  text?: string;
  url?: string;
  apiKey?: string;
  extraNotes?: string;
  mode?: 'auto' | 'gemini' | 'local';
  forceGemini?: boolean;
  keyframeTimestampsSec?: number[];
  /** Base64 image data URL for vision_detail */
  imageDataUrl?: string;
  forcedSlot?: DetailTargetSlot;
  /** Local-first escalated slot crops for vision_overview */
  escalatedCrops?: EscalatedCropPayload[];
  /** Game-accurate comparison sheets generated on client for ambiguous slots only */
  comparisonSheets?: Partial<Record<'brand' | 'gearset' | 'exotic', string>>;
  /** In-game Colorblind Mode of screenshots / video ('auto' = let AI infer) */
  colorblindMode?: ColorblindMode;
}

function dataUrlToInlinePart(dataUrl: string): { inline_data: { mime_type: string; data: string } } | null {
  const m = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!m) return null;
  return { inline_data: { mime_type: m[1], data: m[2] } };
}

async function callGeminiVisionJson<T>(apiKey: string, parts: Record<string, unknown>[]): Promise<T> {
  const models = [
    'gemini-flash-latest',
    'gemini-flash-lite-latest',
    'gemini-3.5-flash-lite',
    'gemini-3.8-flash',
  ];
  let lastErr: Error = new Error('Gemini Vision call failed');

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
            generationConfig: { responseMimeType: 'application/json', temperature: 0.1 },
          }),
          signal: AbortSignal.timeout(45000),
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
          lastErr = new Error(`Gemini ${model} returned empty output`);
          break;
        }
        const cleaned = text.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
        return JSON.parse(cleaned) as T;
      } catch (e) {
        lastErr = e instanceof Error ? e : new Error(String(e));
        break;
      }
    }
  }
  throw lastErr;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as UnifiedImportRequestBody;
    const action = body.action;

    if (!action) {
      return NextResponse.json(
        { error: 'action is required (text | voice | youtube | vision_overview | vision_detail).' },
        { status: 400 }
      );
    }

    if (action === 'text' || action === 'voice') {
      const text = (body.text ?? '').trim();
      if (!text) {
        return NextResponse.json(
          { error: 'テキストまたは音声入力が空です / Input text is empty.' },
          { status: 400 }
        );
      }

      const result = await parseTextWithGeminiFallback({
        text,
        apiKey: body.apiKey,
        source: action,
        forceGemini: body.forceGemini,
      });
      return NextResponse.json(result);
    }

    if (action === 'youtube') {
      const url = (body.url ?? '').trim();
      if (!url) {
        return NextResponse.json(
          { error: 'YouTube URLを入力してください / Please provide a YouTube URL.' },
          { status: 400 }
        );
      }

      const result = await importYoutubeToUnified({
        url,
        apiKey: body.apiKey,
        extraNotes: body.extraNotes,
        mode: body.mode ?? 'auto',
        keyframeTimestampsSec: body.keyframeTimestampsSec,
        colorblindMode: body.colorblindMode,
      });
      return NextResponse.json(result);
    }

    if (action === 'vision_overview') {
      const effectiveKey = (body.apiKey || process.env.GEMINI_API_KEY || '').trim();
      if (!effectiveKey) {
        return NextResponse.json(
          { error: 'Gemini APIキーが未設定のためローカル照合のみ実行可能です / Gemini API key required for Vision fallback.' },
          { status: 400 }
        );
      }
      const crops = body.escalatedCrops ?? [];
      if (crops.length === 0) {
        return NextResponse.json({ slots: {} });
      }

      const parts: Record<string, unknown>[] = [];
      const catalogSummary = {
        brands: BRANDS.map((b) => `${b.id}:${b.nameEn}`),
        gearsets: GEAR_SETS.map((g) => `${g.id}:${g.nameEn}`),
        exotics: EXOTIC_GEARS.map((e) => `${e.id}(${e.slot}):${e.nameEn}`),
        named: NAMED_GEARS.map((n) => `${n.id}(${n.slot},${n.brandId}):${n.nameEn}`),
        talents: GEAR_TALENTS.map((t) => `${t.id}(${t.slot}):${t.nameEn}`),
      };

      parts.push({
        text: `You are a Division 2 visual equipment analyst.
IMPORTANT ANTI-MISIDENTIFICATION RULES:
0. ${buildColorblindPromptBlock(body.colorblindMode ?? 'auto').trim()}
   Note: "green" / "yellow" / "red" tile wording below refers to the DEFAULT palette; translate it to the detected colorblind palette.
1. For yellow BRAND / NAMED tiles and green GEAR SET tiles, NEVER judge by the 3D armor silhouette on the left! Match ONLY by the top-right brand logo (yellow), the semi-transparent background watermark (green), and the comparison sheets attached.
2. For red EXOTIC tiles, match the WHITE EXOTIC TALENT ICON on the right/bottom-right of the tile against the Exotic Reference Sheet AND strictly obey immutable fixed core colors (e.g., kneepads: blacklister = RED core + crosshair/person/X icon vs sawyers_kneepads = BLUE core + power-circle/up-arrow icon!).
3. Pay extra attention to similar logo pairs and NEVER default to "striker" or "ceska" without clear visual evidence!
   - Gear Set visual motifs:
     * striker = 6-hole circular revolver cylinder inside angular V-wings
     * hunters_fury = vertical combat knife piercing downward through a wide W-shaped horned/fang bracket
     * heartbreaker = cracked/segmented heart/shield emblem
     * core_strength = asymmetric thick right crescent + vertical center split bar + filled center lobe
     * ongoing = symmetric concentric broken rings around a hollow center circle
     * foundry vs true_patriot = anvil/shield vs star/stripes
   - Brand visual motifs:
     * ceska = hand gripping a hammer/mallet (default RED core)
     * empress = vertical diamond frame enclosing a fleur-de-lis/lily (default YELLOW core)
     * grupo = wide diagonal "GS" diamond emblem
     * walker vs douglas vs richter; providence vs fenris vs wyvern.
   - Chest & Backpack Talent visual motifs (when TALENT ICON CROP is attached for yellow chest/backpack):
     * Chest: obliterate(bursting bullet/flash), glass_cannon(shattered glass/cannon), spotter(pulse eye/reticle), headhunter(skull+crosshair), unbreakable(cracked shield mending), intimidate(fist/shield+up arrow), kinetic_momentum(gears/skill up), focus(8x scope), vanguard(heavy shield aura), braced(bipod/rifle stability), overwatch(watchtower/eye), spark(lightning), efficient(medkit)
     * Backpack: vigilance(watchful eye), unstoppable_force(charging arrows), composure(cover shield+bullet), adrenaline_rush(lightning heart/armor), bloodsucker(armor drop/stack), tech_support(wrench/gear), combined_arms(gun+skill link), creeping_death(biohazard spread), opportunistic(target reticle), companion(ally link), concussion(headshot impact), protector(shield barrier), galvanize(electric shield), wicked(status flame/skull), overclock(clock/gear)
     * Golden-framed Perfect talent icon -> return the matching perfect_* talentId AND Named gear ID!
4. Only return slots requested below. Use exact catalog IDs from this list:
${JSON.stringify(catalogSummary)}
${body.extraNotes ? `\nUser supplementary note: ${body.extraNotes.slice(0, 600)}` : ''}

Return strict JSON:
{
  "slots": {
    "<slot_name>": {
      "rarity": "brand|gearset|named|exotic",
      "itemId": "catalog_id",
      "namedId": "named_id_or_null",
      "coreType": "weapon_damage|armor|skill_tier",
      "talentId": "talent_id_or_null",
      "attributes": ["chc","chd"],
      "confidence": 0.88
    }
  }
}`,
      });

      // Attach comparison sheets
      if (body.comparisonSheets?.brand) {
        const p = dataUrlToInlinePart(body.comparisonSheets.brand);
        if (p) {
          parts.push({ text: 'REFERENCE SHEET: Yellow Brand Logos (labeled by catalog ID)' });
          parts.push(p);
        }
      }
      if (body.comparisonSheets?.gearset) {
        const p = dataUrlToInlinePart(body.comparisonSheets.gearset);
        if (p) {
          parts.push({
            text: 'REFERENCE SHEET: Green Gear Set Watermarks (rendered at game-accurate semi-transparency on green tile backdrop)',
          });
          parts.push(p);
        }
      }
      if (body.comparisonSheets?.exotic) {
        const p = dataUrlToInlinePart(body.comparisonSheets.exotic);
        if (p) {
          parts.push({ text: 'REFERENCE SHEET: Slot-filtered Red Exotic Armor Icons' });
          parts.push(p);
        }
      }

      // Attach only the escalated ambiguous slot crops
      for (const c of crops) {
        const tilePart = dataUrlToInlinePart(c.cropDataUrl);
        if (tilePart) {
          parts.push({ text: `TARGET SLOT: ${c.slot} (detected rarity hint: ${c.rarity})` });
          parts.push(tilePart);
        }
        if (c.featureDataUrl) {
          const featPart = dataUrlToInlinePart(c.featureDataUrl);
          if (featPart) {
            parts.push({ text: `ENHANCED FEATURE CROP FOR SLOT: ${c.slot}` });
            parts.push(featPart);
          }
        }
        if (c.talentCropDataUrl) {
          const tlPart = dataUrlToInlinePart(c.talentCropDataUrl);
          if (tlPart) {
            parts.push({
              text: `TALENT ICON CROP FOR YELLOW ${c.slot.toUpperCase()} SLOT (identify exact talentId from catalog!):`,
            });
            parts.push(tlPart);
          }
        }
      }

      const aiResp = await callGeminiVisionJson<{
        slots?: Record<
          string,
          {
            rarity?: GearRarity;
            itemId?: string;
            namedId?: string | null;
            rawName?: string;
            coreType?: CoreAttributeType;
            talentId?: string | null;
            rawTalentName?: string;
            attributes?: StatKey[];
            confidence?: number;
          }
        >;
      }>(effectiveKey, parts);

      return NextResponse.json({ slots: aiResp.slots ?? {} });
    }

    if (action === 'vision_detail') {
      const effectiveKey = (body.apiKey || process.env.GEMINI_API_KEY || '').trim();
      if (!body.imageDataUrl) {
        return NextResponse.json(
          { error: '詳細画面の画像データが必要です / Detail image is required.' },
          { status: 400 }
        );
      }

      if (!effectiveKey) {
        if (body.extraNotes?.trim()) {
          return NextResponse.json(parseDetailScreenText(body.extraNotes, body.forcedSlot));
        }
        return NextResponse.json(
          {
            error:
              '装備詳細画面のOCR/数値抽出には Gemini APIキー（BYOK）が必要です。ヘッダーの「Gemini APIキー」から設定してください。',
          },
          { status: 400 }
        );
      }

      const imgPart = dataUrlToInlinePart(body.imageDataUrl);
      if (!imgPart) {
        return NextResponse.json({ error: 'Invalid imageDataUrl format.' }, { status: 400 });
      }

      const catalog = {
        brands: BRANDS.map((b) => `${b.id}:${b.nameJa}/${b.nameEn}`),
        gearsets: GEAR_SETS.map((g) => `${g.id}:${g.nameJa}/${g.nameEn}`),
        named: NAMED_GEARS.map((n) => `${n.id}(${n.slot}):${n.nameJa}/${n.nameEn}`),
        exotics: EXOTIC_GEARS.map((e) => `${e.id}(${e.slot}):${e.nameJa}/${e.nameEn}`),
        gearTalents: GEAR_TALENTS.map((t) => `${t.id}(${t.slot}):${t.nameJa}/${t.nameEn}`),
        weapons: WEAPONS.map((w) => `${w.id}:${w.nameJa}/${w.nameEn}`),
        weaponTalents: WEAPON_TALENTS.map((t) => `${t.id}:${t.nameJa}/${t.nameEn}`),
        weaponMods: WEAPON_MODS.map((m) => `${m.id}(${m.slot}):${m.nameJa}/${m.nameEn}`),
      };

      const prompt = `You are a Division 2 Item Detail Screen OCR & stat extractor (supports BOTH Japanese and English game UI).
Read the single inspected item's detail panel and extract EXACTLY what is displayed:
- Target slot (${body.forcedSlot ? `hint: ${body.forcedSlot}` : 'mask|backpack|chest|gloves|holster|kneepads|primary|secondary|sidearm'})
- Official item name (including Named / Exotic / Brand / Gear Set / Weapon)
- Core Attribute type & exact roll number (e.g. 15, 170000, 1)
- Attributes (exact stat key & exact numeric %/flat roll)
- Installed Gear Mod(s) (exact stat key & exact numeric value) OR Weapon Attachments (optics/underbarrel/magazine/muzzle IDs)
- Talent ID & name
- Expertise grade (0..30)
${buildColorblindPromptBlock(body.colorblindMode ?? 'auto')}
Valid catalog IDs:
${JSON.stringify(catalog)}
${body.extraNotes ? `\nUser note: ${body.extraNotes.slice(0, 400)}` : ''}

Return strict JSON:
{
  "targetSlot": "mask|backpack|chest|gloves|holster|kneepads|primary|secondary|sidearm",
  "itemKind": "gear|weapon",
  "rarity": "brand|gearset|named|exotic",
  "itemId": "catalog_id_or_empty",
  "namedId": "named_id_or_null",
  "weaponId": "weapon_id_or_null",
  "rawName": "exact JA or displayed item name",
  "rawNameEn": "exact EN name if known",
  "coreType": "weapon_damage|armor|skill_tier",
  "coreValue": 15,
  "attributes": [{ "stat": "chc", "value": 6 }],
  "mods": [{ "stat": "pfe", "value": 13 }],
  "talentId": "talent_id_or_null",
  "rawTalentName": "talent name or null",
  "weaponAttachments": { "optics": null, "underbarrel": null, "magazine": null, "muzzle": null },
  "expertise": 0,
  "detectedLines": ["summary of extracted fields"]
}`;

      const raw = await callGeminiVisionJson<Partial<ParsedDetailSlotResult>>(effectiveKey, [
        { text: prompt },
        imgPart,
      ]);

      // Canonical dictionary normalization on Vision output
      const slot: DetailTargetSlot = (body.forcedSlot || raw.targetSlot || 'mask') as DetailTargetSlot;
      const isWeapon = slot === 'primary' || slot === 'secondary' || slot === 'sidearm' || raw.itemKind === 'weapon';

      let rarity = raw.rarity;
      let itemId = raw.itemId;
      let namedId = raw.namedId ?? undefined;
      let weaponId = raw.weaponId ?? undefined;

      if (isWeapon) {
        const wHit = resolveCanonicalEntry(weaponId || raw.rawName || raw.rawNameEn || '', ['weapon']);
        if (wHit) weaponId = wHit.id;
      } else {
        const gHit = resolveCanonicalEntry(
          namedId || itemId || raw.rawName || raw.rawNameEn || '',
          ['exotic_gear', 'named_gear', 'gearset', 'brand'],
          slot as GearSlot
        );
        if (gHit) {
          if (gHit.kind === 'exotic_gear') {
            rarity = 'exotic';
            itemId = gHit.id;
            namedId = undefined;
          } else if (gHit.kind === 'named_gear') {
            rarity = 'named';
            itemId = gHit.brandId || itemId;
            namedId = gHit.id;
          } else if (gHit.kind === 'gearset') {
            rarity = 'gearset';
            itemId = gHit.id;
            namedId = undefined;
          } else if (gHit.kind === 'brand') {
            rarity = 'brand';
            itemId = gHit.id;
            namedId = undefined;
          }
        }
      }

      const normTalent = raw.talentId || raw.rawTalentName
        ? resolveCanonicalEntry(
            raw.talentId || raw.rawTalentName || '',
            isWeapon ? ['weapon_talent'] : ['gear_talent']
          )?.id ?? raw.talentId ?? null
        : null;

      const normalizeBonusList = (list?: StatBonus[]): StatBonus[] =>
        (list ?? [])
          .map((b) => {
            const st = resolveCanonicalEntry(b.stat, ['stat']);
            const key = (st?.id ?? b.stat) as StatKey;
            return Number.isFinite(b.value) && b.value > 0 ? { stat: key, value: b.value } : null;
          })
          .filter((x): x is StatBonus => Boolean(x));

      const result: ParsedDetailSlotResult = {
        screenKind: 'detail',
        targetSlot: slot,
        itemKind: isWeapon ? 'weapon' : 'gear',
        rarity,
        itemId,
        namedId,
        weaponId,
        rawName: raw.rawName,
        rawNameEn: raw.rawNameEn,
        coreType: raw.coreType,
        coreValue: raw.coreValue,
        attributes: normalizeBonusList(raw.attributes),
        mods: normalizeBonusList(raw.mods),
        talentId: normTalent,
        rawTalentName: raw.rawTalentName ?? undefined,
        weaponAttachments: raw.weaponAttachments,
        expertise: raw.expertise,
        confidence: 0.92,
        detectedLines: raw.detectedLines ?? [],
      };

      return NextResponse.json(result);
    }

    return NextResponse.json({ error: `Unknown action: ${action}` }, { status: 400 });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : '統合ビルド解析中にエラーが発生しました。';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
