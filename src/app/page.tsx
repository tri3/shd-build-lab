import type { Metadata } from 'next';
import ClientBuildEditorGate from '@/components/ClientBuildEditorGate';
import { PRESET_BUILDS } from '@/data/presets';
import { createBuildPageMetadata } from '@/lib/buildMetadata';
import { decodeBuildFromParam } from '@/lib/share';

interface PageProps {
  searchParams: Promise<{ b?: string }>;
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const params = await searchParams;
  const decoded = params.b ? decodeBuildFromParam(params.b) : null;
  const build = decoded ?? PRESET_BUILDS[0];
  return createBuildPageMetadata(build, Boolean(decoded));
}

export default async function HomePage({ searchParams }: PageProps) {
  const params = await searchParams;
  const decoded = params.b ? decodeBuildFromParam(params.b) : null;
  const initialBuild = decoded ?? PRESET_BUILDS[0];

  return <ClientBuildEditorGate initialBuild={initialBuild} />;
}
