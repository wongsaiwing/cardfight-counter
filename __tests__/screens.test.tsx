import AsyncStorage from '@react-native-async-storage/async-storage';
import { render, userEvent } from '@testing-library/react-native';

import { EnergyScreen } from '../src/screens/EnergyScreen';
import { TokensPanel } from '../src/screens/TokensPanel';
import { resetPersistScheduleForTests } from '../src/state/storage';
import { withAppProviders } from '../src/test-utils/with-app-providers';

describe('<EnergyScreen />', () => {
  test('顯示能量數字、＋/− 同重置，冇新對局或先後攻', async () => {
    const screen = await render(withAppProviders(<EnergyScreen />));

    expect(screen.queryByText('Counter')).toBeNull();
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
});

describe('<TokensPanel />', () => {
  // userEvent.press waits out React Native's 130ms minimum press on the real
  // clock. Fake timers advance those waits in-process. The interaction itself
  // still takes about 6s of CPU on a GitHub-hosted runner, just over Jest's
  // 5s default, so this test alone gets a longer limit. A failed assertion
  // still throws immediately.
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.useFakeTimers();
  });

  afterEach(() => {
    resetPersistScheduleForTests();
    jest.useRealTimers();
  });

  test('編輯模式才顯示 ＋；組合晶片切換；唔再開設定視窗', async () => {
    const user = userEvent.setup();
    const screen = await render(withAppProviders(<TokensPanel editMode={false} />));

    expect(screen.queryByTestId('token-header')).toBeNull();
    expect(screen.queryAllByText('Token', { exact: true }).length).toBe(1);
    expect(screen.queryByTestId('token-preset-chip')).toBeNull();
    screen.getByLabelText('Token increase');
    expect(screen.queryByTestId('token-reset')).toBeNull();
    expect(screen.queryByTestId('token-edit')).toBeNull();
    screen.getByTestId('token-add-slot');
    expect(screen.queryByTestId('token-settings')).toBeNull();

    await screen.rerender(withAppProviders(<TokensPanel editMode />));

    expect(screen.queryByTestId('token-header')).toBeNull();
    screen.getByTestId('token-preset-chip');

    await user.press(screen.getByTestId('token-add-slot'));
    const nameInput = screen.getByTestId('token-name-input');
    await user.type(nameInput, 'Fool');
    await user.press(screen.getByTestId('submit-token'));
    screen.getByText('Fool');

    await user.press(screen.getByTestId('token-preset-chip'));
    screen.getByText('Choose preset');
    screen.getByTestId('preset-name-input');
  }, 15000);
});
