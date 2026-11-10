import {
  type DisplayGutter,
  TEXT_CORNER_INSET_PT,
  counterStageContentPadding,
  shellCornerInsets,
} from '../src/layout/display-gutter';

describe('content inset invariants', () => {
  const gutter: DisplayGutter = {
    leading: 80,
    trailing: 32,
    top: 56,
    headerActionsReserve: 200,
    stepperColumnWidth: 80,
    textLeading: TEXT_CORNER_INSET_PT,
    textTop: TEXT_CORNER_INSET_PT,
  };

  test('counter stage uses equal horizontal text inset', () => {
    const sm = 8;
    const pad = counterStageContentPadding(gutter, sm);
    expect(pad.paddingLeft).toBe(gutter.textLeading + sm);
    expect(pad.paddingRight).toBe(pad.paddingLeft);
    expect(pad.paddingTop).toBe(gutter.textTop + sm);
  });

  test('shell corner insets pad layout from display corners', () => {
    const shell = shellCornerInsets(gutter, 8);
    expect(shell.paddingTop).toBeGreaterThanOrEqual(24);
    expect(shell.paddingBottom).toBe(shell.paddingTop);
    expect(shell.paddingLeft).toBeGreaterThanOrEqual(24);
  });
});
