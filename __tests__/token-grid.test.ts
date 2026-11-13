import type { Token } from '../src/domain/tokens';
import {
  buildTokenCards,
  tokenCardFitFontSize,
  tokenCardStripHeight,
  tokenCardWidthForHeight,
} from '../src/screens/token-grid';

function tok(id: string): Token {
  return { id, name: id, count: 0 };
}

describe('tokenCardWidthForHeight', () => {
  test('保持 59:86 比例', () => {
    expect(tokenCardWidthForHeight(86)).toBe(59);
    expect(tokenCardWidthForHeight(172)).toBe(118);
    expect(tokenCardWidthForHeight(0)).toBe(0);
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
