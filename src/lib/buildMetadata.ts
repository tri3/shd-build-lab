import type { Metadata } from 'next';
import { SPECIALIZATIONS } from '@/data/skills';
import { buildOgImageUrl } from '@/lib/buildHelpers';
import { calculateBuild } from '@/lib/calculator';
import { DivisionBuild } from '@/types/build';

export function createBuildPageMetadata(
  build: DivisionBuild,
  isSharedBuild: boolean
): Metadata {
  const calc = calculateBuild(build);
  const spec =
    SPECIALIZATIONS.find((s) => s.id === build.specializationId) || SPECIALIZATIONS[0];
  const ogImageUrl = buildOgImageUrl({ build, calc, spec, isEn: false });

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
