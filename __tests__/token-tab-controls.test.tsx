import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert, StyleSheet } from 'react-native';
import { act, render, userEvent, within } from '@testing-library/react-native';

import HomeShell from '../src/app/index';
import {
  TOKEN_RESET_ARMED_COLOR,
  TOKEN_RESET_ARM_WINDOW_MS,
  TOKEN_RESET_ICON_COLOR,
} from '../src/components/TokenTabControls';
import { toolbarGlyph } from '../src/components/toolbar-glyphs';
import { colors } from '../src/theme';
import { resetPersistScheduleForTests } from '../src/state/storage';
import { withAppProviders } from '../src/test-utils/with-app-providers';

async function openTokenTab(screen: Awaited<ReturnType<typeof render>>) {
  const user = userEvent.setup();
  await user.press(screen.getByTestId('rail-tab-label-tokens'));
  screen.getByLabelText('Token increase');
  return user;
}

function resetButtonStyle(screen: Awaited<ReturnType<typeof render>>) {
  return StyleSheet.flatten(screen.getByTestId('token-reset').props.style);
}

function resetIconColor(screen: Awaited<ReturnType<typeof render>>) {
  const icon = within(screen.getByTestId('token-reset')).getByText(toolbarGlyph.reset);
  return StyleSheet.flatten(icon.props.style).color;
}

