import { useState } from 'react';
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

import { type AppSettings } from '../domain/settings';
import { colors, radius, spacing } from '../theme';

interface TokenSettingsModalProps {
  visible: boolean;
  settings: AppSettings;
  onClose: () => void;
  onSave: (next: AppSettings) => void;
}

export function TokenSettingsModal({ visible, settings, onClose, onSave }: TokenSettingsModalProps) {
  const [labelDraft, setLabelDraft] = useState(settings.tokenPageLabel);

  const handleSave = () => {
    const trimmed = labelDraft.trim();
    if (trimmed === '') {
      return;
    }
    onSave({ ...settings, tokenPageLabel: trimmed });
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
            <Text style={styles.title}>Token 頁設定</Text>
            <Text style={styles.label}>頁面名稱</Text>
            <TextInput
              value={labelDraft}
              onChangeText={setLabelDraft}
              style={styles.input}
              placeholder="Token"
              placeholderTextColor={colors.textDim}
              maxLength={24}
            />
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

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  avoid: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
    marginBottom: spacing.xs,
  },
  label: {
    color: colors.textDim,
    fontSize: 13,
    fontWeight: '700',
  },
  input: {
    color: colors.text,
    backgroundColor: colors.surfaceAlt,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: 16,
    minHeight: 48,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  btn: {
    minHeight: 48,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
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
  },
  btnPrimaryText: {
    color: colors.bg,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.65,
  },
});
