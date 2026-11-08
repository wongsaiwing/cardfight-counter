import type { Token } from '../domain/tokens';

export type GridCell = Token | 'add' | null;

/** 左→右、上→下填滿；每列固定兩格，第二格可為空。編輯時 ＋ 緊接最後一個 Token。 */
export function buildTokenGridRows(tokens: Token[], editMode: boolean): [GridCell, GridCell][] {
  const sequence: GridCell[] = [...tokens];
  if (editMode) {
    sequence.push('add');
  }
  if (sequence.length === 0) {
    return [];
  }
  const rows: [GridCell, GridCell][] = [];
  for (let i = 0; i < sequence.length; i += 2) {
    rows.push([sequence[i], sequence[i + 1] ?? null]);
  }
  return rows;
}
