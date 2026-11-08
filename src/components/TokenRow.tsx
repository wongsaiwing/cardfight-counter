import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Token } from '../domain/tokens';
import { useUiScale } from '../layout/ui-scale';
import { colors, radius, spacing } from '../theme';

interface TokenRowProps {
  token: Token;
  onIncrement: (id: string) => void;
  onDecrement: (id: string) => void;
  onRemove: (id: string) => void;
}

export function TokenRow({ token, onIncrement, onDecrement, onRemove }: TokenRowProps) {
  const { s } = useUiScale();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        row: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: colors.surface,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          borderRadius: s(radius.md),
          paddingHorizontal: s(spacing.md),
          paddingVertical: s(spacing.md),
          marginBottom: s(spacing.sm),
          gap: s(spacing.sm),
          minWidth: 0,
        },
        name: {
          flex: 1,
          color: colors.text,
          fontSize: s(20),
          fontWeight: '600',
          minWidth: 0,
        },
        controls: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: s(spacing.sm),
          flexShrink: 0,
        },
        stepBtn: {
          width: s(52),
          height: s(52),
          borderRadius: s(26),
          backgroundColor: colors.surfaceAlt,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          alignItems: 'center',
          justifyContent: 'center',
        },
        stepText: {
          color: colors.text,
          fontSize: s(26),
          fontWeight: '700',
        },
        count: {
          color: colors.text,
          fontSize: s(28),
          fontWeight: '800',
          fontVariant: ['tabular-nums'],
          minWidth: s(40),
          textAlign: 'center',
        },
        removeBtn: {
          width: s(44),
          height: s(52),
          alignItems: 'center',
          justifyContent: 'center',
        },
        removeText: {
          color: colors.textDim,
          fontSize: s(20),
        },
        pressed: {
          opacity: 0.6,
        },
      }),
    [s],
  );

  return (
    <View style={styles.row}>
      <Text style={styles.name} numberOfLines={1}>
        {token.name}
      </Text>
      <View style={styles.controls}>
        <Pressable
          testID={`decrement-${token.id}`}
          accessibilityRole="button"
          accessibilityLabel={`${token.name} 減一`}
          onPress={() => onDecrement(token.id)}
          style={({ pressed }) => [styles.stepBtn, pressed && styles.pressed]}
        >
          <Text style={styles.stepText}>−</Text>
        </Pressable>
        <Text style={styles.count}>{token.count}</Text>
        <Pressable
          testID={`increment-${token.id}`}
          accessibilityRole="button"
          accessibilityLabel={`${token.name} 加一`}
          onPress={() => onIncrement(token.id)}
          style={({ pressed }) => [styles.stepBtn, pressed && styles.pressed]}
        >
          <Text style={styles.stepText}>＋</Text>
        </Pressable>
        <Pressable
          testID={`remove-${token.id}`}
          accessibilityRole="button"
          accessibilityLabel={`移除 ${token.name}`}
          onPress={() => onRemove(token.id)}
          style={({ pressed }) => [styles.removeBtn, pressed && styles.pressed]}
        >
          <Text style={styles.removeText}>✕</Text>
        </Pressable>
      </View>
    </View>
  );
}
