import { MAX_ENERGY, SECOND_PLAYER_BONUS } from '../src/domain/energy';
import { defaultPresetDisplayName } from '../src/domain/token-presets';
import { defaultAppSettings } from '../src/domain/settings';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  PERSIST_DEBOUNCE_MS,
  SCHEMA_VERSION,
  defaultPersistedState,
  flushPersistedSave,
  resetPersistScheduleForTests,
  sanitizePersisted,
  schedulePersistedSave,
  type PersistedState,
} from '../src/state/storage';

describe('schedulePersistedSave', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    resetPersistScheduleForTests();
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.useRealTimers();
    resetPersistScheduleForTests();
  });

  test('連續排程只會寫入一次', async () => {
    const setItem = jest.spyOn(AsyncStorage, 'setItem').mockResolvedValue();
    const snapshot = defaultPersistedState();

    schedulePersistedSave(snapshot);
    schedulePersistedSave({ ...snapshot, energy: { ...snapshot.energy, energy: 5 } });

    expect(setItem).not.toHaveBeenCalled();
    jest.advanceTimersByTime(PERSIST_DEBOUNCE_MS);

    await Promise.resolve();
    expect(setItem).toHaveBeenCalledTimes(1);
    const payload = JSON.parse(String(setItem.mock.calls[0][1]));
    expect(payload.energy.energy).toBe(5);
  });

  test('flush 會即刻寫入', async () => {
    const setItem = jest.spyOn(AsyncStorage, 'setItem').mockResolvedValue();
    schedulePersistedSave(defaultPersistedState());
    await flushPersistedSave();
    expect(setItem).toHaveBeenCalledTimes(1);
  });
});

describe('defaultPersistedState', () => {
  test('預設為先攻、0 能量、空預設組、預設設定', () => {
    const state = defaultPersistedState();
    expect(state.version).toBe(SCHEMA_VERSION);
    expect(state.energy).toEqual({ energy: 0, isSecond: false, drawUsedThisTurn: false });
    expect(state.settings).toEqual(defaultAppSettings());
    expect(state.tokenPresets).toHaveLength(1);
    expect(state.tokenPresets[0].name).toBe(defaultPresetDisplayName());
    expect(state.tokenPresets[0].tokens).toEqual([]);
    expect(state.activeTokenPresetId).toBe(state.tokenPresets[0].id);
  });
});

