import { MAX_ENERGY } from '../src/domain/energy';
import { defaultAppSettings, sanitizeAppSettings } from '../src/domain/settings';

describe('sanitizeAppSettings', () => {
  test('預設值', () => {
    expect(defaultAppSettings()).toEqual({
      energyPageLabel: '計數',
      tokenPageLabel: 'Token',
      maxEnergy: MAX_ENERGY,
    });
  });

  test('合法字串同上限會保留', () => {
    expect(
      sanitizeAppSettings({ energyPageLabel: '  ENERGY  ', maxEnergy: 15 }),
    ).toEqual({
      energyPageLabel: 'ENERGY',
      tokenPageLabel: 'Token',
      maxEnergy: 15,
    });
  });

  test('空標籤、非法上限會回退預設', () => {
    expect(sanitizeAppSettings({ energyPageLabel: '   ', maxEnergy: 0 })).toEqual(
      defaultAppSettings(),
    );
  });
});
