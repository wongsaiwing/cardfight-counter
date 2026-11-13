import {
  MAX_TOKEN_IMAGE_DATA_URL_LENGTH,
} from '../domain/tokens';
import { TOKEN_CARD_HEIGHT, TOKEN_CARD_WIDTH } from '../screens/token-grid';

import { MAX_TOKEN_IMAGE_BYTES } from './pick-token-image';

export const TOKEN_IMAGE_ASPECT = TOKEN_CARD_WIDTH / TOKEN_CARD_HEIGHT;

/** Output width for cropped token images (4× design card width). */
export const TOKEN_IMAGE_EXPORT_WIDTH = TOKEN_CARD_WIDTH * 4;
export const TOKEN_IMAGE_EXPORT_HEIGHT = Math.round(
  TOKEN_IMAGE_EXPORT_WIDTH * (TOKEN_CARD_HEIGHT / TOKEN_CARD_WIDTH),
);

export function dataUrlBinaryByteSize(dataUrl: string): number {
  const comma = dataUrl.indexOf(',');
  if (comma < 0) {
    return 0;
  }
  const base64 = dataUrl.slice(comma + 1);
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  return Math.max(0, Math.floor((base64.length * 3) / 4) - padding);
}

export function fitsTokenImageDataUrl(dataUrl: string): boolean {
  return (
    dataUrl.startsWith('data:image/') &&
    dataUrl.includes('base64,') &&
    dataUrl.length <= MAX_TOKEN_IMAGE_DATA_URL_LENGTH &&
    dataUrlBinaryByteSize(dataUrl) <= MAX_TOKEN_IMAGE_BYTES
  );
}

export type CropRect = {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
};

/**
 * Map viewport pan/zoom state to a source rectangle in natural image pixels.
 * The crop frame is `frameW`×`frameH`; the image is centered then offset, scaled by `scale`.
 */
export function cropRectFromPanZoom(
  naturalW: number,
  naturalH: number,
  frameW: number,
  frameH: number,
  scale: number,
  offsetX: number,
  offsetY: number,
): CropRect {
  const drawW = naturalW * scale;
  const drawH = naturalH * scale;
  const imgLeft = frameW / 2 - drawW / 2 + offsetX;
  const imgTop = frameH / 2 - drawH / 2 + offsetY;

  const sx = Math.max(0, (0 - imgLeft) / scale);
  const sy = Math.max(0, (0 - imgTop) / scale);
  const sw = Math.min(naturalW - sx, frameW / scale);
  const sh = Math.min(naturalH - sy, frameH / scale);

  return {
    sx: Math.max(0, sx),
    sy: Math.max(0, sy),
    sw: Math.max(1, sw),
    sh: Math.max(1, sh),
  };
}

export function renderCropToCanvas(
  image: CanvasImageSource,
  crop: CropRect,
  outW = TOKEN_IMAGE_EXPORT_WIDTH,
  outH = TOKEN_IMAGE_EXPORT_HEIGHT,
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') {
    return null;
  }
  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return null;
  }
  ctx.drawImage(image, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, outW, outH);
  return canvas;
}

export function encodeCanvasAsTokenJpeg(
  canvas: HTMLCanvasElement,
  maxBytes = MAX_TOKEN_IMAGE_BYTES,
  maxChars = MAX_TOKEN_IMAGE_DATA_URL_LENGTH,
): string | null {
  let quality = 0.9;
  for (let pass = 0; pass < 16; pass++) {
    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    if (fitsTokenImageDataUrlWithLimits(dataUrl, maxBytes, maxChars)) {
      return dataUrl;
    }
    quality -= 0.06;
    if (quality >= 0.4) {
      continue;
    }
    break;
  }

  let scale = 0.85;
  const work = document.createElement('canvas');
  const wctx = work.getContext('2d');
  if (!wctx) {
    return null;
  }

  for (let shrink = 0; shrink < 6; shrink++) {
    work.width = Math.max(32, Math.round(canvas.width * scale));
    work.height = Math.max(32, Math.round(canvas.height * scale));
    wctx.drawImage(canvas, 0, 0, work.width, work.height);
    let quality = 0.85;
    for (let q = 0; q < 10; q++) {
      const dataUrl = work.toDataURL('image/jpeg', quality);
      if (fitsTokenImageDataUrlWithLimits(dataUrl, maxBytes, maxChars)) {
        return dataUrl;
      }
      quality -= 0.08;
    }
    scale *= 0.8;
  }

  return null;
}

function fitsTokenImageDataUrlWithLimits(
  dataUrl: string,
  maxBytes: number,
  maxChars: number,
): boolean {
  return (
    dataUrl.startsWith('data:image/jpeg;base64,') &&
    dataUrl.length <= maxChars &&
    dataUrlBinaryByteSize(dataUrl) <= maxBytes
  );
}

export function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('image load failed'));
    img.src = src;
  });
}

export async function buildTokenImageDataUrlFromCrop(
  src: string,
  crop: CropRect,
): Promise<string | null> {
  const img = await loadHtmlImage(src);
  const canvas = renderCropToCanvas(img, crop);
  if (!canvas) {
    return null;
  }
  return encodeCanvasAsTokenJpeg(canvas);
}
