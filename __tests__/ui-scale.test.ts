import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../src/layout/ui-scale';

describe('ui scale design baseline', () => {
  test('橫向比例同 2556/1179 一致', () => {
    const aspect = 2556 / 1179;
    expect(DESIGN_WIDTH / DESIGN_HEIGHT).toBeCloseTo(aspect, 1);
  });
});
