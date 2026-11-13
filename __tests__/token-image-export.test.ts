import {
  TOKEN_IMAGE_ASPECT,
  TOKEN_IMAGE_EXPORT_HEIGHT,
  TOKEN_IMAGE_EXPORT_WIDTH,
  centerCropRect,
  dataUrlBinaryByteSize,
  fitsTokenImageDataUrl,
} from '../src/utils/token-image-export';

describe('TOKEN_IMAGE_ASPECT', () => {
  test('matches the 35:51 card face', () => {
    expect(TOKEN_IMAGE_ASPECT).toBeCloseTo(35 / 51, 5);
    expect(TOKEN_IMAGE_ASPECT).toBeCloseTo(350 / 510, 5);
    expect(TOKEN_IMAGE_EXPORT_WIDTH).toBe(350);
    expect(TOKEN_IMAGE_EXPORT_HEIGHT).toBe(510);
    expect(TOKEN_IMAGE_EXPORT_WIDTH / TOKEN_IMAGE_EXPORT_HEIGHT).toBeCloseTo(35 / 51, 5);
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
  test('35:51 source is kept whole', () => {
    const crop = centerCropRect(350, 510);
    expect(crop).toEqual({ sx: 0, sy: 0, sw: 350, sh: 510 });
  });

  test('wide photo crops to a centered 35:51 slice', () => {
    const crop = centerCropRect(1020, 510);
    expect(crop.sy).toBe(0);
    expect(crop.sh).toBe(510);
    expect(crop.sw).toBeCloseTo(350, 5);
    expect(crop.sx).toBeCloseTo((1020 - 350) / 2, 5);
  });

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
