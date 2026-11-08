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

interface UiScaleContextValue {
  scale: number;
  /** 依目前畫面縮放設計稿上的數值（pt）。 */
  s: (value: number) => number;
}

const defaultValue: UiScaleContextValue = {
  scale: 1,
  s: (value) => value,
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
      s: (n: number) => Math.max(1, Math.round(n * scale)),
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
