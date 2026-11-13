import type { Token } from '../domain/tokens';

export type GridCell = Token | 'add' | null;

/**
 * Old full-row design size (pt). The +/− strip is still the bottom slice of this
 * row height. Type scale still uses the row height. The face is no longer this box.
 */
export const TOKEN_CARD_WIDTH = 59;
export const TOKEN_CARD_HEIGHT = 86;

/** Card face (picture) is a standard portrait Vanguard card: 350:510 = 35:51. */
export const TOKEN_CARD_FACE_WIDTH = 35;
export const TOKEN_CARD_FACE_HEIGHT = 51;

/**
 * Full-slot width/height when the strip is 20% of the row (phone sizes above the 28px floor).
 * The face itself is 35:51; the slot is taller by that strip.
 */
export const TOKEN_CARD_SLOT_ASPECT =
  (TOKEN_CARD_FACE_WIDTH / TOKEN_CARD_FACE_HEIGHT) * 0.8;

/** Height of the picture face: row height minus the unchanged bottom strip. */
export function tokenCardFaceHeight(cardHeight: number): number {
  if (cardHeight <= 0) {
    return 0;
  }
  return Math.max(0, cardHeight - tokenCardStripHeight(cardHeight));
}

/** Slot width so the face above the strip is 35:51. */
export function tokenCardWidthForHeight(height: number): number {
  const faceHeight = tokenCardFaceHeight(height);
  if (faceHeight <= 0) {
    return 0;
  }
  return Math.max(1, Math.round((faceHeight * TOKEN_CARD_FACE_WIDTH) / TOKEN_CARD_FACE_HEIGHT));
}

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

export type TokenCardCell = Token | 'add';

/** 左→右單列卡片；末尾永遠有 ＋，唔使開編輯先有。 */
export function buildTokenCards(tokens: Token[]): TokenCardCell[] {
  return [...tokens, 'add'];
}
