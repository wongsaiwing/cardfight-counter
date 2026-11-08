import type { Locale } from 'expo-localization';
import { getLocales } from 'expo-localization';

export type AppLocale = 'en' | 'zh-Hant';

const TRADITIONAL_REGIONS = new Set(['TW', 'HK', 'MO']);

export function resolveAppLocale(
  locales: Pick<Locale, 'languageCode' | 'languageTag' | 'regionCode'>[] = getLocales(),
): AppLocale {
  const primary = locales[0];
  if (!primary) {
    return 'en';
  }
  const code = primary.languageCode ?? 'en';
  const tag = primary.languageTag ?? 'en';

  if (code === 'zh') {
    if (tag.includes('Hant') || TRADITIONAL_REGIONS.has(primary.regionCode ?? '')) {
      return 'zh-Hant';
    }
    if (tag.includes('Hans')) {
      return 'en';
    }
    return 'zh-Hant';
  }

  if (code === 'en') {
    return 'en';
  }

  return 'en';
}
