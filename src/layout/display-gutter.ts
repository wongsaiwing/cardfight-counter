import { useContext, useMemo } from 'react';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

import { spacing } from '../theme';
import { useUiScale } from './ui-scale';

const ZERO_INSETS = { top: 0, right: 0, bottom: 0, left: 0 };

/** Base inset from rounded display corners (pt, scaled). */
export const DISPLAY_CORNER_GUTTER_PT = 28;
/** Extra lead inset when the front camera sits on the left in landscape. */
export const LANDSCAPE_CAMERA_LEAD_PT = 24;
/** Extra pad so titles and the big counter sit inside the corner radius, not only buttons. */
export const TEXT_CORNER_INSET_PT = 12;

export type DisplayGutter = {
  /** Left in landscape (camera / sensor side). */
  leading: number;
  /** Right — modest so steppers stay on screen. */
  trailing: number;
  top: number;
  /** Pad title centering so it balances the right-side tool buttons. */
  headerActionsReserve: number;
  /** Reserved width for the right stepper column (counter stage uses this as end padding). */
  stepperColumnWidth: number;
  /** Extra margin on text blocks (titles / number row) inside the inset. */
  textLeading: number;
  textTop: number;
};

export function useDisplayGutter(): DisplayGutter {
  const insets = useContext(SafeAreaInsetsContext) ?? ZERO_INSETS;
  const { s, touch } = useUiScale();
  const edge = s(DISPLAY_CORNER_GUTTER_PT);
  const cameraLead = s(LANDSCAPE_CAMERA_LEAD_PT);
  const textPad = s(TEXT_CORNER_INSET_PT);

  return useMemo(() => {
    const stepperWidth = touch(80);
    const headerActionsReserve = touch(52) * 2 + s(spacing.sm) * 2 + s(spacing.lg) * 4;
    return {
      leading: edge + insets.left + cameraLead + textPad,
      trailing: edge + Math.min(insets.right, edge) + textPad / 2,
      top: edge + insets.top + textPad,
      headerActionsReserve,
      stepperColumnWidth: stepperWidth,
      textLeading: textPad,
      textTop: textPad,
    };
  }, [cameraLead, edge, insets.left, insets.right, insets.top, s, textPad, touch]);
}
