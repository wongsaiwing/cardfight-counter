import type { Token } from '../src/domain/tokens';
import { buildTokenGridRows } from '../src/screens/token-grid';

function tok(id: string): Token {
  return { id, name: id, count: 0 };
}

describe('buildTokenGridRows', () => {
  test('唔編輯：雙欄順序，奇數最後一列右格留空', () => {
    expect(buildTokenGridRows([], false)).toEqual([]);
    expect(buildTokenGridRows([tok('a')], false)).toEqual([[tok('a'), null]]);
    expect(buildTokenGridRows([tok('a'), tok('b')], false)).toEqual([
      [tok('a'), tok('b')],
    ]);
    expect(buildTokenGridRows([tok('a'), tok('b'), tok('c')], false)).toEqual([
      [tok('a'), tok('b')],
      [tok('c'), null],
    ]);
  });

  test('編輯：＋ 跟最後一個 Token；奇數在右、偶數下一列左', () => {
    expect(buildTokenGridRows([tok('a')], true)).toEqual([[tok('a'), 'add']]);
    expect(buildTokenGridRows([tok('a'), tok('b')], true)).toEqual([
      [tok('a'), tok('b')],
      ['add', null],
    ]);
    expect(buildTokenGridRows([tok('a'), tok('b'), tok('c')], true)).toEqual([
      [tok('a'), tok('b')],
      [tok('c'), 'add'],
    ]);
    expect(buildTokenGridRows([], true)).toEqual([['add', null]]);
  });
});
