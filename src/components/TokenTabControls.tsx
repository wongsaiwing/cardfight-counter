import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useI18n } from '../i18n';
import { useUiScale } from '../layout/ui-scale';
import { useCountersActions, useTokens } from '../state/counters';
import { colors, radius, spacing } from '../theme';
import { CounterButton } from './CounterButton';
import { TokenEditIcon } from './TokenEditIcon';
import { toolbarGlyph } from './toolbar-glyphs';

/** Second tap must land inside this window or the armed reset expires. */
export const TOKEN_RESET_ARM_WINDOW_MS = 2000;

/** Armed token-reset fill. The shared theme has no red. */
export const TOKEN_RESET_ARMED_COLOR = '#FF3B30';

/** White glyph on the dark and armed reset buttons. */
export const TOKEN_RESET_ICON_COLOR = '#FFFFFF';

interface TokenTabControlsProps {
  editMode: boolean;
  onToggleEdit: () => void;
}

/**
 * Reset and edit, drawn over the bottom quarter of the Token tab.
 * Reset arms on the first tap and zeroes counts only on a second tap
 * inside {@link TOKEN_RESET_ARM_WINDOW_MS}. Any other tap is ignored.
 */
export function TokenTabControls({ editMode, onToggleEdit }: TokenTabControlsProps) {
  const tokens = useTokens();
  const { resetTokenCounts } = useCountersActions();
  const { t } = useI18n();
  const { s } = useUiScale();
  const [armed, setArmed] = useState(false);
  const armedRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const countsAllZero = tokens.length === 0 || tokens.every((tok) => tok.count === 0);

  const disarm = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    armedRef.current = false;
    setArmed(false);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);

  const onResetPress = useCallback(() => {
    if (armedRef.current) {
      disarm();
      resetTokenCounts();
      return;
    }
    if (countsAllZero) {
      return;
    }
    armedRef.current = true;
    setArmed(true);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      armedRef.current = false;
      setArmed(false);
    }, TOKEN_RESET_ARM_WINDOW_MS);
  }, [countsAllZero, disarm, resetTokenCounts]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        row: {
          flex: 1,
          alignSelf: 'stretch',
          width: '100%',
          flexDirection: 'row',
          alignItems: 'stretch',
          gap: s(spacing.xs),
          paddingTop: s(spacing.xs),
          paddingBottom: s(spacing.xs),
          paddingLeft: s(spacing.xs),
          paddingRight: s(spacing.xs),
        },
        button: {
          flex: 1,
          flexBasis: 0,
          minWidth: 0,
          minHeight: 0,
          height: '100%',
          paddingVertical: 0,
          paddingHorizontal: 0,
          borderRadius: s(radius.sm),
          opacity: 1,
        },
        resetFace: {
          opacity: 1,
          backgroundColor: colors.surfaceAlt,
          borderColor: colors.border,
        },
        resetGlyph: {
          color: TOKEN_RESET_ICON_COLOR,
          fontSize: s(18),
          fontWeight: '700',
          lineHeight: s(20),
        },
        armed: {
          opacity: 1,
          backgroundColor: TOKEN_RESET_ARMED_COLOR,
          borderColor: TOKEN_RESET_ARMED_COLOR,
        },
      }),
    [s],
  );

  return (
    <View testID="token-tab-controls" style={styles.row}>
      <CounterButton
        icon={<Text style={styles.resetGlyph}>{toolbarGlyph.reset}</Text>}
        variant="secondary"
        testID="token-reset"
        accessibilityLabel={t('token.resetA11y')}
        onPress={onResetPress}
        style={[styles.button, styles.resetFace, armed && styles.armed]}
        compact
      />
      <CounterButton
        icon={<TokenEditIcon done={editMode} onPrimary={editMode} />}
        variant={editMode ? 'primary' : 'secondary'}
        testID="token-edit"
        accessibilityLabel={editMode ? t('token.doneEditA11y') : t('token.editA11y')}
        onPress={onToggleEdit}
        style={styles.button}
        compact
      />
    </View>
  );
}
