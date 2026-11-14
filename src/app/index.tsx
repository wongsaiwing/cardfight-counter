import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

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
  const { t } = useI18n();
  const [tokenEditMode, setTokenEditMode] = useState(false);
  const [presetMenuOpen, setPresetMenuOpen] = useState(false);
  const [chipBlockHeight, setChipBlockHeight] = useState(0);
  if ((!tokenEditMode || tab !== 'tokens') && presetMenuOpen) {
    setPresetMenuOpen(false);
  }
  const bodyShell = useMemo(() => bodyShellInsets(gutter, s(spacing.sm)), [gutter, s]);
  const menuLayerStyle = useMemo(
    () => [
      styles.menuLayer,
      {
        flexBasis: '18%',
        minWidth: s(100),
        maxWidth: '24%',
        overflow: presetMenuOpen ? ('visible' as const) : ('hidden' as const),
        zIndex: presetMenuOpen ? 6 : 1,
      },
    ],
    [presetMenuOpen, s],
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
    setPresetMenuOpen(false);
    if (key !== 'tokens') {
      setTokenEditMode(false);
    }
    setTab(key);
  };

  const onChipBlockHeight = (height: number) => {
    setChipBlockHeight((prev) => (prev === height ? prev : height));
  };

  return (
    <View style={styles.row}>
      {presetMenuOpen ? (
        <Pressable
          testID="preset-menu-dismiss"
          accessibilityRole="button"
          accessibilityLabel={t('common.cancel')}
          style={styles.menuDismiss}
          onPress={() => setPresetMenuOpen(false)}
        />
      ) : null}
      <View style={menuLayerStyle} testID="side-menu-layer">
        <LeftTabBar
          items={tabs}
          activeKey={tab}
          onChange={(key) => changeTab(key as TabKey)}
          labelBottomInset={tab === 'tokens' && tokenEditMode ? chipBlockHeight : 0}
          releaseOverflow={presetMenuOpen}
          tabOverlay={
            tab === 'tokens'
              ? {
                  key: 'tokens',
                  content: (
                    <TokenTabControls
                      // Remount clears an armed reset when edit mode changes.
                      key={tokenEditMode ? 'editing' : 'viewing'}
                      editMode={tokenEditMode}
                      onToggleEdit={() => setTokenEditMode((on) => !on)}
                      presetMenuOpen={presetMenuOpen}
                      onTogglePresetMenu={() => setPresetMenuOpen((open) => !open)}
                      onClosePresetMenu={() => setPresetMenuOpen(false)}
                      onChipBlockHeight={onChipBlockHeight}
                    />
                  ),
                }
              : null
          }
        />
      </View>
      <View style={bodyLayerStyle} testID="body-layer">
        <View style={styles.bodyContent} testID="body-content">
          {tab === 'energy' ? (
            <EnergyScreen />
          ) : (
            <TokensPanel
              editMode={tokenEditMode}
              onEnterEditMode={() => setTokenEditMode(true)}
            />
          )}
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
  menuDismiss: {
    ...StyleSheet.absoluteFill,
    zIndex: 4,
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