describe('token tab controls', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.useFakeTimers();
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.clearAllTimers();
    resetPersistScheduleForTests();
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  test('token screen has no header; overlay sits on the token tab only while it is active', async () => {
    const screen = await render(withAppProviders(<HomeShell />));

    screen.getByTestId('energy-reset');
    screen.getByTestId('energy-settings');
    expect(screen.queryByTestId('token-reset')).toBeNull();
    expect(screen.queryByTestId('token-edit')).toBeNull();
    expect(screen.queryByTestId('rail-tab-overlay-tokens')).toBeNull();

    await openTokenTab(screen);

    expect(screen.queryByTestId('token-header')).toBeNull();
    expect(within(screen.getByTestId('token-body')).queryByTestId('token-reset')).toBeNull();
    expect(within(screen.getByTestId('token-body')).queryByTestId('token-edit')).toBeNull();

    const tokenTab = screen.getByTestId('rail-tab-tokens');
    const centeredHalf = {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
    };
    expect(StyleSheet.flatten(screen.getByLabelText('Default').props.style)).toMatchObject(
      centeredHalf,
    );
    expect(StyleSheet.flatten(screen.getByLabelText('Counter').props.style)).toMatchObject(
      centeredHalf,
    );
    const overlay = within(tokenTab).getByTestId('rail-tab-overlay-tokens');
    expect(StyleSheet.flatten(overlay.props.style)).toMatchObject({
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      height: '25%',
      zIndex: 2,
    });
    within(overlay).getByTestId('token-reset');
    within(overlay).getByTestId('token-edit');
    const controlsStyle = StyleSheet.flatten(screen.getByTestId('token-tab-controls').props.style);
    expect(controlsStyle.paddingTop).toBeGreaterThan(0);
    expect(controlsStyle.paddingBottom).toBeGreaterThan(0);
    expect(controlsStyle.paddingLeft).toBeGreaterThan(0);
    expect(controlsStyle.paddingRight).toBeGreaterThan(0);

    const user = userEvent.setup();
    await user.press(screen.getByLabelText('Counter'));

    screen.getByTestId('energy-reset');
    screen.getByTestId('energy-settings');
    expect(screen.queryByTestId('token-reset')).toBeNull();
    expect(screen.queryByTestId('token-edit')).toBeNull();
    expect(screen.queryByTestId('rail-tab-overlay-tokens')).toBeNull();
  }, 15000);

  test('first press arms reset without zeroing; second press within 2s zeros token counts only', async () => {
    const screen = await render(withAppProviders(<HomeShell />));
    const user = userEvent.setup();

    await user.press(screen.getByTestId('energy-plus'));
    expect(screen.getByTestId('energy-digit')).toHaveTextContent('1');

    await openTokenTab(screen);
    await user.press(screen.getByLabelText('Token increase'));
    expect(screen.getByTestId(/^count-/)).toHaveTextContent('1');

    await user.press(screen.getByTestId('token-reset'));
    expect(screen.getByTestId(/^count-/)).toHaveTextContent('1');
    expect(resetButtonStyle(screen).backgroundColor).toBe(TOKEN_RESET_ARMED_COLOR);
    expect(resetIconColor(screen)).toBe(TOKEN_RESET_ICON_COLOR);
    expect(Alert.alert).not.toHaveBeenCalled();

    await user.press(screen.getByTestId('token-reset'));
    expect(screen.getByTestId(/^count-/)).toHaveTextContent('0');
    expect(screen.getAllByText('Token').length).toBeGreaterThan(0);
    expect(resetButtonStyle(screen).backgroundColor).not.toBe(TOKEN_RESET_ARMED_COLOR);
    expect(resetButtonStyle(screen).backgroundColor).toBe(colors.surfaceAlt);
    expect(resetButtonStyle(screen).opacity).toBe(1);
    expect(Alert.alert).not.toHaveBeenCalled();

    await user.press(screen.getByLabelText('Counter'));
    expect(screen.getByTestId('energy-digit')).toHaveTextContent('1');
  }, 15000);

  test('a press after the arm window expires does not zero counts', async () => {
    const screen = await render(withAppProviders(<HomeShell />));
    const user = await openTokenTab(screen);

    await user.press(screen.getByLabelText('Token increase'));
    expect(screen.getByTestId(/^count-/)).toHaveTextContent('1');

    await user.press(screen.getByTestId('token-reset'));
    expect(resetButtonStyle(screen).backgroundColor).toBe(TOKEN_RESET_ARMED_COLOR);

    await act(async () => {
      jest.advanceTimersByTime(TOKEN_RESET_ARM_WINDOW_MS);
    });

    expect(screen.getByTestId(/^count-/)).toHaveTextContent('1');
    expect(resetButtonStyle(screen).backgroundColor).toBe(colors.surfaceAlt);

    await user.press(screen.getByTestId('token-reset'));
    expect(screen.getByTestId(/^count-/)).toHaveTextContent('1');
    expect(resetButtonStyle(screen).backgroundColor).toBe(TOKEN_RESET_ARMED_COLOR);
  }, 15000);

  test('edit turns reset into Cancel and opens profiles from the tab name', async () => {
    const screen = await render(withAppProviders(<HomeShell />));
    const user = await openTokenTab(screen);

    expect(screen.queryByTestId('token-header')).toBeNull();
    expect(screen.queryByTestId('token-preset-chip')).toBeNull();
    await user.press(screen.getByLabelText('Token increase'));
    expect(screen.getByTestId(/^count-/)).toHaveTextContent('1');

    await user.press(screen.getByTestId('token-reset'));
    expect(resetButtonStyle(screen).backgroundColor).toBe(TOKEN_RESET_ARMED_COLOR);

    await user.press(screen.getByTestId('token-edit'));

    expect(screen.queryByTestId('token-header')).toBeNull();
    expect(screen.queryByTestId('token-preset-chip')).toBeNull();
    expect(screen.queryByText('Choose preset')).toBeNull();
    const tokenTab = screen.getByTestId('rail-tab-tokens');
    within(tokenTab).getByTestId('token-reset');
    within(tokenTab).getByTestId('token-edit');
    within(screen.getByTestId('token-reset')).getByText('Cancel');
    expect(within(screen.getByTestId('token-edit')).getByText('✓')).toBeTruthy();
    expect(screen.getByTestId('profile-name-input').props.value).toBe('Default');
    screen.getByTestId('profile-action-list');
    screen.getByTestId('profile-add-input');
    expect(screen.getByTestId(/^count-/)).toHaveTextContent('1');
    expect(resetButtonStyle(screen).backgroundColor).not.toBe(TOKEN_RESET_ARMED_COLOR);
    expect(resetButtonStyle(screen).backgroundColor).toBe(colors.surfaceAlt);

    await user.press(screen.getByLabelText('Default'));
    expect(screen.queryByText('Choose preset')).toBeNull();
    expect(screen.getByTestId(/^count-/)).toHaveTextContent('1');

    await user.press(screen.getByTestId('token-reset'));
    expect(screen.queryByTestId('token-preset-chip')).toBeNull();
    expect(screen.queryByText('Choose preset')).toBeNull();
    expect(screen.getByTestId(/^count-/)).toHaveTextContent('1');
    within(screen.getByTestId('token-reset')).getByText(toolbarGlyph.reset);

    await user.press(screen.getByTestId('token-reset'));
    expect(screen.getByTestId(/^count-/)).toHaveTextContent('1');
    expect(resetButtonStyle(screen).backgroundColor).toBe(TOKEN_RESET_ARMED_COLOR);
    await user.press(screen.getByTestId('token-reset'));
    expect(screen.getByTestId(/^count-/)).toHaveTextContent('0');
  }, 15000);

  test('renaming the active profile updates the tab label', async () => {
    const screen = await render(withAppProviders(<HomeShell />));
    const user = await openTokenTab(screen);

    expect(screen.getByTestId('rail-tab-label-tokens')).toHaveTextContent('Default');
    await user.press(screen.getByTestId('token-edit'));
    const input = screen.getByTestId('profile-name-input');
    await act(async () => {
      input.props.onChangeText('Arena');
      input.props.onEndEditing({ nativeEvent: { text: 'Arena' } });
    });
    expect(screen.getByTestId('profile-name-input').props.value).toBe('Arena');
    await user.press(screen.getByTestId('token-edit'));

    expect(screen.getByTestId('rail-tab-label-tokens')).toHaveTextContent('Arena');
    expect(screen.getByLabelText('Arena')).toBeTruthy();
  }, 15000);

  test('adding a token enters edit mode and skips the name composer', async () => {
    const screen = await render(withAppProviders(<HomeShell />));
    const user = await openTokenTab(screen);

    await user.press(screen.getByTestId('token-add-slot'));

    expect(screen.queryByTestId('token-name-input')).toBeNull();
    expect(screen.queryByTestId('submit-token')).toBeNull();
    expect(screen.queryByTestId('cancel-token-add')).toBeNull();
    expect(screen.queryByText('Enter name')).toBeNull();
    expect(screen.queryByTestId('token-preset-chip')).toBeNull();
    within(screen.getByTestId('token-reset')).getByText('Cancel');
    const counts = screen.getAllByTestId(/^count-/);
    expect(counts).toHaveLength(2);
    expect(counts[0]).toHaveTextContent('0');
    expect(counts[1]).toHaveTextContent('0');
  }, 15000);
});
