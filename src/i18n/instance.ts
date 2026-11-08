import { I18n } from 'i18n-js';

import { en } from './locales/en';
import { zhHant } from './locales/zh-Hant';
import { type AppLocale, resolveAppLocale } from './resolve-locale';

export const i18n = new I18n({
  en,
  'zh-Hant': zhHant,
});

i18n.enableFallback = true;
i18n.defaultLocale = 'en';
i18n.locale = resolveAppLocale();

export type TranslationOptions = Record<string, string | number>;

export function translate(key: string, locale?: AppLocale, options?: TranslationOptions): string {
  const previous = i18n.locale;
  if (locale) {
    i18n.locale = locale;
  }
  const result = i18n.t(key, options);
  if (locale) {
    i18n.locale = previous;
  }
  return result;
}
