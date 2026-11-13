import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { View, type LayoutChangeEvent, type ViewStyle } from 'react-native';

/** iPhone 17 Pro 橫向邏輯尺寸（比例基準，唔鎖視窗像素）。 */
export const DESIGN_WIDTH = 874;
export const DESIGN_HEIGHT = 402;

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

interface UiScaleContextValue {
  scale: number;
  /** 依目前畫面縮放設計稿上的數值（pt）。 */
  s: (value: number) => number;
  /** 縮放後仍至少 {@link MIN_TOUCH_TARGET} pt，用於按鈕等點按區。 */
  touch: (value: number) => number;
  /** TextInput／textarea：縮放後仍至少 {@link MIN_INPUT_FONT_SIZE}px。 */
  input: (value: number) => number;
}

const defaultValue: UiScaleContextValue = {
  scale: 1,
  s: (value) => value,
  touch: (value) => Math.max(MIN_TOUCH_TARGET, value),
  input: (value) => Math.max(MIN_INPUT_FONT_SIZE, value),
};

const UiScaleContext = createContext<UiScaleContextValue>(defaultValue);

export function UiScaleProvider({ children }: { children: ReactNode }) {
  const [size, setSize] = useState({ width: DESIGN_WIDTH, height: DESIGN_HEIGHT });

  const onLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setSize({ width, height });
    }
  }, []);

  const value = useMemo<UiScaleContextValue>(() => {
    const scale = Math.min(size.width / DESIGN_WIDTH, size.height / DESIGN_HEIGHT);
    return {
      scale,
      s: (n: number) => scaleValue(n, scale),
      touch: (n: number) => touchTarget(n, scale),
      input: (n: number) => inputFontSize(n, scale),
    };
  }, [size.height, size.width]);

  const hostStyle: ViewStyle = { flex: 1, minHeight: 0, minWidth: 0, overflow: 'hidden' };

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
