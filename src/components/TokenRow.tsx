import { memo, useCallback, useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Token } from '../domain/tokens';
import { useI18n } from '../i18n';
import { useUiScale } from '../layout/ui-scale';
import {
  TOKEN_CARD_HEIGHT,
  tokenCardFitFontSize,
  tokenCardInnerFaceHeight,
  tokenNameFieldFontSize,
} from '../screens/token-grid';
import { colors, radius, spacing } from '../theme';
import { pickTokenImageWeb } from '../utils/pick-token-image';

import { StrokedCountText } from './StrokedCountText';

interface TokenRowProps {
  token: Token;
  onIncrement: (id: string) => void;
  onDecrement: (id: string) => void;
  onRename: (id: string, name: string) => void;
  onRemove?: (id: string) => void;
  onSetImage?: (id: string, imageDataUrl: string) => void;
  onClearImage?: (id: string) => void;
  /** 橫向卡片：名稱置中；底列全闊 ＋／−。 */
  layout?: 'full' | 'grid';
  /** 量度到嘅卡片高度（pt），用嚟縮放字。 */
  cardHeight?: number;
  /** 量度到嘅卡片闊度（pt），用嚟 fit 標籤字。 */
  cardWidth?: number;
  /** Edit mode: bottom strip becomes Delete instead of +/−. */
  editMode?: boolean;
}

