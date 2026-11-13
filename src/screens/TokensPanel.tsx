import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';

import { CounterButton } from '../components/CounterButton';
import { toolbarGlyph } from '../components/toolbar-glyphs';
import { TokenEditIcon } from '../components/TokenEditIcon';
import { HiddenScrollView } from '../components/HiddenScrollView';
import { TokenAddSlot } from '../components/TokenAddSlot';
import { TokenPresetMenu } from '../components/TokenPresetMenu';
import { TokenRow } from '../components/TokenRow';
import { useI18n } from '../i18n';
import { displayPresetName } from '../i18n/preset-display-name';
import { useDisplayGutter } from '../layout/display-gutter';
import { useUiScale } from '../layout/ui-scale';
import {
  useCountersActions,
  useCountersHydrated,
  useTokenPresets,
  useTokens,
} from '../state/counters';
import { colors, radius, spacing } from '../theme';
import { confirmResetToZero } from '../utils/confirm-reset';
import {
  buildTokenCards,
  TOKEN_CARD_SLOT_ASPECT,
  layoutTokenCardColumn,
  tokenCardInnerFaceHeight,
} from './token-grid';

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
    setTokenImageById,
    incrementToken,
    decrementToken,
    createTokenPresetByName,
    switchTokenPresetById,
  } = useCountersActions();
  const { t } = useI18n();
  const hydrated = useCountersHydrated();
  const { s, touch } = useUiScale();
  const gutter = useDisplayGutter();
  const [editMode, setEditMode] = useState(false);
  const [presetMenuOpen, setPresetMenuOpen] = useState(false);
  const [listHeight, setListHeight] = useState(0);
  const listMeasureRef = useRef<View>(null);
  const didSeedStarterTokenRef = useRef(false);

  const countsAllZero = tokens.length === 0 || tokens.every((tok) => tok.count === 0);

  const handleResetTokenCounts = () => {
    confirmResetToZero(t, t('common.resetTokensMessage'), resetTokenCounts);
  };

  const listPadY = 0;
  const listPadTotal = listPadY * 2;
  const resolvedListHeight =
    listHeight > 0
      ? listHeight
      : process.env.NODE_ENV === 'test'
        ? touch(88) * 2 + listPadTotal
        : 0;
  const cardBudget = Math.max(0, resolvedListHeight - listPadTotal);
  const column = layoutTokenCardColumn(cardBudget);
  const frame = StyleSheet.hairlineWidth * 2;
  const cardWidth = column.width;
  const innerFaceHeight = tokenCardInnerFaceHeight(cardWidth, frame);
  const cardHeight = innerFaceHeight + column.stripHeight + frame;

  const applyListHeight = useCallback((height: number) => {
    const next = Math.round(height);
    if (next > 0) {
      setListHeight((prev) => (prev === next ? prev : next));
    }
  }, []);

  const onListLayout = useCallback(
    (event: LayoutChangeEvent) => {
      applyListHeight(event.nativeEvent.layout.height);
    },
    [applyListHeight],
  );

  const measureListHost = useCallback(() => {
    const node = listMeasureRef.current;
    if (!node) {
      return;
    }
    const measurable = node as View & {
      measureInWindow: (
        callback: (x: number, y: number, width: number, height: number) => void,
      ) => void;
    };
    measurable.measureInWindow((_x, _y, _width, height) => {
      applyListHeight(height);
    });
  }, [applyListHeight]);

  useLayoutEffect(() => {
    measureListHost();
  }, [measureListHost, tokens.length, editMode]);

  useEffect(() => {
    if (Platform.OS !== 'web') {
      return;
    }
    const host = listMeasureRef.current as unknown as HTMLElement | null;
    if (!host || typeof ResizeObserver === 'undefined') {
      measureListHost();
      return;
    }

    const syncHeight = (height: number) => {
      if (height > 0) {
        applyListHeight(height);
      }
    };

    syncHeight(host.getBoundingClientRect().height);

    const observer = new ResizeObserver((entries) => {
      const next = entries[0]?.contentRect.height ?? 0;
      syncHeight(next);
    });
    observer.observe(host);
    return () => observer.disconnect();
  }, [applyListHeight, measureListHost, tokens.length, editMode]);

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
          backgroundColor: colors.bg,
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
          justifyContent: 'flex-start',
          gap: s(spacing.sm),
          paddingLeft: 0,
          paddingRight: gutter.headerActionsReserve,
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
          paddingLeft: gutter.textLeading,
          paddingRight: gutter.textLeading / 2,
          overflow: 'hidden',
        },
        menuDismiss: {
          ...StyleSheet.absoluteFill,
          zIndex: 3,
        },
        listMeasure: {
          flex: 1,
          minHeight: 0,
          alignSelf: 'stretch',
        },
        listScroll: {
          flex: 1,
          minHeight: 0,
          alignSelf: 'stretch',
        },
        listContent: {
          flexDirection: 'row',
          alignItems: 'stretch',
          flexGrow: 1,
          height: '100%',
          minHeight: '100%',
          gap: s(spacing.sm),
          paddingVertical: listPadY,
          paddingRight: s(spacing.sm),
        },
        cardSlot: {
          flexShrink: 0,
          height: '100%',
          aspectRatio: TOKEN_CARD_SLOT_ASPECT,
          maxHeight: '100%',
        },
        pressed: {
          opacity: 0.65,
        },
      }),
    [gutter.headerActionsReserve, gutter.textLeading, listPadY, s, touch],
  );

  const listScrollStyle = useMemo(
    () =>
      resolvedListHeight > 0
        ? [styles.listScroll, { height: resolvedListHeight, maxHeight: resolvedListHeight }]
        : styles.listScroll,
    [resolvedListHeight, styles.listScroll],
  );

  const listContentStyle = useMemo(
    () =>
      resolvedListHeight > 0
        ? [styles.listContent, { height: resolvedListHeight, minHeight: resolvedListHeight }]
        : styles.listContent,
    [resolvedListHeight, styles.listContent],
  );

  const cardSlotStyle = useMemo(
    () =>
      cardHeight > 0 && cardWidth > 0
        ? [
            styles.cardSlot,
            {
              height: cardHeight,
              width: cardWidth,
              aspectRatio: cardWidth / cardHeight,
              alignSelf: 'flex-start' as const,
              minHeight: cardHeight,
              maxHeight: cardHeight,
            },
          ]
        : styles.cardSlot,
    [cardHeight, cardWidth, styles.cardSlot],
  );

  const cards = useMemo(() => buildTokenCards(tokens), [tokens]);

  useEffect(() => {
    if (!hydrated || didSeedStarterTokenRef.current || tokens.length > 0) {
      return;
    }
    didSeedStarterTokenRef.current = true;
    addTokenByName(t('token.starterName'));
  }, [addTokenByName, hydrated, t, tokens.length]);

  const toggleEditMode = () => {
    setEditMode((on) => {
      if (on) {
        setPresetMenuOpen(false);
      }
      return !on;
    });
  };

  return (
    <View style={styles.safe}>
      <View style={styles.inset}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          {editMode ? (
            <View style={styles.presetWrap}>
              <Pressable
                testID="token-preset-chip"
                accessibilityRole="button"
                accessibilityLabel={t('token.presetChipA11y', {
                  name: activePreset ? displayPresetName(activePreset.name, t) : '',
                })}
                accessibilityState={{ expanded: presetMenuOpen }}
                onPress={() => setPresetMenuOpen((open) => !open)}
                style={({ pressed }) => [styles.presetChip, pressed && styles.pressed]}
              >
                <Text style={styles.presetName} numberOfLines={1}>
                  {activePreset ? displayPresetName(activePreset.name, t) : '—'}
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
          ) : null}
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
            icon={<TokenEditIcon done={editMode} onPrimary={editMode} />}
            variant={editMode ? 'primary' : 'ghost'}
            testID="token-edit"
            accessibilityLabel={editMode ? t('token.doneEditA11y') : t('token.editA11y')}
            onPress={toggleEditMode}
            style={styles.smallBtn}
            compact
          />
        </View>
      </View>

      <View style={styles.body} testID="token-body">
        <View
          ref={(node) => {
            listMeasureRef.current = node as View | null;
          }}
          style={styles.listMeasure}
          onLayout={onListLayout}
          collapsable={false}
        >
          <HiddenScrollView
            horizontal
            style={listScrollStyle}
            contentContainerStyle={listContentStyle}
          >
            {cards.map((cell, index) => {
              const key = cell === 'add' ? `add-${index}` : cell.id;
              const slotStyle =
                cardHeight > 0 && cardWidth > 0 ? cardSlotStyle : styles.cardSlot;
              return (
                <View key={key} style={slotStyle} testID="token-card-slot">
                  {cell === 'add' ? (
                    <TokenAddSlot
                      onAdd={addTokenByName}
                      cardHeight={cardHeight > 0 ? cardHeight : undefined}
                      cardWidth={cardWidth > 0 ? cardWidth : undefined}
                    />
                  ) : (
                    <TokenRow
                      layout="grid"
                      editMode={editMode}
                      cardHeight={cardHeight > 0 ? cardHeight : undefined}
                      cardWidth={cardWidth > 0 ? cardWidth : undefined}
                      token={cell}
                      onIncrement={incrementToken}
                      onDecrement={decrementToken}
                      onRename={renameTokenById}
                      onRemove={removeTokenById}
                      onSetImage={(id, imageDataUrl) => setTokenImageById(id, imageDataUrl)}
                      onClearImage={(id) => setTokenImageById(id, null)}
                    />
                  )}
                </View>
              );
            })}
          </HiddenScrollView>
        </View>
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
