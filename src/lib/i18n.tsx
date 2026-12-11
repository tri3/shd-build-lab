'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type Language = 'ja' | 'en';

const LANG_STORAGE_KEY = 'shd_division2_lang_v1';

interface LanguageContextValue {
  lang: Language;
  isEn: boolean;
  setLang: (next: Language) => void;
  toggleLang: () => void;
  /** Choose localized UI text or proper noun (Japanese vs Official English) */
  t: (ja: string, en: string) => string;
  /** Alias for picking a localized proper noun with fallback */
  pick: (ja: string, en?: string | null) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'ja',
  isEn: false,
  setLang: () => {},
  toggleLang: () => {},
  t: (ja) => ja,
  pick: (ja) => ja,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>('ja');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'en' || saved === 'ja') {
        setLangState(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, next);
      document.documentElement.lang = next;
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === 'ja' ? 'en' : 'ja');
  }, [lang, setLang]);

  const t = useCallback(
    (ja: string, en: string) => (lang === 'en' ? en : ja),
    [lang]
  );

  const pick = useCallback(
    (ja: string, en?: string | null) => (lang === 'en' ? (en && en.trim() ? en : ja) : ja),
    [lang]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      isEn: lang === 'en',
      setLang,
      toggleLang,
      t,
      pick,
    }),
    [lang, setLang, toggleLang, t, pick]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}
