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
  useWindowDimensions,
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
  const [presetMenuOpen, setPresetMenuOpen] = useState(false);

  const activePreset = presets.find((p) => p.id === activePresetId);

  const resetTransientUi = () => {
    setPresetMenuOpen(false);
    setRenamingPresetId(null);
    setPresetRenameDraft('');
  };

  const handleClose = () => {
    resetTransientUi();
    onClose();
  };

  const { height: windowHeight } = useWindowDimensions();
  const modalMaxHeight = useMemo(() => {
    const verticalPad = s(spacing.sm) * 2;
    return Math.max(touch(220), windowHeight * 0.94 - verticalPad);
  }, [windowHeight, s, touch]);

  const bodyMaxHeight = useMemo(() => {
    const cardPadding = s(spacing.lg) * 2;
    const titleRow = touch(48) + s(spacing.xs);
    const tokenAddBar = s(14) + s(spacing.xs) + touch(48) + s(spacing.sm);
    return Math.max(
      touch(100),
      modalMaxHeight - cardPadding - titleRow - tokenAddBar - s(spacing.sm),
    );
  }, [modalMaxHeight, s, touch]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        backdrop: {
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.72)',
          justifyContent: 'center',
          paddingHorizontal: s(spacing.md),
          paddingVertical: s(spacing.sm),
        },
        avoid: {
          width: '72%',
          alignSelf: 'center',
          maxHeight: '94%',
          flexShrink: 1,
        },
        card: {
          backgroundColor: colors.surface,
          borderRadius: s(radius.lg),
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          padding: s(spacing.lg),
          maxHeight: modalMaxHeight,
          overflow: 'hidden',
        },
        bodyScroll: {
          maxHeight: bodyMaxHeight,
          flexGrow: 0,
          flexShrink: 1,
          minHeight: 0,
          marginTop: s(spacing.sm),
        },
        bodyContent: {
          gap: s(spacing.sm),
          paddingBottom: s(spacing.xs),
        },
        titleRow: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: s(spacing.sm),
          zIndex: 2,
        },
        tokenAddBar: {
          marginTop: s(spacing.sm),
          gap: s(spacing.xs),
          zIndex: 1,
        },
        title: {
          flex: 1,
          minWidth: 0,
          color: colors.text,
          fontSize: s(18),
          fontWeight: '800',
        },
        dropdownWrap: {
          position: 'relative',
          flexShrink: 1,
          maxWidth: '58%',
        },
        dropdownTrigger: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'flex-end',
          gap: s(spacing.xs),
          backgroundColor: colors.surfaceAlt,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          borderRadius: s(radius.md),
          paddingHorizontal: s(spacing.md),
          paddingVertical: s(spacing.sm),
          minHeight: touch(44),
        },
        dropdownValue: {
          color: colors.text,
          fontSize: s(15),
          fontWeight: '700',
          flexShrink: 1,
        },
        dropdownCaret: {
          color: colors.textDim,
          fontSize: s(11),
          marginTop: 1,
        },
        dropdownMenu: {
          position: 'absolute',
          top: '100%',
          right: 0,
          marginTop: s(4),
          minWidth: s(160),
          maxWidth: s(280),
          backgroundColor: colors.surface,
          borderRadius: s(radius.md),
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          paddingVertical: s(spacing.xs),
          zIndex: 10,
          elevation: 8,
          shadowColor: '#000',
          shadowOpacity: 0.35,
          shadowRadius: s(8),
          shadowOffset: { width: 0, height: s(4) },
        },
        dropdownOption: {
          paddingHorizontal: s(spacing.md),
          paddingVertical: s(spacing.sm),
          minHeight: touch(44),
          justifyContent: 'center',
        },
        dropdownOptionActive: {
          backgroundColor: colors.surfaceAlt,
        },
        dropdownOptionText: {
          color: colors.text,
          fontSize: s(15),
          fontWeight: '600',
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
        listStack: {
          gap: s(spacing.sm),
          marginTop: s(spacing.xs),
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
    [s, touch, modalMaxHeight, bodyMaxHeight],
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

  const selectPreset = (id: string) => {
    onSwitchPreset(id);
    setPresetMenuOpen(false);
  };

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={handleClose}>
      <Pressable style={styles.backdrop} onPress={handleClose}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.avoid}
        >
          <Pressable style={styles.card} onPress={(e) => e.stopPropagation()}>
              <View style={styles.titleRow}>
                <Text style={styles.title}>Token 設定</Text>
                <View style={styles.dropdownWrap}>
                  <Pressable
                    testID="preset-dropdown"
                    accessibilityRole="button"
                    accessibilityLabel={`目前組合 ${activePreset?.name ?? ''}，點擊選擇`}
                    accessibilityState={{ expanded: presetMenuOpen }}
                    onPress={() => setPresetMenuOpen((open) => !open)}
                    style={({ pressed }) => [styles.dropdownTrigger, pressed && styles.pressed]}
                  >
                    <Text style={styles.dropdownValue} numberOfLines={1}>
                      {activePreset?.name ?? '—'}
                    </Text>
                    <Text style={styles.dropdownCaret}>▼</Text>
                  </Pressable>
                  {presetMenuOpen ? (
                    <View style={styles.dropdownMenu}>
                      {presets.map((preset) => {
                        const selected = preset.id === activePresetId;
                        return (
                          <Pressable
                            key={preset.id}
                            testID={`preset-option-${preset.id}`}
                            accessibilityRole="menuitem"
                            accessibilityState={{ selected }}
                            onPress={() => selectPreset(preset.id)}
                            style={({ pressed }) => [
                              styles.dropdownOption,
                              selected && styles.dropdownOptionActive,
                              pressed && styles.pressed,
                            ]}
                          >
                            <Text style={styles.dropdownOptionText} numberOfLines={1}>
                              {preset.name}
                              {selected ? ' ✓' : ''}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  ) : null}
                </View>
              </View>

              <View style={styles.tokenAddBar}>
                <Text style={styles.label}>
                  新增 Token{activePreset ? `（${activePreset.name}）` : ''}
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
              </View>

              <HiddenScrollView
                style={styles.bodyScroll}
                contentContainerStyle={styles.bodyContent}
                keyboardShouldPersistTaps="handled"
              >
                <Text style={styles.label}>管理組合</Text>
                <Text style={styles.hint}>切換組合用標題列選單；只會換 Token 列表與數量。</Text>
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

                <View style={styles.listStack}>
                  {presets.map((preset) => {
                    const isRenaming = renamingPresetId === preset.id;
                    const isActive = preset.id === activePresetId;
                    return (
                      <View key={preset.id} style={styles.listRow}>
                        <View style={{ flex: 1, minWidth: 0 }}>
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
                                {isActive
                                  ? `使用中 · ${preset.tokens.length} 個 Token`
                                  : `${preset.tokens.length} 個 Token`}
                              </Text>
                            </>
                          )}
                        </View>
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
                </View>

                <View style={styles.sectionGap}>
                  <Text style={styles.label}>
                    此組合的 Token{activePreset ? `：${activePreset.name}` : ''}
                  </Text>
                  {tokens.length === 0 ? (
                    <Text style={styles.hint}>尚無 Token</Text>
                  ) : (
                    <View style={styles.listStack}>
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
                    </View>
                  )}
                </View>

                <View style={styles.actions}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="完成"
                    onPress={handleClose}
                    style={({ pressed }) => [styles.btn, styles.btnPrimary, pressed && styles.pressed]}
                  >
                    <Text style={styles.btnPrimaryText}>完成</Text>
                  </Pressable>
                </View>
              </HiddenScrollView>
          </Pressable>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
  );
}
