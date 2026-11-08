import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useWindowDimensions, View, type LayoutChangeEvent, type ViewStyle } from 'react-native';

/** 橫向比例基準（pt）；只供縮放字級／間距，唔做固定視窗框。 */
export const DESIGN_WIDTH = 874;
export const DESIGN_HEIGHT = 402;

/** HIG 建議最小點按區（pt）；縮放後唔會細過呢個數。 */
export const MIN_TOUCH_TARGET = 44;

export function scaleValue(value: number, scale: number): number {
  return Math.max(1, Math.round(value * scale));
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
 * 依可用寬度縮放設計稿數值；唔用 min(寬/874, 高/402) 把成頁鎖細喺 402pt 框內。
 */
export function computeUiScale(contentWidth: number, contentHeight: number): number {
  const { width } = landscapeContentSize(contentWidth, contentHeight);
  if (width <= 0) {
    return 1;
  }
  return width / DESIGN_WIDTH;
}

interface UiScaleContextValue {
  scale: number;
  /** 依目前畫面縮放設計稿上的數值（pt）。 */
  s: (value: number) => number;
  /** 縮放後仍至少 {@link MIN_TOUCH_TARGET} pt，用於按鈕等點按區。 */
  touch: (value: number) => number;
}

const defaultValue: UiScaleContextValue = {
  scale: 1,
  s: (value) => value,
  touch: (value) => Math.max(MIN_TOUCH_TARGET, value),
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
      <View style={hostStyle} onLayout={onLayout}>
        {children}
      </View>
    </UiScaleContext.Provider>
  );
}

export function useUiScale(): UiScaleContextValue {
  return useContext(UiScaleContext);
}
