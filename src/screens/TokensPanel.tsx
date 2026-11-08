import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { CounterButton } from '../components/CounterButton';
import { HiddenScrollView } from '../components/HiddenScrollView';
import { TokenAddSlot } from '../components/TokenAddSlot';
import { TokenSettingsModal } from '../components/TokenSettingsModal';
import { TokenRow } from '../components/TokenRow';
import { useI18n } from '../i18n';
import { useUiScale } from '../layout/ui-scale';
import { useCountersActions, useTokenPresets, useTokens } from '../state/counters';
import type { Token } from '../domain/tokens';
import { colors, radius, spacing } from '../theme';

type GridCell = Token | 'add';

function pairGridCells(tokens: Token[]): GridCell[][] {
  const cells: GridCell[] = [...tokens, 'add'];
  const rows: GridCell[][] = [];
  for (let i = 0; i < cells.length; i += 2) {
    rows.push(cells.slice(i, i + 2));
  }
  return rows;
}

/** Token 列表：一屏內可拖曳捲動，唔顯示卷軸。 */
export function TokensPanel() {
  const tokens = useTokens();
  const { tokenPresets, activeTokenPresetId } = useTokenPresets();
  const {
    resetTokenCounts,
    addTokenByName,
    renameTokenById,
    removeTokenById,
    incrementToken,
    decrementToken,
    createTokenPresetByName,
    renameTokenPresetById,
    deleteTokenPresetById,
    switchTokenPresetById,
  } = useCountersActions();
  const { t } = useI18n();
  const { s, touch } = useUiScale();
  const [settingsOpen, setSettingsOpen] = useState(false);

  const countsAllZero = tokens.length === 0 || tokens.every((t) => t.count === 0);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        safe: {
          flex: 1,
          minHeight: 0,
          minWidth: 0,
          backgroundColor: colors.bg,
          overflow: 'hidden',
        },
        header: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: s(spacing.sm),
          paddingHorizontal: s(spacing.md),
          paddingVertical: s(spacing.sm),
          minHeight: touch(52),
        },
        headerActions: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: s(spacing.sm),
          flexShrink: 0,
        },
        pageTitle: {
          flex: 1,
          minWidth: 0,
          color: colors.textDim,
          fontSize: s(14),
          fontWeight: '800',
          letterSpacing: s(6),
        },
        smallBtn: {
          minHeight: touch(52),
          paddingVertical: s(spacing.sm),
          paddingHorizontal: s(spacing.lg),
          borderRadius: s(radius.md),
        },
        body: {
          flex: 1,
          minHeight: 0,
          paddingHorizontal: s(spacing.md),
          overflow: 'hidden',
        },
        listScroll: {
          flex: 1,
          minHeight: 0,
        },
        listContent: {
          flexGrow: 1,
          paddingBottom: s(spacing.sm),
        },
        gridRow: {
          flexDirection: 'row',
          alignItems: 'stretch',
          gap: s(spacing.sm),
          marginBottom: s(spacing.sm),
        },
        gridCell: {
          flex: 1,
          maxWidth: '50%',
          minWidth: 0,
        },
      }),
    [s, touch],
  );

  const gridRows = useMemo(() => pairGridCells(tokens), [tokens]);

  return (
    <View style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.pageTitle} numberOfLines={1}>
          {t('tab.tokens')}
        </Text>
        <View style={styles.headerActions}>
          <CounterButton
            label="↺"
            variant="ghost"
            testID="token-reset"
            accessibilityLabel={t('token.resetA11y')}
            disabled={countsAllZero}
            onPress={resetTokenCounts}
            style={styles.smallBtn}
            compact
          />
          <CounterButton
            label="⚙"
            variant="ghost"
            testID="token-settings"
            accessibilityLabel={t('token.settingsA11y')}
            onPress={() => setSettingsOpen(true)}
            style={styles.smallBtn}
            compact
          />
        </View>
      </View>

      <View style={styles.body}>
        <HiddenScrollView style={styles.listScroll} contentContainerStyle={styles.listContent}>
          {gridRows.map((row, rowIndex) => (
            <View key={rowIndex} style={styles.gridRow}>
              {row.map((cell, cellIndex) => (
                <View key={cell === 'add' ? `add-${rowIndex}-${cellIndex}` : cell.id} style={styles.gridCell}>
                  {cell === 'add' ? (
                    <TokenAddSlot onAdd={addTokenByName} />
                  ) : (
                    <TokenRow
                      layout="grid"
                      token={cell}
                      onIncrement={incrementToken}
                      onDecrement={decrementToken}
                      onRename={renameTokenById}
                    />
                  )}
                </View>
              ))}
            </View>
          ))}
        </HiddenScrollView>
      </View>

      {settingsOpen ? (
        <TokenSettingsModal
          visible
          presets={tokenPresets}
          activePresetId={activeTokenPresetId}
          tokens={tokens}
          onClose={() => setSettingsOpen(false)}
          onSwitchPreset={switchTokenPresetById}
          onCreatePreset={createTokenPresetByName}
          onRenamePreset={renameTokenPresetById}
          onDeletePreset={deleteTokenPresetById}
          onRemoveToken={removeTokenById}
        />
      ) : null}
    </View>
  );
}
