import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { LeftTabBar, type LeftTabItem } from '../components/LeftTabBar';
import { tabGlyph } from '../components/toolbar-glyphs';
import { shellCornerInsets, useDisplayGutter } from '../layout/display-gutter';
import { UiScaleProvider, useUiScale } from '../layout/ui-scale';
import { spacing, colors } from '../theme';
import { EnergyScreen } from '../screens/EnergyScreen';
import { TokensPanel } from '../screens/TokensPanel';
import { useI18n } from '../i18n';
import { useSettings } from '../state/counters';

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
      { key: 'energy', label: settings.energyPageLabel, icon: tabGlyph.energy },
      { key: 'tokens', label: t('tab.tokens'), icon: tabGlyph.tokens },
    ],
    [settings.energyPageLabel, t],
  );

  return (
    <View style={styles.safe}>
      <UiScaleProvider>
        <ShellRow tabs={tabs} tab={tab} setTab={setTab} />
      </UiScaleProvider>
    </View>
  );
}

function ShellRow({
  tabs,
  tab,
  setTab,
}: {
  tabs: (LeftTabItem & { key: TabKey })[];
  tab: TabKey;
  setTab: (key: TabKey) => void;
}) {
  const gutter = useDisplayGutter();
  const { s } = useUiScale();
  const shellPad = useMemo(() => shellCornerInsets(gutter, s(spacing.sm)), [gutter, s]);
  const rowStyle = useMemo(
    () => [
      styles.row,
      {
        paddingTop: shellPad.paddingTop,
        paddingBottom: shellPad.paddingBottom,
        paddingLeft: shellPad.paddingLeft,
      },
    ],
    [shellPad.paddingBottom, shellPad.paddingLeft, shellPad.paddingTop],
  );

  return (
    <View style={rowStyle}>
      <LeftTabBar items={tabs} activeKey={tab} onChange={(key) => setTab(key as TabKey)} />
      <View style={styles.content}>
        {tab === 'energy' ? <EnergyScreen /> : <TokensPanel />}
      </View>
    </View>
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
