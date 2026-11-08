import {
  createTokenPreset,
  deleteTokenPreset,
  defaultTokenPresetState,
  renameTokenPreset,
  switchTokenPreset,
} from '../src/domain/token-presets';

describe('token presets', () => {
  test('預設只得一組', () => {
    const { tokenPresets, activeTokenPresetId } = defaultTokenPresetState();
    expect(tokenPresets).toHaveLength(1);
    expect(activeTokenPresetId).toBe(tokenPresets[0].id);
    expect(tokenPresets[0].name).toBe('Default');
  });

  test('可新增組合並切換使用中', () => {
    const initial = defaultTokenPresetState();
    const created = createTokenPreset(initial.tokenPresets, '對戰 B');
    expect(created).not.toBeNull();
    expect(created!.tokenPresets).toHaveLength(2);
    expect(created!.activeTokenPresetId).toBe(created!.tokenPresets[1].id);
  });

  test('唔准重名組合', () => {
    const initial = defaultTokenPresetState();
    const first = createTokenPreset(initial.tokenPresets, '對戰');
    expect(first).not.toBeNull();
    const dup = createTokenPreset(first!.tokenPresets, '對戰');
    expect(dup).toBeNull();
  });

  test('可改名', () => {
    const initial = defaultTokenPresetState();
    const id = initial.tokenPresets[0].id;
    const next = renameTokenPreset(initial.tokenPresets, id, '  主牌組  ');
    expect(next[0].name).toBe('主牌組');
  });

  test('刪除後至少留一組；刪使用中會改用第一組', () => {
    const initial = defaultTokenPresetState();
    const created = createTokenPreset(initial.tokenPresets, '第二組');
    expect(created).not.toBeNull();
    const { tokenPresets, activeTokenPresetId } = created!;
    const onlyOne = deleteTokenPreset(
      initial.tokenPresets,
      initial.activeTokenPresetId,
      initial.tokenPresets[0].id,
    );
    expect(onlyOne).toBeNull();

    const removeSecond = deleteTokenPreset(
      tokenPresets,
      activeTokenPresetId,
      activeTokenPresetId,
    );
    expect(removeSecond).not.toBeNull();
    expect(removeSecond!.tokenPresets).toHaveLength(1);
    expect(removeSecond!.activeTokenPresetId).toBe(removeSecond!.tokenPresets[0].id);
  });

  test('切換只接受存在嘅 id', () => {
    const initial = defaultTokenPresetState();
    const created = createTokenPreset(initial.tokenPresets, 'B');
    const { tokenPresets, activeTokenPresetId } = created!;
    const otherId = tokenPresets[0].id;
    expect(switchTokenPreset(tokenPresets, activeTokenPresetId, otherId)).toBe(otherId);
    expect(switchTokenPreset(tokenPresets, activeTokenPresetId, 'missing')).toBe(activeTokenPresetId);
  });
});
