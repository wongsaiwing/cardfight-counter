import { useContext, useMemo } from 'react';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

import { useUiScale } from './ui-scale';

const ZERO_INSETS = { top: 0, right: 0, bottom: 0, left: 0 };

/** Padding beyond OS insets so controls clear iPhone rounded display corners (landscape). */
export const DISPLAY_CORNER_GUTTER_PT = 16;

export type DisplayGutter = {
  top: number;
  right: number;
  bottom: number;
  left: number;
};

export function useDisplayGutter(): DisplayGutter {
  const insets = useContext(SafeAreaInsetsContext) ?? ZERO_INSETS;
  const { s } = useUiScale();
  const extra = s(DISPLAY_CORNER_GUTTER_PT);

  return useMemo(
    () => ({
      top: insets.top + extra,
      right: insets.right + extra,
      bottom: insets.bottom + extra,
      left: insets.left + extra,
    }),
    [extra, insets.bottom, insets.left, insets.right, insets.top],
  );
}
