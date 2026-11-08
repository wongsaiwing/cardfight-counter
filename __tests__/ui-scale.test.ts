import {
  DESIGN_HEIGHT,
  DESIGN_WIDTH,
  MIN_TOUCH_TARGET,
  computeUiScale,
  landscapeContentSize,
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

  test('landscapeContentSize 會把短邊當高', () => {
    expect(landscapeContentSize(402, 874)).toEqual({ width: 874, height: 402 });
    expect(landscapeContentSize(874, 402)).toEqual({ width: 874, height: 402 });
  });

  test('computeUiScale 只跟寬度走，唔用高度鎖細成頁', () => {
    expect(computeUiScale(874, 402)).toBeCloseTo(1, 5);
    expect(computeUiScale(402, 874)).toBeCloseTo(1, 5);
    expect(computeUiScale(874, 200)).toBeCloseTo(1, 5);
    const oldMinHeightScale = Math.min(874 / DESIGN_WIDTH, 200 / DESIGN_HEIGHT);
    expect(computeUiScale(874, 200)).toBeGreaterThan(oldMinHeightScale);
  });
});
