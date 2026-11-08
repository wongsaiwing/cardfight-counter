import { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import type { Token } from '../domain/tokens';
import { useUiScale } from '../layout/ui-scale';
import { colors, radius, spacing } from '../theme';

interface TokenSettingsModalProps {
  visible: boolean;
  tokens: Token[];
  onClose: () => void;
  onAdd: (name: string) => void;
  onRemove: (id: string) => void;
}

export function TokenSettingsModal({
  visible,
  tokens,
  onClose,
  onAdd,
  onRemove,
}: TokenSettingsModalProps) {
  const { s, touch } = useUiScale();
  const [draftName, setDraftName] = useState('');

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
          width: '72%',
          alignSelf: 'center',
        },
        card: {
          backgroundColor: colors.surface,
          borderRadius: s(radius.lg),
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          padding: s(spacing.lg),
          gap: s(spacing.sm),
          maxHeight: '85%',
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
        addRow: {
          flexDirection: 'row',
          alignItems: 'stretch',
          gap: s(spacing.sm),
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
        addInput: {
          flex: 1,
          minWidth: 0,
        },
        addBtn: {
          minWidth: s(88),
          paddingHorizontal: s(spacing.lg),
        },
        empty: {
          color: colors.textDim,
          fontSize: s(14),
          paddingVertical: s(spacing.sm),
          marginTop: s(spacing.md),
        },
        listScroll: {
          maxHeight: s(240),
          marginTop: s(spacing.md),
        },
        listContent: {
          gap: s(spacing.sm),
        },
        listRow: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: s(spacing.sm),
          backgroundColor: colors.surfaceAlt,
          borderRadius: s(radius.md),
          paddingHorizontal: s(spacing.md),
          paddingVertical: s(spacing.sm),
          minHeight: touch(48),
        },
        listName: {
          flex: 1,
          color: colors.text,
          fontSize: s(16),
          fontWeight: '600',
        },
        removeBtn: {
          minHeight: touch(44),
          minWidth: touch(72),
          paddingHorizontal: s(spacing.md),
        },
        removeText: {
          color: colors.text,
          fontWeight: '700',
          fontSize: s(14),
        },
        actions: {
          flexDirection: 'row',
          justifyContent: 'flex-end',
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
          backgroundColor: colors.surface,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
        },
        btnPrimary: {
          backgroundColor: colors.accent,
        },
        btnPrimaryText: {
          color: colors.bg,
          fontWeight: '800',
          fontSize: s(16),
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

  const handleAdd = () => {
    const trimmed = draftName.trim();
    if (trimmed === '') {
      return;
    }
    onAdd(trimmed);
    setDraftName('');
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.avoid}
        >
          <Pressable style={styles.card} onPress={(e) => e.stopPropagation()}>
            <Text style={styles.title}>Token 設定</Text>

            <Text style={styles.label}>名稱</Text>
            <View style={styles.addRow}>
              <TextInput
                testID="token-name-input"
                value={draftName}
                onChangeText={setDraftName}
                style={[styles.input, styles.addInput]}
                placeholder="輸入名稱"
                placeholderTextColor={colors.textDim}
                maxLength={40}
                returnKeyType="done"
                onSubmitEditing={handleAdd}
              />
              <Pressable
                testID="submit-token"
                accessibilityRole="button"
                accessibilityLabel="加入 Token"
                disabled={draftName.trim() === ''}
                onPress={handleAdd}
                style={({ pressed }) => [
                  styles.btn,
                  styles.btnPrimary,
                  styles.addBtn,
                  draftName.trim() === '' && styles.disabled,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.btnPrimaryText}>加入</Text>
              </Pressable>
            </View>

            {tokens.length === 0 ? (
              <Text style={styles.empty}>尚無 Token</Text>
            ) : (
              <ScrollView
                style={styles.listScroll}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                {tokens.map((token) => (
                  <View key={token.id} style={styles.listRow}>
                    <Text style={styles.listName} numberOfLines={2}>
                      {token.name}
                    </Text>
                    <Pressable
                      testID={`remove-token-${token.id}`}
                      accessibilityRole="button"
                      accessibilityLabel={`移除 ${token.name}`}
                      onPress={() => onRemove(token.id)}
                      style={({ pressed }) => [
                        styles.btn,
                        styles.btnGhost,
                        styles.removeBtn,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Text style={styles.removeText}>移除</Text>
                    </Pressable>
                  </View>
                ))}
              </ScrollView>
            )}

            <View style={styles.actions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="完成"
                onPress={onClose}
                style={({ pressed }) => [styles.btn, styles.btnPrimary, pressed && styles.pressed]}
              >
                <Text style={styles.btnPrimaryText}>完成</Text>
              </Pressable>
            </View>
          </Pressable>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
  );
}
