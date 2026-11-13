import { CANONICAL_DEFAULT_PRESET_NAME } from '../i18n/preset-display-name';
import {
  type Token,
  makeId,
  sanitizeTokenList,
} from './tokens';

export const MAX_PRESET_NAME_LENGTH = 24;

export function defaultPresetDisplayName(): string {
  return CANONICAL_DEFAULT_PRESET_NAME;
}

export interface TokenPreset {
  id: string;
  name: string;
  tokens: Token[];
}

export function normalizePresetName(name: string): string {
  return name.trim().slice(0, MAX_PRESET_NAME_LENGTH);
}

export function defaultTokenPresetState(): {
  tokenPresets: TokenPreset[];
  activeTokenPresetId: string;
} {
  const id = makeId();
  return {
    tokenPresets: [{ id, name: defaultPresetDisplayName(), tokens: [] }],
    activeTokenPresetId: id,
  };
}

export function getActivePreset(
  presets: TokenPreset[],
  activeId: string,
): TokenPreset | undefined {
  return presets.find((p) => p.id === activeId);
}

export function getActiveTokens(presets: TokenPreset[], activeId: string): Token[] {
  return getActivePreset(presets, activeId)?.tokens ?? [];
}

export function updateActivePresetTokens(
  presets: TokenPreset[],
  activeId: string,
  updater: (tokens: Token[]) => Token[],
): TokenPreset[] {
  return presets.map((p) =>
    p.id === activeId ? { ...p, tokens: updater(p.tokens) } : p,
  );
}

export function createTokenPreset(
  presets: TokenPreset[],
  name: string,
): { tokenPresets: TokenPreset[]; activeTokenPresetId: string } | null {
  const cleaned = normalizePresetName(name);
  if (cleaned === '') {
    return null;
  }
  const dup = presets.some((p) => p.name.toLowerCase() === cleaned.toLowerCase());
  if (dup) {
    return null;
  }
  const id = makeId();
  return {
    tokenPresets: [...presets, { id, name: cleaned, tokens: [] }],
    activeTokenPresetId: id,
  };
}

export function renameTokenPreset(
  presets: TokenPreset[],
  id: string,
  name: string,
): TokenPreset[] {
  const cleaned = normalizePresetName(name);
  if (cleaned === '') {
    return presets;
  }
  const dup = presets.some((p) => p.id !== id && p.name.toLowerCase() === cleaned.toLowerCase());
  if (dup) {
    return presets;
  }
  return presets.map((p) => (p.id === id ? { ...p, name: cleaned } : p));
}

/** 至少保留一組；刪除後若刪嘅係使用中組合，會改用第一組。 */
export function deleteTokenPreset(
  presets: TokenPreset[],
  activeId: string,
  id: string,
): { tokenPresets: TokenPreset[]; activeTokenPresetId: string } | null {
  if (presets.length <= 1) {
    return null;
  }
  const nextPresets = presets.filter((p) => p.id !== id);
  if (nextPresets.length === presets.length) {
    return null;
  }
  const nextActive = activeId === id ? nextPresets[0].id : activeId;
  return { tokenPresets: nextPresets, activeTokenPresetId: nextActive };
}

export function switchTokenPreset(presets: TokenPreset[], activeId: string, id: string): string {
  return presets.some((p) => p.id === id) ? id : activeId;
}

export function sanitizeTokenPreset(raw: unknown): TokenPreset | null {
  if (typeof raw !== 'object' || raw === null) {
    return null;
  }
  const obj = raw as Record<string, unknown>;
  if (typeof obj.id !== 'string' || obj.id === '' || typeof obj.name !== 'string') {
    return null;
  }
  const name = normalizePresetName(obj.name);
  if (name === '') {
    return null;
  }
  const tokens = sanitizeTokenList(obj.tokens);
  return { id: obj.id, name, tokens };
}

export function sanitizeTokenPresets(
  raw: unknown,
  legacyTokens: Token[] = [],
  activeIdRaw?: unknown,
): { tokenPresets: TokenPreset[]; activeTokenPresetId: string } {
  const fallback = defaultTokenPresetState();
  if (!Array.isArray(raw)) {
    if (legacyTokens.length > 0) {
      const id = makeId();
      return {
        tokenPresets: [{ id, name: defaultPresetDisplayName(), tokens: legacyTokens }],
        activeTokenPresetId: id,
      };
    }
    return fallback;
  }
  const presets = raw.flatMap((entry): TokenPreset[] => {
    const p = sanitizeTokenPreset(entry);
    return p !== null ? [p] : [];
  });
  if (presets.length === 0) {
    if (legacyTokens.length > 0) {
      const id = makeId();
      return {
        tokenPresets: [{ id, name: defaultPresetDisplayName(), tokens: legacyTokens }],
        activeTokenPresetId: id,
      };
    }
    return fallback;
  }
  let activeId =
    typeof activeIdRaw === 'string' && presets.some((p) => p.id === activeIdRaw)
      ? activeIdRaw
      : presets[0].id;
  return { tokenPresets: presets, activeTokenPresetId: activeId };
}
