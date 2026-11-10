/**
 * 頂欄圖示跟重置掣同一種單色文字。
 * U+FE0E 要求文字形，iPhone 才不會把齒輪和鉛筆畫成彩色 emoji。
 */
export const toolbarGlyph = {
  reset: '\u21BA',
  settings: '\u2699\uFE0E',
  edit: '\u270E\uFE0E',
  done: '\u2713',
} as const;

/** Left-rail tab icons — text presentation, same family as toolbar glyphs. */
export const tabGlyph = {
  energy: '\u26A1\uFE0E',
  tokens: '\u002B',
} as const;