function TokenRowComponent({
  token,
  onIncrement,
  onDecrement,
  onRename,
  onRemove,
  onSetImage,
  onClearImage,
  layout = 'full',
  cardHeight,
  cardWidth,
  editMode = false,
}: TokenRowProps) {
  const { t } = useI18n();
  const { s, touch, input } = useUiScale();
  const [editingName, setEditingName] = useState(false);
  const [draft, setDraft] = useState(token.name);
  const [nameBaseline, setNameBaseline] = useState(token.name);
  const isGrid = layout === 'grid';

  if (nameBaseline !== token.name) {
    setNameBaseline(token.name);
    setDraft(token.name);
  }

  const hasImage = Boolean(token.imageDataUrl);
  const canManageImages = isGrid && editMode && Platform.OS === 'web';
  const frame = StyleSheet.hairlineWidth * 2;
  const faceHeight =
    isGrid && cardWidth && cardWidth > 0 ? tokenCardInnerFaceHeight(cardWidth, frame) : 0;
  const stripHeight =
    isGrid && cardHeight && cardHeight > 0 && faceHeight > 0
      ? Math.max(0, cardHeight - frame - faceHeight)
      : s(32);
  const innerWidth = cardWidth && cardWidth > 0 ? cardWidth : s(59);
  const typeHeight = faceHeight > 0 ? faceHeight : 0;
  const nameDesign =
    typeHeight > 0 ? Math.max(s(12), Math.round((typeHeight * 16) / TOKEN_CARD_HEIGHT)) : s(16);
  const nameFont = tokenCardFitFontSize(
    Math.max(0, innerWidth - s(spacing.xs) * 2),
    nameDesign,
    Math.max(token.name.length, 1),
    faceHeight,
  );
  const editRowHeight = faceHeight > 0 ? faceHeight / 3 : s(24);
  const uploadLabelFont = tokenCardFitFontSize(innerWidth, s(10), 12, editRowHeight);
  const deleteImageLabelFont = tokenCardFitFontSize(innerWidth, s(10), 12, editRowHeight);
  const stripDeleteFont = tokenCardFitFontSize(innerWidth, s(11), 6, stripHeight);
  const renameChrome = 6;
  const renameFitWidth = Math.max(0, innerWidth - renameChrome);
  const renameChars = Math.max(draft.length, 1);
  const renameInputFont = tokenNameFieldFontSize(renameFitWidth, s(16), renameChars, editRowHeight);
  const renameLineHeight = Math.round(renameInputFont * 1.15);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        row: {
          flexDirection: isGrid ? 'column' : 'row',
          alignItems: isGrid ? 'stretch' : 'center',
          justifyContent: isGrid ? 'flex-start' : 'space-between',
          backgroundColor: colors.surface,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          borderRadius: s(radius.md),
          paddingLeft: isGrid ? 0 : s(spacing.md),
          paddingRight: isGrid ? 0 : s(spacing.md),
          paddingVertical: isGrid ? 0 : s(spacing.md),
          marginBottom: isGrid ? 0 : s(spacing.sm),
          gap: isGrid ? 0 : s(spacing.sm),
          minWidth: 0,
          width: isGrid ? '100%' : undefined,
          height: isGrid ? '100%' : undefined,
          overflow: 'hidden',
        },
        nameBody: {
          flexGrow: faceHeight > 0 ? 0 : 1,
          flexShrink: 0,
          height: faceHeight > 0 ? faceHeight : undefined,
          minHeight: 0,
          justifyContent: 'center',
          alignItems: 'center',
          paddingHorizontal: s(spacing.xs),
          position: 'relative',
          width: '100%',
          overflow: 'hidden',
        },
        nameBodyEditTools: {
          paddingHorizontal: 0,
          justifyContent: 'flex-start',
          alignItems: 'stretch',
        },
        cardImage: {
          ...StyleSheet.absoluteFill,
          width: '100%',
          height: '100%',
        },
        nameWrap: {
          flex: isGrid ? undefined : 1,
          minWidth: 0,
          justifyContent: 'center',
          alignItems: isGrid ? 'center' : 'flex-start',
          width: isGrid ? '100%' : undefined,
          zIndex: 1,
        },
        countOverlay: {
          zIndex: 2,
          alignItems: 'center',
          justifyContent: 'center',
        },
        editToolsFace: {
          flex: 1,
          alignSelf: 'stretch',
          width: '100%',
          flexDirection: 'column',
          minHeight: 0,
          gap: 0,
        },
        editToolBtn: {
          flex: 1,
          minHeight: 0,
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
          paddingHorizontal: 2,
          paddingVertical: 0,
          margin: 0,
          overflow: 'hidden',
        },
        editNameRow: {
          backgroundColor: colors.surface,
          alignItems: 'stretch',
          justifyContent: 'center',
          paddingHorizontal: 0,
        },
        editToolUpload: {
          backgroundColor: colors.accent,
        },
        editToolDeleteImage: {
          backgroundColor: colors.surfaceAlt,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: colors.border,
        },
        editToolUploadText: {
          color: colors.bg,
          fontWeight: '800',
          fontSize: uploadLabelFont,
          lineHeight: Math.round(uploadLabelFont * 1.12),
          textAlign: 'center',
        },
        editToolDeleteImageText: {
          color: colors.text,
          fontWeight: '700',
          fontSize: deleteImageLabelFont,
          lineHeight: Math.round(deleteImageLabelFont * 1.12),
          textAlign: 'center',
        },
        editToolDeleteImageTextDisabled: {
          color: colors.textDim,
        },
        hDivider: {
          height: StyleSheet.hairlineWidth,
          backgroundColor: colors.border,
          alignSelf: 'stretch',
        },
        name: {
          color: colors.text,
          fontSize: isGrid ? nameFont : s(20),
          lineHeight: isGrid ? Math.round(nameFont * 1.15) : s(24),
          fontWeight: '600',
          textAlign: isGrid ? 'center' : 'left',
        },
        nameInput: {
          color: colors.text,
          fontSize: isGrid ? input(renameInputFont) : input(18),
          fontWeight: '600',
          textAlign: 'center',
          backgroundColor: colors.surfaceAlt,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          borderRadius: s(radius.sm),
          paddingHorizontal: isGrid ? s(spacing.xs) : s(spacing.sm),
          paddingVertical: isGrid ? 0 : s(spacing.xs),
          minHeight: isGrid ? undefined : touch(40),
          width: isGrid ? '100%' : undefined,
        },
        gridEditNameInput: {
          flex: 1,
          alignSelf: 'stretch',
          height: '100%',
          width: '100%',
          color: colors.text,
          fontSize: renameInputFont,
          lineHeight: renameLineHeight,
          fontWeight: '600',
          textAlign: 'center',
          backgroundColor: colors.surfaceAlt,
          textAlignVertical: 'center',
          borderRadius: 0,
          borderWidth: 1,
          borderColor: '#c8c8c8',
          paddingHorizontal: 2,
          margin: 0,
        },
        countOnCard: {
          color: colors.text,
          fontSize:
            typeHeight > 0
              ? Math.max(s(16), Math.round((typeHeight * 26) / TOKEN_CARD_HEIGHT))
              : s(22),
          lineHeight:
            typeHeight > 0
              ? Math.max(s(18), Math.round((typeHeight * 30) / TOKEN_CARD_HEIGHT))
              : s(26),
          fontWeight: '800',
          fontVariant: ['tabular-nums'],
          textAlign: 'center',
          marginTop: hasImage || editingName ? 0 : s(2),
        },
        stepperRow: {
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
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.surfaceAlt,
        },
        halfBtnLeft: {
          borderBottomLeftRadius: s(radius.md),
        },
        halfBtnRight: {
          borderBottomRightRadius: s(radius.md),
        },
        deleteBtn: {
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#3a1212',
          borderBottomLeftRadius: s(radius.md),
          borderBottomRightRadius: s(radius.md),
        },
        deleteText: {
          color: '#ff6b6b',
          fontWeight: '800',
          fontSize: stripDeleteFont,
          textAlign: 'center',
        },
        vDivider: {
          width: StyleSheet.hairlineWidth,
          backgroundColor: colors.border,
          alignSelf: 'stretch',
        },
        controls: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: s(spacing.sm),
          flexShrink: 0,
        },
        stepBtn: {
          width: touch(52),
          height: touch(52),
          borderRadius: touch(26),
          backgroundColor: colors.surfaceAlt,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          alignItems: 'center',
          justifyContent: 'center',
        },
        stepText: {
          color: colors.text,
          fontSize: isGrid
            ? typeHeight > 0
              ? Math.max(s(14), Math.round((typeHeight * 20) / TOKEN_CARD_HEIGHT))
              : s(20)
            : s(26),
          fontWeight: '700',
        },
        count: {
          color: colors.text,
          fontSize: s(28),
          fontWeight: '800',
          fontVariant: ['tabular-nums'],
          minWidth: s(40),
          textAlign: 'center',
        },
        pressed: {
          opacity: 0.6,
        },
        facePressable: {
          width: '100%',
          alignItems: 'center',
          justifyContent: 'center',
        },
        facePressableFull: {
          ...StyleSheet.absoluteFill,
          zIndex: 1,
        },
      }),
    [
      deleteImageLabelFont,
      faceHeight,
      nameFont,
      typeHeight,
      editingName,
      hasImage,
      input,
      isGrid,
      renameInputFont,
      renameLineHeight,
      s,
      stripDeleteFont,
      stripHeight,
      touch,
      uploadLabelFont,
    ],
  );

  const countStyle = styles.countOnCard;

  const commitRename = () => {
    const trimmed = draft.trim();
    if (trimmed !== '' && trimmed !== token.name) {
      onRename(token.id, trimmed);
    } else {
      setDraft(token.name);
    }
    if (!isGrid) {
      setEditingName(false);
    }
  };

  const pickImage = useCallback(async () => {
    if (!onSetImage) {
      return;
    }
    const dataUrl = await pickTokenImageWeb();
    if (dataUrl) {
      onSetImage(token.id, dataUrl);
    }
  }, [onSetImage, token.id]);

  const showGridActions = useCallback(() => {
    if (editMode) {
      return;
    }
    const buttons: {
      text: string;
      onPress?: () => void;
      style?: 'cancel' | 'default' | 'destructive';
    }[] = [
      {
        text: t('preset.rename'),
        onPress: () => {
          setDraft(token.name);
          setEditingName(true);
        },
      },
    ];

    if (onRemove) {
      buttons.push({
        text: t('token.remove'),
        style: 'destructive',
        onPress: () => onRemove(token.id),
      });
    }
    buttons.push({ text: t('preset.cancel'), style: 'cancel' });

    Alert.alert(token.name, undefined, buttons);
  }, [editMode, onRemove, t, token.id, token.name]);

  const beginRename = useCallback(() => {
    setDraft(token.name);
    setEditingName(true);
  }, [token.name]);

  const handleUpload = useCallback(() => {
    void pickImage();
  }, [pickImage]);

  const handleDeleteImage = useCallback(() => {
    if (!hasImage || !onClearImage) {
      return;
    }
    onClearImage(token.id);
  }, [hasImage, onClearImage, token.id]);

  const nameBlock = !isGrid ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('tokenRow.editNameA11y', { name: token.name })}
      onPress={beginRename}
      style={({ pressed }) => [pressed && styles.pressed]}
    >
      <Text style={styles.name} numberOfLines={2}>
        {token.name}
      </Text>
    </Pressable>
  ) : null;

  const gridFace = canManageImages ? (
      <View style={styles.editToolsFace} testID={`edit-tools-${token.id}`}>
        <View style={[styles.editToolBtn, styles.editNameRow]}>
          <TextInput
            testID={`rename-${token.id}`}
            style={styles.gridEditNameInput}
            value={draft}
            onChangeText={setDraft}
            returnKeyType="done"
            onSubmitEditing={commitRename}
            onBlur={commitRename}
            maxLength={40}
            accessibilityLabel={t('preset.renameA11y', { name: token.name })}
            placeholderTextColor={colors.textDim}
          />
        </View>
        <Pressable
          testID={`upload-image-${token.id}`}
          accessibilityRole="button"
          accessibilityLabel={t('token.uploadImageA11y')}
          onPress={handleUpload}
          style={({ pressed }) => [
            styles.editToolBtn,
            styles.editToolUpload,
            pressed && styles.pressed,
          ]}
        >
          <Text
            style={styles.editToolUploadText}
            numberOfLines={2}
            adjustsFontSizeToFit
            minimumFontScale={0.35}
          >
            {t('token.uploadImage')}
          </Text>
        </Pressable>
        <Pressable
          testID={`delete-image-${token.id}`}
          accessibilityRole="button"
          accessibilityLabel={t('token.deleteImageA11y')}
          disabled={!hasImage}
          onPress={handleDeleteImage}
          style={({ pressed }) => [
            styles.editToolBtn,
            styles.editToolDeleteImage,
            pressed && hasImage && styles.pressed,
          ]}
        >
          <Text
            style={[
              styles.editToolDeleteImageText,
              !hasImage && styles.editToolDeleteImageTextDisabled,
            ]}
            numberOfLines={2}
            adjustsFontSizeToFit
            minimumFontScale={0.35}
          >
            {t('token.deleteImage')}
          </Text>
        </Pressable>
      </View>
    ) : (
      <>
        {hasImage ? (
          <Image
            testID={`image-${token.id}`}
            source={{ uri: token.imageDataUrl }}
            style={styles.cardImage}
            resizeMode="contain"
            accessibilityIgnoresInvertColors
          />
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('tokenRow.actionsA11y', { name: token.name })}
            onLongPress={showGridActions}
            delayLongPress={400}
            style={({ pressed }) => [styles.facePressable, pressed && styles.pressed]}
          >
            <Text
              style={styles.name}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.55}
            >
              {token.name}
            </Text>
          </Pressable>
        )}
        <View
          style={[styles.countOverlay, hasImage && StyleSheet.absoluteFill]}
          pointerEvents="none"
        >
          <StrokedCountText testID={`count-${token.id}`} style={countStyle}>
            {token.count}
          </StrokedCountText>
        </View>
      </>
    );

  const bottomStrip =
    isGrid && editMode && onRemove ? (
      <View style={styles.stepperRow}>
        <Pressable
          testID={`delete-${token.id}`}
          accessibilityRole="button"
          accessibilityLabel={t('tokenRow.deleteA11y', { name: token.name })}
          onPress={() => onRemove(token.id)}
          style={({ pressed }) => [styles.deleteBtn, pressed && styles.pressed]}
        >
          <Text
            style={styles.deleteText}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.35}
          >
            {t('preset.delete')}
          </Text>
        </Pressable>
      </View>
    ) : isGrid ? (
      <View style={styles.stepperRow}>
        <Pressable
          testID={`increment-${token.id}`}
          accessibilityRole="button"
          accessibilityLabel={t('tokenRow.incrementA11y', { name: token.name })}
          onPress={() => onIncrement(token.id)}
          style={({ pressed }) => [
            styles.halfBtn,
            styles.halfBtnLeft,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.stepText}>＋</Text>
        </Pressable>
        <View style={styles.vDivider} />
        <Pressable
          testID={`decrement-${token.id}`}
          accessibilityRole="button"
          accessibilityLabel={t('tokenRow.decrementA11y', { name: token.name })}
          onPress={() => onDecrement(token.id)}
          style={({ pressed }) => [
            styles.halfBtn,
            styles.halfBtnRight,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.stepText}>−</Text>
        </Pressable>
      </View>
    ) : null;

  return (
    <View style={styles.row}>
      {isGrid ? (
        <>
          <View style={[styles.nameBody, canManageImages && styles.nameBodyEditTools]}>
            {gridFace}
          </View>
          {bottomStrip}
        </>
      ) : (
        <>
          <View style={styles.nameWrap}>
            {editingName ? (
              <TextInput
                testID={`rename-${token.id}`}
                style={styles.nameInput}
                value={draft}
                onChangeText={setDraft}
                autoFocus
                returnKeyType="done"
                onSubmitEditing={commitRename}
                onBlur={commitRename}
                maxLength={40}
              />
            ) : (
              nameBlock
            )}
          </View>
        </>
      )}
      {!isGrid ? (
        <View style={styles.controls}>
          <Pressable
            testID={`decrement-${token.id}`}
            accessibilityRole="button"
            accessibilityLabel={t('tokenRow.decrementA11y', { name: token.name })}
            onPress={() => onDecrement(token.id)}
            style={({ pressed }) => [styles.stepBtn, pressed && styles.pressed]}
          >
            <Text style={styles.stepText}>−</Text>
          </Pressable>
          <StrokedCountText testID={`count-${token.id}`} style={styles.count}>
            {token.count}
          </StrokedCountText>
          <Pressable
            testID={`increment-${token.id}`}
            accessibilityRole="button"
            accessibilityLabel={t('tokenRow.incrementA11y', { name: token.name })}
            onPress={() => onIncrement(token.id)}
            style={({ pressed }) => [styles.stepBtn, pressed && styles.pressed]}
          >
            <Text style={styles.stepText}>＋</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

function tokenRowPropsEqual(prev: TokenRowProps, next: TokenRowProps): boolean {
  return (
    prev.token.id === next.token.id &&
    prev.token.name === next.token.name &&
    prev.token.count === next.token.count &&
    prev.token.imageDataUrl === next.token.imageDataUrl &&
    prev.onIncrement === next.onIncrement &&
    prev.onDecrement === next.onDecrement &&
    prev.onRename === next.onRename &&
    prev.onRemove === next.onRemove &&
    prev.onSetImage === next.onSetImage &&
    prev.onClearImage === next.onClearImage &&
    prev.layout === next.layout &&
    prev.cardHeight === next.cardHeight &&
    prev.cardWidth === next.cardWidth &&
    prev.editMode === next.editMode
  );
}

export const TokenRow = memo(TokenRowComponent, tokenRowPropsEqual);
