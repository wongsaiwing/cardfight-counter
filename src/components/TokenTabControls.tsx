import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { useI18n } from '../i18n';
import { useUiScale } from '../layout/ui-scale';
import { displayPresetName } from '../i18n/preset-display-name';
import { useCountersActions, useTokenPresets, useTokens } from '../state/counters';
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
 * Outside edit mode, reset arms on the first tap and zeroes counts only on a
 * second tap inside {@link TOKEN_RESET_ARM_WINDOW_MS}. In edit mode that
 * button is Cancel: one tap leaves edit mode and does not change counts.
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
          flexGrow: 1,
          flexShrink: 1,
        },
        button: {
          flexGrow: 1,
          flexShrink: 1,
          flexBasis: 0,
          minWidth: 0,
          minHeight: 0,
          height: '100%',
          paddingVertical: 0,
          paddingHorizontal: editMode ? s(spacing.sm) : 0,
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
        cancelLabel: {
          color: colors.text,
          fontSize: s(13),
          fontWeight: '800',
          lineHeight: s(16),
          textAlign: 'center',
        },
        confirmCheck: {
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
      }),
    [editMode, s],
  );

  return (
    <View testID="token-tab-controls" style={styles.row}>
      <View style={styles.cluster}>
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
          armed && !editMode && styles.armed,
        ]}
        compact
      />
      <CounterButton
        icon={
          editMode ? (
            <Text style={styles.confirmCheck}>{toolbarGlyph.done}</Text>
          ) : (
            <TokenEditIcon done={false} />
          )
        }
        variant={editMode ? 'primary' : 'secondary'}
        testID="token-edit"
        accessibilityLabel={editMode ? t('token.doneEditA11y') : t('token.editA11y')}
        onPress={onToggleEdit}
        style={[styles.button, editMode ? styles.resetFace : null]}
        compact
      />
      </View>
    </View>
  );
}

/** Switch and add, in the gap under the centered name. Not a popup. */
export function TokenProfileList() {
  const { tokenPresets, activeTokenPresetId } = useTokenPresets();
  const { createTokenPresetByName, switchTokenPresetById } = useCountersActions();
  const { t } = useI18n();
  const { s } = useUiScale();
  const [draft, setDraft] = useState('');
  const others = tokenPresets.filter((preset) => preset.id !== activeTokenPresetId);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        list: {
          flex: 1,
          minHeight: 0,
          overflow: 'hidden',
        },
        names: {
          flexGrow: 0,
          flexShrink: 1,
          maxHeight: s(16),
        },
        row: {
          height: s(16),
          justifyContent: 'center',
          paddingHorizontal: s(2),
        },
        name: {
          color: colors.bg,
          fontSize: s(11),
          fontWeight: '700',
          lineHeight: s(14),
        },
        addRow: {
          flexDirection: 'row',
          alignItems: 'center',
          flexShrink: 0,
          height: s(16),
          gap: s(2),
        },
        input: {
          flex: 1,
          minWidth: 0,
          height: s(16),
          color: colors.bg,
          fontSize: s(11),
          fontWeight: '700',
          paddingVertical: 0,
          paddingHorizontal: s(2),
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.bg,
          borderRadius: s(radius.sm),
        },
        add: {
          paddingHorizontal: s(spacing.xs),
          paddingVertical: s(2),
        },
        addText: {
          color: colors.bg,
          fontSize: s(11),
          fontWeight: '800',
        },
      }),
    [s],
  );

  const add = () => {
    const trimmed = draft.trim();
    if (trimmed === '') {
      return;
    }
    createTokenPresetByName(trimmed);
    setDraft('');
  };

  return (
    <View style={styles.list}>
      <ScrollView keyboardShouldPersistTaps="handled" style={styles.names}>
        {others.map((preset) => (
          <Pressable
            key={preset.id}
            testID={`profile-switch-${preset.id}`}
            accessibilityRole="button"
            onPress={() => switchTokenPresetById(preset.id)}
            style={styles.row}
          >
            <Text style={styles.name} numberOfLines={1}>
              {displayPresetName(preset.name, t)}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
      <View style={styles.addRow}>
        <TextInput
          testID="profile-add-input"
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={add}
          placeholder={t('token.newPresetPlaceholder')}
          placeholderTextColor={colors.textDim}
          style={styles.input}
          maxLength={24}
          returnKeyType="done"
        />
        <Pressable
          testID="profile-add-submit"
          accessibilityRole="button"
          accessibilityLabel={t('token.addPresetA11y')}
          onPress={add}
          style={styles.add}
        >
          <Text style={styles.addText}>{t('token.addPreset')}</Text>
        </Pressable>
      </View>
    </View>
  );
}
