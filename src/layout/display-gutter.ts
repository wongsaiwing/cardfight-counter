import { useContext, useMemo } from 'react';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

import { spacing } from '../theme';
import { useUiScale } from './ui-scale';

const ZERO_INSETS = { top: 0, right: 0, bottom: 0, left: 0 };

/**
 * Content inset invariants (874×402 CSS ref, camera-left landscape). All four must hold together:
 * 1. Text blocks use equal horizontal text inset ({@link TEXT_CORNER_INSET_PT} via `textLeading`).
 * 2. Text and header buttons sit inside the outer `leading` / `trailing` / `top` inset — no clipping corners.
 * 3. Energy number: equal horizontal text inset on counter stage (centered in content body; stepper overlays right).
 * 4. `trailing` stays modest; right steppers stay inside the pane (never clip past the right edge).
 */

/** Base inset from rounded display corners (pt, scaled). */
export const DISPLAY_CORNER_GUTTER_PT = 32;
/** Extra lead inset when the front camera sits on the left in landscape. */
export const LANDSCAPE_CAMERA_LEAD_PT = 36;
/** Extra pad so titles, numbers, and token names sit inside the corner radius. */
export const TEXT_CORNER_INSET_PT = 24;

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
  /** Top toolbar row height (reset / settings); stepper column starts below this band. */
  headerBandHeight: number;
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
    const headerBandHeight = touch(52) + s(spacing.xs);
    const headerActionsReserve = touch(52) * 2 + s(spacing.sm) * 2 + s(spacing.lg) * 4;
    return {
      leading: edge + insets.left + cameraLead + textPad,
      trailing: edge + Math.min(insets.right, edge),
      top: edge + insets.top + textPad,
      headerActionsReserve,
      stepperColumnWidth: stepperWidth,
      headerBandHeight,
      textLeading: textPad,
      textTop: textPad,
    };
  }, [cameraLead, edge, insets.left, insets.right, insets.top, s, textPad, touch]);
}

/** Counter stage pads: equal horizontal text inset; number centers in the content body. */
export function counterStageContentPadding(
  gutter: DisplayGutter,
  contentSm: number,
): { paddingLeft: number; paddingRight: number; paddingTop: number; paddingBottom: number } {
  const side = gutter.textLeading + contentSm;
  return {
    paddingLeft: side,
    paddingRight: side,
    paddingTop: gutter.textTop + contentSm,
    paddingBottom: contentSm,
  };
}

/** Side menu layer: horizontal inset only; tabs fill full viewport height. */
export function sideMenuShellInsets(
  gutter: DisplayGutter,
  contentSm: number,
): { paddingLeft: number } {
  return {
    paddingLeft: gutter.textLeading + contentSm,
  };
}

/** Label inset inside each half-height tab (corner alignment). */
export function sideMenuTabLabelInset(gutter: DisplayGutter, contentSm: number): number {
  return gutter.textLeading + contentSm;
}

/** Header band center Y from viewport top (matches body toolbar row). */
export function shellHeaderBandCenterY(
  gutter: DisplayGutter,
  contentSm: number,
  headerHeight: number,
): number {
  const bandPad = gutter.textLeading + contentSm;
  return bandPad + headerHeight / 2;
}

/** Body pane layer: vertical + trailing inset; leading edge is the menu divider. */
export function bodyShellInsets(
  gutter: DisplayGutter,
  contentSm: number,
): { paddingTop: number; paddingBottom: number; paddingRight: number } {
  const edge = gutter.textLeading + contentSm;
  return {
    paddingTop: edge,
    paddingBottom: edge,
    paddingRight: edge,
  };
}

/** Inner content inside the body pane (no camera-leading — menu owns the left edge). */
export function bodyPaneContentPadding(
  gutter: DisplayGutter,
  contentSm: number,
): { paddingLeft: number; paddingRight: number; paddingTop: number } {
  const side = gutter.textLeading + contentSm;
  return {
    paddingLeft: side,
    paddingRight: side,
    paddingTop: contentSm,
  };
}

/** @deprecated Use {@link sideMenuShellInsets} on the menu layer only. */
export function shellCornerInsets(
  gutter: DisplayGutter,
  contentSm: number,
): { paddingLeft: number } {
  return sideMenuShellInsets(gutter, contentSm);
}
