import {
  MAX_TOKEN_IMAGE_DATA_URL_LENGTH,
} from '../domain/tokens';
import { TOKEN_CARD_FACE_HEIGHT, TOKEN_CARD_FACE_WIDTH } from '../screens/token-grid';

import { MAX_TOKEN_IMAGE_BYTES } from './pick-token-image';

/** Silent center-crop matches the card face (35:51), not the row-plus-strip slot. */
export const TOKEN_IMAGE_ASPECT = TOKEN_CARD_FACE_WIDTH / TOKEN_CARD_FACE_HEIGHT;

/** Cropped JPEG is a 350×510 Vanguard portrait (10× the 35:51 face). */
export const TOKEN_IMAGE_EXPORT_WIDTH = TOKEN_CARD_FACE_WIDTH * 10;
export const TOKEN_IMAGE_EXPORT_HEIGHT = TOKEN_CARD_FACE_HEIGHT * 10;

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

/** Largest 35:51-centered source rectangle inside the image (cover-style center crop). */
export function centerCropRect(naturalW: number, naturalH: number): CropRect {
  if (naturalW <= 0 || naturalH <= 0) {
    return { sx: 0, sy: 0, sw: 1, sh: 1 };
  }
  const imageAspect = naturalW / naturalH;
  if (imageAspect > TOKEN_IMAGE_ASPECT) {
    const sh = naturalH;
    const sw = sh * TOKEN_IMAGE_ASPECT;
    return {
      sx: Math.max(0, (naturalW - sw) / 2),
      sy: 0,
      sw,
      sh,
    };
  }
  const sw = naturalW;
  const sh = sw / TOKEN_IMAGE_ASPECT;
  return {
    sx: 0,
    sy: Math.max(0, (naturalH - sh) / 2),
    sw,
    sh,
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

export async function buildTokenImageDataUrlFromFile(file: File): Promise<string | null> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadHtmlImage(objectUrl);
    const crop = centerCropRect(img.naturalWidth, img.naturalHeight);
    const canvas = renderCropToCanvas(img, crop);
    if (!canvas) {
      return null;
    }
    return encodeCanvasAsTokenJpeg(canvas);
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
