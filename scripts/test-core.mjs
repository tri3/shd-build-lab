import assert from 'node:assert/strict';
import fs from 'node:fs';
import { registerHooks } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import ts from 'typescript';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC_ROOT = path.join(ROOT_DIR, 'src');

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('@/')) {
      const base = path.join(SRC_ROOT, specifier.slice(2));
      for (const ext of ['.ts', '.tsx', '.js', '.mjs']) {
        if (fs.existsSync(base + ext)) {
          return { url: pathToFileURL(base + ext).href, shortCircuit: true };
        }
      }
    }
    if (specifier.startsWith('.') && context.parentURL && !path.extname(specifier)) {
      const base = path.resolve(path.dirname(fileURLToPath(context.parentURL)), specifier);
      for (const ext of ['.ts', '.tsx', '.js', '.mjs']) {
        if (fs.existsSync(base + ext)) {
          return { url: pathToFileURL(base + ext).href, shortCircuit: true };
        }
      }
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url.startsWith('file://') && (url.endsWith('.ts') || url.endsWith('.tsx'))) {
      const source = fs.readFileSync(fileURLToPath(url), 'utf8');
      const transpiled = ts.transpileModule(source, {
        compilerOptions: {
          module: ts.ModuleKind.ESNext,
          target: ts.ScriptTarget.ES2022,
        },
      });
      return { format: 'module', source: transpiled.outputText, shortCircuit: true };
    }
    return nextLoad(url, context);
  },
});

const { PRESET_BUILDS } = await import(pathToFileURL(path.join(SRC_ROOT, 'data', 'presets.ts')).href);
const { EXOTIC_GEARS } = await import(pathToFileURL(path.join(SRC_ROOT, 'data', 'gear.ts')).href);
const { GEAR_MOD_STAT_KEYS } = await import(pathToFileURL(path.join(SRC_ROOT, 'data', 'stats.ts')).href);
const { calculateBuild } = await import(pathToFileURL(path.join(SRC_ROOT, 'lib', 'calculator.ts')).href);
const { encodeBuildToParam, decodeBuildFromParam } = await import(
  pathToFileURL(path.join(SRC_ROOT, 'lib', 'share.ts')).href
);
const { isValidShortId } = await import(
  pathToFileURL(path.join(SRC_ROOT, 'lib', 'shortShareStore.ts')).href
);
const { GEMINI_FLASH_MODELS } = await import(
  pathToFileURL(path.join(SRC_ROOT, 'lib', 'ai', 'geminiClient.ts')).href
);
const { createEmptyBuild, buildOgImageUrl, mergeConfirmedUnifiedBuild } = await import(
  pathToFileURL(path.join(SRC_ROOT, 'lib', 'buildHelpers.ts')).href
);
const { SPECIALIZATIONS } = await import(
  pathToFileURL(path.join(SRC_ROOT, 'data', 'skills.ts')).href
);

function normalizeForCompare(obj) {
  return JSON.parse(
    JSON.stringify(obj, (k, v) => {
      if ((k === 'schematicBonus' || k === 'schematicId') && v === null) return undefined;
      return v;
    })
  );
}

// 1. All 36 presets integrity & game rules
assert.equal(PRESET_BUILDS.length, 36, 'Expected 36 presets');
const ids = new Set();
const catCounts = { red: 0, blue: 0, yellow: 0, fun: 0 };

for (const preset of PRESET_BUILDS) {
  assert.ok(!ids.has(preset.id), `Duplicate preset id: ${preset.id}`);
  ids.add(preset.id);
  catCounts[preset.presetCategory]++;
  assert.ok(preset.playstyle && preset.playstyleEn, `Missing playstyle JA/EN on ${preset.id}`);

  const calc = calculateBuild(preset);
  assert.ok(
    calc.cores.rawSkillTier <= 6,
    `rawSkillTier > 6 on ${preset.id}: ${calc.cores.rawSkillTier}`
  );
  assert.ok(
    calc.stats.chc <= 60,
    `Wasted CHC over 60% cap on ${preset.id}: ${calc.stats.chc}%`
  );

  for (const g of Object.values(preset.gear)) {
    assert.notEqual(g.talentId, 'headhunter', `Nerfed headhunter used in ${preset.id}`);
    assert.notEqual(g.namedId, 'chainkiller', `Nerfed chainkiller used in ${preset.id}`);
    if (g.rarity === 'exotic' && g.itemId === 'investor') {
      assert.equal(g.mods.length, 0, `Investor must have 0 mods in ${preset.id}`);
      assert.equal(g.attributes.length, 3, `Investor must have 3 minor attributes in ${preset.id}`);
      const statSet = new Set(g.attributes.map((a) => a.stat));
      assert.equal(statSet.size, 3, `Investor minor attributes must be unique in ${preset.id}`);
      for (const banned of ['hsd', 'health_flat', 'skill_repair']) {
        assert.ok(!statSet.has(banned), `Investor cannot have ${banned} in ${preset.id}`);
      }
    }
  }
}
assert.deepStrictEqual(catCounts, { red: 9, blue: 9, yellow: 9, fun: 9 });

const antiHunter = PRESET_BUILDS.find((p) => p.id === 'preset-blue-anti-hunter-guardian');
assert.ok(antiHunter, 'Missing anti-hunter preset');
assert.ok(calculateBuild(antiHunter).statusResistances.hazardProt >= 100);

