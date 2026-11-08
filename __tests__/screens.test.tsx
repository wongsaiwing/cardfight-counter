import { fireEvent, render, userEvent } from '@testing-library/react-native';

import { EnergyScreen } from '../src/screens/EnergyScreen';
import { TokensPanel } from '../src/screens/TokensPanel';
import { withAppProviders } from '../src/test-utils/with-app-providers';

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
});

describe('<TokensPanel />', () => {
  test('主畫面 ＋ 格新增 Token；設定只管理組合', async () => {
    const user = userEvent.setup();
    const screen = await render(withAppProviders(<TokensPanel />));

    screen.getByText('Token');
    screen.getByTestId('token-reset');
    screen.getByTestId('token-settings');
    screen.getByTestId('token-add-slot');
    expect(screen.queryByTestId('token-name-input')).toBeNull();

    await user.press(screen.getByTestId('token-add-slot'));
    const nameInput = screen.getByTestId('token-name-input');
    await user.type(nameInput, 'Fool');
    await user.press(screen.getByTestId('submit-token'));
    screen.getByText('Fool');

    await user.press(screen.getByTestId('token-add-slot'));
    await user.type(screen.getByTestId('token-name-input'), 'X');
    await user.press(screen.getByTestId('cancel-token-add'));
    expect(screen.getByTestId('token-add-slot')).toBeTruthy();
    expect(screen.queryByText('X')).toBeNull();

    await user.press(screen.getByTestId('token-settings'));
    screen.getByText('Token settings');
    screen.getByTestId('preset-dropdown');
    screen.getByText('Manage presets');
    screen.getByTestId('preset-name-input');
    expect(screen.queryByTestId('token-name-input')).toBeNull();
    expect(screen.queryByTestId('submit-token')).toBeNull();
  });
});
