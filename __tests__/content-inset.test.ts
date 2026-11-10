import {
  type DisplayGutter,
  TEXT_CORNER_INSET_PT,
  bodyPaneContentPadding,
  bodyShellInsets,
  counterStageContentPadding,
  sideMenuShellInsets,
} from '../src/layout/display-gutter';

describe('content inset invariants', () => {
  const gutter: DisplayGutter = {
    leading: 80,
    trailing: 32,
    top: 56,
    headerActionsReserve: 200,
    stepperColumnWidth: 80,
    headerBandHeight: 56,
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

  test('side menu shell inset is label-only; body shell pads content', () => {
    const sm = 8;
    const menu = sideMenuShellInsets(gutter, sm);
    const body = bodyShellInsets(gutter, sm);
    expect(menu).toEqual({ paddingLeft: gutter.textLeading + sm });
    expect(body.paddingTop).toBe(body.paddingBottom);
    expect(body.paddingTop).toBeGreaterThanOrEqual(24);
    expect(body.paddingRight).toBe(body.paddingTop);
  });

  test('body pane content padding omits camera-leading', () => {
    const sm = 8;
    const pad = bodyPaneContentPadding(gutter, sm);
    expect(pad.paddingLeft).toBe(gutter.textLeading + sm);
    expect(pad.paddingRight).toBe(pad.paddingLeft);
    expect(pad.paddingLeft).toBeLessThan(gutter.leading);
  });
});
