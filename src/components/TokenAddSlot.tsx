import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useI18n } from '../i18n';
import { useUiScale } from '../layout/ui-scale';
import { tokenCardFitFontSize, tokenCardInnerFaceHeight } from '../screens/token-grid';
import { colors, radius } from '../theme';

interface TokenAddSlotProps {
  onAdd: (name: string) => void;
  cardHeight?: number;
  cardWidth?: number;
}

export function TokenAddSlot({ onAdd, cardHeight = 0, cardWidth = 0 }: TokenAddSlotProps) {
  const { t } = useI18n();
  const { s, input } = useUiScale();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');

  const frame = StyleSheet.hairlineWidth * 2;
  const faceBox = cardWidth > 0 ? tokenCardInnerFaceHeight(cardWidth, frame) : 0;
  const stripHeight =
    cardHeight > 0 && faceBox > 0 ? Math.max(0, cardHeight - frame - faceBox) : s(32);
  const innerWidth = cardWidth > 0 ? cardWidth : s(59);
  const faceHeight = cardHeight > 0 ? Math.max(0, cardHeight - stripHeight) : 0;
  const inputFont = input(tokenCardFitFontSize(innerWidth, s(12), 10, faceHeight));
  const addFont = tokenCardFitFontSize(innerWidth / 2, s(11), 3, stripHeight);
  const cancelFont = tokenCardFitFontSize(innerWidth / 2, s(11), 6, stripHeight);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        cell: {
          width: '100%',
          height: '100%',
          flexDirection: 'column',
          borderRadius: s(radius.md),
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          borderStyle: 'dashed',
          backgroundColor: colors.surface,
          alignItems: 'stretch',
          justifyContent: 'flex-start',
          overflow: 'hidden',
        },
        cellEditing: {
          borderStyle: 'solid',
        },
        cellIdle: {
          alignItems: 'center',
          justifyContent: 'center',
        },
        plus: {
          color: colors.textDim,
          fontSize: s(32),
          fontWeight: '300',
          lineHeight: s(36),
        },
        nameBody: {
          flex: 1,
          minHeight: 0,
          justifyContent: 'center',
          alignItems: 'center',
          paddingHorizontal: 2,
          width: '100%',
        },
        input: {
          width: '100%',
          minWidth: 0,
          color: colors.text,
          fontSize: inputFont,
          lineHeight: Math.round(inputFont * 1.2),
          fontWeight: '600',
          textAlign: 'center',
          backgroundColor: 'transparent',
          paddingHorizontal: 2,
          paddingVertical: 0,
        },
        actionRow: {
          height: stripHeight,
          flexGrow: 0,
          flexShrink: 0,
          flexDirection: 'row',
          alignSelf: 'stretch',
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: colors.border,
          backgroundColor: colors.surfaceAlt,
        },
        halfBtn: {
          flex: 1,
          minWidth: 0,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 2,
          overflow: 'hidden',
        },
        halfBtnLeft: {
          borderBottomLeftRadius: s(radius.md),
          backgroundColor: colors.accent,
        },
        halfBtnRight: {
          borderBottomRightRadius: s(radius.md),
          backgroundColor: colors.surfaceAlt,
        },
        vDivider: {
          width: StyleSheet.hairlineWidth,
          backgroundColor: colors.border,
          alignSelf: 'stretch',
        },
        addText: {
          color: colors.bg,
          fontWeight: '800',
          fontSize: addFont,
          textAlign: 'center',
        },
        cancelText: {
          color: colors.text,
          fontWeight: '700',
          fontSize: cancelFont,
          textAlign: 'center',
        },
        disabled: {
          opacity: 0.4,
        },
        pressed: {
          opacity: 0.65,
        },
      }),
    [addFont, cancelFont, inputFont, s, stripHeight],
  );

  const reset = () => {
    setDraft('');
    setEditing(false);
  };

  const commit = () => {
    const trimmed = draft.trim();
    if (trimmed === '') {
      return;
    }
    onAdd(trimmed);
    reset();
  };

  const canSubmit = draft.trim() !== '';

  if (editing) {
    return (
      <View style={[styles.cell, styles.cellEditing]}>
        <View style={styles.nameBody}>
          <TextInput
            testID="token-name-input"
            style={styles.input}
            value={draft}
            onChangeText={setDraft}
            placeholder={t('token.addPlaceholder')}
            placeholderTextColor={colors.textDim}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={commit}
            maxLength={40}
          />
        </View>
        <View style={styles.actionRow}>
          <Pressable
            testID="submit-token"
            accessibilityRole="button"
            accessibilityLabel={t('token.addSubmitA11y')}
            disabled={!canSubmit}
            onPress={commit}
            style={({ pressed }) => [
              styles.halfBtn,
              styles.halfBtnLeft,
              !canSubmit && styles.disabled,
              pressed && styles.pressed,
            ]}
          >
            <Text
              style={styles.addText}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.35}
            >
              {t('token.addSubmit')}
            </Text>
          </Pressable>
          <View style={styles.vDivider} />
          <Pressable
            testID="cancel-token-add"
            accessibilityRole="button"
            accessibilityLabel={t('token.addCancelA11y')}
            onPress={reset}
            style={({ pressed }) => [
              styles.halfBtn,
              styles.halfBtnRight,
              pressed && styles.pressed,
            ]}
          >
            <Text
              style={styles.cancelText}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.35}
            >
              {t('token.addCancel')}
            </Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <Pressable
      testID="token-add-slot"
      accessibilityRole="button"
      accessibilityLabel={t('token.addA11y')}
      onPress={() => setEditing(true)}
      style={({ pressed }) => [styles.cell, styles.cellIdle, pressed && styles.pressed]}
    >
      <Text style={styles.plus}>＋</Text>
    </Pressable>
  );
}
