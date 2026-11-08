import {
  DESIGN_HEIGHT,
  DESIGN_WIDTH,
  MIN_TOUCH_TARGET,
  scaleValue,
  touchTarget,
} from '../src/layout/ui-scale';

describe('ui scale design baseline', () => {
  test('橫向比例同 2556/1179 一致', () => {
    const aspect = 2556 / 1179;
    expect(DESIGN_WIDTH / DESIGN_HEIGHT).toBeCloseTo(aspect, 1);
  });

  test('縮放細過 1 時點按區唔細過 44 pt', () => {
    expect(scaleValue(48, 0.8)).toBe(38);
    expect(touchTarget(48, 0.8)).toBe(MIN_TOUCH_TARGET);
    expect(touchTarget(52, 1)).toBe(52);
  });
});
