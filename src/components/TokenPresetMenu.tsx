import { useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import type { TokenPreset } from '../domain/token-presets';
import { useI18n } from '../i18n';
import { useUiScale } from '../layout/ui-scale';
import { colors, radius, spacing } from '../theme';
import { appModalProps } from './app-modal-props';

interface TokenPresetMenuProps {
  visible: boolean;
  presets: TokenPreset[];
  activePresetId: string;
  onClose: () => void;
  onSelect: (id: string) => void;
  onCreatePreset: (name: string) => void;
}

export function TokenPresetMenu({
  visible,
  presets,
  activePresetId,
  onClose,
  onSelect,
  onCreatePreset,
}: TokenPresetMenuProps) {
  const { t } = useI18n();
  const { s, touch } = useUiScale();
  const [draft, setDraft] = useState('');

  const styles = useMemo(
    () =>
      StyleSheet.create({
        backdrop: {
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.55)',
          justifyContent: 'center',
          paddingHorizontal: s(spacing.lg),
        },
        card: {
          backgroundColor: colors.surface,
          borderRadius: s(radius.lg),
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          padding: s(spacing.md),
          gap: s(spacing.sm),
          maxHeight: '70%',
        },
        title: {
          color: colors.text,
          fontSize: s(16),
          fontWeight: '800',
        },
        option: {
          paddingVertical: s(spacing.sm),
          paddingHorizontal: s(spacing.md),
          minHeight: touch(48),
          borderRadius: s(radius.md),
          justifyContent: 'center',
          backgroundColor: colors.surfaceAlt,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
        },
        optionActive: {
          backgroundColor: colors.accentSoft,
          borderColor: colors.textDim,
        },
        optionText: {
          color: colors.text,
          fontSize: s(16),
          fontWeight: '600',
        },
        addRow: {
          flexDirection: 'row',
          gap: s(spacing.sm),
          marginTop: s(spacing.xs),
        },
        input: {
          flex: 1,
          minWidth: 0,
          color: colors.text,
          backgroundColor: colors.surfaceAlt,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          borderRadius: s(radius.md),
          paddingHorizontal: s(spacing.md),
          paddingVertical: s(spacing.sm),
          fontSize: s(15),
          minHeight: touch(44),
        },
        addBtn: {
          minHeight: touch(44),
          paddingHorizontal: s(spacing.md),
          borderRadius: s(radius.md),
          backgroundColor: colors.accent,
          alignItems: 'center',
          justifyContent: 'center',
        },
        addBtnText: {
          color: colors.bg,
          fontWeight: '800',
          fontSize: s(15),
        },
        disabled: { opacity: 0.4 },
        pressed: { opacity: 0.65 },
      }),
    [s, touch],
  );

  const pick = (id: string) => {
    onSelect(id);
    onClose();
  };

  const create = () => {
    const trimmed = draft.trim();
    if (trimmed === '') {
      return;
    }
    onCreatePreset(trimmed);
    setDraft('');
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
      {...appModalProps}
    >
      <View style={styles.backdrop}>
        <Pressable
          style={StyleSheet.absoluteFill}
          accessibilityRole="button"
          onPress={onClose}
        />
        <View style={styles.card}>
          <Text style={styles.title}>{t('token.choosePreset')}</Text>
          {presets.map((preset) => {
            const selected = preset.id === activePresetId;
            return (
              <Pressable
                key={preset.id}
                testID={`preset-option-${preset.id}`}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => pick(preset.id)}
                style={({ pressed }) => [
                  styles.option,
                  selected && styles.optionActive,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.optionText}>
                  {preset.name}
                  {selected ? ' ✓' : ''}
                </Text>
              </Pressable>
            );
          })}
          <View style={styles.addRow}>
            <TextInput
              testID="preset-name-input"
              value={draft}
              onChangeText={setDraft}
              style={styles.input}
              placeholder={t('token.newPresetPlaceholder')}
              placeholderTextColor={colors.textDim}
              maxLength={24}
              returnKeyType="done"
              onSubmitEditing={create}
            />
            <Pressable
              testID="submit-preset"
              disabled={draft.trim() === ''}
              onPress={create}
              style={({ pressed }) => [
                styles.addBtn,
                draft.trim() === '' && styles.disabled,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.addBtnText}>{t('token.addPreset')}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
