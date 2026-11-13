import {
  TOKEN_IMAGE_ASPECT,
  cropRectFromPanZoom,
  dataUrlBinaryByteSize,
  fitsTokenImageDataUrl,
} from '../src/utils/token-image-export';

describe('TOKEN_IMAGE_ASPECT', () => {
  test('matches token card ratio', () => {
    expect(TOKEN_IMAGE_ASPECT).toBeCloseTo(59 / 86, 5);
  });
});

describe('dataUrlBinaryByteSize', () => {
  test('decodes base64 payload size', () => {
    const dataUrl = 'data:image/png;base64,YWJj'; // "abc"
    expect(dataUrlBinaryByteSize(dataUrl)).toBe(3);
  });
});

describe('fitsTokenImageDataUrl', () => {
  test('rejects oversize char length', () => {
    const huge = `data:image/jpeg;base64,${'A'.repeat(800_000)}`;
    expect(fitsTokenImageDataUrl(huge)).toBe(false);
  });
});

describe('cropRectFromPanZoom', () => {
  test('full frame when image covers crop area at identity offset', () => {
    const naturalW = 400;
    const naturalH = 300;
    const frameW = 118;
    const frameH = Math.round(118 / TOKEN_IMAGE_ASPECT);
    const scale = Math.max(frameW / naturalW, frameH / naturalH);
    const crop = cropRectFromPanZoom(naturalW, naturalH, frameW, frameH, scale, 0, 0);
    expect(crop.sw).toBeGreaterThan(0);
    expect(crop.sh).toBeGreaterThan(0);
    expect(crop.sx).toBeGreaterThanOrEqual(0);
    expect(crop.sy).toBeGreaterThanOrEqual(0);
  });
});
