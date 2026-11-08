import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LeftTabBar, type LeftTabItem } from '../components/LeftTabBar';
import { UiScaleProvider } from '../layout/ui-scale';
import { EnergyScreen } from '../screens/EnergyScreen';
import { TokensPanel } from '../screens/TokensPanel';
import { useI18n } from '../i18n';
import { useSettings } from '../state/counters';
import { colors } from '../theme';

type TabKey = 'energy' | 'tokens';

/**
 * 主畫面：左欄上下各半分頁 ＋ 右側內容區。
 */
export default function HomeShell() {
  const [tab, setTab] = useState<TabKey>('energy');
  const settings = useSettings();
  const { t } = useI18n();

  const tabs = useMemo<(LeftTabItem & { key: TabKey })[]>(
    () => [
      { key: 'energy', label: settings.energyPageLabel, emoji: '⚡︎' },
      { key: 'tokens', label: t('tab.tokens'), emoji: '✚' },
    ],
    [settings.energyPageLabel, t],
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom', 'left', 'right']}>
      <UiScaleProvider>
        <View style={styles.row}>
          <LeftTabBar items={tabs} activeKey={tab} onChange={(key) => setTab(key as TabKey)} />
          <View style={styles.content}>
            {tab === 'energy' ? <EnergyScreen /> : <TokensPanel />}
          </View>
        </View>
      </UiScaleProvider>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    alignSelf: 'stretch',
    width: '100%',
    height: '100%',
    backgroundColor: colors.bg,
    overflow: 'hidden',
  },
  row: {
    flex: 1,
    alignSelf: 'stretch',
    flexDirection: 'row',
    minHeight: 0,
    minWidth: 0,
    overflow: 'hidden',
  },
  content: {
    flex: 1,
    alignSelf: 'stretch',
    minHeight: 0,
    minWidth: 0,
    overflow: 'hidden',
  },
});
