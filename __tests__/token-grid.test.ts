import type { Token } from '../src/domain/tokens';
import { buildTokenCards, tokenCardWidthForHeight } from '../src/screens/token-grid';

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

describe('buildTokenCards', () => {
  test('唔編輯：只列出 Token，順序不變', () => {
    expect(buildTokenCards([], false)).toEqual([]);
    expect(buildTokenCards([tok('a')], false)).toEqual([tok('a')]);
    expect(buildTokenCards([tok('a'), tok('b')], false)).toEqual([tok('a'), tok('b')]);
    expect(buildTokenCards([tok('a'), tok('b'), tok('c')], false)).toEqual([
      tok('a'),
      tok('b'),
      tok('c'),
    ]);
  });

  test('編輯：＋ 跟最後一個 Token', () => {
    expect(buildTokenCards([tok('a')], true)).toEqual([tok('a'), 'add']);
    expect(buildTokenCards([tok('a'), tok('b')], true)).toEqual([tok('a'), tok('b'), 'add']);
    expect(buildTokenCards([], true)).toEqual(['add']);
  });
});
