import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { CounterButton } from '../components/CounterButton';
import { TokenRow } from '../components/TokenRow';
import { TokenSettingsModal } from '../components/TokenSettingsModal';
import { MAJOR_ARCANA } from '../domain/arcana';
import { useUiScale } from '../layout/ui-scale';
import { useCounters } from '../state/counters';
import { colors, radius, spacing } from '../theme';

interface TokensPanelProps {
  /** true：panel 內自己捲動（橫向兩欄用）；false：由頁面捲動（直向用） */
  scrollable: boolean;
}

export function TokensPanel({ scrollable }: TokensPanelProps) {
  const {
    tokens,
    settings,
    updateSettings,
    resetTokenCounts,
    addTokenByName,
    renameTokenById,
    removeTokenById,
    incrementToken,
    decrementToken,
  } = useCounters();
  const { s } = useUiScale();
  const [draftName, setDraftName] = useState('');
  const [showPresets, setShowPresets] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const countsAllZero = tokens.length === 0 || tokens.every((t) => t.count === 0);

  const existingNames = useMemo(
    () => new Set(tokens.map((t) => t.name.toLowerCase())),
    [tokens],
  );

  const styles = useMemo(
    () =>
      StyleSheet.create({
        safe: {
          flex: 1,
          minHeight: 0,
          minWidth: 0,
          backgroundColor: colors.bg,
        },
        topBar: {
          flexDirection: 'row',
          justifyContent: 'flex-end',
          alignItems: 'center',
          gap: s(spacing.sm),
          paddingHorizontal: s(spacing.md),
          paddingVertical: s(spacing.sm),
        },
        smallBtn: {
          minHeight: s(52),
          paddingVertical: s(spacing.sm),
          paddingHorizontal: s(spacing.lg),
          borderRadius: s(radius.md),
        },
        body: {
          flex: 1,
          minHeight: 0,
          paddingHorizontal: s(spacing.md),
        },
        pageTitle: {
          color: colors.textDim,
          fontSize: s(14),
          fontWeight: '800',
          letterSpacing: s(6),
          textAlign: 'center',
          marginBottom: s(spacing.sm),
        },
        composer: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: s(spacing.sm),
          marginBottom: s(spacing.md),
        },
        input: {
          flex: 1,
          minWidth: 0,
          backgroundColor: colors.surfaceAlt,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          borderRadius: s(radius.sm),
          color: colors.text,
          paddingHorizontal: s(spacing.md),
          paddingVertical: s(spacing.sm),
          fontSize: s(18),
          minHeight: s(48),
        },
        addBtn: {
          backgroundColor: colors.accent,
          borderRadius: s(radius.md),
          paddingHorizontal: s(spacing.lg),
          paddingVertical: s(spacing.sm),
          minHeight: s(48),
          justifyContent: 'center',
        },
        addBtnText: {
          color: '#000000',
          fontSize: s(17),
          fontWeight: '800',
        },
        addBtnDisabled: {
          opacity: 0.4,
        },
        scroll: {
          flex: 1,
          minHeight: 0,
        },
        scrollContent: {
          paddingBottom: s(spacing.sm),
        },
        empty: {
          color: colors.textDim,
          fontSize: s(15),
          textAlign: 'center',
          marginTop: s(spacing.lg),
          paddingHorizontal: s(spacing.sm),
          lineHeight: s(20),
        },
        presetToggle: {
          marginTop: s(spacing.sm),
          paddingVertical: s(spacing.sm),
        },
        presetToggleText: {
          color: colors.textDim,
          fontSize: s(14),
          fontWeight: '700',
        },
        presetGrid: {
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: s(spacing.sm),
          marginTop: s(spacing.xs),
          maxHeight: s(160),
        },
        presetChip: {
          backgroundColor: colors.surfaceAlt,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          borderRadius: s(radius.sm),
          paddingHorizontal: s(spacing.sm),
          paddingVertical: s(spacing.xs),
        },
        presetChipAdded: {
          opacity: 0.45,
        },
        presetText: {
          color: colors.text,
          fontSize: s(14),
          fontWeight: '700',
        },
        presetEn: {
          color: colors.textDim,
          fontSize: s(10),
        },
        pressed: {
          opacity: 0.7,
        },
      }),
    [s],
  );

  const submitDraft = () => {
    const trimmed = draftName.trim();
    if (trimmed === '') {
      return;
    }
    addTokenByName(trimmed);
    setDraftName('');
  };

  const addPreset = (name: string) => {
    addTokenByName(name);
  };

  const canSubmit = draftName.trim() !== '';

  const list = (
    <View>
      {tokens.length === 0 ? (
        <Text style={styles.empty}>在上面輸入名稱並按「加入」。點列表名稱可改名。</Text>
      ) : (
        tokens.map((token) => (
          <TokenRow
            key={token.id}
            token={token}
            onIncrement={incrementToken}
            onDecrement={decrementToken}
            onRemove={removeTokenById}
            onRename={renameTokenById}
          />
        ))
      )}
    </View>
  );

  const presetSection = showPresets ? (
    <ScrollView
      style={styles.presetGrid}
      nestedScrollEnabled
      keyboardShouldPersistTaps="handled"
    >
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: s(spacing.sm) }}>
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
              <Text style={styles.presetText} numberOfLines={1}>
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
    </ScrollView>
  ) : null;

  return (
    <View style={styles.safe}>
      <View style={styles.topBar}>
        <CounterButton
          label="↺"
          variant="ghost"
          testID="token-reset"
          accessibilityLabel="重置 Token 數量"
          disabled={countsAllZero}
          onPress={resetTokenCounts}
          style={styles.smallBtn}
          compact
        />
        <CounterButton
          label="⚙"
          variant="ghost"
          testID="token-settings"
          accessibilityLabel="設定"
          onPress={() => setSettingsOpen(true)}
          style={styles.smallBtn}
          compact
        />
      </View>

      <View style={styles.body}>
        <Text style={styles.pageTitle} numberOfLines={1} adjustsFontSizeToFit>
          {settings.tokenPageLabel}
        </Text>

      <View style={styles.composer}>
        <TextInput
          testID="token-name-input"
          style={styles.input}
          placeholder="輸入 Token 名稱"
          placeholderTextColor={colors.textDim}
          value={draftName}
          onChangeText={setDraftName}
          returnKeyType="done"
          onSubmitEditing={submitDraft}
          maxLength={40}
        />
        <Pressable
          testID="submit-token"
          accessibilityRole="button"
          accessibilityLabel="加入 Token"
          disabled={!canSubmit}
          onPress={submitDraft}
          style={({ pressed }) => [
            styles.addBtn,
            !canSubmit && styles.addBtnDisabled,
            pressed && canSubmit && styles.pressed,
          ]}
        >
          <Text style={styles.addBtnText}>加入</Text>
        </Pressable>
      </View>

      {scrollable ? (
        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
          {list}
        </ScrollView>
      ) : (
        list
      )}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={showPresets ? '收起塔羅預設' : '展開塔羅預設'}
        onPress={() => setShowPresets((open) => !open)}
        style={({ pressed }) => [styles.presetToggle, pressed && styles.pressed]}
      >
        <Text style={styles.presetToggleText}>
          {showPresets ? '▾ 收起塔羅預設（選填）' : '▸ 塔羅預設（選填）'}
        </Text>
      </Pressable>
      {presetSection}
      </View>

      {settingsOpen ? (
        <TokenSettingsModal
          visible
          settings={settings}
          onClose={() => setSettingsOpen(false)}
          onSave={updateSettings}
        />
      ) : null}
    </View>
  );
}
