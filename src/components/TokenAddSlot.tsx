import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useI18n } from '../i18n';
import { useUiScale } from '../layout/ui-scale';
import { colors, radius, spacing } from '../theme';

interface TokenAddSlotProps {
  onAdd: (name: string) => void;
}

export function TokenAddSlot({ onAdd }: TokenAddSlotProps) {
  const { t } = useI18n();
  const { s, touch } = useUiScale();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');

  const styles = useMemo(
    () =>
      StyleSheet.create({
        cell: {
          flex: 1,
          minWidth: 0,
          width: '100%',
          height: touch(88),
          maxHeight: touch(88),
          alignSelf: 'flex-start',
          borderRadius: s(radius.md),
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          borderStyle: 'dashed',
          backgroundColor: colors.surface,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: s(spacing.sm),
          paddingVertical: s(spacing.sm),
          overflow: 'hidden',
        },
        cellEditing: {
          alignItems: 'stretch',
          justifyContent: 'center',
          borderStyle: 'solid',
        },
        plus: {
          color: colors.textDim,
          fontSize: s(32),
          fontWeight: '300',
          lineHeight: s(36),
        },
        editRow: {
          flexDirection: 'row',
          alignItems: 'stretch',
          gap: s(spacing.xs),
        },
        input: {
          flex: 1,
          minWidth: 0,
          color: colors.text,
          fontSize: s(16),
          fontWeight: '600',
          backgroundColor: colors.surfaceAlt,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          borderRadius: s(radius.sm),
          paddingHorizontal: s(spacing.sm),
          paddingVertical: s(spacing.xs),
          minHeight: touch(44),
        },
        btn: {
          minHeight: touch(44),
          paddingHorizontal: s(spacing.sm),
          borderRadius: s(radius.sm),
          alignItems: 'center',
          justifyContent: 'center',
        },
        btnPrimary: {
          backgroundColor: colors.accent,
          minWidth: s(52),
        },
        btnGhost: {
          backgroundColor: colors.surfaceAlt,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          minWidth: s(52),
        },
        btnPrimaryText: {
          color: colors.bg,
          fontWeight: '800',
          fontSize: s(14),
        },
        btnGhostText: {
          color: colors.text,
          fontWeight: '700',
          fontSize: s(14),
        },
        disabled: {
          opacity: 0.4,
        },
        pressed: {
          opacity: 0.65,
        },
      }),
    [s, touch],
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
        <View style={styles.editRow}>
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
          <Pressable
            testID="submit-token"
            accessibilityRole="button"
            accessibilityLabel={t('token.addSubmitA11y')}
            disabled={!canSubmit}
            onPress={commit}
            style={({ pressed }) => [
              styles.btn,
              styles.btnPrimary,
              !canSubmit && styles.disabled,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.btnPrimaryText}>{t('token.addSubmit')}</Text>
          </Pressable>
          <Pressable
            testID="cancel-token-add"
            accessibilityRole="button"
            accessibilityLabel={t('token.addCancelA11y')}
            onPress={reset}
            style={({ pressed }) => [styles.btn, styles.btnGhost, pressed && styles.pressed]}
          >
            <Text style={styles.btnGhostText}>{t('token.addCancel')}</Text>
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
      style={({ pressed }) => [styles.cell, pressed && styles.pressed]}
    >
      <Text style={styles.plus}>＋</Text>
    </Pressable>
  );
}
