import { StyleSheet, View } from 'react-native';
import { render, userEvent } from '@testing-library/react-native';

import { CounterButton } from '../src/components/CounterButton';
import { LeftTabBar } from '../src/components/LeftTabBar';
import { TokenRow } from '../src/components/TokenRow';
import { UiScaleProvider } from '../src/layout/ui-scale';

describe('<LeftTabBar />', () => {
  const items = [
    { key: 'energy', label: '計數', emoji: '⚡' },
    { key: 'tokens', label: 'Token', emoji: '🃏' },
  ];

  test('顯示兩個分頁掣，選中狀態分明，撳選會回傳 key', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    const screen = await render(
      <View style={testStyles.tabHost}>
        <UiScaleProvider>
          <LeftTabBar items={items} activeKey="energy" onChange={onChange} />
        </UiScaleProvider>
      </View>,
    );

    screen.getByText('計數');
    screen.getByText('Token');
    expect(screen.getByLabelText('計數').props.accessibilityState?.selected).toBe(true);
    expect(screen.getByLabelText('Token').props.accessibilityState?.selected).toBe(false);

    await user.press(screen.getByLabelText('Token'));
    expect(onChange).toHaveBeenCalledWith('tokens');
  });
});

const testStyles = StyleSheet.create({
  tabHost: {
    height: 400,
    width: 320,
  },
});

describe('<CounterButton />', () => {
  test('按下會觸發 onPress', async () => {
    const user = userEvent.setup();
    const onPress = jest.fn();
    const screen = await render(<CounterButton label="測試" onPress={onPress} />);
    await user.press(screen.getByLabelText('測試'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test('disabled 時唔會觸發 onPress', async () => {
    const user = userEvent.setup();
    const onPress = jest.fn();
    const screen = await render(<CounterButton label="測試" disabled onPress={onPress} />);
    await user.press(screen.getByLabelText('測試'));
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe('<TokenRow />', () => {
  const token = { id: 't1', name: '愚者', count: 4 };

  test('顯示名稱同數量，加減都會回傳正確 id', async () => {
    const user = userEvent.setup();
    const onIncrement = jest.fn();
    const onDecrement = jest.fn();
    const onRemove = jest.fn();

    const onRename = jest.fn();
    const screen = await render(
      <UiScaleProvider>
        <TokenRow
          token={token}
          onIncrement={onIncrement}
          onDecrement={onDecrement}
          onRemove={onRemove}
          onRename={onRename}
        />
      </UiScaleProvider>,
    );

    screen.getByText('愚者');
    screen.getByText('4');

    await user.press(screen.getByLabelText('愚者 加一'));
    expect(onIncrement).toHaveBeenCalledWith('t1');

    await user.press(screen.getByLabelText('愚者 減一'));
    expect(onDecrement).toHaveBeenCalledWith('t1');

    await user.press(screen.getByLabelText('移除 愚者'));
    expect(onRemove).toHaveBeenCalledWith('t1');
  });
});
