import { useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import type { TokenPreset } from '../domain/token-presets';
import type { Token } from '../domain/tokens';
import { useUiScale } from '../layout/ui-scale';
import { colors, radius, spacing } from '../theme';
import { HiddenScrollView } from './HiddenScrollView';

interface TokenSettingsModalProps {
  visible: boolean;
  presets: TokenPreset[];
  activePresetId: string;
  tokens: Token[];
  onClose: () => void;
  onSwitchPreset: (id: string) => void;
  onCreatePreset: (name: string) => void;
  onRenamePreset: (id: string, name: string) => void;
  onDeletePreset: (id: string) => void;
  onAddToken: (name: string) => void;
  onRemoveToken: (id: string) => void;
}

export function TokenSettingsModal({
  visible,
  presets,
  activePresetId,
  tokens,
  onClose,
  onSwitchPreset,
  onCreatePreset,
  onRenamePreset,
  onDeletePreset,
  onAddToken,
  onRemoveToken,
}: TokenSettingsModalProps) {
  const { s, touch } = useUiScale();
  const [presetDraft, setPresetDraft] = useState('');
  const [tokenDraft, setTokenDraft] = useState('');
  const [renamingPresetId, setRenamingPresetId] = useState<string | null>(null);
  const [presetRenameDraft, setPresetRenameDraft] = useState('');

  const activePreset = presets.find((p) => p.id === activePresetId);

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
        hint: {
          color: colors.textDim,
          fontSize: s(12),
          marginTop: s(spacing.xs),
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
        listScroll: {
          maxHeight: s(160),
          marginTop: s(spacing.sm),
        },
        tokenScroll: {
          maxHeight: s(180),
          marginTop: s(spacing.sm),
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
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: 'transparent',
        },
        listRowActive: {
          borderColor: colors.accent,
        },
        listName: {
          flex: 1,
          color: colors.text,
          fontSize: s(16),
          fontWeight: '600',
        },
        listMeta: {
          color: colors.textDim,
          fontSize: s(12),
          marginTop: 2,
        },
        rowActions: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: s(spacing.xs),
          flexShrink: 0,
        },
        smallAction: {
          minHeight: touch(44),
          minWidth: touch(56),
          paddingHorizontal: s(spacing.sm),
        },
        smallActionText: {
          color: colors.text,
          fontWeight: '700',
          fontSize: s(13),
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
        sectionGap: {
          marginTop: s(spacing.md),
        },
      }),
    [s, touch],
  );

  const confirmDeletePreset = (preset: TokenPreset) => {
    Alert.alert(
      '刪除組合？',
      `確定刪除「${preset.name}」？組合內嘅 Token 與數量會一併移除。`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '刪除',
          style: 'destructive',
          onPress: () => onDeletePreset(preset.id),
        },
      ],
    );
  };

  const commitPresetRename = (presetId: string) => {
    const trimmed = presetRenameDraft.trim();
    if (trimmed !== '') {
      onRenamePreset(presetId, trimmed);
    }
    setRenamingPresetId(null);
    setPresetRenameDraft('');
  };

  const handleCreatePreset = () => {
    const trimmed = presetDraft.trim();
    if (trimmed === '') {
      return;
    }
    onCreatePreset(trimmed);
    setPresetDraft('');
  };

  const handleAddToken = () => {
    const trimmed = tokenDraft.trim();
    if (trimmed === '') {
      return;
    }
    onAddToken(trimmed);
    setTokenDraft('');
  };

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.avoid}
        >
          <Pressable style={styles.card} onPress={(e) => e.stopPropagation()}>
            <Text style={styles.title}>Token 設定</Text>

            <Text style={styles.label}>組合</Text>
            <Text style={styles.hint}>點選切換；只會換 Token 列表與數量。</Text>
            <View style={styles.addRow}>
              <TextInput
                testID="preset-name-input"
                value={presetDraft}
                onChangeText={setPresetDraft}
                style={[styles.input, styles.addInput]}
                placeholder="新組合名稱"
                placeholderTextColor={colors.textDim}
                maxLength={24}
                returnKeyType="done"
                onSubmitEditing={handleCreatePreset}
              />
              <Pressable
                testID="submit-preset"
                accessibilityRole="button"
                accessibilityLabel="新增組合"
                disabled={presetDraft.trim() === ''}
                onPress={handleCreatePreset}
                style={({ pressed }) => [
                  styles.btn,
                  styles.btnPrimary,
                  styles.addBtn,
                  presetDraft.trim() === '' && styles.disabled,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.btnPrimaryText}>新增</Text>
              </Pressable>
            </View>

            <HiddenScrollView style={styles.listScroll} contentContainerStyle={styles.listContent}>
              {presets.map((preset) => {
                const isActive = preset.id === activePresetId;
                const isRenaming = renamingPresetId === preset.id;
                return (
                  <View
                    key={preset.id}
                    style={[styles.listRow, isActive && styles.listRowActive]}
                  >
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`使用組合 ${preset.name}`}
                      onPress={() => onSwitchPreset(preset.id)}
                      style={{ flex: 1, minWidth: 0 }}
                    >
                      {isRenaming ? (
                        <TextInput
                          testID={`rename-preset-${preset.id}`}
                          value={presetRenameDraft}
                          onChangeText={setPresetRenameDraft}
                          style={styles.input}
                          autoFocus
                          returnKeyType="done"
                          onSubmitEditing={() => commitPresetRename(preset.id)}
                          onBlur={() => commitPresetRename(preset.id)}
                          maxLength={24}
                        />
                      ) : (
                        <>
                          <Text style={styles.listName} numberOfLines={1}>
                            {preset.name}
                          </Text>
                          <Text style={styles.listMeta}>
                            {isActive ? '使用中' : '點擊切換'} · {preset.tokens.length} 個 Token
                          </Text>
                        </>
                      )}
                    </Pressable>
                    <View style={styles.rowActions}>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`改名 ${preset.name}`}
                        onPress={() => {
                          setRenamingPresetId(preset.id);
                          setPresetRenameDraft(preset.name);
                        }}
                        style={({ pressed }) => [
                          styles.btn,
                          styles.btnGhost,
                          styles.smallAction,
                          pressed && styles.pressed,
                        ]}
                      >
                        <Text style={styles.smallActionText}>改名</Text>
                      </Pressable>
                      <Pressable
                        testID={`delete-preset-${preset.id}`}
                        accessibilityRole="button"
                        accessibilityLabel={`刪除組合 ${preset.name}`}
                        disabled={presets.length <= 1}
                        onPress={() => confirmDeletePreset(preset)}
                        style={({ pressed }) => [
                          styles.btn,
                          styles.btnGhost,
                          styles.smallAction,
                          presets.length <= 1 && styles.disabled,
                          pressed && styles.pressed,
                        ]}
                      >
                        <Text style={styles.removeText}>刪除</Text>
                      </Pressable>
                    </View>
                  </View>
                );
              })}
            </HiddenScrollView>

            <View style={styles.sectionGap}>
              <Text style={styles.label}>
                此組合的 Token{activePreset ? `：${activePreset.name}` : ''}
              </Text>
              <View style={styles.addRow}>
                <TextInput
                  testID="token-name-input"
                  value={tokenDraft}
                  onChangeText={setTokenDraft}
                  style={[styles.input, styles.addInput]}
                  placeholder="輸入名稱"
                  placeholderTextColor={colors.textDim}
                  maxLength={40}
                  returnKeyType="done"
                  onSubmitEditing={handleAddToken}
                />
                <Pressable
                  testID="submit-token"
                  accessibilityRole="button"
                  accessibilityLabel="加入 Token"
                  disabled={tokenDraft.trim() === ''}
                  onPress={handleAddToken}
                  style={({ pressed }) => [
                    styles.btn,
                    styles.btnPrimary,
                    styles.addBtn,
                    tokenDraft.trim() === '' && styles.disabled,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.btnPrimaryText}>加入</Text>
                </Pressable>
              </View>

              {tokens.length === 0 ? (
                <Text style={styles.hint}>尚無 Token</Text>
              ) : (
                <HiddenScrollView style={styles.tokenScroll} contentContainerStyle={styles.listContent}>
                  {tokens.map((token) => (
                    <View key={token.id} style={styles.listRow}>
                      <Text style={styles.listName} numberOfLines={2}>
                        {token.name}
                      </Text>
                      <Pressable
                        testID={`remove-token-${token.id}`}
                        accessibilityRole="button"
                        accessibilityLabel={`移除 ${token.name}`}
                        onPress={() => onRemoveToken(token.id)}
                        style={({ pressed }) => [
                          styles.btn,
                          styles.btnGhost,
                          styles.smallAction,
                          pressed && styles.pressed,
                        ]}
                      >
                        <Text style={styles.removeText}>移除</Text>
                      </Pressable>
                    </View>
                  ))}
                </HiddenScrollView>
              )}
            </View>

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
