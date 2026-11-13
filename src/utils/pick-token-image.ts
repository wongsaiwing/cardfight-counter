import { Platform } from 'react-native';

export { MAX_TOKEN_IMAGE_BYTES } from '../domain/tokens';

export async function pickTokenImageWeb(): Promise<string | null> {
  if (Platform.OS !== 'web') {
    return null;
  }
  const mod = await import('./pick-token-image.web');
  return mod.pickTokenImageWeb();
}
