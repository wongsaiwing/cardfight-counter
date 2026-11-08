import { render } from '@testing-library/react-native';

import { EnergyScreen } from '../src/screens/EnergyScreen';
import { TokensPanel } from '../src/screens/TokensPanel';
import { CountersProvider } from '../src/state/counters';

describe('<EnergyScreen />', () => {
  test('顯示能量卡（數字置中）＋右邊 ＋/− 掣＋主操作', async () => {
    const screen = await render(
      <CountersProvider>
        <EnergyScreen />
      </CountersProvider>,
    );

    screen.getByText('ENERGY');
    screen.getByText('0');
    screen.getByText('/ 10');
    screen.getByText('先攻');
    screen.getByLabelText('能量加一');
    screen.getByLabelText('能量減一');
    screen.getByText('新對局');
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
