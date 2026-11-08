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

import { TokenRow } from '../components/TokenRow';
import { MAJOR_ARCANA } from '../domain/arcana';
import { useCounters } from '../state/counters';
import { colors, radius, spacing } from '../theme';

interface TokensPanelProps {
  /** true：panel 內自己捲動（橫向兩欄用）；false：由頁面捲動（直向用） */
  scrollable: boolean;
}

export function TokensPanel({ scrollable }: TokensPanelProps) {
  const {
    tokens,
    addTokenByName,
    removeTokenById,
    incrementToken,
    decrementToken,
  } = useCounters();
  const [modalVisible, setModalVisible] = useState(false);
  const [draftName, setDraftName] = useState('');

  const existingNames = useMemo(
    () => new Set(tokens.map((t) => t.name.toLowerCase())),
    [tokens],
  );

  const closeModal = () => {
    setDraftName('');
    setModalVisible(false);
  };

  const submitDraft = () => {
    const trimmed = draftName.trim();
    if (trimmed === '') {
      return;
    }
    addTokenByName(trimmed);
    closeModal();
  };

  const addPreset = (name: string) => {
    addTokenByName(name);
  };

  const list = (
    <View>
      {tokens.length === 0 ? (
        <Text style={styles.empty}>
          仲未有 token。撳「＋ 新增 Token」，或者直接揀一張塔羅預設。
        </Text>
      ) : (
        tokens.map((token) => (
          <TokenRow
            key={token.id}
            token={token}
            onIncrement={incrementToken}
            onDecrement={decrementToken}
            onRemove={removeTokenById}
          />
        ))
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>TOKENS</Text>
        <Text style={styles.subtitle}>DZ-TBP02 Persona 30th Anniversary · 塔羅 Token</Text>
      </View>

      {scrollable ? (
        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
          {list}
        </ScrollView>
      ) : (
        list
      )}

      <Pressable
        testID="open-add-modal"
        accessibilityRole="button"
        accessibilityLabel="新增 Token"
        onPress={() => setModalVisible(true)}
        style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
      >
        <Text style={styles.addButtonText}>＋ 新增 Token</Text>
      </Pressable>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={closeModal}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>新增 Token</Text>

            <TextInput
              testID="token-name-input"
              style={styles.input}
              placeholder="輸入名稱（例如：Arsène、Pixie…）"
              placeholderTextColor={colors.textDim}
              value={draftName}
              onChangeText={setDraftName}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={submitDraft}
            />

            <Text style={styles.sectionLabel}>塔羅預設（點一下即加入）</Text>
            <View style={styles.presetGrid}>
              {MAJOR_ARCANA.map((arcana) => {
                const added = existingNames.has(arcana.tc.toLowerCase());
                return (
                  <Pressable
                    key={arcana.num}
                    accessibilityRole="button"
                    accessibilityLabel={`加入 ${arcana.tc}`}
                    disabled={added}
                    onPress={() => addPreset(arcana.tc)}
                    style={({ pressed }) => [
                      styles.presetChip,
                      added && styles.presetChipAdded,
                      pressed && !added && styles.pressed,
                    ]}
                  >
                    <Text
                      style={[styles.presetText, added && styles.presetTextAdded]}
                      numberOfLines={1}
                    >
                      {added ? '✓ ' : ''}
                      {arcana.tc}
                    </Text>
                    <Text style={styles.presetEn} numberOfLines={1}>
                      {arcana.en}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.modalActions}>
              <Pressable
                accessibilityRole="button"
                onPress={closeModal}
                style={({ pressed }) => [styles.modalButton, pressed && styles.pressed]}
              >
                <Text style={styles.modalButtonText}>關閉</Text>
              </Pressable>
              <Pressable
                testID="submit-token"
                accessibilityRole="button"
                accessibilityLabel="加入 Token"
                disabled={draftName.trim() === ''}
                onPress={submitDraft}
                style={({ pressed }) => [
                  styles.modalButton,
                  styles.modalButtonPrimary,
                  draftName.trim() === '' && styles.disabled,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.modalButtonPrimaryText}>加入</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.md,
  },
  header: {
    marginBottom: spacing.sm,
  },
  title: {
    color: colors.textDim,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 4,
  },
  subtitle: {
    color: colors.textDim,
    fontSize: 12,
    marginTop: 2,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing.sm,
  },
  empty: {
    color: colors.textDim,
    fontSize: 15,
    textAlign: 'center',
    marginTop: spacing.lg,
    paddingHorizontal: spacing.sm,
    lineHeight: 20,
  },
  addButton: {
    backgroundColor: colors.accent,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.sm,
    minHeight: 64,
  },
  addButtonText: {
    color: '#000000',
    fontSize: 19,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.7,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.lg,
    maxHeight: '85%',
  },
  modalTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
    marginBottom: spacing.md,
  },
  input: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: radius.sm,
    color: colors.text,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: 18,
    marginBottom: spacing.md,
  },
  sectionLabel: {
    color: colors.textDim,
    fontSize: 13,
    marginBottom: spacing.sm,
  },
  presetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  presetChip: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.sm,
    minWidth: 64,
  },
  presetChipAdded: {
    opacity: 0.45,
  },
  presetText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  presetTextAdded: {
    color: colors.success,
  },
  presetEn: {
    color: colors.textDim,
    fontSize: 11,
    marginTop: 1,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
  modalButton: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceAlt,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  modalButtonPrimary: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  modalButtonText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  modalButtonPrimaryText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '700',
  },
  disabled: {
    opacity: 0.4,
  },
});
