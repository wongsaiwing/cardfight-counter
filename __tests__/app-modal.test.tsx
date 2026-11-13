import { render, userEvent } from '@testing-library/react-native';
import { Text } from 'react-native';

import { ModalDismissBackdrop } from '../src/components/ModalDismissBackdrop';

describe('ModalDismissBackdrop', () => {
  test('點背景會 onDismiss', async () => {
    const user = userEvent.setup();
    const onDismiss = jest.fn();
    const screen = await render(
      <ModalDismissBackdrop onDismiss={onDismiss} dismissAccessibilityLabel="關閉">
        <Text testID="card">內容</Text>
      </ModalDismissBackdrop>,
    );

    await user.press(screen.getByLabelText('關閉'));
    expect(onDismiss).toHaveBeenCalledTimes(1);
    screen.getByTestId('card');
  });
});
