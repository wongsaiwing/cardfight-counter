import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { LeftTabBar, type LeftTabItem } from '../components/LeftTabBar';
import { TokenProfileMenu, TokenTabControls } from '../components/TokenTabControls';
import { tabGlyph } from '../components/toolbar-glyphs';
import { bodyShellInsets, useDisplayGutter } from '../layout/display-gutter';
import { UiScaleProvider, useUiScale } from '../layout/ui-scale';
import { spacing, colors } from '../theme';
import { EnergyScreen } from '../screens/EnergyScreen';
import { TokensPanel } from '../screens/TokensPanel';
import { useI18n } from '../i18n';
import { displayPresetName } from '../i18n/preset-display-name';
import { useSettings, useTokenPresets } from '../state/counters';

type TabKey = 'energy' | 'tokens';

/**
 * 主畫面：左欄上下各半分頁 ＋ 右側內容區。
 */
export default function HomeShell() {
  const [tab, setTab] = useState<TabKey>('energy');
  const settings = useSettings();
  const { tokenPresets, activeTokenPresetId } = useTokenPresets();
  const { t } = useI18n();
  const activePreset = tokenPresets.find((preset) => preset.id === activeTokenPresetId);
  const tokenTabLabel = activePreset
    ? displayPresetName(activePreset.name, t)
    : t('preset.defaultName');

  const tabs = useMemo<(LeftTabItem & { key: TabKey })[]>(
    () => [
      { key: 'energy', label: settings.energyPageLabel, icon: tabGlyph.energy },
      { key: 'tokens', label: tokenTabLabel, icon: tabGlyph.tokens },
    ],
    [settings.energyPageLabel, tokenTabLabel],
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
    if (key === 'tokens' && tab === 'tokens' && tokenEditMode) {
      setPresetMenuOpen((open) => !open);
      return;
    }
    setPresetMenuOpen(false);
    if (key !== 'tokens') {
      setTokenEditMode(false);
    }
    setTab(key);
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
          releaseOverflow={presetMenuOpen}
          labelMenu={
            tab === 'tokens' && tokenEditMode && presetMenuOpen
              ? {
                  key: 'tokens',
                  content: <TokenProfileMenu onClose={() => setPresetMenuOpen(false)} />,
                }
              : null
          }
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
