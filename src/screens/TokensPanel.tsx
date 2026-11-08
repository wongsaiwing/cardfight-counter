import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { CounterButton } from '../components/CounterButton';
import { TokenAddModal } from '../components/TokenAddModal';
import { TokenRow } from '../components/TokenRow';
import { useUiScale } from '../layout/ui-scale';
import { useCounters } from '../state/counters';
import { colors, radius, spacing } from '../theme';

interface TokensPanelProps {
  scrollable: boolean;
}

export function TokensPanel({ scrollable }: TokensPanelProps) {
  const {
    tokens,
    resetTokenCounts,
    addTokenByName,
    renameTokenById,
    removeTokenById,
    incrementToken,
    decrementToken,
  } = useCounters();
  const { s } = useUiScale();
  const [addOpen, setAddOpen] = useState(false);

  const countsAllZero = tokens.length === 0 || tokens.every((t) => t.count === 0);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        safe: {
          flex: 1,
          minHeight: 0,
          minWidth: 0,
          backgroundColor: colors.bg,
        },
        topBar: {
          flexDirection: 'row',
          justifyContent: 'flex-end',
          alignItems: 'center',
          gap: s(spacing.sm),
          paddingHorizontal: s(spacing.md),
          paddingVertical: s(spacing.sm),
        },
        smallBtn: {
          minHeight: s(52),
          paddingVertical: s(spacing.sm),
          paddingHorizontal: s(spacing.lg),
          borderRadius: s(radius.md),
        },
        body: {
          flex: 1,
          minHeight: 0,
          paddingHorizontal: s(spacing.md),
        },
        pageTitle: {
          color: colors.textDim,
          fontSize: s(14),
          fontWeight: '800',
          letterSpacing: s(6),
          textAlign: 'center',
          marginBottom: s(spacing.sm),
        },
        scroll: {
          flex: 1,
          minHeight: 0,
        },
        scrollContent: {
          paddingBottom: s(spacing.sm),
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
    [s],
  );

  const list = (
    <View>
      {tokens.length === 0 ? (
        <Text style={styles.empty}>按右上角 ⚙ 新增 Token。點列表名稱可改名。</Text>
      ) : (
        tokens.map((token) => (
          <TokenRow
            key={token.id}
            token={token}
            onIncrement={incrementToken}
            onDecrement={decrementToken}
            onRemove={removeTokenById}
            onRename={renameTokenById}
          />
        ))
      )}
    </View>
  );

  return (
    <View style={styles.safe}>
      <View style={styles.topBar}>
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
          accessibilityLabel="新增 Token"
          onPress={() => setAddOpen(true)}
          style={styles.smallBtn}
          compact
        />
      </View>

      <View style={styles.body}>
        <Text style={styles.pageTitle}>Token</Text>
        {scrollable ? (
          <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
            {list}
          </ScrollView>
        ) : (
          list
        )}
      </View>

      {addOpen ? (
        <TokenAddModal
          visible
          onClose={() => setAddOpen(false)}
          onAdd={addTokenByName}
        />
      ) : null}
    </View>
  );
}
