'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export type IconMode = 'local' | 'original';

const ICON_MODE_STORAGE = 'shd_division2_icon_mode_v1';
const FORCE_ORIGINAL = process.env.NEXT_PUBLIC_ICON_MODE === 'original';

const BUILTIN_FANKIT_ICONS: Record<string, string> = {
  'logo/smoke_phoenix': '/icons/logo/smoke_phoenix.png',
  'logo/shd_icon1': '/icons/logo/shd_icon1.png',
  'logo/shd_icon2': '/icons/logo/shd_icon2.png',
  'logo/shd_icon3': '/icons/logo/shd_icon3.png',
  'specs/demolitionist': '/icons/specs/demolitionist.png',
  'specs/sharpshooter': '/icons/specs/sharpshooter.png',
  'specs/survivalist': '/icons/specs/survivalist.png',
};

interface IconAssetContextValue {
  icons: Record<string, string>;
  mode: IconMode;
  isForcedOriginal: boolean;
  setMode: (next: IconMode) => void;
}

const IconAssetContext = createContext<IconAssetContextValue>({
  icons: FORCE_ORIGINAL ? {} : BUILTIN_FANKIT_ICONS,
  mode: FORCE_ORIGINAL ? 'original' : 'local',
  isForcedOriginal: FORCE_ORIGINAL,
  setMode: () => {},
});

export function IconAssetProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<IconMode>(FORCE_ORIGINAL ? 'original' : 'local');
  const [localIcons, setLocalIcons] = useState<Record<string, string>>(
    FORCE_ORIGINAL ? {} : BUILTIN_FANKIT_ICONS
  );

  useEffect(() => {
    if (FORCE_ORIGINAL) return;
    try {
      const saved = window.localStorage.getItem(ICON_MODE_STORAGE);
      if (saved === 'original' || saved === 'local') {
        setModeState(saved);
      }
    } catch {
      // Ignore storage access errors
    }

    fetch('/api/icons')
      .then((r) => r.json())
      .then((data: { icons?: Record<string, string> }) => {
        if (data?.icons) {
          setLocalIcons((prev) => ({ ...prev, ...data.icons }));
        }
      })
      .catch(() => {
        // Keep built-in map
      });
  }, []);

  const setMode = (next: IconMode) => {
    if (FORCE_ORIGINAL) return;
    setModeState(next);
    try {
      window.localStorage.setItem(ICON_MODE_STORAGE, next);
    } catch {
      // Ignore storage errors
    }
  };

  const activeIcons = mode === 'original' || FORCE_ORIGINAL ? {} : localIcons;

  return (
    <IconAssetContext.Provider
      value={{
        icons: activeIcons,
        mode: FORCE_ORIGINAL ? 'original' : mode,
        isForcedOriginal: FORCE_ORIGINAL,
        setMode,
      }}
    >
      {children}
    </IconAssetContext.Provider>
  );
}

export function useIconAsset(key: string): string | undefined {
  const { icons } = useContext(IconAssetContext);
  return icons[key];
}

export function useIconMode() {
  const { mode, isForcedOriginal, setMode } = useContext(IconAssetContext);
  return { mode, isForcedOriginal, setMode };
}