describe('sanitizePersisted', () => {
  test('null / 非物件 / 字串 → 回退預設', () => {
    for (const bad of [null, undefined, 42, 'json', []]) {
      const sanitized = sanitizePersisted(bad);
      expect(sanitized.version).toBe(SCHEMA_VERSION);
      expect(sanitized.tokenPresets).toHaveLength(1);
      expect(sanitized.tokenPresets[0].name).toBe(defaultPresetDisplayName());
      expect(sanitized.activeTokenPresetId).toBe(sanitized.tokenPresets[0].id);
    }
  });

  test('版本唔啱 → 回退預設', () => {
    const sanitized = sanitizePersisted({ version: 999, energy: {}, tokens: [] });
    expect(sanitized.version).toBe(SCHEMA_VERSION);
    expect(sanitized.tokenPresets).toHaveLength(1);
    expect(sanitized.activeTokenPresetId).toBe(sanitized.tokenPresets[0].id);
  });

  test('合法 v3 資料原樣保留', () => {
    const presetId = 'preset-a';
    const state: PersistedState = {
      version: SCHEMA_VERSION,
      energy: { energy: 6, isSecond: true, drawUsedThisTurn: true },
      tokenPresets: [{ id: presetId, name: '對戰 A', tokens: [{ id: 'a', name: '愚者', count: 2 }] }],
      activeTokenPresetId: presetId,
      settings: defaultAppSettings(),
    };
    expect(sanitizePersisted(state)).toEqual(state);
  });

  test('v1 存檔會升級並補預設設定', () => {
    const sanitized = sanitizePersisted({
      version: 1,
      energy: { energy: 3, isSecond: false, drawUsedThisTurn: false },
      tokens: [],
    });
    expect(sanitized.version).toBe(SCHEMA_VERSION);
    expect(sanitized.settings).toEqual(defaultAppSettings());
    expect(sanitized.energy.energy).toBe(3);
    expect(sanitized.tokenPresets).toHaveLength(1);
    expect(sanitized.tokenPresets[0].name).toBe(defaultPresetDisplayName());
  });

  test('v2 舊 tokens 會併入預設組', () => {
    const sanitized = sanitizePersisted({
      version: 2,
      energy: { energy: 0, isSecond: false, drawUsedThisTurn: false },
      tokens: [{ id: 'ok', name: '死神', count: 3 }],
      settings: defaultAppSettings(),
    });
    expect(sanitized.version).toBe(SCHEMA_VERSION);
    expect(sanitized.tokenPresets).toHaveLength(1);
    expect(sanitized.tokenPresets[0].tokens).toEqual([{ id: 'ok', name: '死神', count: 3 }]);
  });

  test('能量超出範圍會被 clamp', () => {
    const base = defaultPersistedState();
    const state = {
      ...base,
      energy: { energy: 99, isSecond: false, drawUsedThisTurn: false },
    };
    const sanitized = sanitizePersisted(state);
    expect(sanitized.energy.energy).toBe(MAX_ENERGY);

    const negative = sanitizePersisted({
      ...base,
      energy: { energy: -4, isSecond: false, drawUsedThisTurn: false },
    });
    expect(negative.energy.energy).toBe(0);
  });

  test('舊存檔嘅回合欄位會被捨棄', () => {
    const base = defaultPersistedState();
    const sanitized = sanitizePersisted({
      ...base,
      energy: { energy: 4, turn: 5, isSecond: false, drawUsedThisTurn: true },
    });
    expect(sanitized.energy).toEqual({
      energy: 4,
      isSecond: false,
      drawUsedThisTurn: true,
    });
  });

  test('後攻狀態保留（isSecond = true → 開局 3 能量個案）', () => {
    const base = defaultPersistedState();
    const sanitized = sanitizePersisted({
      ...base,
      energy: { energy: SECOND_PLAYER_BONUS, isSecond: true, drawUsedThisTurn: false },
    });
    expect(sanitized.energy.isSecond).toBe(true);
    expect(sanitized.energy.energy).toBe(SECOND_PLAYER_BONUS);
  });

  test('損壞嘅 token 條目會被剔除', () => {
    const base = defaultPersistedState();
    const presetId = base.tokenPresets[0].id;
    const sanitized = sanitizePersisted({
      ...base,
      tokenPresets: [
        {
          id: presetId,
          name: defaultPresetDisplayName(),
          tokens: [
            { id: 'ok', name: '死神', count: 3 },
            { id: '', name: '無 id', count: 1 },
            { name: '冇 id 欄位', count: 1 },
            { id: 'x', name: '   ', count: 1 },
            'not-an-object',
            null,
          ],
        },
      ],
    });
    expect(sanitized.tokenPresets[0].tokens).toEqual([{ id: 'ok', name: '死神', count: 3 }]);
  });

  test('profile token 圖片會保留', () => {
    const presetId = 'preset-img';
    const imageDataUrl = 'data:image/png;base64,abc';
    const sanitized = sanitizePersisted({
      version: SCHEMA_VERSION,
      energy: { energy: 0, isSecond: false, drawUsedThisTurn: false },
      settings: defaultAppSettings(),
      tokenPresets: [
        {
          id: presetId,
          name: 'Battle',
          tokens: [{ id: 't1', name: 'Fool', count: 2, imageDataUrl }],
        },
      ],
      activeTokenPresetId: presetId,
    });
    expect(sanitized.tokenPresets[0].tokens[0].imageDataUrl).toBe(imageDataUrl);
  });

  test('token 名稱 trim + 截斷；數量 clamp', () => {
    const base = defaultPersistedState();
    const presetId = base.tokenPresets[0].id;
    const sanitized = sanitizePersisted({
      ...base,
      tokenPresets: [
        {
          id: presetId,
          name: defaultPresetDisplayName(),
          tokens: [{ id: 'x', name: `  ${'名'.repeat(50)}  `, count: -7 }],
        },
      ],
    });
    expect(sanitized.tokenPresets[0].tokens[0].name).toHaveLength(40);
    expect(sanitized.tokenPresets[0].tokens[0].count).toBe(0);
  });
});
