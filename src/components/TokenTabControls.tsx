import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useI18n } from '../i18n';
import { displayPresetName } from '../i18n/preset-display-name';
import { useUiScale } from '../layout/ui-scale';
import { useCountersActions, useTokenPresets, useTokens } from '../state/counters';
import { colors, radius, spacing } from '../theme';
import { CounterButton } from './CounterButton';
import { TokenEditIcon } from './TokenEditIcon';
import { TokenPresetMenu } from './TokenPresetMenu';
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
  presetMenuOpen: boolean;
  onTogglePresetMenu: () => void;
  onClosePresetMenu: () => void;
  /** Height of the chip block sitting above the buttons, so the tab label can clear it. */
  onChipBlockHeight?: (height: number) => void;
}

/**
 * Reset and edit, drawn over the bottom quarter of the Token tab.
 * Outside edit mode, reset arms on the first tap and zeroes counts only on a
 * second tap inside {@link TOKEN_RESET_ARM_WINDOW_MS}. In edit mode that
 * button is Cancel: one tap leaves edit mode and does not change counts.
 * The preset chip sits directly above the pair, and only while editing.
 */
export function TokenTabControls({
  editMode,
  onToggleEdit,
  presetMenuOpen,
  onTogglePresetMenu,
  onClosePresetMenu,
  onChipBlockHeight,
}: TokenTabControlsProps) {
  const tokens = useTokens();
  const { tokenPresets, activeTokenPresetId } = useTokenPresets();
  const activePreset = tokenPresets.find((preset) => preset.id === activeTokenPresetId);
  const { resetTokenCounts, createTokenPresetByName, switchTokenPresetById } = useCountersActions();
  const { t } = useI18n();
  const { s, touch } = useUiScale();
  const [labelWidth, setLabelWidth] = useState(0);
  const [armed, setArmed] = useState(false);
  const armedRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const countsAllZero = tokens.length === 0 || tokens.every((tok) => tok.count === 0);
  const showPresetMenu = editMode && presetMenuOpen;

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
    if (editMode) {
      onToggleEdit();
      return;
    }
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
  }, [countsAllZero, disarm, editMode, onToggleEdit, resetTokenCounts]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        row: {
          flex: 1,
          alignSelf: 'stretch',
          width: '100%',
          flexDirection: 'row',
          alignItems: 'stretch',
          justifyContent: 'flex-start',
          paddingTop: s(spacing.xs),
          paddingBottom: s(spacing.xs),
          paddingLeft: s(spacing.xs),
          paddingRight: s(spacing.xs),
        },
        cluster: {
          position: 'relative',
          height: '100%',
          flexDirection: 'row',
          alignItems: 'stretch',
          gap: s(spacing.xs),
          flexGrow: editMode ? 0 : 1,
          flexShrink: editMode ? 0 : 1,
        },
        chipAnchor: {
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: '100%',
          zIndex: 6,
          alignItems: 'stretch',
          paddingBottom: s(4),
        },
        chipWrap: {
          position: 'relative',
          width: '100%',
          alignSelf: 'stretch',
          zIndex: 6,
        },
        presetChip: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          alignSelf: 'stretch',
          width: '100%',
          gap: s(4),
          backgroundColor: colors.surfaceAlt,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          borderRadius: s(radius.md),
          paddingHorizontal: s(spacing.sm),
          paddingVertical: s(spacing.xs),
          minHeight: touch(36),
        },
        presetName: {
          color: colors.text,
          fontSize: s(14),
          fontWeight: '700',
          flexShrink: 0,
        },
        presetCaret: {
          color: colors.textDim,
          fontSize: s(10),
          flexShrink: 0,
        },
        labelMeasure: {
          position: 'absolute',
          left: 0,
          top: 0,
          opacity: 0,
          flexDirection: 'row',
          alignItems: 'center',
          gap: s(4),
        },
        cancelGrow: {
          flexGrow: 1,
          flexShrink: 0,
        },
        button: {
          flexGrow: editMode ? 0 : 1,
          flexShrink: editMode ? 0 : 1,
          flexBasis: editMode ? 'auto' : 0,
          minWidth: 0,
          minHeight: 0,
          height: '100%',
          paddingVertical: 0,
          paddingHorizontal: editMode ? s(spacing.sm) : 0,
          borderRadius: s(radius.sm),
          opacity: 1,
        },
        iconButton: {
          flexGrow: 0,
          flexShrink: 0,
          flexBasis: 'auto',
          paddingHorizontal: 0,
          paddingVertical: 0,
          borderWidth: 0,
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
        cancelLabel: {
          color: colors.text,
          fontSize: s(13),
          fontWeight: '800',
          lineHeight: s(16),
          textAlign: 'center',
        },
        armed: {
          opacity: 1,
          backgroundColor: TOKEN_RESET_ARMED_COLOR,
          borderColor: TOKEN_RESET_ARMED_COLOR,
        },
        pressed: {
          opacity: 0.65,
        },
      }),
    [editMode, s, touch],
  );

  const presetLabel = activePreset ? displayPresetName(activePreset.name, t) : '—';
  const chipOuterWidth =
    labelWidth > 0 ? labelWidth + s(spacing.sm) * 2 + StyleSheet.hairlineWidth * 2 : 0;

  return (
    <View testID="token-tab-controls" style={styles.row}>
      <View
        style={[
          styles.cluster,
          editMode && chipOuterWidth > 0 ? { minWidth: chipOuterWidth } : null,
        ]}
      >
      {editMode ? (
        <View
          testID="token-preset-anchor"
          style={styles.chipAnchor}
          onLayout={(event) => {
            onChipBlockHeight?.(Math.round(event.nativeEvent.layout.height));
          }}
        >
          <View style={styles.chipWrap}>
            <Pressable
              testID="token-preset-chip"
              accessibilityRole="button"
              accessibilityLabel={t('token.presetChipA11y', { name: presetLabel })}
              accessibilityState={{ expanded: showPresetMenu }}
              onPress={onTogglePresetMenu}
              style={({ pressed }) => [styles.presetChip, pressed && styles.pressed]}
            >
              <Text style={styles.presetName}>{presetLabel}</Text>
              <Text style={styles.presetCaret}>▼</Text>
            </Pressable>
            <View
              style={styles.labelMeasure}
              pointerEvents="none"
              onLayout={(event) => {
                const next = Math.ceil(event.nativeEvent.layout.width);
                setLabelWidth((prev) => (prev === next ? prev : next));
              }}
            >
              <Text style={styles.presetName}>{presetLabel}</Text>
              <Text style={styles.presetCaret}>▼</Text>
            </View>
            {showPresetMenu ? (
              <TokenPresetMenu
                anchor="above"
                presets={tokenPresets}
                activePresetId={activeTokenPresetId}
                onClose={onClosePresetMenu}
                onSelect={switchTokenPresetById}
                onCreatePreset={createTokenPresetByName}
              />
            ) : null}
          </View>
        </View>
      ) : null}
      <CounterButton
        icon={
          editMode ? (
            <Text
              style={styles.cancelLabel}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.6}
            >
              {t('common.cancel')}
            </Text>
          ) : (
            <Text style={styles.resetGlyph}>{toolbarGlyph.reset}</Text>
          )
        }
        variant="secondary"
        testID="token-reset"
        accessibilityLabel={editMode ? t('common.cancel') : t('token.resetA11y')}
        onPress={onResetPress}
        style={[
          styles.button,
          styles.resetFace,
          editMode ? styles.cancelGrow : null,
          armed && !editMode && styles.armed,
        ]}
        compact
      />
      <CounterButton
        icon={<TokenEditIcon done={editMode} onPrimary={editMode} trimToInk={editMode} />}
        variant={editMode ? 'primary' : 'secondary'}
        testID="token-edit"
        accessibilityLabel={editMode ? t('token.doneEditA11y') : t('token.editA11y')}
        onPress={onToggleEdit}
        style={[styles.button, editMode ? styles.iconButton : null]}
        compact
      />
      </View>
    </View>
  );
}
