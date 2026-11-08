import { render } from '@testing-library/react-native';

import { EnergyScreen } from '../src/screens/EnergyScreen';
import { TokensPanel } from '../src/screens/TokensPanel';
import { CountersProvider } from '../src/state/counters';

describe('<EnergyScreen />', () => {
  test('顯示能量數字、＋/− 同重置，冇新對局或先後攻', async () => {
    const screen = await render(
      <CountersProvider>
        <EnergyScreen />
      </CountersProvider>,
    );

    screen.getByText('能量');
    screen.getByText('0');
    screen.getByText('/ 10');
    screen.getByLabelText('能量加一');
    screen.getByLabelText('能量減一');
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
  test('顯示 Token 面板同新增掣', async () => {
    const screen = await render(
      <CountersProvider>
        <TokensPanel scrollable />
      </CountersProvider>,
    );

    screen.getByText('TOKENS');
    screen.getByText('＋ 新增 Token');
  });
});
