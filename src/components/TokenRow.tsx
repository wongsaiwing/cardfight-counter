import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Token } from '../domain/tokens';
import { colors, radius, spacing } from '../theme';

interface TokenRowProps {
  token: Token;
  onIncrement: (id: string) => void;
  onDecrement: (id: string) => void;
  onRemove: (id: string) => void;
}

export function TokenRow({ token, onIncrement, onDecrement, onRemove }: TokenRowProps) {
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

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  name: {
    flex: 1,
    color: colors.text,
    fontSize: 20,
    fontWeight: '600',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  stepBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.surfaceAlt,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '700',
  },
  count: {
    color: colors.text,
    fontSize: 30,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    minWidth: 44,
    textAlign: 'center',
  },
  removeBtn: {
    width: 48,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeText: {
    color: colors.textDim,
    fontSize: 20,
  },
  pressed: {
    opacity: 0.6,
  },
});
