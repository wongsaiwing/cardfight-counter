import { MAX_ENERGY } from './energy';

/** 計數分頁預設名稱（可於設定改） */
export const DEFAULT_ENERGY_PAGE_LABEL = '計數';
/** Token 分頁預設名稱（可於設定改） */
export const DEFAULT_TOKEN_PAGE_LABEL = 'Token';
export const MIN_CUSTOM_MAX_ENERGY = 1;
export const MAX_CUSTOM_MAX_ENERGY = 99;

export interface AppSettings {
  /** 自訂計數分頁：左欄標籤同主標題 */
  energyPageLabel: string;
  /** Token 分頁：左欄標籤同主標題 */
  tokenPageLabel: string;
  /** 計數持有上限 */
  maxEnergy: number;
}

export function defaultAppSettings(): AppSettings {
  return {
    energyPageLabel: DEFAULT_ENERGY_PAGE_LABEL,
    tokenPageLabel: DEFAULT_TOKEN_PAGE_LABEL,
    maxEnergy: MAX_ENERGY,
  };
}

const MAX_LABEL_LENGTH = 24;

export function sanitizeAppSettings(raw: unknown): AppSettings {
  const fallback = defaultAppSettings();
  if (typeof raw !== 'object' || raw === null) {
    return fallback;
  }
  const obj = raw as Record<string, unknown>;
  let energyPageLabel = fallback.energyPageLabel;
  if (typeof obj.energyPageLabel === 'string') {
    const trimmed = obj.energyPageLabel.trim().slice(0, MAX_LABEL_LENGTH);
    if (trimmed !== '') {
      energyPageLabel = trimmed;
    }
  }
  let tokenPageLabel = fallback.tokenPageLabel;
  if (typeof obj.tokenPageLabel === 'string') {
    const trimmed = obj.tokenPageLabel.trim().slice(0, MAX_LABEL_LENGTH);
    if (trimmed !== '') {
      tokenPageLabel = trimmed;
    }
  }
  let maxEnergy = fallback.maxEnergy;
  if (typeof obj.maxEnergy === 'number' && Number.isFinite(obj.maxEnergy)) {
    const trunc = Math.trunc(obj.maxEnergy);
    if (trunc >= MIN_CUSTOM_MAX_ENERGY && trunc <= MAX_CUSTOM_MAX_ENERGY) {
      maxEnergy = trunc;
    }
  }
  return { energyPageLabel, tokenPageLabel, maxEnergy };
}
