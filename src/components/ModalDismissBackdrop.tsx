import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

interface ModalDismissBackdropProps {
  onDismiss: () => void;
  dismissAccessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

/**
 * Modal 內容區外層：全螢幕關閉層 + 子內容。
 * 唔用 `stopPropagation`（RN press 事件未必有呢個 API，曾導致 JS throw）。
 */
export function ModalDismissBackdrop({
  onDismiss,
  dismissAccessibilityLabel,
  style,
  children,
}: ModalDismissBackdropProps) {
  return (
    <View style={style} pointerEvents="box-none">
      <Pressable
        style={StyleSheet.absoluteFill}
        accessibilityRole="button"
        accessibilityLabel={dismissAccessibilityLabel}
        onPress={onDismiss}
      />
      {children}
    </View>
  );
}
