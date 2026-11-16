import type { Token } from '../domain/tokens';

export type GridCell = Token | 'add' | null;

/** Old full-row design size (pt). Type scale for the face still uses this height. */
export const TOKEN_CARD_WIDTH = 59;
export const TOKEN_CARD_HEIGHT = 86;

/** Card face (picture) is a standard portrait Vanguard card: 350:510 = 35:51. */
export const TOKEN_CARD_FACE_WIDTH = 35;
export const TOKEN_CARD_FACE_HEIGHT = 51;

/** Width of a 35:51 row. At the old design heights this matches 59:86. */
export function tokenCardWidthForHeight(height: number): number {
  if (height <= 0) {
    return 0;
  }
  return Math.max(1, Math.round((height * TOKEN_CARD_FACE_WIDTH) / TOKEN_CARD_FACE_HEIGHT));
}

export type TokenCardColumn = {
  width: number;
  faceHeight: number;
  stripHeight: number;
};

/**
 * Widest 35:51 face that fits in `budgetHeight` with the +/− strip under it.
 * The strip is the bottom slice of that face and does not cover the picture.
 */
export function layoutTokenCardColumn(budgetHeight: number): TokenCardColumn {
  if (budgetHeight <= 0) {
    return { width: 0, faceHeight: 0, stripHeight: 0 };
  }
  let width = tokenCardWidthForHeight(budgetHeight);
  while (width > 0) {
    const faceHeight = (width * TOKEN_CARD_FACE_HEIGHT) / TOKEN_CARD_FACE_WIDTH;
    const stripHeight = tokenCardStripHeight(faceHeight);
    if (faceHeight + stripHeight <= budgetHeight + 0.01) {
      return { width, faceHeight, stripHeight };
    }
    width -= 1;
  }
  return { width: 0, faceHeight: 0, stripHeight: 0 };
}

/** Picture-face height for a column budget (35:51, strip below). */
export function tokenCardFaceHeight(cardHeight: number): number {
  return layoutTokenCardColumn(cardHeight).faceHeight;
}

/**
 * Face height inside a slot of `slotWidth`, after the left/right border.
 * The inner box is exactly 35:51 so a standard card fills it.
 */
export function tokenCardInnerFaceHeight(slotWidth: number, frame: number): number {
  const faceWidth = slotWidth - frame;
  if (faceWidth <= 0) {
    return 0;
  }
  return (faceWidth * TOKEN_CARD_FACE_HEIGHT) / TOKEN_CARD_FACE_WIDTH;
}

const TOKEN_CARD_COLUMN_NOMINAL = layoutTokenCardColumn(300);

/** Slot width/height for a 35:51 face with the strip underneath. */
export const TOKEN_CARD_SLOT_ASPECT =
  TOKEN_CARD_COLUMN_NOMINAL.width /
  (TOKEN_CARD_COLUMN_NOMINAL.faceHeight + TOKEN_CARD_COLUMN_NOMINAL.stripHeight);

/** Bottom +/− strip: still the last 0.5/2.5 of the full row height (min 28px). */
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

/**
 * Rename-field size that keeps the whole string inside the box.
 * May go below 8px so a 40-character name is not clipped.
 */
export function tokenNameFieldFontSize(
  innerWidth: number,
  designPt: number,
  labelChars: number,
  innerHeight = 0,
): number {
  const chars = Math.max(labelChars, 1);
  const fitted = tokenCardFitFontSize(innerWidth, designPt, chars, innerHeight);
  if (innerWidth <= 0) {
    return fitted;
  }
  // Wide glyphs (M, W) at weight 600 are about 1em. Size from that so a
  // 40-character name stays inside the field instead of clipping.
  const em = 1.05;
  if (fitted * chars * em <= innerWidth) {
    return fitted;
  }
  return Math.max(1, innerWidth / (chars * em));
}

export type TokenCardCell = Token | 'add';

/** 左→右單列卡片；末尾永遠有 ＋，唔使開編輯先有。 */
export function buildTokenCards(tokens: Token[]): TokenCardCell[] {
  return [...tokens, 'add'];
}
