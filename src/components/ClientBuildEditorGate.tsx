'use client';

import React, { useEffect, useState } from 'react';
import { DivisionBuild } from '@/types/build';
import BuildEditor from './BuildEditor';

interface Props {
  initialBuild: DivisionBuild;
}

/**
 * Mounts BuildEditor strictly after client hydration so browser extensions
 * (e.g., Dark Reader injecting data-darkreader-inline-stroke onto SSR <svg> nodes)
 * can never cause React hydration mismatch console errors.
 */
export default function ClientBuildEditorGate({ initialBuild }: Props) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div
        className="flex min-h-screen items-center justify-center bg-[#070a10] text-xs font-bold tracking-widest text-slate-400"
        suppressHydrationWarning
      >
        LOADING SHD BUILD LAB...
      </div>
    );
  }

  return <BuildEditor initialBuild={initialBuild} />;
}
