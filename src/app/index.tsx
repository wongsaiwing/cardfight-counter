import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LeftTabBar, type LeftTabItem } from '../components/LeftTabBar';
import { EnergyScreen } from '../screens/EnergyScreen';
import { TokensPanel } from '../screens/TokensPanel';
import { useCounters } from '../state/counters';
import { colors, spacing } from '../theme';

type TabKey = 'energy' | 'tokens';

/**
 * 主畫面：左欄上下各半分頁 ＋ 右側內容區。
 */
export default function HomeShell() {
  const [tab, setTab] = useState<TabKey>('energy');
  const { settings } = useCounters();

  const tabs = useMemo<(LeftTabItem & { key: TabKey })[]>(
    () => [
      { key: 'energy', label: settings.energyPageLabel, emoji: '⚡︎' },
      { key: 'tokens', label: settings.tokenPageLabel, emoji: '✚' },
    ],
    [settings.energyPageLabel, settings.tokenPageLabel],
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
      <View style={styles.row}>
        <LeftTabBar items={tabs} activeKey={tab} onChange={(key) => setTab(key as TabKey)} />
        <View style={styles.content}>
          {tab === 'energy' ? (
            <EnergyScreen />
          ) : (
            <View style={styles.tokensWrap}>
              <TokensPanel scrollable />
            </View>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  row: {
    flex: 1,
    flexDirection: 'row',
    minHeight: 0,
    minWidth: 0,
  },
  content: {
    flex: 1,
    minHeight: 0,
    minWidth: 0,
  },
  tokensWrap: {
    flex: 1,
    padding: spacing.md,
  },
});
