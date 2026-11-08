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
  /** 雙欄列表用：名稱置中，右欄 −／數字／＋ 直排。 */
  layout?: 'full' | 'grid';
}

function TokenRowComponent({
  token,
  onIncrement,
  onDecrement,
  onRename,
  layout = 'full',
}: TokenRowProps) {
  const { s, touch } = useUiScale();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(token.name);

  const isGrid = layout === 'grid';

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
          paddingHorizontal: s(isGrid ? spacing.sm : spacing.md),
          paddingVertical: s(isGrid ? spacing.sm : spacing.md),
          marginBottom: isGrid ? 0 : s(spacing.sm),
          gap: s(spacing.sm),
          minWidth: 0,
          flex: isGrid ? 1 : undefined,
        },
        nameWrap: {
          flex: 1,
          minWidth: 0,
          justifyContent: 'center',
          alignItems: isGrid ? 'center' : 'flex-start',
          paddingRight: s(isGrid ? spacing.xs : 0),
        },
        name: {
          color: colors.text,
          fontSize: s(isGrid ? 17 : 20),
          lineHeight: s(isGrid ? 22 : 24),
          fontWeight: '600',
          textAlign: isGrid ? 'center' : 'left',
        },
        nameInput: {
          color: colors.text,
          fontSize: s(isGrid ? 17 : 18),
          fontWeight: '600',
          textAlign: isGrid ? 'center' : 'left',
          backgroundColor: colors.surfaceAlt,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          borderRadius: s(radius.sm),
          paddingHorizontal: s(spacing.sm),
          paddingVertical: s(spacing.xs),
          minHeight: touch(40),
          width: isGrid ? '100%' : undefined,
        },
        controls: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: s(spacing.sm),
          flexShrink: 0,
        },
        stepperAside: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: s(spacing.xs),
          flexShrink: 0,
        },
        stepperCol: {
          flexDirection: 'column',
          alignItems: 'center',
          gap: s(spacing.xs),
        },
        stepBtn: {
          width: touch(isGrid ? 44 : 52),
          height: touch(isGrid ? 44 : 52),
          borderRadius: touch(isGrid ? 22 : 26),
          backgroundColor: colors.surfaceAlt,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          alignItems: 'center',
          justifyContent: 'center',
        },
        stepText: {
          color: colors.text,
          fontSize: s(isGrid ? 22 : 26),
          fontWeight: '700',
        },
        count: {
          color: colors.text,
          fontSize: s(isGrid ? 20 : 28),
          fontWeight: '800',
          fontVariant: ['tabular-nums'],
          minWidth: s(isGrid ? 28 : 40),
          textAlign: 'center',
        },
        pressed: {
          opacity: 0.6,
        },
      }),
    [isGrid, s, touch],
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
            style={({ pressed }) => [
              isGrid && { width: '100%', alignItems: 'center' },
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.name} numberOfLines={isGrid ? 1 : 2}>
              {token.name}
            </Text>
          </Pressable>
        )}
      </View>
      {isGrid ? (
        <View style={styles.stepperAside}>
          <Text style={styles.count}>{token.count}</Text>
          <View style={styles.stepperCol}>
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
              testID={`decrement-${token.id}`}
              accessibilityRole="button"
              accessibilityLabel={`${token.name} 減一`}
              onPress={() => onDecrement(token.id)}
              style={({ pressed }) => [styles.stepBtn, pressed && styles.pressed]}
            >
              <Text style={styles.stepText}>−</Text>
            </Pressable>
          </View>
        </View>
      ) : (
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
      )}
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
    prev.onRename === next.onRename &&
    prev.layout === next.layout
  );
}

export const TokenRow = memo(TokenRowComponent, tokenRowPropsEqual);
