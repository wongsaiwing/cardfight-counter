import { SymbolView } from 'expo-symbols';
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { useUiScale } from '../layout/ui-scale';
import { colors } from '../theme';

interface TokenEditIconProps {
  done: boolean;
  /** primary 按鈕上圖示用深色，ghost 用淺色。 */
  onPrimary?: boolean;
}

/** 編輯／完成：iOS 用 SF Symbol，其他平台用 Material 對應線條圖示。 */
export function TokenEditIcon({ done, onPrimary = false }: TokenEditIconProps) {
  const { s } = useUiScale();
  const size = s(22);

  const tintColor = onPrimary ? colors.bg : colors.text;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        symbol: {
          width: size,
          height: size,
        },
      }),
    [size],
  );

  const name = done
    ? ({ ios: 'checkmark', android: 'check', web: 'check' } as const)
    : ({ ios: 'square.and.pencil', android: 'edit_square', web: 'edit_square' } as const);

  return (
    <SymbolView
      name={name}
      tintColor={tintColor}
      size={size}
      weight="medium"
      resizeMode="scaleAspectFit"
      style={styles.symbol}
    />
  );
}
