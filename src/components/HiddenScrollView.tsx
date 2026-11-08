import type { ReactNode } from 'react';
import { Platform, ScrollView, type ScrollViewProps, StyleSheet, type ViewStyle } from 'react-native';

/** 可捲動但唔顯示捲軸（iOS／Android／Web）。 */
export function HiddenScrollView({
  children,
  contentContainerStyle,
  style,
  ...rest
}: ScrollViewProps & { children: ReactNode }) {
  return (
    <ScrollView
      {...rest}
      style={[styles.scroll, Platform.OS === 'web' && webScrollStyle, style]}
      contentContainerStyle={contentContainerStyle}
      showsVerticalScrollIndicator={false}
      showsHorizontalScrollIndicator={false}
      nestedScrollEnabled
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    minHeight: 0,
  },
});

/** RN Web：允許 overflow 捲動；卷軸由 global.css 隱藏 */
const webScrollStyle: ViewStyle = { overflow: 'scroll' };
