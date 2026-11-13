import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { LeftTabBar, type LeftTabItem } from '../components/LeftTabBar';
import { TokenTabControls } from '../components/TokenTabControls';
import { tabGlyph } from '../components/toolbar-glyphs';
import { bodyShellInsets, useDisplayGutter } from '../layout/display-gutter';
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
  const [tokenEditMode, setTokenEditMode] = useState(false);
  const bodyShell = useMemo(() => bodyShellInsets(gutter, s(spacing.sm)), [gutter, s]);
  const menuLayerStyle = useMemo(
    () => [
      styles.menuLayer,
      {
        flexBasis: '18%',
        minWidth: s(100),
        maxWidth: '24%',
      },
    ],
    [s],
  );
  const bodyLayerStyle = useMemo(
    () => [
      styles.bodyLayer,
      {
        paddingTop: bodyShell.paddingTop,
        paddingBottom: tab === 'tokens' ? 0 : bodyShell.paddingBottom,
        paddingRight: bodyShell.paddingRight,
      },
    ],
    [bodyShell.paddingBottom, bodyShell.paddingRight, bodyShell.paddingTop, tab],
  );

  const changeTab = (key: TabKey) => {
    if (key !== 'tokens') {
      setTokenEditMode(false);
    }
    setTab(key);
  };

  return (
    <View style={styles.row}>
      <View style={menuLayerStyle} testID="side-menu-layer">
        <LeftTabBar
          items={tabs}
          activeKey={tab}
          onChange={(key) => changeTab(key as TabKey)}
          tabOverlay={
            tab === 'tokens'
              ? {
                  key: 'tokens',
                  content: (
                    <TokenTabControls
                      editMode={tokenEditMode}
                      onToggleEdit={() => setTokenEditMode((on) => !on)}
                    />
                  ),
                }
              : null
          }
        />
      </View>
      <View style={bodyLayerStyle} testID="body-layer">
        <View style={styles.bodyContent} testID="body-content">
          {tab === 'energy' ? <EnergyScreen /> : <TokensPanel editMode={tokenEditMode} />}
        </View>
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
  menuLayer: {
    flexGrow: 0,
    flexShrink: 0,
    alignSelf: 'stretch',
    minHeight: 0,
    height: '100%',
    overflow: 'hidden',
  },
  bodyLayer: {
    flex: 1,
    alignSelf: 'stretch',
    minHeight: 0,
    minWidth: 0,
    overflow: 'hidden',
    backgroundColor: colors.bg,
  },
  bodyContent: {
    flex: 1,
    alignSelf: 'stretch',
    minHeight: 0,
    minWidth: 0,
    overflow: 'hidden',
  },
});
