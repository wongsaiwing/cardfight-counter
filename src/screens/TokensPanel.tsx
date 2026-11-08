import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { CounterButton } from '../components/CounterButton';
import { HiddenScrollView } from '../components/HiddenScrollView';
import { TokenSettingsModal } from '../components/TokenSettingsModal';
import { TokenRow } from '../components/TokenRow';
import { useUiScale } from '../layout/ui-scale';
import { useCountersActions, useTokenPresets, useTokens } from '../state/counters';
import type { Token } from '../domain/tokens';
import { colors, radius, spacing } from '../theme';

function pairTokens(tokens: Token[]): Token[][] {
  const rows: Token[][] = [];
  for (let i = 0; i < tokens.length; i += 2) {
    rows.push(tokens.slice(i, i + 2));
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
        empty: {
          color: colors.textDim,
          fontSize: s(15),
          textAlign: 'center',
          marginTop: s(spacing.lg),
          paddingHorizontal: s(spacing.sm),
          lineHeight: s(20),
        },
      }),
    [s, touch],
  );

  return (
    <View style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.pageTitle} numberOfLines={1}>
          Token
        </Text>
        <View style={styles.headerActions}>
          <CounterButton
            label="↺"
            variant="ghost"
            testID="token-reset"
            accessibilityLabel="重置 Token 數量"
            disabled={countsAllZero}
            onPress={resetTokenCounts}
            style={styles.smallBtn}
            compact
          />
          <CounterButton
            label="⚙"
            variant="ghost"
            testID="token-settings"
            accessibilityLabel="Token 設定"
            onPress={() => setSettingsOpen(true)}
            style={styles.smallBtn}
            compact
          />
        </View>
      </View>

      <View style={styles.body}>
        {tokens.length === 0 ? (
          <Text style={styles.empty}>按右上角 ⚙ 在設定中新增或移除 Token。點列表名稱可改名。</Text>
        ) : (
          <HiddenScrollView style={styles.listScroll} contentContainerStyle={styles.listContent}>
            {pairTokens(tokens).map((pair, rowIndex) => (
              <View key={rowIndex} style={styles.gridRow}>
                {pair.map((token) => (
                  <View key={token.id} style={styles.gridCell}>
                    <TokenRow
                      layout="grid"
                      token={token}
                      onIncrement={incrementToken}
                      onDecrement={decrementToken}
                      onRename={renameTokenById}
                    />
                  </View>
                ))}
              </View>
            ))}
          </HiddenScrollView>
        )}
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
          onAddToken={addTokenByName}
          onRemoveToken={removeTokenById}
        />
      ) : null}
    </View>
  );
}
