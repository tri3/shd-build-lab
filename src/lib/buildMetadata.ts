import type { Metadata } from 'next';
import { SPECIALIZATIONS } from '@/data/skills';
import { WEAPONS } from '@/data/weapons';
import { calculateBuild } from '@/lib/calculator';
import { DivisionBuild } from '@/types/build';

export function createBuildPageMetadata(
  build: DivisionBuild,
  isSharedBuild: boolean
): Metadata {
  const calc = calculateBuild(build);
  const spec =
    SPECIALIZATIONS.find((s) => s.id === build.specializationId)?.nameJa || 'ガンナー';
  const primaryWeapon =
    build.weapons.primary.customNameJa ||
    WEAPONS.find((w) => w.id === build.weapons.primary.weaponId)?.nameJa ||
    '';

  const protoCount =
    Object.values(build.gear).filter((g) => g.prototype?.enabled).length +
    Object.values(build.weapons).filter((w) => w.prototype?.enabled).length;

  const ogParams = new URLSearchParams({
    name: build.name.slice(0, 48),
    spec,
    weapon: primaryWeapon,
    r: String(calc.cores.red),
    b: String(calc.cores.blue),
    y: String(calc.cores.yellow),
    armor: String(calc.totalArmor),
    chc: String(calc.effectiveChc),
    chd: String(Math.round(calc.stats.chd)),
    dps: String(calc.dps.burstDps),
    sets: [
      ...calc.activeGearSets.map((g) => `${g.nameJa}×${g.effectiveCount}`),
      ...calc.activeBrands.map((b) => `${b.nameJa}×${b.effectiveCount}`),
    ]
      .slice(0, 4)
      .join(' / '),
  });
  if (protoCount > 0) {
    ogParams.set('proto', String(protoCount));
  }

  const ogImageUrl = `/api/og?${ogParams.toString()}`;
  const title = isSharedBuild
    ? `${build.name} | SHD BUILD LAB`
    : 'SHD BUILD LAB | ディビジョン2 ビルドエディタ';
  const description =
    build.description ||
    `コア ${calc.cores.red}/${calc.cores.blue}/${calc.cores.yellow} • アーマー ${(
      calc.totalArmor / 1_000_000
    ).toFixed(2)}M • Burst DPS ${(calc.dps.burstDps / 1_000_000).toFixed(2)}M/s`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: ogImageUrl, width: 1200, height: 630, alt: build.name }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImageUrl],
    },
  };
}
