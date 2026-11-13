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
  tokenCardFaceFontSize,
  tokenCardStripHeight,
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
  editMode = false,
}: TokenRowProps) {
  const { t } = useI18n();
  const { s, touch } = useUiScale();
  const [editingName, setEditingName] = useState(false);
  const [draft, setDraft] = useState(token.name);
  const [imagePanelOpen, setImagePanelOpen] = useState(false);

  const isGrid = layout === 'grid';
  const hasImage = Boolean(token.imageDataUrl);
  const canManageImages = isGrid && editMode && Platform.OS === 'web';
  const stripHeight =
    isGrid && cardHeight && cardHeight > 0 ? tokenCardStripHeight(cardHeight) : s(32);
  const stripLabelFont =
    cardHeight && cardHeight > 0 ? tokenCardFaceFontSize(cardHeight, 13) : s(13);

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
          flex: 1,
          minHeight: 0,
          justifyContent: 'center',
          alignItems: 'center',
          paddingHorizontal: s(spacing.xs),
          position: 'relative',
          width: '100%',
        },
        cardImage: {
          ...StyleSheet.absoluteFillObject,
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
        imagePanel: {
          ...StyleSheet.absoluteFillObject,
          zIndex: 4,
          flexDirection: 'column',
        },
        imagePanelBtn: {
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
        },
        imagePanelUpload: {
          backgroundColor: colors.accent,
        },
        imagePanelDelete: {
          backgroundColor: colors.surfaceAlt,
        },
        imagePanelUploadText: {
          color: colors.bg,
          fontWeight: '800',
          fontSize: stripLabelFont,
          textAlign: 'center',
        },
        imagePanelDeleteText: {
          color: colors.text,
          fontWeight: '700',
          fontSize: stripLabelFont,
          textAlign: 'center',
        },
        imagePanelDeleteTextDisabled: {
          color: colors.textDim,
        },
        hDivider: {
          height: StyleSheet.hairlineWidth,
          backgroundColor: colors.border,
          alignSelf: 'stretch',
        },
        name: {
          color: colors.text,
          fontSize: isGrid
            ? cardHeight && cardHeight > 0
              ? Math.max(s(12), Math.round((cardHeight * 16) / TOKEN_CARD_HEIGHT))
              : s(16)
            : s(20),
          lineHeight: isGrid
            ? cardHeight && cardHeight > 0
              ? Math.max(s(14), Math.round((cardHeight * 20) / TOKEN_CARD_HEIGHT))
              : s(20)
            : s(24),
          fontWeight: '600',
          textAlign: isGrid ? 'center' : 'left',
        },
        nameInput: {
          color: colors.text,
          fontSize: s(isGrid ? 14 : 18),
          fontWeight: '600',
          textAlign: isGrid ? 'center' : 'left',
          backgroundColor: colors.surfaceAlt,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          borderRadius: s(radius.sm),
          paddingHorizontal: s(spacing.sm),
          paddingVertical: s(spacing.xs),
          minHeight: touch(40),
          width: isGrid ? '100%' : undefined,
        },
        countOnCard: {
          color: colors.text,
          fontSize:
            cardHeight && cardHeight > 0
              ? Math.max(s(16), Math.round((cardHeight * 26) / TOKEN_CARD_HEIGHT))
              : s(22),
          lineHeight:
            cardHeight && cardHeight > 0
              ? Math.max(s(18), Math.round((cardHeight * 30) / TOKEN_CARD_HEIGHT))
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
          fontSize: stripLabelFont,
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
            ? cardHeight && cardHeight > 0
              ? Math.max(s(14), Math.round((cardHeight * 20) / TOKEN_CARD_HEIGHT))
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
          ...StyleSheet.absoluteFillObject,
          zIndex: 1,
        },
      }),
    [cardHeight, editingName, hasImage, isGrid, s, stripHeight, stripLabelFont, touch],
  );

  const countStyle = styles.countOnCard;

  const commitRename = () => {
    const trimmed = draft.trim();
    if (trimmed !== '' && trimmed !== token.name) {
      onRename(token.id, trimmed);
    } else {
      setDraft(token.name);
    }
    setEditingName(false);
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

  const toggleImagePanel = useCallback(() => {
    if (!canManageImages || editingName) {
      return;
    }
    setImagePanelOpen((open) => !open);
  }, [canManageImages, editingName]);

  const handleUpload = useCallback(() => {
    void pickImage().finally(() => {
      setImagePanelOpen(false);
    });
  }, [pickImage]);

  const handleDeleteImage = useCallback(() => {
    if (!hasImage || !onClearImage) {
      return;
    }
    onClearImage(token.id);
    setImagePanelOpen(false);
  }, [hasImage, onClearImage, token.id]);

  const nameBlock = editingName ? (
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
  ) : isGrid && !hasImage ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        canManageImages
          ? t('token.uploadImageA11y')
          : t('tokenRow.actionsA11y', { name: token.name })
      }
      onLongPress={
        canManageImages
          ? () => {
              setDraft(token.name);
              setEditingName(true);
            }
          : showGridActions
      }
      delayLongPress={400}
      style={({ pressed }) => [styles.facePressable, pressed && styles.pressed]}
    >
      <Text
        style={styles.name}
        numberOfLines={3}
        adjustsFontSizeToFit
        minimumFontScale={0.55}
      >
        {token.name}
      </Text>
    </Pressable>
  ) : isGrid && hasImage ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('tokenRow.actionsA11y', { name: token.name })}
      onLongPress={
        canManageImages
          ? () => {
              setDraft(token.name);
              setEditingName(true);
            }
          : showGridActions
      }
      delayLongPress={400}
      style={({ pressed }) => [styles.facePressableFull, pressed && styles.pressed]}
    />
  ) : (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('tokenRow.editNameA11y', { name: token.name })}
      onPress={() => {
        setDraft(token.name);
        setEditingName(true);
      }}
      style={({ pressed }) => [pressed && styles.pressed]}
    >
      <Text style={styles.name} numberOfLines={2}>
        {token.name}
      </Text>
    </Pressable>
  );

  const imagePanelVisible = canManageImages && imagePanelOpen;

  const countBlock =
    !editingName && !imagePanelVisible ? (
      <View
        style={[
          styles.countOverlay,
          hasImage && StyleSheet.absoluteFillObject,
        ]}
        pointerEvents="none"
      >
        <StrokedCountText testID={`count-${token.id}`} style={countStyle}>
          {token.count}
        </StrokedCountText>
      </View>
    ) : null;

  const imagePanel =
    imagePanelVisible ? (
      <View style={styles.imagePanel} testID={`image-panel-${token.id}`}>
        <Pressable
          testID={`upload-image-${token.id}`}
          accessibilityRole="button"
          accessibilityLabel={t('token.uploadImageA11y')}
          onPress={handleUpload}
          style={({ pressed }) => [
            styles.imagePanelBtn,
            styles.imagePanelUpload,
            pressed && styles.pressed,
          ]}
        >
          <Text
            style={styles.imagePanelUploadText}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.55}
          >
            {t('token.uploadImage')}
          </Text>
        </Pressable>
        <View style={styles.hDivider} />
        <Pressable
          testID={`delete-image-${token.id}`}
          accessibilityRole="button"
          accessibilityLabel={t('token.deleteImageA11y')}
          disabled={!hasImage}
          onPress={handleDeleteImage}
          style={({ pressed }) => [
            styles.imagePanelBtn,
            styles.imagePanelDelete,
            !hasImage && styles.imagePanelDeleteTextDisabled,
            pressed && hasImage && styles.pressed,
          ]}
        >
          <Text
            style={[
              styles.imagePanelDeleteText,
              !hasImage && styles.imagePanelDeleteTextDisabled,
            ]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.55}
          >
            {t('token.deleteImage')}
          </Text>
        </Pressable>
      </View>
    ) : null;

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
          <Text style={styles.deleteText}>{t('preset.delete')}</Text>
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

  const faceBody = (
    <>
      {hasImage && !editingName ? (
        <Image
          testID={`image-${token.id}`}
          source={{ uri: token.imageDataUrl }}
          style={styles.cardImage}
          resizeMode="cover"
          accessibilityIgnoresInvertColors
        />
      ) : null}
      {!hasImage || editingName ? (
        <View style={styles.nameWrap} pointerEvents="box-none">
          {nameBlock}
        </View>
      ) : (
        nameBlock
      )}
      {countBlock}
      {imagePanel}
    </>
  );

  const openImageTools =
    canManageImages && !imagePanelVisible && !editingName;

  return (
    <View style={styles.row}>
      {isGrid ? (
        <>
          {openImageTools ? (
            <Pressable
              testID={`edit-tap-${token.id}`}
              style={styles.nameBody}
              onPress={toggleImagePanel}
              onLongPress={() => {
                setDraft(token.name);
                setEditingName(true);
              }}
              delayLongPress={450}
              accessibilityRole="button"
              accessibilityLabel={t('token.uploadImageA11y')}
            >
              {faceBody}
            </Pressable>
          ) : (
            <View style={styles.nameBody}>{faceBody}</View>
          )}
          {bottomStrip}
        </>
      ) : (
        <>
          <View style={styles.nameWrap}>{nameBlock}</View>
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
    prev.editMode === next.editMode
  );
}

export const TokenRow = memo(TokenRowComponent, tokenRowPropsEqual);
