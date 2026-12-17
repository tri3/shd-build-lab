import type { Metadata } from 'next';
import ClientBuildEditorGate from '@/components/ClientBuildEditorGate';
import { PRESET_BUILDS } from '@/data/presets';
import { SPECIALIZATIONS } from '@/data/skills';
import { WEAPONS } from '@/data/weapons';
import { calculateBuild } from '@/lib/calculator';
import { decodeBuildFromParam } from '@/lib/share';

interface PageProps {
  searchParams: Promise<{ b?: string }>;
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const params = await searchParams;
  const decoded = params.b ? decodeBuildFromParam(params.b) : null;
  const build = decoded ?? PRESET_BUILDS[0];
  const calc = calculateBuild(build);
  const spec =
    SPECIALIZATIONS.find((s) => s.id === build.specializationId)?.nameJa || 'ガンナー';
  const primaryWeapon =
    build.weapons.primary.customNameJa ||
    WEAPONS.find((w) => w.id === build.weapons.primary.weaponId)?.nameJa ||
    '';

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

  const ogImageUrl = `/api/og?${ogParams.toString()}`;
  const title = decoded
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

export default async function HomePage({ searchParams }: PageProps) {
  const params = await searchParams;
  const decoded = params.b ? decodeBuildFromParam(params.b) : null;
  const initialBuild = decoded ?? PRESET_BUILDS[0];

  return <ClientBuildEditorGate initialBuild={initialBuild} />;
}
