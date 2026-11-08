import { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { MAX_CUSTOM_MAX_ENERGY, MIN_CUSTOM_MAX_ENERGY, type AppSettings } from '../domain/settings';
import { appModalProps } from './app-modal-props';
import { useI18n } from '../i18n';
import { useUiScale } from '../layout/ui-scale';
import { colors, radius, spacing } from '../theme';

interface EnergySettingsModalProps {
  visible: boolean;
  settings: AppSettings;
  onClose: () => void;
  onSave: (next: AppSettings) => void;
}

export function EnergySettingsModal({ visible, settings, onClose, onSave }: EnergySettingsModalProps) {
  const { t } = useI18n();
  const { s, touch } = useUiScale();
  const [labelDraft, setLabelDraft] = useState(settings.energyPageLabel);
  const [maxDraft, setMaxDraft] = useState(String(settings.maxEnergy));

  const styles = useMemo(
    () =>
      StyleSheet.create({
        backdrop: {
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.72)',
          justifyContent: 'center',
          paddingHorizontal: s(spacing.md),
          paddingVertical: s(spacing.lg),
        },
        avoid: {
          width: '46%',
          alignSelf: 'center',
        },
        card: {
          backgroundColor: colors.surface,
          borderRadius: s(radius.lg),
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          padding: s(spacing.lg),
          gap: s(spacing.sm),
        },
        title: {
          color: colors.text,
          fontSize: s(18),
          fontWeight: '800',
          marginBottom: s(spacing.xs),
        },
        label: {
          color: colors.textDim,
          fontSize: s(13),
          fontWeight: '700',
        },
        input: {
          color: colors.text,
          backgroundColor: colors.surfaceAlt,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          borderRadius: s(radius.md),
          paddingHorizontal: s(spacing.md),
          paddingVertical: s(spacing.sm),
          fontSize: s(16),
          minHeight: touch(48),
        },
        hint: {
          color: colors.textDim,
          fontSize: s(12),
        },
        actions: {
          flexDirection: 'row',
          justifyContent: 'flex-end',
          gap: s(spacing.sm),
          marginTop: s(spacing.md),
        },
        btn: {
          minHeight: touch(48),
          paddingHorizontal: s(spacing.lg),
          borderRadius: s(radius.md),
          alignItems: 'center',
          justifyContent: 'center',
        },
        btnGhost: {
          backgroundColor: colors.surfaceAlt,
        },
        btnPrimary: {
          backgroundColor: colors.accent,
        },
        btnGhostText: {
          color: colors.text,
          fontWeight: '700',
          fontSize: s(16),
        },
        btnPrimaryText: {
          color: colors.bg,
          fontWeight: '800',
          fontSize: s(16),
        },
        pressed: {
          opacity: 0.65,
        },
      }),
    [s, touch],
  );

  const handleSave = () => {
    const trimmed = labelDraft.trim();
    if (trimmed === '') {
      return;
    }
    const parsed = Number.parseInt(maxDraft, 10);
    const maxEnergy = Number.isFinite(parsed)
      ? Math.min(MAX_CUSTOM_MAX_ENERGY, Math.max(MIN_CUSTOM_MAX_ENERGY, parsed))
      : settings.maxEnergy;
    onSave({ ...settings, energyPageLabel: trimmed, maxEnergy });
    onClose();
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
          accessibilityLabel={t('energySettings.cancelA11y')}
          onPress={onClose}
        />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.avoid}
          pointerEvents="box-none"
        >
          <View style={styles.card}>
            <Text style={styles.title}>{t('energySettings.title')}</Text>
            <Text style={styles.label}>{t('energySettings.pageName')}</Text>
            <TextInput
              value={labelDraft}
              onChangeText={setLabelDraft}
              style={styles.input}
              placeholder={t('energySettings.pagePlaceholder')}
              placeholderTextColor={colors.textDim}
              maxLength={24}
            />
            <Text style={styles.label}>{t('energySettings.maxLabel')}</Text>
            <TextInput
              value={maxDraft}
              onChangeText={setMaxDraft}
              style={styles.input}
              keyboardType="number-pad"
              maxLength={2}
            />
            <Text style={styles.hint}>
              {t('energySettings.maxHint', {
                min: MIN_CUSTOM_MAX_ENERGY,
                max: MAX_CUSTOM_MAX_ENERGY,
              })}
            </Text>
            <View style={styles.actions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('energySettings.cancelA11y')}
                onPress={onClose}
                style={({ pressed }) => [styles.btn, styles.btnGhost, pressed && styles.pressed]}
              >
                <Text style={styles.btnGhostText}>{t('energySettings.cancel')}</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('energySettings.saveA11y')}
                onPress={handleSave}
                style={({ pressed }) => [styles.btn, styles.btnPrimary, pressed && styles.pressed]}
              >
                <Text style={styles.btnPrimaryText}>{t('energySettings.save')}</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}
