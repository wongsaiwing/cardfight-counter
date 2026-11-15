import { SymbolView } from 'expo-symbols';
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { useUiScale } from '../layout/ui-scale';
import { colors } from '../theme';

interface TokenEditIconProps {
  done: boolean;
  /** primary 按鈕上圖示用深色，ghost 用淺色。 */
  onPrimary?: boolean;
  /**
   * Material “check” sits inside the em box. Clip the right side bearing
   * so the view’s right edge is the glyph’s ink (9/11 of the em).
   */
  trimToInk?: boolean;
}

/** Right-side bearing of the Material check, as a fraction of the em box. */
const CHECK_INK_WIDTH_RATIO = 9 / 11;

/** 編輯／完成：iOS 用 SF Symbol，其他平台用 Material 對應線條圖示。 */
export function TokenEditIcon({ done, onPrimary = false, trimToInk = false }: TokenEditIconProps) {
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
        ink: {
          width: size * CHECK_INK_WIDTH_RATIO,
          height: size,
          overflow: 'hidden',
          alignItems: 'flex-start',
          justifyContent: 'center',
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
      style={trimToInk && done ? styles.ink : styles.symbol}
    />
  );
}
