import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import en from './en.json';
import te from './te.json';
import type { Language } from '../types/domain';

type Dict = typeof en;

interface I18nContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: Dict;
  pick: (enText: string, teText: string) => string;
  formatINR: (amount: number) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

const STORAGE_KEY = 'srivari_lang_pref';

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved === 'te' ? 'te' : 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    document.documentElement.dataset.lang = lang;
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage failures
    }
  }, [lang]);

  const value = useMemo<I18nContextValue>(() => {
    const dict: Dict = lang === 'te' ? (te as Dict) : en;
    return {
      lang,
      setLang: setLangState,
      toggleLang: () => setLangState((prev) => (prev === 'en' ? 'te' : 'en')),
      t: dict,
      pick: (enText: string, teText: string) => (lang === 'te' ? teText || enText : enText),
      formatINR: (amount: number) =>
        new Intl.NumberFormat(lang === 'te' ? 'te-IN' : 'en-IN', {
          style: 'currency',
          currency: 'INR',
          maximumFractionDigits: 0,
        }).format(Math.round(amount || 0)),
    };
  }, [lang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}
