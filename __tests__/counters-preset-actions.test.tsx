import { useEffect, useRef } from 'react';
import { Text } from 'react-native';
import { render, waitFor } from '@testing-library/react-native';

import { CountersProvider, useCountersActions, useTokenPresets } from '../src/state/counters';

function PresetCreateProbe() {
  const { createTokenPresetByName } = useCountersActions();
  const { tokenPresets, activeTokenPresetId } = useTokenPresets();
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) {
      return;
    }
    ran.current = true;
    createTokenPresetByName('對戰 B');
  }, [createTokenPresetByName]);

  const active = tokenPresets.find((p) => p.id === activeTokenPresetId);
  return (
    <Text testID="active-name">{active?.name ?? '—'}</Text>
  );
}

describe('CountersProvider preset actions', () => {
  test('刪除使用中組合後會改為剩餘第一組', async () => {
    function DeleteProbe() {
      const { createTokenPresetByName, deleteTokenPresetById } = useCountersActions();
      const { tokenPresets, activeTokenPresetId } = useTokenPresets();
      const ran = useRef(0);

      useEffect(() => {
        if (ran.current >= 2) {
          return;
        }
        if (ran.current === 0) {
          ran.current = 1;
          createTokenPresetByName('第二組');
          return;
        }
        if (ran.current === 1 && tokenPresets.length === 2) {
          ran.current = 2;
          deleteTokenPresetById(activeTokenPresetId);
        }
      }, [
        activeTokenPresetId,
        createTokenPresetByName,
        deleteTokenPresetById,
        tokenPresets.length,
      ]);

      const active = tokenPresets.find((p) => p.id === activeTokenPresetId);
      return <Text testID="active-name">{active?.name ?? '—'}</Text>;
    }

    const screen = await render(
      <CountersProvider>
        <DeleteProbe />
      </CountersProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('active-name').props.children).toBe('Default');
    });
  });

  test('新增組合後會切換為使用中組合', async () => {
    const screen = await render(
      <CountersProvider>
        <PresetCreateProbe />
      </CountersProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('active-name').props.children).toBe('對戰 B');
    });
  });
});
