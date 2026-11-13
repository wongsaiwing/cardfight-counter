import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useWindowDimensions, View, type LayoutChangeEvent, type ViewStyle } from 'react-native';

import {
  LANDSCAPE_ASPECT_RATIO,
  LANDSCAPE_CSS_HEIGHT,
  LANDSCAPE_CSS_WIDTH,
} from './landscape-aspect';

/** HIG 建議最小點按區（pt）；縮放後唔會細過呢個數。 */
export const MIN_TOUCH_TARGET = 44;

/** iOS Safari 聚焦 input 時唔會縮放嘅最小字級（px）。 */
export const MIN_INPUT_FONT_SIZE = 16;

export function scaleValue(value: number, scale: number): number {
  return Math.max(1, Math.round(value * scale));
}

export function inputFontSize(value: number, scale: number): number {
  return Math.max(MIN_INPUT_FONT_SIZE, scaleValue(value, scale));
}

export function touchTarget(value: number, scale: number): number {
  return Math.max(MIN_TOUCH_TARGET, scaleValue(value, scale));
}

/** 以較長邊為寬，處理橫向 app 仍收到 portrait dimensions 的情況。 */
export function landscapeContentSize(
  width: number,
  height: number,
): { width: number; height: number } {
  if (width >= height) {
    return { width, height };
  }
  return { width: height, height: width };
}

/**
 * 字級／間距比例：實測寬度相對 874×402 CSS 參考（= 2622×1206 @3x）。
 * 版面 flex 鋪滿真實視窗，唔置中設備框、唔 letterbox。
 */
export function computeUiScale(contentWidth: number, contentHeight: number): number {
  const { width, height } = landscapeContentSize(contentWidth, contentHeight);
  if (width <= 0 || height <= 0) {
    return 1;
  }
  const refWidthAtHeight = (height / LANDSCAPE_CSS_HEIGHT) * LANDSCAPE_CSS_WIDTH;
  if (refWidthAtHeight <= 0) {
    return 1;
  }
  return width / refWidthAtHeight;
}

interface UiScaleContextValue {
  scale: number;
  /** 依目前安全區實測尺寸縮放 pt 數值（只影響字級／間距，唔改視窗大小）。 */
  s: (value: number) => number;
  /** 縮放後仍至少 {@link MIN_TOUCH_TARGET} pt，用於按鈕等點按區。 */
  touch: (value: number) => number;
  /** 目前量到嘅安全區內容寬高（pt）。 */
  layout: { width: number; height: number };
  /** TextInput／textarea：縮放後仍至少 {@link MIN_INPUT_FONT_SIZE}px。 */
  input: (value: number) => number;
}

const defaultValue: UiScaleContextValue = {
  scale: 1,
  s: (value) => value,
  touch: (value) => Math.max(MIN_TOUCH_TARGET, value),
  layout: { width: 0, height: 0 },
  input: (value) => Math.max(MIN_INPUT_FONT_SIZE, value),
};

const UiScaleContext = createContext<UiScaleContextValue>(defaultValue);

export function UiScaleProvider({ children }: { children: ReactNode }) {
  const window = useWindowDimensions();
  const [layoutSize, setLayoutSize] = useState<{ width: number; height: number } | null>(null);

  const onLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setLayoutSize({ width, height });
    }
  }, []);

  const fallback = landscapeContentSize(window.width, window.height);
  const size = layoutSize ?? fallback;

  const value = useMemo<UiScaleContextValue>(() => {
    const scale = computeUiScale(size.width, size.height);
    return {
      scale,
      s: (n: number) => scaleValue(n, scale),
      touch: (n: number) => touchTarget(n, scale),
      layout: { width: size.width, height: size.height },
      input: (n: number) => inputFontSize(n, scale),
    };
  }, [size.height, size.width]);

  const hostStyle: ViewStyle = {
    flex: 1,
    alignSelf: 'stretch',
    width: '100%',
    height: '100%',
    minHeight: 0,
    minWidth: 0,
    overflow: 'hidden',
  };

  return (
    <UiScaleContext.Provider value={value}>
      <View style={hostStyle} onLayout={onLayout} collapsable={false}>
        {children}
      </View>
    </UiScaleContext.Provider>
  );
}

export function useUiScale(): UiScaleContextValue {
  return useContext(UiScaleContext);
}

export { LANDSCAPE_ASPECT_RATIO };
