import AsyncStorage from '@react-native-async-storage/async-storage';
import { render, userEvent, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';

import { EnergyScreen } from '../src/screens/EnergyScreen';
import { TokensPanel } from '../src/screens/TokensPanel';
import { STORAGE_KEY, resetPersistScheduleForTests } from '../src/state/storage';
import { withAppProviders } from '../src/test-utils/with-app-providers';

beforeEach(async () => {
  await AsyncStorage.removeItem(STORAGE_KEY);
});

function destructiveAlertButton(buttons: { style?: string; onPress?: () => void }[] | undefined) {
  return buttons?.find((b) => b.style === 'destructive');
}

function cancelAlertButton(buttons: { style?: string; onPress?: () => void }[] | undefined) {
  return buttons?.find((b) => b.style === 'cancel');
}

describe('<EnergyScreen />', () => {
  test('顯示能量數字、＋/− 同重置，冇新對局或先後攻', async () => {
    const screen = await render(withAppProviders(<EnergyScreen />));

    screen.getByText('Counter');
    screen.getByText('0');
    screen.getByText('/ 10');
    screen.getByLabelText('Counter increase');
    screen.getByLabelText('Counter decrease');
    screen.getByTestId('energy-reset');
    screen.getByTestId('energy-settings');
    expect(screen.queryByText(/能量上限/)).toBeNull();
    expect(screen.queryByText('新對局')).toBeNull();
    expect(screen.queryByText('先攻')).toBeNull();
    expect(screen.queryByText('後攻')).toBeNull();
    expect(screen.queryByText(/開局/)).toBeNull();
    expect(screen.queryByText(/回合/)).toBeNull();
  });

  test('設定掣打開計數頁設定視窗', async () => {
    const user = userEvent.setup();
    const screen = await render(withAppProviders(<EnergyScreen />));

    await user.press(screen.getByTestId('energy-settings'));
    screen.getByText('Counter page settings');
  });

  test('＋ 滿上限同 − 為 0 時 disabled', async () => {
    const user = userEvent.setup();
    const screen = await render(withAppProviders(<EnergyScreen />));

    const plus = screen.getByTestId('energy-plus');
    const minus = screen.getByTestId('energy-minus');
    expect(minus.props.accessibilityState?.disabled).toBe(true);
    expect(plus.props.accessibilityState?.disabled).toBe(false);

    for (let i = 0; i < 10; i++) {
      await user.press(plus);
    }
    screen.getByText('Full');
    expect(plus.props.accessibilityState?.disabled).toBe(true);
    expect(minus.props.accessibilityState?.disabled).toBe(false);

    await user.press(plus);
    expect(screen.getByText('10')).toBeTruthy();
  });

  test('重置要先確認；Cancel 唔會歸零', async () => {
    const user = userEvent.setup();
    const alertSpy = jest.spyOn(Alert, 'alert');
    const screen = await render(withAppProviders(<EnergyScreen />));

    await waitFor(() => expect(screen.getByText('0')).toBeTruthy());
    await user.press(screen.getByTestId('energy-plus'));
    await user.press(screen.getByTestId('energy-plus'));
    await waitFor(() => expect(screen.getByText('2')).toBeTruthy());

    await user.press(screen.getByTestId('energy-reset'));
    expect(alertSpy).toHaveBeenCalled();
    const firstButtons = alertSpy.mock.calls.at(-1)?.[2] as
      | { style?: string; onPress?: () => void }[]
      | undefined;
    expect(cancelAlertButton(firstButtons)).toBeDefined();
    expect(destructiveAlertButton(firstButtons)).toBeDefined();
    expect(screen.getByText('2')).toBeTruthy();

    await user.press(screen.getByTestId('energy-reset'));
    const confirmButtons = alertSpy.mock.calls.at(-1)?.[2] as
      | { style?: string; onPress?: () => void }[]
      | undefined;
    destructiveAlertButton(confirmButtons)?.onPress?.();
    await waitFor(() => expect(screen.getByText('0')).toBeTruthy());

    alertSpy.mockRestore();
  });
});

describe('<TokensPanel />', () => {
  // userEvent.press waits out React Native's 130ms minimum press on the real
  // clock. Fake timers advance those waits in-process. The interaction itself
  // still takes about 6s of CPU on a GitHub-hosted runner, just over Jest's
  // 5s default, so this test alone gets a longer limit. A failed assertion
  // still throws immediately.
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    resetPersistScheduleForTests();
    jest.useRealTimers();
  });

  test('編輯模式才顯示 ＋；組合晶片切換；唔再開設定視窗', async () => {
    const user = userEvent.setup();
    const screen = await render(withAppProviders(<TokensPanel />));

    screen.getByTestId('token-preset-chip');
    screen.getByLabelText('Token increase');
    screen.getByTestId('token-reset');
    screen.getByTestId('token-edit');
    screen.getByTestId('token-add-slot');
    expect(screen.queryByTestId('token-settings')).toBeNull();

    await user.press(screen.getByTestId('token-edit'));

    await user.press(screen.getByTestId('token-add-slot'));
    const nameInput = screen.getByTestId('token-name-input');
    await user.type(nameInput, 'Fool');
    await user.press(screen.getByTestId('submit-token'));
    screen.getByText('Fool');

    await user.press(screen.getByTestId('token-preset-chip'));
    screen.getByText('Choose preset');
    screen.getByTestId('preset-name-input');
  }, 15000);

  test('Token 重置要先確認；Cancel 保留數量', async () => {
    const user = userEvent.setup();
    const alertSpy = jest.spyOn(Alert, 'alert');
    const screen = await render(withAppProviders(<TokensPanel />));

    await user.press(screen.getByTestId('token-edit'));
    await user.press(screen.getByTestId('token-add-slot'));
    await user.type(screen.getByTestId('token-name-input'), 'Marker');
    await user.press(screen.getByTestId('submit-token'));
    await user.press(screen.getByLabelText('Marker increase'));
    await user.press(screen.getByLabelText('Marker increase'));
    screen.getByText('2');

    await user.press(screen.getByTestId('token-reset'));
    expect(alertSpy).toHaveBeenCalled();
    expect(screen.getByText('2')).toBeTruthy();

    await user.press(screen.getByTestId('token-reset'));
    const confirmButtons = alertSpy.mock.calls.at(-1)?.[2] as
      | { style?: string; onPress?: () => void }[]
      | undefined;
    destructiveAlertButton(confirmButtons)?.onPress?.();
    await waitFor(() => expect(screen.getByText('0')).toBeTruthy());

    alertSpy.mockRestore();
  });
});
