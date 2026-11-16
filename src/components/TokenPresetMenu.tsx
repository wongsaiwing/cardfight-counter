import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import type { TokenPreset } from '../domain/token-presets';
import { useI18n } from '../i18n';
import { useUiScale } from '../layout/ui-scale';
import { colors, radius, spacing } from '../theme';

interface TokenPresetMenuProps {
  presets: TokenPreset[];
  activePresetId: string;
  onClose: () => void;
  onSelect: (id: string) => void;
  onCreatePreset: (name: string) => void;
  /** Stored name of the active profile. Editing it renames that profile. */
  activeName?: string;
  onRenameActive?: (name: string) => void;
  /** `above` opens up from a chip sitting at the bottom of the token tab. */
  anchor?: 'below' | 'above';
}

/** Profile list anchored under the token-screen chip. Not a centered modal. */
export function TokenPresetMenu({
  presets,
  activePresetId,
  onClose,
  onSelect,
  onCreatePreset,
  activeName = '',
  onRenameActive,
  anchor = 'below',
}: TokenPresetMenuProps) {
  const { t } = useI18n();
  const { s, touch, input } = useUiScale();
  const [draft, setDraft] = useState('');
  const [renameDraft, setRenameDraft] = useState(activeName);
  const [seenActiveName, setSeenActiveName] = useState(activeName);
  if (activeName !== seenActiveName) {
    setSeenActiveName(activeName);
    setRenameDraft(activeName);
  }

  const styles = useMemo(
    () =>
      StyleSheet.create({
        menu: {
          position: 'absolute',
          left: 0,
          ...(anchor === 'above'
            ? { bottom: '100%' as const, marginBottom: s(4) }
            : { top: '100%' as const, marginTop: s(4) }),
          width: s(240),
          maxWidth: s(280),
          backgroundColor: colors.surface,
          borderRadius: s(radius.md),
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          paddingVertical: s(spacing.xs),
          zIndex: 20,
          elevation: 8,
          shadowColor: '#000',
          shadowOpacity: 0.35,
          shadowRadius: s(8),
          shadowOffset: { width: 0, height: s(4) },
        },
        title: {
          color: colors.textDim,
          fontSize: s(12),
          fontWeight: '700',
          paddingHorizontal: s(spacing.md),
          paddingTop: s(spacing.xs),
          paddingBottom: s(spacing.xs),
        },
        options: {
          maxHeight: s(160),
        },
        option: {
          marginHorizontal: s(spacing.xs),
          marginBottom: s(spacing.xs),
          paddingVertical: s(spacing.sm),
          paddingHorizontal: s(spacing.md),
          minHeight: touch(44),
          borderRadius: s(radius.sm),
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
          fontSize: s(15),
          fontWeight: '600',
        },
        addRow: {
          flexDirection: 'row',
          gap: s(spacing.xs),
          paddingHorizontal: s(spacing.xs),
          paddingTop: s(spacing.xs),
          paddingBottom: s(spacing.xs),
        },
        input: {
          flex: 1,
          minWidth: 0,
          color: colors.text,
          backgroundColor: colors.surfaceAlt,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          borderRadius: s(radius.sm),
          paddingHorizontal: s(spacing.sm),
          paddingVertical: s(spacing.xs),
          fontSize: input(14),
          minHeight: touch(44),
        },
        addBtn: {
          minHeight: touch(44),
          paddingHorizontal: s(spacing.sm),
          borderRadius: s(radius.sm),
          backgroundColor: colors.accent,
          alignItems: 'center',
          justifyContent: 'center',
        },
        addBtnText: {
          color: colors.bg,
          fontWeight: '800',
          fontSize: s(14),
        },
        disabled: { opacity: 0.4 },
        pressed: { opacity: 0.65 },
      }),
    [anchor, input, s, touch],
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

  const commitRename = () => {
    const trimmed = renameDraft.trim();
    if (trimmed === '' || !onRenameActive) {
      return;
    }
    onRenameActive(trimmed);
  };

  return (
    <View testID="preset-dropdown-menu" accessibilityRole="menu" style={styles.menu}>
      <Text style={styles.title}>{t('token.choosePreset')}</Text>
      {onRenameActive ? (
        <View style={styles.addRow}>
          <TextInput
            testID="rename-active-preset"
            value={renameDraft}
            onChangeText={setRenameDraft}
            style={styles.input}
            placeholder={t('preset.rename')}
            placeholderTextColor={colors.textDim}
            maxLength={24}
            returnKeyType="done"
            onSubmitEditing={commitRename}
            onBlur={commitRename}
          />
        </View>
      ) : null}
      <ScrollView style={styles.options} keyboardShouldPersistTaps="handled" nestedScrollEnabled>
        {presets.map((preset) => {
          const selected = preset.id === activePresetId;
          return (
            <Pressable
              key={preset.id}
              testID={`preset-option-${preset.id}`}
              accessibilityRole="menuitem"
              accessibilityState={{ selected }}
              onPress={() => pick(preset.id)}
              style={({ pressed }) => [
                styles.option,
                selected && styles.optionActive,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.optionText} numberOfLines={1}>
                {preset.name}
                {selected ? ' ✓' : ''}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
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
          accessibilityRole="button"
          accessibilityLabel={t('token.addPresetA11y')}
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
  );
}
