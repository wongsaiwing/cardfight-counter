/** Web-only: open a file picker and return a data URL, or null if cancelled / invalid. */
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
      if (file.size > MAX_TOKEN_IMAGE_BYTES) {
        resolve(null);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        resolve(typeof reader.result === 'string' ? reader.result : null);
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    });

    input.click();
  });
}
