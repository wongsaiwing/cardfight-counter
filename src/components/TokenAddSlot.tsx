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
          minHeight: touch(88),
          borderRadius: s(radius.md),
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          borderStyle: 'dashed',
          backgroundColor: colors.surface,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: s(spacing.sm),
          paddingVertical: s(spacing.sm),
        },
        plus: {
          color: colors.textDim,
          fontSize: s(32),
          fontWeight: '300',
          lineHeight: s(36),
        },
        input: {
          width: '100%',
          color: colors.text,
          fontSize: s(18),
          fontWeight: '600',
          textAlign: 'center',
          backgroundColor: colors.surfaceAlt,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          borderRadius: s(radius.sm),
          paddingHorizontal: s(spacing.sm),
          paddingVertical: s(spacing.xs),
          minHeight: touch(44),
        },
        pressed: {
          opacity: 0.65,
        },
      }),
    [s, touch],
  );

  const commit = () => {
    const trimmed = draft.trim();
    if (trimmed !== '') {
      onAdd(trimmed);
    }
    setDraft('');
    setEditing(false);
  };

  if (editing) {
    return (
      <View style={styles.cell}>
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
          onBlur={commit}
          maxLength={40}
        />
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
