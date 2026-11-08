import { fireEvent, render, userEvent } from '@testing-library/react-native';

import { UiScaleProvider } from '../src/layout/ui-scale';
import { EnergyScreen } from '../src/screens/EnergyScreen';
import { TokensPanel } from '../src/screens/TokensPanel';
import { CountersProvider } from '../src/state/counters';

describe('<EnergyScreen />', () => {
  test('顯示能量數字、＋/− 同重置，冇新對局或先後攻', async () => {
    const screen = await render(
      <UiScaleProvider>
        <CountersProvider>
          <EnergyScreen />
        </CountersProvider>
      </UiScaleProvider>,
    );

    screen.getByText('計數');
    screen.getByText('0');
    screen.getByText('/ 10');
    screen.getByLabelText('計數 加一');
    screen.getByLabelText('計數 減一');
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
    const screen = await render(
      <UiScaleProvider>
        <CountersProvider>
          <TokensPanel />
        </CountersProvider>
      </UiScaleProvider>,
    );

    screen.getByText('Token');
    screen.getByTestId('token-reset');
    screen.getByTestId('token-settings');
    screen.getByTestId('token-add-slot');
    expect(screen.queryByTestId('token-name-input')).toBeNull();

    await user.press(screen.getByTestId('token-add-slot'));
    const nameInput = screen.getByTestId('token-name-input');
    await user.type(nameInput, '愚者');
    fireEvent(nameInput, 'submitEditing');
    screen.getByText('愚者');

    await user.press(screen.getByTestId('token-settings'));
    screen.getByText('Token 設定');
    screen.getByTestId('preset-dropdown');
    screen.getByText('管理組合');
    screen.getByTestId('preset-name-input');
    expect(screen.queryByTestId('token-name-input')).toBeNull();
    expect(screen.queryByTestId('submit-token')).toBeNull();
  });
});
