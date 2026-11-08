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
import { useUiScale } from '../layout/ui-scale';
import { colors, radius, spacing } from '../theme';

interface EnergySettingsModalProps {
  visible: boolean;
  settings: AppSettings;
  onClose: () => void;
  onSave: (next: AppSettings) => void;
}

export function EnergySettingsModal({ visible, settings, onClose, onSave }: EnergySettingsModalProps) {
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
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.avoid}
        >
          <Pressable style={styles.card} onPress={(e) => e.stopPropagation()}>
            <Text style={styles.title}>計數頁設定</Text>
            <Text style={styles.label}>頁面名稱</Text>
            <TextInput
              value={labelDraft}
              onChangeText={setLabelDraft}
              style={styles.input}
              placeholder="計數"
              placeholderTextColor={colors.textDim}
              maxLength={24}
            />
            <Text style={styles.label}>計數上限</Text>
            <TextInput
              value={maxDraft}
              onChangeText={setMaxDraft}
              style={styles.input}
              keyboardType="number-pad"
              maxLength={2}
            />
            <Text style={styles.hint}>
              上限 {MIN_CUSTOM_MAX_ENERGY}–{MAX_CUSTOM_MAX_ENERGY} 點
            </Text>
            <View style={styles.actions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="取消"
                onPress={onClose}
                style={({ pressed }) => [styles.btn, styles.btnGhost, pressed && styles.pressed]}
              >
                <Text style={styles.btnGhostText}>取消</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="儲存設定"
                onPress={handleSave}
                style={({ pressed }) => [styles.btn, styles.btnPrimary, pressed && styles.pressed]}
              >
                <Text style={styles.btnPrimaryText}>儲存</Text>
              </Pressable>
            </View>
          </Pressable>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
  );
}
