import { useMemo } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { useI18n } from '../i18n';
import { useUiScale } from '../layout/ui-scale';
import { colors, radius } from '../theme';

interface TokenAddSlotProps {
  onAdd: () => void;
}

/** Dashed ＋. Creates a token immediately; naming happens on the card. */
export function TokenAddSlot({ onAdd }: TokenAddSlotProps) {
  const { t } = useI18n();
  const { s } = useUiScale();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        cell: {
          width: '100%',
          height: '100%',
          borderRadius: s(radius.md),
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          borderStyle: 'dashed',
          backgroundColor: colors.surface,
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        },
        plus: {
          color: colors.textDim,
          fontSize: s(32),
          fontWeight: '300',
          lineHeight: s(36),
        },
        pressed: {
          opacity: 0.65,
        },
      }),
    [s],
  );

  return (
    <Pressable
      testID="token-add-slot"
      accessibilityRole="button"
      accessibilityLabel={t('token.addA11y')}
      onPress={onAdd}
      style={({ pressed }) => [styles.cell, pressed && styles.pressed]}
    >
      <Text style={styles.plus}>＋</Text>
    </Pressable>
  );
}
