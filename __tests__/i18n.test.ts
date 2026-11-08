import { translate } from '../src/i18n/instance';
import { resolveAppLocale } from '../src/i18n/resolve-locale';

describe('resolveAppLocale', () => {
  test('英文為預設', () => {
    expect(
      resolveAppLocale([{ languageCode: 'en', languageTag: 'en-US', regionCode: 'US' }]),
    ).toBe('en');
    expect(
      resolveAppLocale([{ languageCode: 'ja', languageTag: 'ja-JP', regionCode: 'JP' }]),
    ).toBe('en');
  });

  test('繁體中文', () => {
    expect(resolveAppLocale([{ languageCode: 'zh', languageTag: 'zh-Hant-TW', regionCode: 'TW' }])).toBe(
      'zh-Hant',
    );
    expect(resolveAppLocale([{ languageCode: 'zh', languageTag: 'zh-HK', regionCode: 'HK' }])).toBe(
      'zh-Hant',
    );
  });
});

describe('translate', () => {
  test('英文與繁中介面字串', () => {
    expect(translate('token.settingsTitle', 'en')).toBe('Token settings');
    expect(translate('token.settingsTitle', 'zh-Hant')).toBe('Token 設定');
  });
});
