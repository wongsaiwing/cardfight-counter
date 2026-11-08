import { en } from '../src/i18n/locales/en';
import { translate } from '../src/i18n/instance';
import {
  CANONICAL_DEFAULT_PRESET_NAME,
  displayPresetName,
} from '../src/i18n/preset-display-name';
import { resolveAppLocale } from '../src/i18n/resolve-locale';
import { defaultTokenPresetState } from '../src/domain/token-presets';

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

describe('displayPresetName', () => {
  test('預設組合依語系顯示', () => {
    expect(displayPresetName(CANONICAL_DEFAULT_PRESET_NAME, (k) => translate(k, 'en'))).toBe(
      'Default',
    );
    expect(displayPresetName('預設組', (k) => translate(k, 'en'))).toBe('Default');
    expect(displayPresetName('預設組', (k) => translate(k, 'zh-Hant'))).toBe('預設組');
    expect(displayPresetName('My deck', (k) => translate(k, 'en'))).toBe('My deck');
  });
});

describe('English UI strings', () => {
  test('en 字串表唔含中文', () => {
    const json = JSON.stringify(en);
    expect(json).not.toMatch(/[\u4e00-\u9fff]/);
  });
});

describe('defaultTokenPresetState', () => {
  test('儲存用英文 Default', () => {
    expect(defaultTokenPresetState().tokenPresets[0].name).toBe('Default');
  });
});
