import type { Token } from '../src/domain/tokens';
import {
  buildTokenCards,
  TOKEN_CARD_FACE_HEIGHT,
  TOKEN_CARD_FACE_WIDTH,
  TOKEN_CARD_HEIGHT,
  TOKEN_CARD_WIDTH,
  tokenCardFaceHeight,
  tokenCardFitFontSize,
  tokenCardStripHeight,
  tokenCardWidthForHeight,
} from '../src/screens/token-grid';

function tok(id: string): Token {
  return { id, name: id, count: 0 };
}

describe('token card face ratio', () => {
  test('face is 35:51 and the strip stays the bottom of the old row', () => {
    expect(TOKEN_CARD_FACE_WIDTH).toBe(35);
    expect(TOKEN_CARD_FACE_HEIGHT).toBe(51);
    expect(TOKEN_CARD_FACE_WIDTH / TOKEN_CARD_FACE_HEIGHT).toBeCloseTo(350 / 510, 5);
    expect(TOKEN_CARD_WIDTH).toBe(59);
    expect(TOKEN_CARD_HEIGHT).toBe(86);

    for (const height of [86, 172, 318]) {
      const strip = tokenCardStripHeight(height);
      const face = tokenCardFaceHeight(height);
      expect(face).toBe(height - strip);
      expect(tokenCardWidthForHeight(height)).toBe(
        Math.max(1, Math.round((face * 35) / 51)),
      );
      expect(tokenCardWidthForHeight(height) / face).toBeCloseTo(35 / 51, 2);
    }

    expect(tokenCardStripHeight(86)).toBe(28);
    expect(tokenCardStripHeight(318)).toBe(64);
    expect(tokenCardWidthForHeight(0)).toBe(0);
    expect(tokenCardFaceHeight(0)).toBe(0);
  });
});

describe('tokenCardFitFontSize', () => {
  test('caps oversized height-based fonts on narrow cells', () => {
    const tallCardLabel = Math.round((318 * 13) / 86);
    expect(tokenCardFitFontSize(114, tallCardLabel, 6, 28)).toBeLessThanOrEqual(17);
    expect(tokenCardFitFontSize(222, 12, 10, 254)).toBeLessThanOrEqual(12);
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
