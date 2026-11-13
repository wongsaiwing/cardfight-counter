import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useI18n } from '../i18n';
import { useUiScale } from '../layout/ui-scale';
import { TOKEN_CARD_HEIGHT } from '../screens/token-grid';
import { colors, radius, spacing } from '../theme';

interface TokenAddSlotProps {
  onAdd: (name: string) => void;
  /** Measured card height (pt), for scaling type like token cards. */
  cardHeight?: number;
}

export function TokenAddSlot({ onAdd, cardHeight }: TokenAddSlotProps) {
  const { t } = useI18n();
  const { s } = useUiScale();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');

  const styles = useMemo(
    () =>
      StyleSheet.create({
        cell: {
          width: '100%',
          height: '100%',
          flexDirection: 'column',
          borderRadius: s(radius.md),
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          borderStyle: 'dashed',
          backgroundColor: colors.surface,
          alignItems: 'stretch',
          justifyContent: 'center',
          overflow: 'hidden',
        },
        cellEditing: {
          justifyContent: 'flex-start',
          borderStyle: 'solid',
        },
        cellIdle: {
          alignItems: 'center',
        },
        plus: {
          color: colors.textDim,
          fontSize: s(32),
          fontWeight: '300',
          lineHeight: s(36),
        },
        nameBody: {
          flex: 4,
          minHeight: 0,
          justifyContent: 'center',
          alignItems: 'center',
          paddingHorizontal: s(spacing.xs),
        },
        input: {
          width: '100%',
          minWidth: 0,
          color: colors.text,
          fontSize:
            cardHeight && cardHeight > 0
              ? Math.max(s(12), Math.round((cardHeight * 16) / TOKEN_CARD_HEIGHT))
              : s(16),
          lineHeight:
            cardHeight && cardHeight > 0
              ? Math.max(s(14), Math.round((cardHeight * 20) / TOKEN_CARD_HEIGHT))
              : s(20),
          fontWeight: '600',
          textAlign: 'center',
          backgroundColor: 'transparent',
          paddingHorizontal: s(spacing.xs),
          paddingVertical: 0,
        },
        actionRow: {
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
        },
        halfBtnLeft: {
          borderBottomLeftRadius: s(radius.md),
          backgroundColor: colors.accent,
        },
        halfBtnRight: {
          borderBottomRightRadius: s(radius.md),
          backgroundColor: colors.surfaceAlt,
        },
        vDivider: {
          width: StyleSheet.hairlineWidth,
          backgroundColor: colors.border,
          alignSelf: 'stretch',
        },
        addText: {
          color: colors.bg,
          fontWeight: '800',
          fontSize:
            cardHeight && cardHeight > 0
              ? Math.max(s(12), Math.round((cardHeight * 14) / TOKEN_CARD_HEIGHT))
              : s(14),
        },
        cancelText: {
          color: colors.text,
          fontWeight: '700',
          fontSize:
            cardHeight && cardHeight > 0
              ? Math.max(s(12), Math.round((cardHeight * 14) / TOKEN_CARD_HEIGHT))
              : s(14),
        },
        disabled: {
          opacity: 0.4,
        },
        pressed: {
          opacity: 0.65,
        },
      }),
    [cardHeight, s],
  );

  const reset = () => {
    setDraft('');
    setEditing(false);
  };

  const commit = () => {
    const trimmed = draft.trim();
    if (trimmed === '') {
      return;
    }
    onAdd(trimmed);
    reset();
  };

  const canSubmit = draft.trim() !== '';

  if (editing) {
    return (
      <View style={[styles.cell, styles.cellEditing]}>
        <View style={styles.nameBody}>
          <TextInput
            testID="token-name-input"
            style={styles.input}
            value={draft}
            onChangeText={setDraft}
            placeholder={t('token.addPlaceholder')}
            placeholderTextColor={colors.textDim}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={commit}
            maxLength={40}
          />
        </View>
        <View style={styles.actionRow}>
          <Pressable
            testID="submit-token"
            accessibilityRole="button"
            accessibilityLabel={t('token.addSubmitA11y')}
            disabled={!canSubmit}
            onPress={commit}
            style={({ pressed }) => [
              styles.halfBtn,
              styles.halfBtnLeft,
              !canSubmit && styles.disabled,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.addText}>{t('token.addSubmit')}</Text>
          </Pressable>
          <View style={styles.vDivider} />
          <Pressable
            testID="cancel-token-add"
            accessibilityRole="button"
            accessibilityLabel={t('token.addCancelA11y')}
            onPress={reset}
            style={({ pressed }) => [
              styles.halfBtn,
              styles.halfBtnRight,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.cancelText}>{t('token.addCancel')}</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <Pressable
      testID="token-add-slot"
      accessibilityRole="button"
      accessibilityLabel={t('token.addA11y')}
      onPress={() => setEditing(true)}
      style={({ pressed }) => [styles.cell, styles.cellIdle, pressed && styles.pressed]}
    >
      <Text style={styles.plus}>＋</Text>
    </Pressable>
  );
}
