import { Platform } from 'react-native';

export const MAX_TOKEN_IMAGE_BYTES = 512 * 1024;

export async function pickTokenImageWeb(): Promise<string | null> {
  if (Platform.OS !== 'web') {
    return null;
  }
  const mod = await import('./pick-token-image.web');
  return mod.pickTokenImageWeb();
}
