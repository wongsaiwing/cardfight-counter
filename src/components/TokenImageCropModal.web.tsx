import { useCallback, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import {
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
  type LayoutChangeEvent,
} from 'react-native';

import { useI18n } from '../i18n';
import { useUiScale } from '../layout/ui-scale';
import { colors, radius, spacing } from '../theme';
import {
  TOKEN_IMAGE_ASPECT,
  buildTokenImageDataUrlFromCrop,
  cropRectFromPanZoom,
} from '../utils/token-image-export';
import {
  completeTokenImageCrop,
  getTokenImageCropSourceUrl,
  subscribeTokenImageCrop,
} from '../utils/token-image-crop-session.web';

const MIN_CROP_FRAME = 160;

function cropFrameDimensions(stageW: number, stageH: number) {
  if (stageW <= 0) {
    return { width: 0, height: 0 };
  }
  const maxW = stageW;
  const maxH = stageH;
  let w = maxW;
  let h = w / TOKEN_IMAGE_ASPECT;
  if (h > maxH) {
    h = maxH;
    w = h * TOKEN_IMAGE_ASPECT;
  }
  return { width: w, height: h };
}

function TokenImageCropSession({ sourceUrl }: { sourceUrl: string }) {
  const { t } = useI18n();
  const { s, touch } = useUiScale();

  const [naturalSize, setNaturalSize] = useState({ w: 0, h: 0 });
  const [frameSize, setFrameSize] = useState({ w: 0, h: 0 });
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const didInitCoverRef = useRef(false);
  const dragRef = useRef<{ startX: number; startY: number; baseX: number; baseY: number } | null>(
    null,
  );

  const styles = useMemo(
    () =>
      StyleSheet.create({
        backdrop: {
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.72)',
          justifyContent: 'center',
          alignItems: 'center',
          padding: s(spacing.lg),
        },
        panel: {
          width: '100%',
          maxWidth: 420,
          backgroundColor: colors.surface,
          borderRadius: s(radius.lg),
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          padding: s(spacing.md),
          gap: s(spacing.md),
        },
        title: {
          color: colors.text,
          fontSize: s(18),
          fontWeight: '700',
          textAlign: 'center',
        },
        hint: {
          color: colors.textDim,
          fontSize: s(13),
          textAlign: 'center',
        },
        cropStage: {
          width: '100%',
          aspectRatio: 1,
          maxHeight: 360,
          justifyContent: 'center',
          alignItems: 'center',
        },
        cropFrame: {
          overflow: 'hidden',
          backgroundColor: colors.bg,
          borderWidth: 2,
          borderColor: colors.accent,
          position: 'relative',
        },
        panLayer: {
          ...StyleSheet.absoluteFillObject,
          overflow: 'hidden',
        },
        imageLayer: {
          position: 'absolute',
        },
        actions: {
          flexDirection: 'row',
          gap: s(spacing.sm),
        },
        btn: {
          flex: 1,
          minHeight: touch(44),
          borderRadius: s(radius.md),
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: s(spacing.md),
        },
        btnCancel: {
          backgroundColor: colors.surfaceAlt,
        },
        btnSave: {
          backgroundColor: colors.accent,
        },
        btnText: {
          fontWeight: '700',
          fontSize: s(15),
        },
        btnTextCancel: {
          color: colors.text,
        },
        btnTextSave: {
          color: colors.bg,
        },
        zoomRow: {
          flexDirection: 'row',
          justifyContent: 'center',
          alignItems: 'center',
          gap: s(spacing.md),
        },
        zoomBtn: {
          width: touch(40),
          height: touch(40),
          borderRadius: touch(20),
          backgroundColor: colors.surfaceAlt,
          alignItems: 'center',
          justifyContent: 'center',
        },
        zoomBtnText: {
          color: colors.text,
          fontSize: s(20),
          fontWeight: '700',
        },
      }),
    [s, touch],
  );

  const cropFrameStyle = useMemo(
    () => cropFrameDimensions(frameSize.w, frameSize.h),
    [frameSize.h, frameSize.w],
  );

  const tryInitCover = useCallback(
    (naturalW: number, naturalH: number, stageW: number, stageH: number) => {
      if (didInitCoverRef.current || naturalW <= 0 || stageW <= 0) {
        return;
      }
      const frame = cropFrameDimensions(stageW, stageH);
      if (frame.width <= 0) {
        return;
      }
      didInitCoverRef.current = true;
      const cover = Math.max(frame.width / naturalW, frame.height / naturalH);
      setScale(cover);
      setOffset({ x: 0, y: 0 });
    },
    [],
  );

  const onStageLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const { width, height } = event.nativeEvent.layout;
      setFrameSize({ w: width, h: height });
      tryInitCover(naturalSize.w, naturalSize.h, width, height);
    },
    [naturalSize.h, naturalSize.w, tryInitCover],
  );

  const onImageLoad = useCallback(
    (event: { nativeEvent: { source: { width: number; height: number } } }) => {
      const { width, height } = event.nativeEvent.source;
      setNaturalSize({ w: width, h: height });
      tryInitCover(width, height, frameSize.w, frameSize.h);
    },
    [frameSize.h, frameSize.w, tryInitCover],
  );

  const frameW =
    cropFrameStyle.width > 0
      ? cropFrameStyle.width
      : MIN_CROP_FRAME;
  const frameH =
    cropFrameStyle.height > 0
      ? cropFrameStyle.height
      : Math.round(MIN_CROP_FRAME / TOKEN_IMAGE_ASPECT);

  const drawW = naturalSize.w * scale;
  const drawH = naturalSize.h * scale;
  const imageLeft = frameW / 2 - drawW / 2 + offset.x;
  const imageTop = frameH / 2 - drawH / 2 + offset.y;

  const onPanGrant = useCallback(
    (event: GestureResponderEvent) => {
      const { pageX, pageY } = event.nativeEvent;
      dragRef.current = { startX: pageX, startY: pageY, baseX: offset.x, baseY: offset.y };
    },
    [offset.x, offset.y],
  );

  const onPanMove = useCallback((event: GestureResponderEvent) => {
    const drag = dragRef.current;
    if (!drag) {
      return;
    }
    const { pageX, pageY } = event.nativeEvent;
    setOffset({
      x: drag.baseX + (pageX - drag.startX),
      y: drag.baseY + (pageY - drag.startY),
    });
  }, []);

  const onPanRelease = useCallback(() => {
    dragRef.current = null;
  }, []);

  const adjustZoom = useCallback((delta: number) => {
    setScale((prev) => Math.min(6, Math.max(0.2, prev + delta)));
  }, []);

  const handleCancel = useCallback(() => {
    completeTokenImageCrop(null);
  }, []);

  const handleSave = useCallback(async () => {
    if (naturalSize.w <= 0 || cropFrameStyle.width <= 0) {
      completeTokenImageCrop(null);
      return;
    }
    const crop = cropRectFromPanZoom(
      naturalSize.w,
      naturalSize.h,
      cropFrameStyle.width,
      cropFrameStyle.height,
      scale,
      offset.x,
      offset.y,
    );
    const dataUrl = await buildTokenImageDataUrlFromCrop(sourceUrl, crop);
    completeTokenImageCrop(dataUrl);
  }, [
    cropFrameStyle.height,
    cropFrameStyle.width,
    naturalSize.h,
    naturalSize.w,
    offset.x,
    offset.y,
    scale,
    sourceUrl,
  ]);

  return (
    <View style={styles.backdrop}>
      <View style={styles.panel}>
        <Text style={styles.title}>{t('token.cropTitle')}</Text>
        <Text style={styles.hint}>{t('token.cropHint')}</Text>
        <View style={styles.cropStage} onLayout={onStageLayout}>
          <View style={[styles.cropFrame, { width: frameW, height: frameH }]}>
            <View
              style={styles.panLayer}
              onStartShouldSetResponder={() => true}
              onMoveShouldSetResponder={() => true}
              onResponderGrant={onPanGrant}
              onResponderMove={onPanMove}
              onResponderRelease={onPanRelease}
              onResponderTerminate={onPanRelease}
            >
              <Image
                source={{ uri: sourceUrl }}
                onLoad={onImageLoad}
                style={[
                  styles.imageLayer,
                  {
                    width: drawW,
                    height: drawH,
                    left: imageLeft,
                    top: imageTop,
                  },
                ]}
                resizeMode="cover"
                accessibilityIgnoresInvertColors
              />
            </View>
          </View>
        </View>
        <View style={styles.zoomRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('token.cropZoomOutA11y')}
            onPress={() => adjustZoom(-0.15)}
            style={styles.zoomBtn}
          >
            <Text style={styles.zoomBtnText}>−</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('token.cropZoomInA11y')}
            onPress={() => adjustZoom(0.15)}
            style={styles.zoomBtn}
          >
            <Text style={styles.zoomBtnText}>＋</Text>
          </Pressable>
        </View>
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('token.cropCancelA11y')}
            onPress={handleCancel}
            style={[styles.btn, styles.btnCancel]}
          >
            <Text style={[styles.btnText, styles.btnTextCancel]}>{t('token.cropCancel')}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('token.cropSaveA11y')}
            onPress={() => void handleSave()}
            style={[styles.btn, styles.btnSave]}
          >
            <Text style={[styles.btnText, styles.btnTextSave]}>{t('token.cropSave')}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

export function TokenImageCropModalWeb() {
  const sourceUrl = useSyncExternalStore(
    subscribeTokenImageCrop,
    getTokenImageCropSourceUrl,
    () => null,
  );
  const visible = sourceUrl !== null;

  const handleCancel = useCallback(() => {
    completeTokenImageCrop(null);
  }, []);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleCancel}>
      {sourceUrl ? <TokenImageCropSession key={sourceUrl} sourceUrl={sourceUrl} /> : null}
    </Modal>
  );
}
