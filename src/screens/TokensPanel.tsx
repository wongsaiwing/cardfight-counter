import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CounterButton } from '../components/CounterButton';
import { toolbarGlyph } from '../components/toolbar-glyphs';
import { HiddenScrollView } from '../components/HiddenScrollView';
import { TokenAddSlot } from '../components/TokenAddSlot';
import { TokenPresetMenu } from '../components/TokenPresetMenu';
import { TokenRow } from '../components/TokenRow';
import { useI18n } from '../i18n';
import { useDisplayGutter } from '../layout/display-gutter';
import { useUiScale } from '../layout/ui-scale';
import { useCountersActions, useTokenPresets, useTokens } from '../state/counters';
import { colors, radius, spacing } from '../theme';
import { confirmResetToZero } from '../utils/confirm-reset';
import { buildTokenGridRows } from './token-grid';

/** Token 列表：一屏內可拖曳捲動，唔顯示卷軸。 */
export function TokensPanel() {
  const tokens = useTokens();
  const { tokenPresets, activeTokenPresetId } = useTokenPresets();
  const activePreset = tokenPresets.find((p) => p.id === activeTokenPresetId);
  const {
    resetTokenCounts,
    addTokenByName,
    renameTokenById,
    removeTokenById,
    incrementToken,
    decrementToken,
    createTokenPresetByName,
    switchTokenPresetById,
  } = useCountersActions();
  const { t } = useI18n();
  const { s, touch } = useUiScale();
  const gutter = useDisplayGutter();
  const [editMode, setEditMode] = useState(false);
  const [presetMenuOpen, setPresetMenuOpen] = useState(false);

  const countsAllZero = tokens.length === 0 || tokens.every((tok) => tok.count === 0);

  const handleResetTokenCounts = () => {
    confirmResetToZero(t, t('common.resetTokensMessage'), resetTokenCounts);
  };

  const styles = useMemo(
    () =>
      StyleSheet.create({
        safe: {
          flex: 1,
          alignSelf: 'stretch',
          width: '100%',
          height: '100%',
          minHeight: 0,
          minWidth: 0,
          overflow: 'hidden',
        },
        inset: {
          flex: 1,
          alignSelf: 'stretch',
          minHeight: 0,
          minWidth: 0,
        },
        header: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: s(spacing.sm),
          paddingLeft: 0,
          paddingRight: 0,
          paddingTop: 0,
          paddingBottom: s(spacing.xs),
          minHeight: touch(52),
          alignSelf: 'stretch',
          width: '100%',
          position: 'relative',
          zIndex: 4,
          overflow: 'visible',
        },
        titleRow: {
          flex: 1,
          minWidth: 0,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: s(spacing.sm),
          paddingLeft: gutter.textLeading,
          paddingRight: gutter.headerActionsReserve,
        },
        pageTitle: {
          color: colors.text,
          fontSize: s(17),
          fontWeight: '800',
          letterSpacing: 0,
          flexShrink: 0,
          textAlign: 'center',
        },
        presetWrap: {
          position: 'relative',
          flexShrink: 1,
          maxWidth: '55%',
          zIndex: 5,
        },
        presetChip: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: s(4),
          flexShrink: 1,
          backgroundColor: colors.surfaceAlt,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          borderRadius: s(radius.md),
          paddingHorizontal: s(spacing.sm),
          paddingVertical: s(spacing.xs),
          minHeight: touch(36),
        },
        presetName: {
          color: colors.text,
          fontSize: s(14),
          fontWeight: '700',
          flexShrink: 1,
        },
        presetCaret: {
          color: colors.textDim,
          fontSize: s(10),
        },
        headerActions: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: s(spacing.sm),
          flexShrink: 0,
        },
        smallBtn: {
          minHeight: touch(52),
          paddingVertical: s(spacing.sm),
          paddingHorizontal: s(spacing.lg),
          borderRadius: s(radius.md),
        },
        body: {
          flex: 1,
          alignSelf: 'stretch',
          width: '100%',
          minHeight: 0,
          paddingLeft: 0,
          paddingRight: 0,
          overflow: 'hidden',
        },
        listScroll: {
          flex: 1,
          minHeight: 0,
        },
        listContent: {
          flexGrow: 1,
          paddingLeft: gutter.textLeading,
          paddingRight: gutter.textLeading / 2,
          paddingBottom: s(spacing.sm),
        },
        gridRow: {
          flexDirection: 'row',
          alignItems: 'stretch',
          width: '100%',
          gap: s(spacing.sm),
          marginBottom: s(spacing.sm),
        },
        gridCell: {
          flex: 1,
          flexBasis: 0,
          minWidth: 0,
          minHeight: touch(88),
        },
        pressed: {
          opacity: 0.65,
        },
        menuDismiss: {
          ...StyleSheet.absoluteFill,
          zIndex: 3,
        },
      }),
    [gutter.headerActionsReserve, gutter.textLeading, s, touch],
  );

  const gridRows = useMemo(() => buildTokenGridRows(tokens, editMode), [tokens, editMode]);

  const toggleEditMode = () => {
    setEditMode((on) => !on);
  };

  return (
    <View style={styles.safe}>
      <View style={styles.inset}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.pageTitle} numberOfLines={1}>
            {t('tab.tokens')}
          </Text>
          <View style={styles.presetWrap}>
            <Pressable
              testID="token-preset-chip"
              accessibilityRole="button"
              accessibilityLabel={t('token.presetChipA11y', { name: activePreset?.name ?? '' })}
              accessibilityState={{ expanded: presetMenuOpen }}
              onPress={() => setPresetMenuOpen((open) => !open)}
              style={({ pressed }) => [styles.presetChip, pressed && styles.pressed]}
            >
              <Text style={styles.presetName} numberOfLines={1}>
                {activePreset?.name ?? '—'}
              </Text>
              <Text style={styles.presetCaret}>▼</Text>
            </Pressable>
            {presetMenuOpen ? (
              <TokenPresetMenu
                presets={tokenPresets}
                activePresetId={activeTokenPresetId}
                onClose={() => setPresetMenuOpen(false)}
                onSelect={switchTokenPresetById}
                onCreatePreset={createTokenPresetByName}
              />
            ) : null}
          </View>
        </View>
        <View style={styles.headerActions}>
          <CounterButton
            label={toolbarGlyph.reset}
            variant="ghost"
            testID="token-reset"
            accessibilityLabel={t('token.resetA11y')}
            disabled={countsAllZero}
            onPress={handleResetTokenCounts}
            style={styles.smallBtn}
            compact
          />
          <CounterButton
            label={editMode ? toolbarGlyph.done : toolbarGlyph.edit}
            variant={editMode ? 'primary' : 'ghost'}
            testID="token-edit"
            accessibilityLabel={editMode ? t('token.doneEditA11y') : t('token.editA11y')}
            onPress={toggleEditMode}
            style={styles.smallBtn}
            compact
          />
        </View>
      </View>

      <View style={styles.body}>
        <HiddenScrollView style={styles.listScroll} contentContainerStyle={styles.listContent}>
          {gridRows.map((row, rowIndex) => (
            <View key={rowIndex} style={styles.gridRow}>
              {row.map((cell, cellIndex) => {
                const key =
                  cell === null
                    ? `empty-${rowIndex}-${cellIndex}`
                    : cell === 'add'
                      ? `add-${rowIndex}-${cellIndex}`
                      : cell.id;
                return (
                  <View key={key} style={styles.gridCell}>
                    {cell === null ? null : cell === 'add' ? (
                      <TokenAddSlot onAdd={addTokenByName} />
                    ) : (
                      <TokenRow
                        layout="grid"
                        token={cell}
                        onIncrement={incrementToken}
                        onDecrement={decrementToken}
                        onRename={renameTokenById}
                        onRemove={removeTokenById}
                      />
                    )}
                  </View>
                );
              })}
            </View>
          ))}
        </HiddenScrollView>
      </View>
        {presetMenuOpen ? (
          <Pressable
            testID="preset-menu-dismiss"
            accessibilityRole="button"
            accessibilityLabel={t('common.cancel')}
            style={styles.menuDismiss}
            onPress={() => setPresetMenuOpen(false)}
          />
        ) : null}
      </View>
    </View>
  );
}
