/**
 * Cardfight!! Vanguard DivineZ「Energy Generator」能量計規則（純邏輯、無副作用）。
 *
 * 規則根據：
 * - 上限 10 點能量（Speed：最多持有 10 能量）
 * - 後攻：第一次 Ride 時 Crest 進入 Crest Zone，即時 +3
 * - 由第 2 回合起，每回合 Ride Phase 開始時 +3（第 1 回合冇呢個加成）
 * - 支付 7 能量抽 1 張牌（每回合一次）
 */

export const MAX_ENERGY = 10;
export const RIDE_PHASE_GAIN = 3;
export const SECOND_PLAYER_BONUS = 3;
export const CREST_DRAW_COST = 7;
export const FIRST_TURN = 1;

export interface EnergyState {
  /** 目前能量（0–MAX_ENERGY） */
  energy: number;
  /** 目前回合數（由 1 開始） */
  turn: number;
  /** 是否後攻（後攻開局 +3，於第一次 Ride 時獲得） */
  isSecond: boolean;
  /** 今回合是否已使用 Crest 嘅抽牌效果（每回合一次） */
  drawUsedThisTurn: boolean;
}

export type EnergyAction =
  | { type: 'start-turn' }
  | { type: 'charge'; amount: number }
  | { type: 'blast'; amount: number }
  | { type: 'crest-draw' }
  | { type: 'reset-match'; goingSecond: boolean };

/** 將數值截斷為整數並限制喺 [0, MAX_ENERGY] 範圍。 */
export function clampEnergy(value: number): number {
  return Math.min(MAX_ENERGY, Math.max(0, Math.trunc(value)));
}

export function initialEnergyState(goingSecond: boolean): EnergyState {
  return {
    energy: goingSecond ? SECOND_PLAYER_BONUS : 0,
    turn: FIRST_TURN,
    isSecond: goingSecond,
    drawUsedThisTurn: false,
  };
}

export function energyReducer(state: EnergyState, action: EnergyAction): EnergyState {
  switch (action.type) {
    case 'start-turn': {
      // 由第 2 回合起，Ride Phase 開始時 +3（第 1 回合冇呢個加成）。
      const turn = state.turn + 1;
      const gain = turn >= 2 ? RIDE_PHASE_GAIN : 0;
      return {
        ...state,
        turn,
        energy: clampEnergy(state.energy + gain),
        drawUsedThisTurn: false,
      };
    }
    case 'charge': {
      if (!Number.isFinite(action.amount) || action.amount <= 0) {
        return state;
      }
      return { ...state, energy: clampEnergy(state.energy + Math.trunc(action.amount)) };
    }
    case 'blast': {
      if (!Number.isFinite(action.amount) || action.amount <= 0) {
        return state;
      }
      return { ...state, energy: clampEnergy(state.energy - Math.trunc(action.amount)) };
    }
    case 'crest-draw': {
      if (state.drawUsedThisTurn || state.energy < CREST_DRAW_COST) {
        return state;
      }
      return {
        ...state,
        energy: state.energy - CREST_DRAW_COST,
        drawUsedThisTurn: true,
      };
    }
    case 'reset-match':
      return initialEnergyState(action.goingSecond);
    default:
      return state;
  }
}
