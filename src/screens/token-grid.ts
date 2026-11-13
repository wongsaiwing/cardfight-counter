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

/** Bottom strip height: 0.5 / 2.5 of the card (min 28px so labels are not clipped). */
export function tokenCardStripHeight(cardHeight: number): number {
  if (cardHeight <= 0) {
    return 0;
  }
  return Math.max(28, Math.round((cardHeight * 2) / 10));
}

export function tokenCardFaceFontSize(cardHeight: number, designPt: number): number {
  if (cardHeight <= 0) {
    return designPt;
  }
  return Math.max(9, Math.round((cardHeight * designPt) / TOKEN_CARD_HEIGHT));
}

/**
 * Fit a single-line label inside a card region without clipping.
 * Uses scaled design size capped by inner width and strip height.
 */
export function tokenCardFitFontSize(
  innerWidth: number,
  scaledDesignPt: number,
  labelChars: number,
  innerHeight = 0,
): number {
  const widthCap =
    innerWidth > 0 ? Math.floor(innerWidth / (Math.max(labelChars, 1) * 0.52)) : scaledDesignPt;
  const heightCap = innerHeight > 0 ? Math.floor(innerHeight * 0.62) : scaledDesignPt;
  return Math.max(8, Math.min(scaledDesignPt, widthCap, heightCap));
}

export type TokenCardCell = Token | 'add';

/** 左→右單列卡片；末尾永遠有 ＋，唔使開編輯先有。 */
export function buildTokenCards(tokens: Token[]): TokenCardCell[] {
  return [...tokens, 'add'];
}
