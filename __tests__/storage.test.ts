import { MAX_ENERGY, SECOND_PLAYER_BONUS } from '../src/domain/energy';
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
  test('預設為先攻、0 能量、冇 token、預設設定', () => {
    expect(defaultPersistedState()).toEqual({
      version: SCHEMA_VERSION,
      energy: { energy: 0, isSecond: false, drawUsedThisTurn: false },
      tokens: [],
      settings: defaultAppSettings(),
    });
  });
});

describe('sanitizePersisted', () => {
  test('null / 非物件 / 字串 → 回退預設', () => {
    for (const bad of [null, undefined, 42, 'json', []]) {
      expect(sanitizePersisted(bad)).toEqual(defaultPersistedState());
    }
  });

  test('版本唔啱 → 回退預設', () => {
    expect(sanitizePersisted({ version: 999, energy: {}, tokens: [] })).toEqual(
      defaultPersistedState(),
    );
  });

  test('合法資料原樣保留', () => {
    const state: PersistedState = {
      version: SCHEMA_VERSION,
      energy: { energy: 6, isSecond: true, drawUsedThisTurn: true },
      tokens: [{ id: 'a', name: '愚者', count: 2 }],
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
  });

  test('能量超出範圍會被 clamp', () => {
    const state = {
      version: SCHEMA_VERSION,
      energy: { energy: 99, isSecond: false, drawUsedThisTurn: false },
      tokens: [],
    };
    const sanitized = sanitizePersisted(state);
    expect(sanitized.energy.energy).toBe(MAX_ENERGY);

    const negative = sanitizePersisted({
      version: SCHEMA_VERSION,
      energy: { energy: -4, isSecond: false, drawUsedThisTurn: false },
      tokens: [],
    });
    expect(negative.energy.energy).toBe(0);
  });

  test('舊存檔嘅回合欄位會被捨棄', () => {
    const sanitized = sanitizePersisted({
      version: SCHEMA_VERSION,
      energy: { energy: 4, turn: 5, isSecond: false, drawUsedThisTurn: true },
      tokens: [],
    });
    expect(sanitized.energy).toEqual({
      energy: 4,
      isSecond: false,
      drawUsedThisTurn: true,
    });
  });

  test('後攻狀態保留（isSecond = true → 開局 3 能量個案）', () => {
    const sanitized = sanitizePersisted({
      version: SCHEMA_VERSION,
      energy: { energy: SECOND_PLAYER_BONUS, isSecond: true, drawUsedThisTurn: false },
      tokens: [],
    });
    expect(sanitized.energy.isSecond).toBe(true);
    expect(sanitized.energy.energy).toBe(SECOND_PLAYER_BONUS);
  });

  test('損壞嘅 token 條目會被剔除', () => {
    const sanitized = sanitizePersisted({
      version: SCHEMA_VERSION,
      energy: { energy: 0, isSecond: false, drawUsedThisTurn: false },
      tokens: [
        { id: 'ok', name: '死神', count: 3 },
        { id: '', name: '無 id', count: 1 },
        { name: '冇 id 欄位', count: 1 },
        { id: 'x', name: '   ', count: 1 },
        'not-an-object',
        null,
      ],
    });
    expect(sanitized.tokens).toEqual([{ id: 'ok', name: '死神', count: 3 }]);
  });

  test('token 名稱 trim + 截斷；數量 clamp', () => {
    const sanitized = sanitizePersisted({
      version: SCHEMA_VERSION,
      energy: { energy: 0, isSecond: false, drawUsedThisTurn: false },
      tokens: [{ id: 'x', name: `  ${'名'.repeat(50)}  `, count: -7 }],
    });
    expect(sanitized.tokens[0].name).toHaveLength(40);
    expect(sanitized.tokens[0].count).toBe(0);
  });
});
