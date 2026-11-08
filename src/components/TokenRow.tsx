import { memo, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Token } from '../domain/tokens';
import { useUiScale } from '../layout/ui-scale';
import { colors, radius, spacing } from '../theme';

interface TokenRowProps {
  token: Token;
  onIncrement: (id: string) => void;
  onDecrement: (id: string) => void;
  onRename: (id: string, name: string) => void;
}

function TokenRowComponent({
  token,
  onIncrement,
  onDecrement,
  onRename,
}: TokenRowProps) {
  const { s, touch } = useUiScale();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(token.name);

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
        nameWrap: {
          flex: 1,
          minWidth: 0,
        },
        name: {
          color: colors.text,
          fontSize: s(20),
          fontWeight: '600',
        },
        nameInput: {
          color: colors.text,
          fontSize: s(18),
          fontWeight: '600',
          backgroundColor: colors.surfaceAlt,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          borderRadius: s(radius.sm),
          paddingHorizontal: s(spacing.sm),
          paddingVertical: s(spacing.xs),
          minHeight: touch(40),
        },
        controls: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: s(spacing.sm),
          flexShrink: 0,
        },
        stepBtn: {
          width: touch(52),
          height: touch(52),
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
        pressed: {
          opacity: 0.6,
        },
      }),
    [s, touch],
  );

  const commitRename = () => {
    const trimmed = draft.trim();
    if (trimmed !== '' && trimmed !== token.name) {
      onRename(token.id, trimmed);
    } else {
      setDraft(token.name);
    }
    setEditing(false);
  };

  return (
    <View style={styles.row}>
      <View style={styles.nameWrap}>
        {editing ? (
          <TextInput
            testID={`rename-${token.id}`}
            style={styles.nameInput}
            value={draft}
            onChangeText={setDraft}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={commitRename}
            onBlur={commitRename}
            maxLength={40}
          />
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`編輯 ${token.name} 名稱`}
            onPress={() => {
              setDraft(token.name);
              setEditing(true);
            }}
            style={({ pressed }) => [pressed && styles.pressed]}
          >
            <Text style={styles.name} numberOfLines={2}>
              {token.name}
            </Text>
          </Pressable>
        )}
      </View>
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
      </View>
    </View>
  );
}

function tokenRowPropsEqual(prev: TokenRowProps, next: TokenRowProps): boolean {
  return (
    prev.token.id === next.token.id &&
    prev.token.name === next.token.name &&
    prev.token.count === next.token.count &&
    prev.onIncrement === next.onIncrement &&
    prev.onDecrement === next.onDecrement &&
    prev.onRename === next.onRename
  );
}

export const TokenRow = memo(TokenRowComponent, tokenRowPropsEqual);
