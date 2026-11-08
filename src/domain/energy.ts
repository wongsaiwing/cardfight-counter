/**
 * Cardfight!! Vanguard DivineZ「Energy Generator」能量計規則（純邏輯、無副作用）。
 *
 * 規則根據：
 * - 上限 10 點能量（Speed：最多持有 10 能量）
 * - 後攻：第一次 Ride 時 Crest 進入 Crest Zone，即時 +3
 * - 支付 7 能量抽 1 張牌（每回合一次）
 *
 * 每回合 Ride Phase 的 +3 由玩家手動 charge／blast，這裡不追蹤回合數。
 */

export const MAX_ENERGY = 10;
export const SECOND_PLAYER_BONUS = 3;
export const CREST_DRAW_COST = 7;

export interface EnergyState {
  /** 目前能量（0–MAX_ENERGY） */
  energy: number;
  /** 是否後攻（後攻開局 +3，於第一次 Ride 時獲得） */
  isSecond: boolean;
  /** 今回合是否已使用 Crest 嘅抽牌效果（每回合一次） */
  drawUsedThisTurn: boolean;
}

export type EnergyAction =
  | { type: 'charge'; amount: number }
  | { type: 'blast'; amount: number }
  | { type: 'crest-draw' }
  | { type: 'reset-energy' }
  | { type: 'reset-match'; goingSecond: boolean };

/** 將數值截斷為整數並限制喺 [0, maxEnergy] 範圍。 */
export function clampEnergy(value: number, maxEnergy: number = MAX_ENERGY): number {
  const max = Number.isFinite(maxEnergy) ? Math.trunc(maxEnergy) : MAX_ENERGY;
  return Math.min(max, Math.max(0, Math.trunc(value)));
}

export function initialEnergyState(goingSecond: boolean): EnergyState {
  return {
    energy: goingSecond ? SECOND_PLAYER_BONUS : 0,
    isSecond: goingSecond,
    drawUsedThisTurn: false,
  };
}

export function energyReducer(
  state: EnergyState,
  action: EnergyAction,
  maxEnergy: number = MAX_ENERGY,
): EnergyState {
  switch (action.type) {
    case 'charge': {
      if (!Number.isFinite(action.amount) || action.amount <= 0) {
        return state;
      }
      return {
        ...state,
        energy: clampEnergy(state.energy + Math.trunc(action.amount), maxEnergy),
      };
    }
    case 'blast': {
      if (!Number.isFinite(action.amount) || action.amount <= 0) {
        return state;
      }
      return {
        ...state,
        energy: clampEnergy(state.energy - Math.trunc(action.amount), maxEnergy),
      };
    }
    case 'crest-draw': {
      if (state.drawUsedThisTurn || state.energy < CREST_DRAW_COST) {
        return state;
      }
      return {
        ...state,
        energy: clampEnergy(state.energy - CREST_DRAW_COST, maxEnergy),
        drawUsedThisTurn: true,
      };
    }
    case 'reset-energy':
      return state.energy === 0 ? state : { ...state, energy: 0 };
    case 'reset-match':
      return initialEnergyState(action.goingSecond);
    default:
      return state;
  }
}
