import {
  LANDSCAPE_CSS_HEIGHT,
  LANDSCAPE_CSS_WIDTH,
  LANDSCAPE_PHYSICAL_HEIGHT,
  LANDSCAPE_PHYSICAL_WIDTH,
} from '../src/layout/landscape-aspect';
import {
  LANDSCAPE_ASPECT_RATIO,
  MIN_INPUT_FONT_SIZE,
  MIN_TOUCH_TARGET,
  computeUiScale,
  inputFontSize,
  landscapeContentSize,
  scaleValue,
  touchTarget,
} from '../src/layout/ui-scale';

describe('ui scale', () => {
  test('橫向比例常數同 874/402（CSS）一致', () => {
    expect(LANDSCAPE_CSS_WIDTH).toBe(874);
    expect(LANDSCAPE_CSS_HEIGHT).toBe(402);
    expect(LANDSCAPE_ASPECT_RATIO).toBeCloseTo(874 / 402, 5);
    expect(LANDSCAPE_PHYSICAL_WIDTH / LANDSCAPE_PHYSICAL_HEIGHT).toBeCloseTo(
      LANDSCAPE_ASPECT_RATIO,
      5,
    );
    expect(LANDSCAPE_PHYSICAL_WIDTH / 3).toBe(LANDSCAPE_CSS_WIDTH);
    expect(LANDSCAPE_PHYSICAL_HEIGHT / 3).toBe(LANDSCAPE_CSS_HEIGHT);
  });

  test('874×402 CSS 參考視窗比例為 1', () => {
    expect(computeUiScale(LANDSCAPE_CSS_WIDTH, LANDSCAPE_CSS_HEIGHT)).toBeCloseTo(1, 5);
  });

  test('輸入框字級唔會細過 16px', () => {
    expect(inputFontSize(14, 1)).toBe(MIN_INPUT_FONT_SIZE);
    expect(inputFontSize(16, 0.8)).toBe(MIN_INPUT_FONT_SIZE);
    expect(inputFontSize(18, 1)).toBe(18);
  });

  test('縮放細過 1 時點按區唔細過 44 pt', () => {
    expect(scaleValue(48, 0.8)).toBe(38);
    expect(touchTarget(48, 0.8)).toBe(MIN_TOUCH_TARGET);
    expect(touchTarget(52, 1)).toBe(52);
  });

  test('landscapeContentSize 會把短邊當高', () => {
    expect(landscapeContentSize(400, 900)).toEqual({ width: 900, height: 400 });
    expect(landscapeContentSize(900, 400)).toEqual({ width: 900, height: 400 });
  });

  test('computeUiScale 依實測寬同高度×比例，唔用固定設計框', () => {
    const height = 400;
    const fullWidth = height * LANDSCAPE_ASPECT_RATIO;
    expect(computeUiScale(fullWidth, height)).toBeCloseTo(1, 5);
    expect(computeUiScale(height, fullWidth)).toBeCloseTo(1, 5);

    const narrowWidth = fullWidth * 0.85;
    expect(computeUiScale(narrowWidth, height)).toBeCloseTo(0.85, 2);
  });
});
