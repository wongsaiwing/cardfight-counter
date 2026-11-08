import { useLocales } from 'expo-localization';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from 'react';

import { i18n, type TranslationOptions } from './instance';
import { type AppLocale, resolveAppLocale } from './resolve-locale';

interface I18nContextValue {
  locale: AppLocale;
  t: (key: string, options?: TranslationOptions) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const locales = useLocales();
  const locale = useMemo(() => resolveAppLocale(locales), [locales]);

  useEffect(() => {
    i18n.locale = locale;
  }, [locale]);

  const t = useCallback((key: string, options?: TranslationOptions) => i18n.t(key, options), []);

  const value = useMemo(() => ({ locale, t }), [locale, t]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (ctx === null) {
    throw new Error('useI18n must be used within I18nProvider');
  }
  return ctx;
}
