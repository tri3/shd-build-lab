import { ColorblindMode } from '@/types/unifiedImport';

const MODE_DESCRIPTIONS_EN: Record<Exclude<ColorblindMode, 'auto'>, string> = {
  default: 'Standard palette: Gear Set = green/emerald, Exotic = coral red/orange, High-End/Named = yellow/gold, Prototype = purple. Cores: Red = Weapon Damage, Blue = Armor, Yellow = Skill Tier.',
  protanopia:
    'Protanopia palette: Gear Set tiles look CYAN / SKY-BLUE / TEAL (not green), Exotic tiles look PINK / MAGENTA / ROSE, High-End/Named stay gold/yellow. Red cores may look pink/orange, Blue cores deep blue, Yellow cores bright yellow.',
  deuteranopia:
    'Deuteranopia palette: Gear Set tiles look CYAN / BLUE (not green), Exotic tiles look MAGENTA / PINK / CRIMSON, High-End/Named stay gold/amber. Red cores may look pink/orange, Blue cores blue, Yellow cores yellow.',
  tritanopia:
    'Tritanopia palette: Gear Set tiles look CYAN / AQUA / TURQUOISE, Exotic tiles stay crimson/hot-pink, High-End/Named look PEACH / SALMON / pale coral-gold. Blue cores may look teal, Yellow cores pale peach.',
};

/**
 * Shared Gemini prompt block that makes Vision/Video analysis robust to The Division 2
 * in-game Colorblind Mode (Settings > Accessibility > Colorblind Mode).
 */
export function buildColorblindPromptBlock(mode: ColorblindMode = 'auto'): string {
  const modeLine =
    mode === 'auto'
      ? 'The player MAY be using an in-game Colorblind Mode (Protanopia / Deuteranopia / Tritanopia). First infer the palette from the screen, then apply the rules below.'
      : `The user reports the screenshots/video use: ${mode.toUpperCase()}. ${MODE_DESCRIPTIONS_EN[mode]}`;

  return `
COLORBLIND-MODE ROBUSTNESS RULES (VERY IMPORTANT / 色覚設定対応):
- ${modeLine}
- Known palettes:
  * ${MODE_DESCRIPTIONS_EN.default}
  * ${MODE_DESCRIPTIONS_EN.protanopia}
  * ${MODE_DESCRIPTIONS_EN.deuteranopia}
  * ${MODE_DESCRIPTIONS_EN.tritanopia}
- NEVER decide rarity (gearset / brand / named / exotic) or core type (weapon_damage / armor / skill_tier) from background RGB color alone.
- Priority of evidence: (1) item name text / OCR, (2) talent name text, (3) emblem SHAPE (brand logo, gear set watermark silhouette, exotic talent icon), (4) core ICON SHAPE (crosshair = weapon_damage / Red, shield = armor / Blue, battery/bolt = skill_tier / Yellow) and stat text (e.g. "Weapon Damage 15%", "Armor 170,000", "Skill Tier"), (5) tile color only as the last tie-breaker interpreted with the detected palette.
- A cyan/blue tile with a gear set watermark is a GEAR SET (not armor-core or blue item). A pink/magenta tile with an exotic talent icon is an EXOTIC.
- CRITICAL GEAR SET <-> PROTOTYPE COLOR INVERSION RULE (色覚設定によるギアセットとプロトタイプの配色反転):
  * Depending on the in-game Colorblind Mode, Gear Set tiles and Prototype tiles can SWAP / INVERT colors (e.g. Prototypes can appear green/teal while Gear Sets appear blue/purple/violet, or vice versa!).
  * NEVER assume "green = Gear Set" or "purple = Prototype" from background color alone!
  * Distinguish them strictly by STRUCTURE & TEXT:
    1) Gear Set = large Gear Set watermark emblem + ONLY 1 minor attribute (and NO non-set brand talent).
    2) Prototype Brand/Named = top-right Brand logo + 2 minor attributes + Chest/Backpack Brand talent + Prototype diamond/Augment icon (Echo/Paradox/Quantum/Synesthesia/etc.).
    3) Prototype Gear Set = Gear Set watermark + 1 minor attribute + Prototype Augment icon.
- If you detect a colorblind palette, report it in "detectedColorblindMode" ("default" | "protanopia" | "deuteranopia" | "tritanopia").
`;
}
