import {
  MAX_TOKEN_COUNT,
  addToken,
  changeTokenCount,
  clampCount,
  makeId,
  normalizeName,
  removeToken,
  renameToken,
  resetTokenCounts,
  resetTokens,
  setTokenCount,
  setTokenImage,
  type Token,
} from '../src/domain/tokens';

const seed: Token[] = [
  { id: 'a', name: '愚者', count: 0 },
  { id: 'b', name: '死神', count: 5 },
];

describe('addToken', () => {
  test('加入新 token，初始數量為 0，名稱會 trim', () => {
    const tokens = addToken(seed, '  星星  ', 'c');
    expect(tokens).toHaveLength(3);
    expect(tokens[2]).toEqual({ id: 'c', name: '星星', count: 0 });
  });

  test('空名會被忽略', () => {
    expect(addToken(seed, '   ')).toBe(seed);
  });

  test('重複名（不分大小寫）會被忽略', () => {
    expect(addToken(seed, '愚者')).toBe(seed);
    expect(addToken(seed, '死神')).toBe(seed);
  });

  test('allowDuplicate 仍會新增同名 token，數量為 0', () => {
    const tokens = addToken(seed, '愚者', 'c', { allowDuplicate: true });
    expect(tokens).toHaveLength(3);
    expect(tokens[2]).toEqual({ id: 'c', name: '愚者', count: 0 });
  });
});

describe('removeToken', () => {
  test('只移除符合 id 嘅 token', () => {
    const tokens = removeToken(seed, 'a');
    expect(tokens).toHaveLength(1);
    expect(tokens[0].id).toBe('b');
  });

  test('唔存在嘅 id 係 no-op', () => {
    expect(removeToken(seed, 'missing')).toEqual(seed);
  });
});

describe('renameToken', () => {
  test('改名並 trim', () => {
    const tokens = renameToken(seed, 'a', ' 世界 ');
    expect(tokens[0].name).toBe('世界');
  });

  test('空名會被忽略', () => {
    expect(renameToken(seed, 'a', '  ')).toBe(seed);
  });

  test('撞其他 token 名會被忽略', () => {
    expect(renameToken(seed, 'a', '死神')).toBe(seed);
  });

  test('改成自己原名係允許嘅', () => {
    const tokens = renameToken(seed, 'a', '愚者');
    expect(tokens[0].name).toBe('愚者');
  });
});

describe('changeTokenCount / setTokenCount', () => {
  test('增減正常運作', () => {
    const up = changeTokenCount(seed, 'a', 3);
    expect(up[0].count).toBe(3);
    const down = changeTokenCount(seed, 'b', -2);
    expect(down[1].count).toBe(3);
  });

  test('數量下限為 0', () => {
    const tokens = changeTokenCount(seed, 'a', -10);
    expect(tokens[0].count).toBe(0);
  });

  test('數量上限為 999', () => {
    const tokens = changeTokenCount(seed, 'a', MAX_TOKEN_COUNT + 50);
    expect(tokens[0].count).toBe(MAX_TOKEN_COUNT);
  });

  test('delta 小數會截斷；NaN 係 no-op', () => {
    expect(changeTokenCount(seed, 'a', 2.9)[0].count).toBe(2);
    expect(changeTokenCount(seed, 'a', Number.NaN)).toBe(seed);
  });

  test('setTokenCount 直接設定並 clamp', () => {
    expect(setTokenCount(seed, 'b', -4)[1].count).toBe(0);
    expect(setTokenCount(seed, 'b', 2000)[1].count).toBe(MAX_TOKEN_COUNT);
    expect(setTokenCount(seed, 'b', Number.NaN)).toBe(seed);
  });
});

describe('resetTokens', () => {
  test('清空所有 token', () => {
    expect(resetTokens()).toEqual([]);
  });
});

describe('setTokenImage', () => {
  test('stores a valid data URL on the token', () => {
    const dataUrl = 'data:image/png;base64,abc';
    const next = setTokenImage(seed, 'a', dataUrl);
    expect(next[0].imageDataUrl).toBe(dataUrl);
    expect(next[1].imageDataUrl).toBeUndefined();
  });

  test('clears image when null', () => {
    const withImg = setTokenImage(seed, 'a', 'data:image/png;base64,abc');
    const cleared = setTokenImage(withImg, 'a', null);
    expect(cleared[0].imageDataUrl).toBeUndefined();
  });

  test('rejects invalid data URLs', () => {
    expect(setTokenImage(seed, 'a', 'http://x')).toBe(seed);
    expect(setTokenImage(seed, 'a', 'data:text/plain;base64,abc')).toBe(seed);
  });

  test('rejects data URLs over byte or char caps', () => {
    const overChars = `data:image/jpeg;base64,${'A'.repeat(700_001)}`;
    expect(setTokenImage(seed, 'a', overChars)).toBe(seed);
    const overBytes = `data:image/jpeg;base64,${'A'.repeat(699_200)}`;
    expect(overBytes.length).toBeLessThanOrEqual(700_000);
    expect(setTokenImage(seed, 'a', overBytes)).toBe(seed);
  });
});

describe('resetTokenCounts', () => {
  test('保留名稱，數量全歸零', () => {
    expect(resetTokenCounts(seed)).toEqual([
      { id: 'a', name: '愚者', count: 0 },
      { id: 'b', name: '死神', count: 0 },
    ]);
  });

  test('已全部為 0 則 no-op', () => {
    const zeroed = seed.map((t) => ({ ...t, count: 0 }));
    expect(resetTokenCounts(zeroed)).toBe(zeroed);
  });
});

describe('makeId / normalizeName / clampCount', () => {
  test('makeId 產生嘅 id 唔會重複（100 次）', () => {
    const ids = new Set(Array.from({ length: 100 }, () => makeId()));
    expect(ids.size).toBe(100);
  });

  test('normalizeName trim 並截斷至 40 字', () => {
    expect(normalizeName('  a b  ')).toBe('a b');
    expect(normalizeName('x'.repeat(50))).toHaveLength(40);
  });

  test('clampCount 限制喺 [0, 999] 並截斷小數', () => {
    expect(clampCount(-1)).toBe(0);
    expect(clampCount(3.8)).toBe(3);
    expect(clampCount(1000)).toBe(MAX_TOKEN_COUNT);
  });
});
