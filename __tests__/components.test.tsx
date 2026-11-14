import { Platform, StyleSheet, View } from 'react-native';
import { render, userEvent } from '@testing-library/react-native';

import { CounterButton } from '../src/components/CounterButton';
import { LeftTabBar } from '../src/components/LeftTabBar';
import { TokenRow } from '../src/components/TokenRow';
import { I18nProvider } from '../src/i18n';
import { UiScaleProvider } from '../src/layout/ui-scale';

describe('<LeftTabBar />', () => {
  const items = [
    { key: 'energy', label: 'Counter', icon: '⚡︎' },
    { key: 'tokens', label: 'Token', icon: '✚' },
  ];

  test('顯示兩個分頁掣，選中狀態分明，撳選會回傳 key', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    const screen = await render(
      <View style={testStyles.tabHost}>
        <I18nProvider>
          <UiScaleProvider>
            <LeftTabBar items={items} activeKey="energy" onChange={onChange} />
          </UiScaleProvider>
        </I18nProvider>
      </View>,
    );

    screen.getByText('Counter');
    screen.getByText('Token');
    expect(screen.getByLabelText('Counter').props.accessibilityState?.selected).toBe(true);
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
    const onRename = jest.fn();
    const screen = await render(
      <I18nProvider>
        <UiScaleProvider>
          <TokenRow
            token={token}
            onIncrement={onIncrement}
            onDecrement={onDecrement}
            onRename={onRename}
          />
        </UiScaleProvider>
      </I18nProvider>,
    );

    screen.getByText('愚者');
    expect(screen.getByTestId('count-t1')).toHaveTextContent('4');
    expect(screen.queryByLabelText('移除 愚者')).toBeNull();

    await user.press(screen.getByLabelText('愚者 increase'));
    expect(onIncrement).toHaveBeenCalledWith('t1');

    await user.press(screen.getByLabelText('愚者 decrease'));
    expect(onDecrement).toHaveBeenCalledWith('t1');
  });

  test('grid edit mode shows rename input and delete strip', async () => {
    const priorOs = Platform.OS;
    Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });
    const onRemove = jest.fn();
    const screen = await render(
      <I18nProvider>
        <UiScaleProvider>
          <TokenRow
            layout="grid"
            editMode
            cardHeight={120}
            cardWidth={82}
            token={token}
            onIncrement={jest.fn()}
            onDecrement={jest.fn()}
            onRename={jest.fn()}
            onRemove={onRemove}
            onSetImage={jest.fn()}
            onClearImage={jest.fn()}
          />
        </UiScaleProvider>
      </I18nProvider>,
    );

    screen.getByTestId('edit-tools-t1');
    const rename = screen.getByTestId('rename-t1');
    expect(rename.props.value).toBe('愚者');
    expect(rename.props.maxLength).toBe(40);
    expect(StyleSheet.flatten(rename.props.style).textAlign).toBe('center');
    screen.getByText('Upload image');
    screen.getByText('Delete image');
    screen.getByText('Delete');
    expect(screen.queryByTestId('increment-t1')).toBeNull();
    expect(screen.queryByTestId('decrement-t1')).toBeNull();
    Object.defineProperty(Platform, 'OS', { configurable: true, value: priorOs });
  });

  test('a picture hides the name and shows only the count', async () => {
    const screen = await render(
      <I18nProvider>
        <UiScaleProvider>
          <TokenRow
            layout="grid"
            cardHeight={200}
            cardWidth={120}
            token={{
              ...token,
              count: 3,
              imageDataUrl: 'data:image/jpeg;base64,abc',
            }}
            onIncrement={jest.fn()}
            onDecrement={jest.fn()}
            onRename={jest.fn()}
          />
        </UiScaleProvider>
      </I18nProvider>,
    );

    expect(screen.queryByText('愚者')).toBeNull();
    expect(screen.getByTestId('image-t1')).toBeTruthy();
    expect(screen.getByTestId('count-t1')).toHaveTextContent('3');
  });
});
