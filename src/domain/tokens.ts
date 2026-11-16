/**
 * Token 計數器管理（純邏輯、無副作用）。
 * 用嚟追蹤 DZ-TBP02「Persona 30th Anniversary」嘅 Tarot Token
 * 同其他自訂 counter。
 */

export const MAX_TOKEN_COUNT = 999;
export const MIN_TOKEN_COUNT = 0;
export const MAX_NAME_LENGTH = 40;
/** Cap persisted data URLs (~512KB binary as base64). */
export const MAX_TOKEN_IMAGE_BYTES = 512 * 1024;
export const MAX_TOKEN_IMAGE_DATA_URL_LENGTH = 700_000;

export interface Token {
  id: string;
  name: string;
  count: number;
  /** Web: `data:image/...;base64,...` shown on the token card face. */
  imageDataUrl?: string;
}

/** 產生一個足以喺本機清單內唯一嘅 id（非安全用途）。 */
export function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function clampCount(value: number): number {
  return Math.min(MAX_TOKEN_COUNT, Math.max(MIN_TOKEN_COUNT, Math.trunc(value)));
}

export function normalizeName(name: string): string {
  return name.trim().slice(0, MAX_NAME_LENGTH);
}

/** 加入新 token。空名會被忽略；重複名預設忽略，快速新增可 allowDuplicate。 */
export function addToken(
  tokens: Token[],
  name: string,
  id: string = makeId(),
  options?: { allowDuplicate?: boolean },
): Token[] {
  const cleaned = normalizeName(name);
  if (cleaned === '') {
    return tokens;
  }
  if (!options?.allowDuplicate) {
    const isDuplicate = tokens.some((t) => t.name.toLowerCase() === cleaned.toLowerCase());
    if (isDuplicate) {
      return tokens;
    }
  }
  return [...tokens, { id, name: cleaned, count: 0 }];
}

export function removeToken(tokens: Token[], id: string): Token[] {
  return tokens.filter((t) => t.id !== id);
}

/** 改名；空名或撞名會被忽略。 */
export function renameToken(tokens: Token[], id: string, name: string): Token[] {
  const cleaned = normalizeName(name);
  if (cleaned === '') {
    return tokens;
  }
  const isDuplicate = tokens.some(
    (t) => t.id !== id && t.name.toLowerCase() === cleaned.toLowerCase(),
  );
  if (isDuplicate) {
    return tokens;
  }
  return tokens.map((t) => (t.id === id ? { ...t, name: cleaned } : t));
}

export function changeTokenCount(tokens: Token[], id: string, delta: number): Token[] {
  if (!Number.isFinite(delta)) {
    return tokens;
  }
  return tokens.map((t) =>
    t.id === id ? { ...t, count: clampCount(t.count + Math.trunc(delta)) } : t,
  );
}

export function setTokenCount(tokens: Token[], id: string, value: number): Token[] {
  if (!Number.isFinite(value)) {
    return tokens;
  }
  return tokens.map((t) => (t.id === id ? { ...t, count: clampCount(value) } : t));
}

export function resetTokens(): Token[] {
  return [];
}

function estimatedDataUrlBytes(dataUrl: string): number {
  const comma = dataUrl.indexOf(',');
  if (comma < 0) {
    return Number.POSITIVE_INFINITY;
  }
  const base64 = dataUrl.slice(comma + 1);
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  return Math.max(0, Math.floor((base64.length * 3) / 4) - padding);
}

/** 保留名稱，全部數量歸零。 */
function isValidImageDataUrl(value: string): boolean {
  return (
    value.startsWith('data:image/') &&
    value.includes('base64,') &&
    value.length <= MAX_TOKEN_IMAGE_DATA_URL_LENGTH &&
    estimatedDataUrlBytes(value) <= MAX_TOKEN_IMAGE_BYTES
  );
}

export function setTokenImage(tokens: Token[], id: string, imageDataUrl: string | null): Token[] {
  if (imageDataUrl !== null && !isValidImageDataUrl(imageDataUrl)) {
    return tokens;
  }
  return tokens.map((t) => {
    if (t.id !== id) {
      return t;
    }
    if (imageDataUrl === null) {
      const { imageDataUrl: _removed, ...rest } = t;
      return rest;
    }
    return { ...t, imageDataUrl };
  });
}

export function resetTokenCounts(tokens: Token[]): Token[] {
  if (tokens.every((t) => t.count === 0)) {
    return tokens;
  }
  return tokens.map((t) => (t.count === 0 ? t : { ...t, count: 0 }));
}

/** 消毒持久化或 API 傳入嘅 token 陣列。 */
export function sanitizeTokenList(raw: unknown): Token[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw.flatMap((entry): Token[] => {
    if (typeof entry !== 'object' || entry === null) {
      return [];
    }
    const token = entry as Partial<Token>;
    if (typeof token.id !== 'string' || token.id === '' || typeof token.name !== 'string') {
      return [];
    }
    const name = normalizeName(token.name);
    if (name === '') {
      return [];
    }
    const count = clampCount(Number.isFinite(token.count) ? Number(token.count) : 0);
    const imageRaw = token.imageDataUrl;
    const imageDataUrl =
      typeof imageRaw === 'string' && isValidImageDataUrl(imageRaw) ? imageRaw : undefined;
    return [
      {
        id: token.id,
        name,
        count,
        ...(imageDataUrl !== undefined ? { imageDataUrl } : {}),
      },
    ];
  });
}
