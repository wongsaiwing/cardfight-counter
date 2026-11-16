import type { Token } from '../src/domain/tokens';
import {
  buildTokenCards,
  TOKEN_CARD_FACE_HEIGHT,
  TOKEN_CARD_FACE_WIDTH,
  TOKEN_CARD_HEIGHT,
  TOKEN_CARD_WIDTH,
  layoutTokenCardColumn,
  tokenCardFaceHeight,
  tokenCardFitFontSize,
  tokenNameFieldFontSize,
  tokenCardInnerFaceHeight,
  tokenCardStripHeight,
  tokenCardWidthForHeight,
} from '../src/screens/token-grid';

function tok(id: string): Token {
  return { id, name: id, count: 0 };
}

describe('token card face ratio', () => {
  test('35:51 matches the old 59:86 row width', () => {
    expect(TOKEN_CARD_FACE_WIDTH).toBe(35);
    expect(TOKEN_CARD_FACE_HEIGHT).toBe(51);
    expect(TOKEN_CARD_FACE_WIDTH / TOKEN_CARD_FACE_HEIGHT).toBeCloseTo(350 / 510, 5);
    expect(TOKEN_CARD_WIDTH).toBe(59);
    expect(TOKEN_CARD_HEIGHT).toBe(86);
    expect(tokenCardWidthForHeight(86)).toBe(59);
    expect(tokenCardWidthForHeight(172)).toBe(118);
    expect(tokenCardWidthForHeight(0)).toBe(0);
    expect(tokenCardStripHeight(86)).toBe(28);
    expect(tokenCardStripHeight(318)).toBe(64);
  });

  test('face is 35:51 and the strip sits below it inside the budget', () => {
    for (const budget of [86, 172, 266, 314, 318]) {
      const column = layoutTokenCardColumn(budget);
      expect(column.width / column.faceHeight).toBeCloseTo(35 / 51, 5);
      expect(column.faceHeight + column.stripHeight).toBeLessThanOrEqual(budget + 0.01);
      expect(column.stripHeight).toBe(tokenCardStripHeight(column.faceHeight));
      expect(column.stripHeight).toBeGreaterThanOrEqual(28);
      const again = layoutTokenCardColumn(column.faceHeight + column.stripHeight);
      expect(again.width).toBe(column.width);
      expect(tokenCardFaceHeight(budget)).toBe(column.faceHeight);
    }
    expect(layoutTokenCardColumn(0)).toEqual({ width: 0, faceHeight: 0, stripHeight: 0 });
  });

  test('inner face is exactly 35:51 after the border', () => {
    const frame = 2;
    const height = tokenCardInnerFaceHeight(179, frame);
    expect((179 - frame) / height).toBeCloseTo(35 / 51, 8);
    expect(tokenCardInnerFaceHeight(0, frame)).toBe(0);
  });
});

describe('tokenCardFitFontSize', () => {
  test('caps oversized height-based fonts on narrow cells', () => {
    const tallCardLabel = Math.round((318 * 13) / 86);
    expect(tokenCardFitFontSize(114, tallCardLabel, 6, 28)).toBeLessThanOrEqual(17);
    expect(tokenCardFitFontSize(222, 12, 10, 254)).toBeLessThanOrEqual(12);
  });
});

describe('tokenNameFieldFontSize', () => {
  test('shrinks a 40-character name so it fits the field', () => {
    const size = tokenNameFieldFontSize(120, 16, 40, 48);
    expect(size * 40 * 1.05).toBeLessThanOrEqual(120 + 0.01);
    expect(size).toBeLessThan(16);
  });

  test('keeps a short name at the design size when it fits', () => {
    expect(tokenNameFieldFontSize(140, 16, 5, 80)).toBe(16);
  });
});

describe('tokenCardStripHeight', () => {
  test('係卡片高度兩成，最少 28px', () => {
    expect(tokenCardStripHeight(86)).toBe(28);
    expect(tokenCardStripHeight(318)).toBe(64);
    expect(tokenCardStripHeight(86)).toBeGreaterThanOrEqual(28);
    expect(tokenCardStripHeight(0)).toBe(0);
  });
});

describe('buildTokenCards', () => {
  test('列出 Token 同尾部 ＋', () => {
    expect(buildTokenCards([])).toEqual(['add']);
    expect(buildTokenCards([tok('a')])).toEqual([tok('a'), 'add']);
    expect(buildTokenCards([tok('a'), tok('b'), tok('c')])).toEqual([
      tok('a'),
      tok('b'),
      tok('c'),
      'add',
    ]);
  });
});
