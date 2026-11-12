import type { Token } from '../domain/tokens';

export type GridCell = Token | 'add' | null;

/** 設計稿 pt：橫向卡片闊度。 */
export const TOKEN_CARD_WIDTH = 59;
/** 設計稿 pt：橫向卡片高度（內部分 2.5 行：名稱區 2 行、加減區 0.5 行）。 */
export const TOKEN_CARD_HEIGHT = 86;

export function tokenCardWidthForHeight(height: number): number {
  if (height <= 0) {
    return 0;
  }
  return Math.max(1, Math.round((height * TOKEN_CARD_WIDTH) / TOKEN_CARD_HEIGHT));
}

export type TokenCardCell = Token | 'add';

/** 左→右單列卡片；編輯時 ＋ 緊接最後一個 Token。 */
export function buildTokenCards(tokens: Token[], editMode: boolean): TokenCardCell[] {
  const cards: TokenCardCell[] = [...tokens];
  if (editMode) {
    cards.push('add');
  }
  return cards;
}
