import type { Token } from '../src/domain/tokens';
import {
  buildTokenCards,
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

describe('tokenCardStripHeight', () => {
  test('底部列至少 28px', () => {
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
