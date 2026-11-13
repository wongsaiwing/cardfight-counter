import { memo, useCallback, useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Token } from '../domain/tokens';
import { useI18n } from '../i18n';
import { useDisplayGutter } from '../layout/display-gutter';
import { useUiScale } from '../layout/ui-scale';
import { TOKEN_CARD_HEIGHT } from '../screens/token-grid';
import { colors, radius, spacing } from '../theme';

interface TokenRowProps {
  token: Token;
  onIncrement: (id: string) => void;
  onDecrement: (id: string) => void;
  onRename: (id: string, name: string) => void;
  onRemove?: (id: string) => void;
  /** 橫向卡片：名稱置中；底列全闊 ＋／−。 */
  layout?: 'full' | 'grid';
  /** 量度到嘅卡片高度（pt），用嚟縮放字。 */
  cardHeight?: number;
}

function TokenRowComponent({
  token,
  onIncrement,
  onDecrement,
  onRename,
  onRemove,
  layout = 'full',
  cardHeight,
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
          flexDirection: isGrid ? 'column' : 'row',
          alignItems: isGrid ? 'stretch' : 'center',
          justifyContent: isGrid ? 'flex-start' : 'space-between',
          backgroundColor: colors.surface,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          borderRadius: s(radius.md),
          paddingLeft: isGrid ? 0 : s(spacing.md),
          paddingRight: isGrid ? 0 : s(spacing.md),
          paddingVertical: isGrid ? 0 : s(spacing.md),
          marginBottom: isGrid ? 0 : s(spacing.sm),
          gap: isGrid ? 0 : s(spacing.sm),
          minWidth: 0,
          width: isGrid ? '100%' : undefined,
          height: isGrid ? '100%' : undefined,
          overflow: 'hidden',
        },
        nameBody: {
          flex: 4,
          minHeight: 0,
          justifyContent: 'center',
          alignItems: 'center',
          paddingHorizontal: s(spacing.xs),
        },
        nameWrap: {
          flex: isGrid ? undefined : 1,
          minWidth: 0,
          justifyContent: 'center',
          alignItems: isGrid ? 'center' : 'flex-start',
          width: isGrid ? '100%' : undefined,
        },
        name: {
          color: colors.text,
          fontSize: isGrid
            ? cardHeight && cardHeight > 0
              ? Math.max(s(12), Math.round((cardHeight * 16) / TOKEN_CARD_HEIGHT))
              : s(16)
            : s(20),
          lineHeight: isGrid
            ? cardHeight && cardHeight > 0
              ? Math.max(s(14), Math.round((cardHeight * 20) / TOKEN_CARD_HEIGHT))
              : s(20)
            : s(24),
          fontWeight: '600',
          textAlign: isGrid ? 'center' : 'left',
        },
        nameInput: {
          color: colors.text,
          fontSize: s(isGrid ? 14 : 18),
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
        countOnCard: {
          color: colors.text,
          fontSize:
            cardHeight && cardHeight > 0
              ? Math.max(s(16), Math.round((cardHeight * 26) / TOKEN_CARD_HEIGHT))
              : s(22),
          lineHeight:
            cardHeight && cardHeight > 0
              ? Math.max(s(18), Math.round((cardHeight * 30) / TOKEN_CARD_HEIGHT))
              : s(26),
          fontWeight: '800',
          fontVariant: ['tabular-nums'],
          textAlign: 'center',
          marginTop: s(2),
        },
        stepperRow: {
          flex: 1,
          minHeight: 0,
          flexDirection: 'row',
          alignSelf: 'stretch',
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: colors.border,
          backgroundColor: colors.surfaceAlt,
        },
        halfBtn: {
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.surfaceAlt,
        },
        halfBtnLeft: {
          borderBottomLeftRadius: s(radius.md),
        },
        halfBtnRight: {
          borderBottomRightRadius: s(radius.md),
        },
        vDivider: {
          width: StyleSheet.hairlineWidth,
          backgroundColor: colors.border,
          alignSelf: 'stretch',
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
          fontSize: isGrid
            ? cardHeight && cardHeight > 0
              ? Math.max(s(14), Math.round((cardHeight * 20) / TOKEN_CARD_HEIGHT))
              : s(20)
            : s(26),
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
    [cardHeight, gridNameInset, isGrid, s, touch],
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
      <Text
        style={styles.name}
        numberOfLines={3}
        adjustsFontSizeToFit
        minimumFontScale={0.55}
      >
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
          <View style={styles.nameBody}>
            <View style={styles.nameWrap}>{nameBlock}</View>
            {!editing ? <Text style={styles.countOnCard}>{token.count}</Text> : null}
          </View>
          <View style={styles.stepperRow}>
            <Pressable
              testID={`increment-${token.id}`}
              accessibilityRole="button"
              accessibilityLabel={t('tokenRow.incrementA11y', { name: token.name })}
              onPress={() => onIncrement(token.id)}
              style={({ pressed }) => [
                styles.halfBtn,
                styles.halfBtnLeft,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.stepText}>＋</Text>
            </Pressable>
            <View style={styles.vDivider} />
            <Pressable
              testID={`decrement-${token.id}`}
              accessibilityRole="button"
              accessibilityLabel={t('tokenRow.decrementA11y', { name: token.name })}
              onPress={() => onDecrement(token.id)}
              style={({ pressed }) => [
                styles.halfBtn,
                styles.halfBtnRight,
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
    prev.layout === next.layout &&
    prev.cardHeight === next.cardHeight
  );
}

export const TokenRow = memo(TokenRowComponent, tokenRowPropsEqual);
