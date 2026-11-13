import { useEffect, useRef } from 'react';
import { Text } from 'react-native';
import { act, render, waitFor } from '@testing-library/react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  CountersProvider,
  useCountersActions,
  useCountersHydrated,
  useTokenPresets,
} from '../src/state/counters';

beforeEach(async () => {
  await AsyncStorage.clear();
});

function PresetCreateProbe() {
  const { createTokenPresetByName } = useCountersActions();
  const { tokenPresets, activeTokenPresetId } = useTokenPresets();
  const hydrated = useCountersHydrated();
  const ran = useRef(false);

  useEffect(() => {
    if (!hydrated || ran.current) {
      return;
    }
    ran.current = true;
    createTokenPresetByName('對戰 B');
  }, [createTokenPresetByName, hydrated]);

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
      const hydrated = useCountersHydrated();
      const ran = useRef(0);

      useEffect(() => {
        if (!hydrated || ran.current >= 2) {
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
        hydrated,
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

  test('切換組合同步更新後唔會改寫另一組 token', async () => {
    function SwitchAddProbe() {
      const { createTokenPresetByName, switchTokenPresetById, addTokenByName } = useCountersActions();
      const { tokenPresets } = useTokenPresets();
      const hydrated = useCountersHydrated();
      const ran = useRef(0);

      useEffect(() => {
        if (!hydrated || ran.current > 0) {
          return;
        }
        ran.current = 1;
        createTokenPresetByName('對戰 B');
      }, [createTokenPresetByName, hydrated]);

      const firstId = tokenPresets[0]?.id;
      const secondId = tokenPresets[1]?.id;

      const runSwitchAdd = () => {
        if (!secondId || !firstId) {
          return;
        }
        switchTokenPresetById(firstId);
        addTokenByName('Token A');
        switchTokenPresetById(secondId);
        addTokenByName('Token B');
      };

      return (
        <>
          <Text testID="preset-count">{String(tokenPresets.length)}</Text>
          <Text testID="p0-tokens">{String(tokenPresets[0]?.tokens.length ?? -1)}</Text>
          <Text testID="p1-tokens">{String(tokenPresets[1]?.tokens.length ?? -1)}</Text>
          <Text testID="run" onPress={runSwitchAdd} />
        </>
      );
    }

    const screen = await render(
      <CountersProvider>
        <SwitchAddProbe />
      </CountersProvider>,
    );

    await waitFor(() => expect(screen.getByTestId('preset-count').props.children).toBe('2'));
    await act(() => {
      screen.getByTestId('run').props.onPress();
    });
    await waitFor(() => {
      expect(screen.getByTestId('p0-tokens').props.children).toBe('1');
      expect(screen.getByTestId('p1-tokens').props.children).toBe('1');
    });
  });
});