const sentinelPreset = PRESET_BUILDS.find((p) => p.id === 'preset-blue-sentinel-guardian-rifle');
assert.ok(sentinelPreset, 'Missing Sentinel Guardian Rifle preset');
assert.equal(sentinelPreset.weapons.primary.weaponId, 'sentinel');
assert.equal(calculateBuild(sentinelPreset).stats.pfe, 63);
assert.equal(PRESET_BUILDS.some((p) => p.id === 'preset-blue-disrupt-bleed-dps'), false);
console.log('[1/5] 36 presets + skill tier + Investor + Sentinel + resistance rules: OK');

// 2. All 17 Gear Mods + Investor exotic mask rules
assert.equal(GEAR_MOD_STAT_KEYS.length, 17, 'Expected all 17 gear mods');
const investor = EXOTIC_GEARS.find((e) => e.id === 'investor');
assert.ok(investor, 'Missing investor exotic mask');
assert.equal(investor.noModSlot, true);
assert.equal(investor.customCore, true);
assert.equal(investor.customAttributes, true);
assert.deepStrictEqual(investor.excludedMinorStats, ['hsd', 'health_flat', 'skill_repair']);
assert.equal(investor.fixedAttributes.length, 3);

// Verify calculator ignores phantom mods on Investor
const invBuild = structuredClone(PRESET_BUILDS[0]);
invBuild.gear.mask = {
  slot: 'mask',
  rarity: 'exotic',
  itemId: 'investor',
  core: { type: 'weapon_damage', value: 15 },
  attributes: [...investor.fixedAttributes],
  mods: [{ stat: 'pfe', value: 13 }], // phantom mod that must be ignored
  talentId: null,
  expertise: 0,
};
const invCalcWithoutMod = calculateBuild({
  ...invBuild,
  gear: { ...invBuild.gear, mask: { ...invBuild.gear.mask, mods: [] } },
});
const invCalcWithPhantomMod = calculateBuild(invBuild);
assert.equal(invCalcWithPhantomMod.stats.pfe, invCalcWithoutMod.stats.pfe, 'Investor must ignore mods');
console.log('[2/4] 17 gear mods + Investor exact rules: OK');

// 3. Share URL compression + round-trip + short ID security
for (const preset of PRESET_BUILDS) {
  const pParam = encodeBuildToParam(preset);
  assert.ok(pParam.startsWith('p.'));
  assert.deepStrictEqual(normalizeForCompare(decodeBuildFromParam(pParam)), normalizeForCompare(preset));

  const edited = structuredClone(preset);
  edited.gear.mask.expertise = 25;
  const zParam = encodeBuildToParam(edited);
  assert.ok(zParam.startsWith('z2.'));
  assert.ok(zParam.length < 1200, `Compressed URL too long (${zParam.length}) for ${preset.id}`);
  assert.deepStrictEqual(normalizeForCompare(decodeBuildFromParam(zParam)), normalizeForCompare(edited));
}
assert.equal(isValidShortId('../../etc/passwd'), false);
assert.equal(isValidShortId('<script>alert(1)</script>'), false);
assert.equal(isValidShortId('33kEkM3u'), true);
assert.equal(decodeBuildFromParam(''), null);
assert.equal(decodeBuildFromParam('z2.invalid!!!'), null);
console.log('[3/4] Share URL compression (p./z2.) + short ID security: OK');

// 4. Centralized Gemini client config
assert.ok(GEMINI_FLASH_MODELS.includes('gemini-flash-latest'));
assert.ok(!GEMINI_FLASH_MODELS.includes('gemini-2.0-flash'));
assert.ok(!GEMINI_FLASH_MODELS.includes('gemini-2.5-flash'));
console.log('[4/5] Centralized Gemini client config: OK');

// 5. Pure buildHelpers unit tests (createEmptyBuild, buildOgImageUrl, mergeConfirmedUnifiedBuild)
const empty = createEmptyBuild('Tori');
assert.equal(empty.author, 'Tori');
assert.equal(empty.weapons.primary.weaponId, '');
assert.equal(empty.gear.mask.itemId, '');
assert.deepStrictEqual(empty.skills, ['', '']);
const emptyCalc = calculateBuild(empty);
const ogUrl = buildOgImageUrl({
  build: empty,
  calc: emptyCalc,
  spec: SPECIALIZATIONS[0],
  isEn: false,
});
assert.ok(ogUrl.startsWith('/api/og?'), 'OG URL must start with /api/og?');
assert.ok(ogUrl.includes('weapon='), 'OG URL must include weapon param');

const base = structuredClone(PRESET_BUILDS[0]);
const incoming = structuredClone(PRESET_BUILDS[1]);
const merged = mergeConfirmedUnifiedBuild(base, {
  build: incoming,
  slotMeta: {
    mask: { slot: 'mask', confirmed: true, confidence: 0.95, source: 'text' },
    chest: { slot: 'chest', confirmed: false, confidence: 0.2, source: 'text' },
  },
  unconfirmedSlots: ['chest'],
  summaryJa: '',
  summaryEn: '',
  source: 'text',
  warnings: [],
});
assert.deepStrictEqual(merged.gear.mask, incoming.gear.mask, 'Confirmed slot must be merged');
assert.deepStrictEqual(merged.gear.chest, base.gear.chest, 'Unconfirmed slot must stay unchanged');
console.log('[5/5] Pure buildHelpers unit tests: OK');

console.log('ALL SHD BUILD LAB CORE TESTS PASSED!');
