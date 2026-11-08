import { useMemo } from 'react';
import { StyleSheet, Text } from 'react-native';

import { useUiScale } from '../layout/ui-scale';
import { colors } from '../theme';

interface TokenEditIconProps {
  done: boolean;
  /** primary 按鈕上圖示用深色，ghost 用淺色。 */
  onPrimary?: boolean;
}

/** 編輯／完成：純文字圖示，避免 Modal／字型載入與原生模組互動問題。 */
export function TokenEditIcon({ done, onPrimary = false }: TokenEditIconProps) {
  const { s } = useUiScale();
  const size = s(22);

  const tintColor = onPrimary ? colors.bg : colors.text;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        glyph: {
          color: tintColor,
          fontSize: size,
          lineHeight: size,
          fontWeight: '700',
          textAlign: 'center',
        },
      }),
    [size, tintColor],
  );

  return (
    <Text style={styles.glyph} accessibilityElementsHidden importantForAccessibility="no">
      {done ? '✓' : '✎'}
    </Text>
  );
}
