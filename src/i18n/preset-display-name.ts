/** 新裝置／新組合寫入 AsyncStorage 嘅預設名（固定英文，唔跟系統語系）。 */
export const CANONICAL_DEFAULT_PRESET_NAME = 'Default';

const LEGACY_DEFAULT_PRESET_NAMES = new Set<string>([
  CANONICAL_DEFAULT_PRESET_NAME,
  '預設組',
]);

export function isCanonicalDefaultPresetName(name: string): boolean {
  return LEGACY_DEFAULT_PRESET_NAMES.has(name.trim());
}

/** 介面顯示：預設組合名依目前語系翻譯，其餘用使用者自訂名。 */
export function displayPresetName(name: string, t: (key: string) => string): string {
  if (isCanonicalDefaultPresetName(name)) {
    return t('preset.defaultName');
  }
  return name;
}
