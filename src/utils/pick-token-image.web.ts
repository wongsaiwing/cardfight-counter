/** Web-only: file picker → silent center crop (35:51) → compressed JPEG data URL, or null if cancelled. */
import { buildTokenImageDataUrlFromFile } from './token-image-export';

export { MAX_TOKEN_IMAGE_BYTES } from '../domain/tokens';

export function pickTokenImageWeb(): Promise<string | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.style.display = 'none';
    document.body.appendChild(input);

    const cleanup = () => {
      input.remove();
    };

    input.addEventListener('change', () => {
      const file = input.files?.[0];
      cleanup();
      if (!file || !file.type.startsWith('image/')) {
        resolve(null);
        return;
      }
      void buildTokenImageDataUrlFromFile(file).then(resolve);
    });

    input.click();
  });
}
