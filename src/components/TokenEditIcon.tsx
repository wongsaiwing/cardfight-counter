import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { useUiScale } from '../layout/ui-scale';
import { colors } from '../theme';

interface TokenEditIconProps {
  done: boolean;
  /** primary 按鈕上圖示用深色，ghost 用淺色。 */
  onPrimary?: boolean;
}

/** 編輯／完成圖示（Ionicons，免依賴 expo-symbols 原生模組）。 */
export function TokenEditIcon({ done, onPrimary = false }: TokenEditIconProps) {
  const { s } = useUiScale();
  const size = s(22);

  const tintColor = onPrimary ? colors.bg : colors.text;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        icon: {
          width: size,
          height: size,
        },
      }),
    [size],
  );

  const name = done ? 'checkmark' : 'create-outline';

  return <Ionicons name={name} size={size} color={tintColor} style={styles.icon} />;
}
