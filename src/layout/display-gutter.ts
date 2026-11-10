import { useContext, useMemo } from 'react';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

import { useUiScale } from './ui-scale';

const ZERO_INSETS = { top: 0, right: 0, bottom: 0, left: 0 };

/** Symmetric inset from display rounded corners (pt, scaled at use site). */
export const DISPLAY_CORNER_GUTTER_PT = 16;

export type DisplayGutter = {
  /** Same value on left and right — avoids shifting or clipping one edge on web. */
  horizontal: number;
  top: number;
};

export function useDisplayGutter(): DisplayGutter {
  const insets = useContext(SafeAreaInsetsContext) ?? ZERO_INSETS;
  const { s } = useUiScale();
  const edge = s(DISPLAY_CORNER_GUTTER_PT);

  return useMemo(
    () => ({
      horizontal: edge,
      top: edge + insets.top,
    }),
    [edge, insets.top],
  );
}
