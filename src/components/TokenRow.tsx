import { memo, useCallback, useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Token } from '../domain/tokens';
import { useI18n } from '../i18n';
import { useDisplayGutter } from '../layout/display-gutter';
import { useUiScale } from '../layout/ui-scale';
import { colors, radius, spacing } from '../theme';

interface TokenRowProps {
  token: Token;
  onIncrement: (id: string) => void;
  onDecrement: (id: string) => void;
  onRename: (id: string, name: string) => void;
  onRemove?: (id: string) => void;
  /** 雙欄列表：左側名稱；加減區左邊靠右顯示數量；右側 ＋／−。 */
  layout?: 'full' | 'grid';
}

function TokenRowComponent({
  token,
  onIncrement,
  onDecrement,
  onRename,
  onRemove,
  layout = 'full',
}: TokenRowProps) {
  const { t } = useI18n();
  const { s, touch } = useUiScale();
  const gutter = useDisplayGutter();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(token.name);

  const isGrid = layout === 'grid';
  const gridNameInset = isGrid ? gutter.textLeading + s(spacing.sm) : 0;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        row: {
          flexDirection: 'row',
          alignItems: isGrid ? 'stretch' : 'center',
          justifyContent: isGrid ? 'flex-start' : 'space-between',
          backgroundColor: colors.surface,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          borderRadius: s(radius.md),
          paddingLeft: s(isGrid ? spacing.sm : spacing.md) + gridNameInset,
          paddingRight: isGrid ? 0 : s(spacing.md),
          paddingVertical: isGrid ? 0 : s(spacing.md),
          marginBottom: isGrid ? 0 : s(spacing.sm),
          gap: isGrid ? 0 : s(spacing.sm),
          minWidth: 0,
          minHeight: isGrid ? touch(88) : undefined,
          height: isGrid ? touch(88) : undefined,
          width: isGrid ? '100%' : undefined,
          overflow: 'hidden',
        },
        leftCol: {
          flex: 1,
          minWidth: 0,
          justifyContent: 'center',
          paddingVertical: s(spacing.sm),
          paddingRight: s(spacing.sm),
          paddingLeft: isGrid ? gutter.textLeading / 2 : 0,
        },
        countCol: {
          alignSelf: 'stretch',
          justifyContent: 'center',
          alignItems: 'center',
          minWidth: s(52),
          flexShrink: 0,
          paddingHorizontal: s(spacing.xs),
        },
        nameWrap: {
          flex: isGrid ? undefined : 1,
          minWidth: 0,
          justifyContent: 'center',
          alignItems: isGrid ? 'flex-start' : 'flex-start',
        },
        name: {
          color: colors.text,
          fontSize: s(isGrid ? 24 : 20),
          lineHeight: s(isGrid ? 30 : 24),
          fontWeight: '600',
          textAlign: 'left',
        },
        nameInput: {
          color: colors.text,
          fontSize: s(isGrid ? 24 : 18),
          fontWeight: '600',
          textAlign: 'left',
          backgroundColor: colors.surfaceAlt,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          borderRadius: s(radius.sm),
          paddingHorizontal: s(spacing.sm),
          paddingVertical: s(spacing.xs),
          minHeight: touch(40),
          width: isGrid ? '100%' : undefined,
        },
        countBesideStepper: {
          color: colors.text,
          fontSize: s(38),
          lineHeight: s(42),
          fontWeight: '800',
          fontVariant: ['tabular-nums'],
          textAlign: 'center',
        },
        vDivider: {
          width: StyleSheet.hairlineWidth,
          backgroundColor: colors.border,
          alignSelf: 'stretch',
        },
        stepperPanel: {
          width: s(52),
          minWidth: touch(44),
          flexDirection: 'column',
          alignSelf: 'stretch',
          backgroundColor: colors.surfaceAlt,
        },
        halfBtn: {
          flex: 1,
          minHeight: touch(44),
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.surfaceAlt,
        },
        halfBtnTop: {
          borderTopRightRadius: s(radius.md),
        },
        halfBtnBottom: {
          borderBottomRightRadius: s(radius.md),
        },
        hDivider: {
          height: StyleSheet.hairlineWidth,
          backgroundColor: colors.border,
        },
        controls: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: s(spacing.sm),
          flexShrink: 0,
        },
        stepBtn: {
          width: touch(52),
          height: touch(52),
          borderRadius: touch(26),
          backgroundColor: colors.surfaceAlt,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          alignItems: 'center',
          justifyContent: 'center',
        },
        stepText: {
          color: colors.text,
          fontSize: s(isGrid ? 24 : 26),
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
    [gridNameInset, gutter.textLeading, isGrid, s, touch],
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

  const confirmRemove = useCallback(() => {
    if (!onRemove) {
      return;
    }
    Alert.alert(
      t('token.deleteTokenTitle'),
      t('token.deleteTokenMessage', { name: token.name }),
      [
        { text: t('preset.cancel'), style: 'cancel' },
        {
          text: t('preset.delete'),
          style: 'destructive',
          onPress: () => onRemove(token.id),
        },
      ],
    );
  }, [onRemove, t, token.id, token.name]);

  const showGridActions = useCallback(() => {
    Alert.alert(token.name, undefined, [
      {
        text: t('preset.rename'),
        onPress: () => {
          setDraft(token.name);
          setEditing(true);
        },
      },
      {
        text: t('token.remove'),
        style: 'destructive',
        onPress: confirmRemove,
      },
      { text: t('preset.cancel'), style: 'cancel' },
    ]);
  }, [confirmRemove, t, token.name]);

  const nameBlock = editing ? (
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
  ) : isGrid ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('tokenRow.actionsA11y', { name: token.name })}
      onLongPress={showGridActions}
      delayLongPress={400}
      style={({ pressed }) => [{ width: '100%' }, pressed && styles.pressed]}
    >
      <Text style={styles.name} numberOfLines={1}>
        {token.name}
      </Text>
    </Pressable>
  ) : (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('tokenRow.editNameA11y', { name: token.name })}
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
  );

  return (
    <View style={styles.row}>
      {isGrid ? (
        <>
          <View style={styles.leftCol}>
            <View style={styles.nameWrap}>{nameBlock}</View>
          </View>
          <View style={styles.countCol}>
            <Text style={styles.countBesideStepper}>{token.count}</Text>
          </View>
          <View style={styles.vDivider} />
          <View style={styles.stepperPanel}>
            <Pressable
              testID={`increment-${token.id}`}
              accessibilityRole="button"
              accessibilityLabel={t('tokenRow.incrementA11y', { name: token.name })}
              onPress={() => onIncrement(token.id)}
              style={({ pressed }) => [
                styles.halfBtn,
                styles.halfBtnTop,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.stepText}>＋</Text>
            </Pressable>
            <View style={styles.hDivider} />
            <Pressable
              testID={`decrement-${token.id}`}
              accessibilityRole="button"
              accessibilityLabel={t('tokenRow.decrementA11y', { name: token.name })}
              onPress={() => onDecrement(token.id)}
              style={({ pressed }) => [
                styles.halfBtn,
                styles.halfBtnBottom,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.stepText}>−</Text>
            </Pressable>
          </View>
        </>
      ) : (
        <>
          <View style={styles.nameWrap}>{nameBlock}</View>
        </>
      )}
      {!isGrid ? (
        <View style={styles.controls}>
          <Pressable
            testID={`decrement-${token.id}`}
            accessibilityRole="button"
            accessibilityLabel={t('tokenRow.decrementA11y', { name: token.name })}
            onPress={() => onDecrement(token.id)}
            style={({ pressed }) => [styles.stepBtn, pressed && styles.pressed]}
          >
            <Text style={styles.stepText}>−</Text>
          </Pressable>
          <Text style={styles.count}>{token.count}</Text>
          <Pressable
            testID={`increment-${token.id}`}
            accessibilityRole="button"
            accessibilityLabel={t('tokenRow.incrementA11y', { name: token.name })}
            onPress={() => onIncrement(token.id)}
            style={({ pressed }) => [styles.stepBtn, pressed && styles.pressed]}
          >
            <Text style={styles.stepText}>＋</Text>
          </Pressable>
        </View>
      ) : null}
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
    prev.onRemove === next.onRemove &&
    prev.layout === next.layout
  );
}

export const TokenRow = memo(TokenRowComponent, tokenRowPropsEqual);
