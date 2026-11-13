type Listener = () => void;

const listeners = new Set<Listener>();

let pendingResolver: ((value: string | null) => void) | null = null;
let sourceObjectUrl: string | null = null;

export function subscribeTokenImageCrop(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function notify() {
  listeners.forEach((listener) => listener());
}

export function getTokenImageCropSourceUrl(): string | null {
  return sourceObjectUrl;
}

export function isTokenImageCropActive(): boolean {
  return sourceObjectUrl !== null;
}

export function runTokenImageCropFlow(file: File): Promise<string | null> {
  if (sourceObjectUrl) {
    URL.revokeObjectURL(sourceObjectUrl);
    sourceObjectUrl = null;
  }
  return new Promise((resolve) => {
    pendingResolver = resolve;
    sourceObjectUrl = URL.createObjectURL(file);
    notify();
  });
}

export function completeTokenImageCrop(result: string | null) {
  if (sourceObjectUrl) {
    URL.revokeObjectURL(sourceObjectUrl);
    sourceObjectUrl = null;
  }
  pendingResolver?.(result);
  pendingResolver = null;
  notify();
}
