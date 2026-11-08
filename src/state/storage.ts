/**
 * 狀態持久化（AsyncStorage）＋載入資料嘅消毒/驗證。
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

import { EnergyState, clampEnergy, initialEnergyState } from '../domain/energy';
import { type AppSettings, defaultAppSettings, sanitizeAppSettings } from '../domain/settings';
import { Token, clampCount } from '../domain/tokens';

export const STORAGE_KEY = 'cardfight-counter/v1';
export const SCHEMA_VERSION = 2;
const MAX_NAME_LENGTH = 40;

/** 合併連續寫入，減少 AsyncStorage I/O（打牌時慳電）。 */
export const PERSIST_DEBOUNCE_MS = 500;

export interface PersistedState {
  version: number;
  energy: EnergyState;
  tokens: Token[];
  settings: AppSettings;
}

export function defaultPersistedState(): PersistedState {
  return {
    version: SCHEMA_VERSION,
    energy: initialEnergyState(false),
    tokens: [],
    settings: defaultAppSettings(),
  };
}

/**
 * 消毒未知資料（例如損壞嘅 JSON、舊版本 schema）。
 * 任何欄位唔合法都會回退到安全預設值，而唔會 throw。
 */
export function sanitizePersisted(raw: unknown): PersistedState {
  const fallback = defaultPersistedState();
  if (typeof raw !== 'object' || raw === null) {
    return fallback;
  }
  const obj = raw as Record<string, unknown>;
  const version = obj.version;
  if (version !== SCHEMA_VERSION && version !== 1) {
    return fallback;
  }

  const settings =
    version === SCHEMA_VERSION
      ? sanitizeAppSettings(obj.settings)
      : defaultAppSettings();

  const energyRaw = obj.energy as Partial<EnergyState> | undefined;
  const rawEnergy = energyRaw?.energy;
  const energy: EnergyState = {
    energy: clampEnergy(
      typeof rawEnergy === 'number' && Number.isFinite(rawEnergy) ? rawEnergy : 0,
      settings.maxEnergy,
    ),
    isSecond: energyRaw?.isSecond === true,
    drawUsedThisTurn: energyRaw?.drawUsedThisTurn === true,
  };

  const tokens: Token[] = Array.isArray(obj.tokens)
    ? obj.tokens.flatMap((entry): Token[] => {
        if (typeof entry !== 'object' || entry === null) {
          return [];
        }
        const token = entry as Partial<Token>;
        if (typeof token.id !== 'string' || token.id === '' || typeof token.name !== 'string') {
          return [];
        }
        const name = token.name.trim().slice(0, MAX_NAME_LENGTH);
        if (name === '') {
          return [];
        }
        return [
          {
            id: token.id,
            name,
            count: clampCount(Number.isFinite(token.count) ? Number(token.count) : 0),
          },
        ];
      })
    : [];

  return { version: SCHEMA_VERSION, energy, tokens, settings };
}

export async function loadPersistedState(): Promise<PersistedState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      return defaultPersistedState();
    }
    return sanitizePersisted(JSON.parse(raw));
  } catch {
    return defaultPersistedState();
  }
}

export async function savePersistedState(state: PersistedState): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // 儲存失敗唔應該整冧個 App；下一次成功寫入會覆蓋。
  }
}

let persistTimer: ReturnType<typeof setTimeout> | null = null;
let pendingSnapshot: PersistedState | null = null;

/** 延遲寫入；連續點按只觸發一次磁碟寫入。 */
export function schedulePersistedSave(snapshot: PersistedState): void {
  pendingSnapshot = snapshot;
  if (persistTimer !== null) {
    clearTimeout(persistTimer);
  }
  persistTimer = setTimeout(() => {
    persistTimer = null;
    const toSave = pendingSnapshot;
    pendingSnapshot = null;
    if (toSave !== null) {
      void savePersistedState(toSave);
    }
  }, PERSIST_DEBOUNCE_MS);
}

/** 立即寫入尚未落盤嘅狀態（例如卸載前）。 */
export async function flushPersistedSave(): Promise<void> {
  if (persistTimer !== null) {
    clearTimeout(persistTimer);
    persistTimer = null;
  }
  if (pendingSnapshot !== null) {
    const toSave = pendingSnapshot;
    pendingSnapshot = null;
    await savePersistedState(toSave);
  }
}

/** 測試用：清 debounce 狀態 */
export function resetPersistScheduleForTests(): void {
  if (persistTimer !== null) {
    clearTimeout(persistTimer);
    persistTimer = null;
  }
  pendingSnapshot = null;
}
