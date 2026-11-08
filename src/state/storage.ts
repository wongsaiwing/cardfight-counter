/**
 * 狀態持久化（AsyncStorage）＋載入資料嘅消毒/驗證。
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

import { EnergyState, clampEnergy, initialEnergyState } from '../domain/energy';
import { type AppSettings, defaultAppSettings, sanitizeAppSettings } from '../domain/settings';
import {
  type TokenPreset,
  sanitizeTokenPresets,
} from '../domain/token-presets';
import { sanitizeTokenList } from '../domain/tokens';

export const STORAGE_KEY = 'cardfight-counter/v1';
export const SCHEMA_VERSION = 3;
/** 合併連續寫入，減少 AsyncStorage I/O（打牌時慳電）。 */
export const PERSIST_DEBOUNCE_MS = 500;

export interface PersistedState {
  version: number;
  energy: EnergyState;
  settings: AppSettings;
  tokenPresets: TokenPreset[];
  activeTokenPresetId: string;
}

export function defaultPersistedState(): PersistedState {
  const { tokenPresets, activeTokenPresetId } = sanitizeTokenPresets([], []);
  return {
    version: SCHEMA_VERSION,
    energy: initialEnergyState(false),
    settings: defaultAppSettings(),
    tokenPresets,
    activeTokenPresetId,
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
  if (version !== SCHEMA_VERSION && version !== 2 && version !== 1) {
    return fallback;
  }

  const settings =
    version >= 2 ? sanitizeAppSettings(obj.settings) : defaultAppSettings();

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

  let tokenPresets: TokenPreset[];
  let activeTokenPresetId: string;

  if (version === SCHEMA_VERSION) {
    const presetBundle = sanitizeTokenPresets(
      obj.tokenPresets,
      [],
      obj.activeTokenPresetId,
    );
    tokenPresets = presetBundle.tokenPresets;
    activeTokenPresetId = presetBundle.activeTokenPresetId;
  } else {
    const legacyTokens = sanitizeTokenList(obj.tokens);
    const presetBundle = sanitizeTokenPresets([], legacyTokens);
    tokenPresets = presetBundle.tokenPresets;
    activeTokenPresetId = presetBundle.activeTokenPresetId;
  }

  return {
    version: SCHEMA_VERSION,
    energy,
    settings,
    tokenPresets,
    activeTokenPresetId,
  };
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
