import { useContext, useMemo } from 'react';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

import { spacing } from '../theme';
import { useUiScale } from './ui-scale';

const ZERO_INSETS = { top: 0, right: 0, bottom: 0, left: 0 };

/** Base inset from rounded display corners (pt, scaled). */
export const DISPLAY_CORNER_GUTTER_PT = 16;
/** Extra lead inset when the front camera sits on the left in landscape. */
export const LANDSCAPE_CAMERA_LEAD_PT = 12;

export type DisplayGutter = {
  /** Left in landscape (camera / sensor side). */
  leading: number;
  /** Right — kept modest so steppers are not clipped on web. */
  trailing: number;
  top: number;
  /** Pad title centering so it balances the right-side tool buttons. */
  headerActionsReserve: number;
  /** Reserved width for the right stepper column (counter stage uses this as end padding). */
  stepperColumnWidth: number;
};

export function useDisplayGutter(): DisplayGutter {
  const insets = useContext(SafeAreaInsetsContext) ?? ZERO_INSETS;
  const { s, touch } = useUiScale();
  const edge = s(DISPLAY_CORNER_GUTTER_PT);
  const cameraLead = s(LANDSCAPE_CAMERA_LEAD_PT);

  return useMemo(() => {
    const stepperWidth = touch(80);
    const headerActionsReserve = touch(52) * 2 + s(spacing.sm) * 2 + s(spacing.lg) * 4;
    return {
      leading: edge + insets.left + cameraLead,
      trailing: edge + Math.min(insets.right, edge),
      top: edge + insets.top,
      headerActionsReserve,
      stepperColumnWidth: stepperWidth,
    };
  }, [cameraLead, edge, insets.left, insets.right, insets.top, s, touch]);
}
