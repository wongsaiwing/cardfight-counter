import {
  TOKEN_IMAGE_ASPECT,
  centerCropRect,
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

describe('centerCropRect', () => {
  test('letterbox: crop height on wide image', () => {
    const crop = centerCropRect(800, 400);
    expect(crop.sy).toBe(0);
    expect(crop.sh).toBe(400);
    expect(crop.sw / crop.sh).toBeCloseTo(TOKEN_IMAGE_ASPECT, 5);
    expect(crop.sx).toBeGreaterThan(0);
  });

  test('pillarbox: crop width on tall image', () => {
    const crop = centerCropRect(400, 800);
    expect(crop.sx).toBe(0);
    expect(crop.sw).toBe(400);
    expect(crop.sw / crop.sh).toBeCloseTo(TOKEN_IMAGE_ASPECT, 5);
    expect(crop.sy).toBeGreaterThan(0);
  });
});
