import { Alert } from 'react-native';

type TranslateFn = (key: string, params?: Record<string, string | number>) => string;

/** Destructive reset: confirm before zeroing counts. */
export function confirmResetToZero(
  t: TranslateFn,
  message: string,
  onConfirm: () => void,
): void {
  Alert.alert(t('common.resetTitle'), message, [
    { text: t('common.cancel'), style: 'cancel' },
    { text: t('common.resetConfirm'), style: 'destructive', onPress: onConfirm },
  ]);
}
