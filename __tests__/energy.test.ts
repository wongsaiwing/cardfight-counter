import {
  CREST_DRAW_COST,
  MAX_ENERGY,
  RIDE_PHASE_GAIN,
  SECOND_PLAYER_BONUS,
  clampEnergy,
  energyReducer,
  initialEnergyState,
  type EnergyState,
} from '../src/domain/energy';

describe('initialEnergyState', () => {
  test('先攻開局：0 能量、第 1 回合', () => {
    const s = initialEnergyState(false);
    expect(s.energy).toBe(0);
    expect(s.turn).toBe(1);
    expect(s.isSecond).toBe(false);
    expect(s.drawUsedThisTurn).toBe(false);
  });

  test('後攻開局：+3（第一次 Ride 時獲得）', () => {
    const s = initialEnergyState(true);
    expect(s.energy).toBe(SECOND_PLAYER_BONUS);
    expect(s.isSecond).toBe(true);
  });
});

describe('energyReducer / start-turn', () => {
  test('先攻：第 2 回合開始 +3', () => {
    const s = energyReducer(initialEnergyState(false), { type: 'start-turn' });
    expect(s.turn).toBe(2);
    expect(s.energy).toBe(RIDE_PHASE_GAIN);
  });

  test('後攻：第 1 回合 3 能量，第 2 回合累積到 6', () => {
    const s = energyReducer(initialEnergyState(true), { type: 'start-turn' });
    expect(s.turn).toBe(2);
    expect(s.energy).toBe(SECOND_PLAYER_BONUS + RIDE_PHASE_GAIN);
  });

  test('每次回合開始都會重置「每回合抽牌」限制', () => {
    let s = energyReducer(initialEnergyState(false), { type: 'start-turn' }); // 3 能量
    s = energyReducer(s, { type: 'charge', amount: 4 }); // 7 能量
    s = energyReducer(s, { type: 'crest-draw' }); // 抽牌，能量歸 0
    expect(s.drawUsedThisTurn).toBe(true);

    const t = energyReducer(s, { type: 'start-turn' });
    expect(t.drawUsedThisTurn).toBe(false);
  });

  test('回合加成亦受 10 點上限約束', () => {
    let s: EnergyState = { ...initialEnergyState(false), energy: 8 };
    s = energyReducer(s, { type: 'start-turn' });
    expect(s.energy).toBe(MAX_ENERGY);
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

describe('energyReducer / reset-match', () => {
  test('重置為先攻開局狀態', () => {
    let s = energyReducer(initialEnergyState(true), { type: 'charge', amount: 5 });
    s = energyReducer(s, { type: 'reset-match', goingSecond: false });
    expect(s).toEqual(initialEnergyState(false));
  });

  test('重置為後攻開局狀態', () => {
    let s = energyReducer(initialEnergyState(false), { type: 'start-turn' });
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
