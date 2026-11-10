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

  test('side menu and body shell insets pad each layer from display corners', () => {
    const sm = 8;
    const menu = sideMenuShellInsets(gutter, sm);
    const body = bodyShellInsets(gutter, sm);
    expect(menu.paddingTop).toBeGreaterThanOrEqual(24);
    expect(menu.paddingBottom).toBe(menu.paddingTop);
    expect(menu.paddingLeft).toBeGreaterThanOrEqual(24);
    expect(body.paddingTop).toBe(menu.paddingTop);
    expect(body.paddingBottom).toBe(menu.paddingTop);
    expect(body.paddingRight).toBeGreaterThanOrEqual(24);
  });

  test('body pane content padding omits camera-leading', () => {
    const sm = 8;
    const pad = bodyPaneContentPadding(gutter, sm);
    expect(pad.paddingLeft).toBe(gutter.textLeading + sm);
    expect(pad.paddingRight).toBe(pad.paddingLeft);
    expect(pad.paddingLeft).toBeLessThan(gutter.leading);
  });
});
