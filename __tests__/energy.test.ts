import {
  CREST_DRAW_COST,
  MAX_ENERGY,
  SECOND_PLAYER_BONUS,
  clampEnergy,
  energyReducer,
  initialEnergyState,
} from '../src/domain/energy';

describe('initialEnergyState', () => {
  test('先攻開局：0 能量', () => {
    const s = initialEnergyState(false);
    expect(s.energy).toBe(0);
    expect(s.isSecond).toBe(false);
    expect(s.drawUsedThisTurn).toBe(false);
  });

  test('後攻開局：+3（第一次 Ride 時獲得）', () => {
    const s = initialEnergyState(true);
    expect(s.energy).toBe(SECOND_PLAYER_BONUS);
    expect(s.isSecond).toBe(true);
  });
});

describe('energyReducer / charge & blast', () => {
  test('charge 唔會超過上限', () => {
    const s = energyReducer(
      energyReducer(initialEnergyState(false), { type: 'charge', amount: 12 }),
      { type: 'charge', amount: 3 },
    );
    expect(s.energy).toBe(MAX_ENERGY);
  });

  test('blast 唔會低過 0', () => {
    const s = energyReducer(initialEnergyState(false), { type: 'blast', amount: 5 });
    expect(s.energy).toBe(0);
  });

  test('小數會被截斷成整數', () => {
    const s = energyReducer(initialEnergyState(false), { type: 'charge', amount: 2.9 });
    expect(s.energy).toBe(2);
  });

  test('非正數、NaN、Infinity 視為無效操作（狀態不變）', () => {
    const base = initialEnergyState(false);
    for (const amount of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(energyReducer(base, { type: 'charge', amount })).toBe(base);
      expect(energyReducer(base, { type: 'blast', amount })).toBe(base);
    }
  });
});

describe('energyReducer / crest-draw', () => {
  test('7 能量可抽牌，扣 7 並標記今回合已用', () => {
    let s = energyReducer(initialEnergyState(false), { type: 'charge', amount: 7 });
    s = energyReducer(s, { type: 'crest-draw' });
    expect(s.energy).toBe(0);
    expect(s.drawUsedThisTurn).toBe(true);
  });

  test('不足 7 能量時 no-op', () => {
    const s = energyReducer(initialEnergyState(false), { type: 'crest-draw' });
    expect(s.energy).toBe(0);
    expect(s.drawUsedThisTurn).toBe(false);
  });

  test('每回合只可抽一次', () => {
    let s = energyReducer(initialEnergyState(false), { type: 'charge', amount: 10 });
    s = energyReducer(s, { type: 'crest-draw' });
    const t = energyReducer(s, { type: 'crest-draw' });
    expect(t.energy).toBe(s.energy);
    expect(t.drawUsedThisTurn).toBe(true);
  });

  test('剛好 7 能量可抽牌', () => {
    let s = energyReducer(initialEnergyState(false), { type: 'charge', amount: CREST_DRAW_COST });
    s = energyReducer(s, { type: 'crest-draw' });
    expect(s.energy).toBe(0);
    expect(s.drawUsedThisTurn).toBe(true);
  });
});

describe('energyReducer / reset-energy', () => {
  test('能量歸零', () => {
    let s = energyReducer(initialEnergyState(false), { type: 'charge', amount: 5 });
    s = energyReducer(s, { type: 'reset-energy' });
    expect(s.energy).toBe(0);
  });

  test('已經係 0 就 no-op', () => {
    const base = initialEnergyState(false);
    expect(energyReducer(base, { type: 'reset-energy' })).toBe(base);
  });
});

describe('energyReducer / reset-match', () => {
  test('重置為先攻開局狀態', () => {
    let s = energyReducer(initialEnergyState(true), { type: 'charge', amount: 5 });
    s = energyReducer(s, { type: 'reset-match', goingSecond: false });
    expect(s).toEqual(initialEnergyState(false));
  });

  test('重置為後攻開局狀態', () => {
    let s = energyReducer(initialEnergyState(false), { type: 'charge', amount: 4 });
    s = energyReducer(s, { type: 'reset-match', goingSecond: true });
    expect(s).toEqual(initialEnergyState(true));
  });
});

describe('clampEnergy', () => {
  test('限制喺 [0, 10] 並截斷小數', () => {
    expect(clampEnergy(-3)).toBe(0);
    expect(clampEnergy(4.7)).toBe(4);
    expect(clampEnergy(10)).toBe(10);
    expect(clampEnergy(99)).toBe(MAX_ENERGY);
  });
});
