import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ClientBuildEditorGate from '@/components/ClientBuildEditorGate';
import { createBuildPageMetadata } from '@/lib/buildMetadata';
import { decodeBuildFromParam } from '@/lib/share';
import { loadShortShare } from '@/lib/shortShareStore';

interface ShortSharePageProps {
  params: Promise<{ id: string }>;
}

async function resolveShortBuild(id: string) {
  const encoded = await loadShortShare(id);
  if (!encoded) return null;
  return decodeBuildFromParam(encoded);
}

export async function generateMetadata({
  params,
}: ShortSharePageProps): Promise<Metadata> {
  const { id } = await params;
  const build = await resolveShortBuild(id);
  if (!build) {
    return {
      title: 'ビルドが見つかりません | SHD BUILD LAB',
    };
  }
  return createBuildPageMetadata(build, true);
}

export default async function ShortSharePage({ params }: ShortSharePageProps) {
  const { id } = await params;
  const build = await resolveShortBuild(id);
  if (!build) {
    notFound();
  }
  return <ClientBuildEditorGate initialBuild={build} />;
}
