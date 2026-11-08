import { MAX_ENERGY, SECOND_PLAYER_BONUS } from '../src/domain/energy';
import {
  SCHEMA_VERSION,
  defaultPersistedState,
  sanitizePersisted,
  type PersistedState,
} from '../src/state/storage';

describe('defaultPersistedState', () => {
  test('預設為先攻、0 能量、冇 token', () => {
    expect(defaultPersistedState()).toEqual({
      version: SCHEMA_VERSION,
      energy: { energy: 0, turn: 1, isSecond: false, drawUsedThisTurn: false },
      tokens: [],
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
      energy: { energy: 6, turn: 3, isSecond: true, drawUsedThisTurn: true },
      tokens: [{ id: 'a', name: '愚者', count: 2 }],
    };
    expect(sanitizePersisted(state)).toEqual(state);
  });

  test('能量超出範圍會被 clamp', () => {
    const state = {
      version: SCHEMA_VERSION,
      energy: { energy: 99, turn: 1, isSecond: false, drawUsedThisTurn: false },
      tokens: [],
    };
    const sanitized = sanitizePersisted(state);
    expect(sanitized.energy.energy).toBe(MAX_ENERGY);

    const negative = sanitizePersisted({
      version: SCHEMA_VERSION,
      energy: { energy: -4, turn: 1, isSecond: false, drawUsedThisTurn: false },
      tokens: [],
    });
    expect(negative.energy.energy).toBe(0);
  });

  test('回合數至少為 1；非法值回退 1', () => {
    const sanitized = sanitizePersisted({
      version: SCHEMA_VERSION,
      energy: { energy: 0, turn: 0, isSecond: false, drawUsedThisTurn: false },
      tokens: [],
    });
    expect(sanitized.energy.turn).toBe(1);

    const badTurn = sanitizePersisted({
      version: SCHEMA_VERSION,
      energy: { energy: 0, turn: 2.5, isSecond: false, drawUsedThisTurn: false },
      tokens: [],
    });
    expect(badTurn.energy.turn).toBe(1);
  });

  test('後攻狀態保留（isSecond = true → 開局 3 能量個案）', () => {
    const sanitized = sanitizePersisted({
      version: SCHEMA_VERSION,
      energy: { energy: SECOND_PLAYER_BONUS, turn: 1, isSecond: true, drawUsedThisTurn: false },
      tokens: [],
    });
    expect(sanitized.energy.isSecond).toBe(true);
    expect(sanitized.energy.energy).toBe(SECOND_PLAYER_BONUS);
  });

  test('損壞嘅 token 條目會被剔除', () => {
    const sanitized = sanitizePersisted({
      version: SCHEMA_VERSION,
      energy: { energy: 0, turn: 1, isSecond: false, drawUsedThisTurn: false },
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
      energy: { energy: 0, turn: 1, isSecond: false, drawUsedThisTurn: false },
      tokens: [{ id: 'x', name: `  ${'名'.repeat(50)}  `, count: -7 }],
    });
    expect(sanitized.tokens[0].name).toHaveLength(40);
    expect(sanitized.tokens[0].count).toBe(0);
  });
});
