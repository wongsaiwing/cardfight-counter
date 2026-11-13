/** Web-only: file picker → crop → compressed data URL, or null if cancelled. */
import { runTokenImageCropFlow } from './token-image-crop-session.web';

export const MAX_TOKEN_IMAGE_BYTES = 512 * 1024;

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
      void runTokenImageCropFlow(file).then(resolve);
    });

    input.click();
  });
}
