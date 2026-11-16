import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { LeftTabBar, type LeftTabItem } from '../components/LeftTabBar';
import { TokenProfileList, TokenTabControls } from '../components/TokenTabControls';
import { tabGlyph } from '../components/toolbar-glyphs';
import { bodyShellInsets, useDisplayGutter } from '../layout/display-gutter';
import { UiScaleProvider, useUiScale } from '../layout/ui-scale';
import { spacing, colors } from '../theme';
import { EnergyScreen } from '../screens/EnergyScreen';
import { TokensPanel } from '../screens/TokensPanel';
import { useI18n } from '../i18n';
import { displayPresetName } from '../i18n/preset-display-name';
import { useCountersActions, useSettings, useTokenPresets } from '../state/counters';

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
  const { tokenPresets, activeTokenPresetId } = useTokenPresets();
  const { renameTokenPresetById } = useCountersActions();
  const activePreset = tokenPresets.find((preset) => preset.id === activeTokenPresetId);
  const profileName = activePreset
    ? displayPresetName(activePreset.name, t)
    : t('preset.defaultName');
  const [nameDraft, setNameDraft] = useState(profileName);
  const [seenProfileName, setSeenProfileName] = useState(profileName);
  if (profileName !== seenProfileName) {
    setSeenProfileName(profileName);
    setNameDraft(profileName);
  }
  const commitProfileName = (value: string) => {
    const trimmed = value.trim();
    if (!activePreset || trimmed === '' || trimmed === activePreset.name) {
      setNameDraft(profileName);
      return;
    }
    renameTokenPresetById(activePreset.id, trimmed);
  };
  const [tokenEditMode, setTokenEditMode] = useState(false);
  const bodyShell = useMemo(() => bodyShellInsets(gutter, s(spacing.sm)), [gutter, s]);
  const menuLayerStyle = useMemo(
    () => [
      styles.menuLayer,
      {
        flexBasis: '18%',
        minWidth: s(100),
        maxWidth: '24%',
        overflow: 'hidden' as const,
        zIndex: 1,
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

  const editingProfile = tab === 'tokens' && tokenEditMode;

  return (
    <View style={styles.row}>
      <View style={menuLayerStyle} testID="side-menu-layer">
        <LeftTabBar
          items={tabs}
          activeKey={tab}
          onChange={(key) => changeTab(key as TabKey)}
          nameEditor={
            editingProfile
              ? {
                  key: 'tokens',
                  value: nameDraft,
                  onChangeText: setNameDraft,
                  onCommit: commitProfileName,
                  accessibilityLabel: t('preset.renameA11y', { name: profileName }),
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
        {editingProfile ? (
          <View
            testID="profile-action-list"
            style={{
              position: 'absolute',
              left: 0,
              top: '56%',
              width: s(168),
              maxHeight: '40%',
              zIndex: 4,
              paddingLeft: s(spacing.xs),
              paddingRight: s(spacing.sm),
            }}
          >
            <TokenProfileList />
          </View>
        ) : null}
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
