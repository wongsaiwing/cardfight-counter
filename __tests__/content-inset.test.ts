import {
  type DisplayGutter,
  TEXT_CORNER_INSET_PT,
  counterStageContentPadding,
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

  test('counter stage centers in band left of stepper with equal text side pads', () => {
    const sm = 8;
    const pad = counterStageContentPadding(gutter, sm);
    expect(pad.paddingLeft).toBe(gutter.textLeading + sm);
    expect(pad.paddingRight).toBe(gutter.textLeading + sm + gutter.stepperColumnWidth);
    expect(pad.paddingRight - pad.paddingLeft).toBe(gutter.stepperColumnWidth);
    expect(pad.paddingTop).toBe(gutter.textTop + sm);
  });
});
