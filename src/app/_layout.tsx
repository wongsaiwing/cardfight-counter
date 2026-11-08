import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { Platform, StyleSheet, View, useWindowDimensions } from 'react-native';

import { CountersProvider } from '../state/counters';

/**
 * iPhone 17 Pro 橫向比例（物理解像度 2556×1179、邏輯 874×402）——
 * 只用寬高比做響應式預覽，唔鎖死像素。
 */
const LANDSCAPE_ASPECT = 2556 / 1179;
const FRAME_INSET = 24;

function useWebPreviewSize(): { width: number; height: number } | null {
  const { width, height } = useWindowDimensions();
  if (Platform.OS !== 'web') {
    return null;
  }
  const availW = Math.max(0, width - FRAME_INSET * 2);
  const availH = Math.max(0, height - FRAME_INSET * 2);
  let frameW = availW;
  let frameH = frameW / LANDSCAPE_ASPECT;
  if (frameH > availH) {
    frameH = availH;
    frameW = frameH * LANDSCAPE_ASPECT;
  }
  return { width: frameW, height: frameH };
}

/** 網頁：按比例置中預覽框，內容用 flex 填滿框內；原生唔包框。 */
function WebPreviewFrame({ children }: { children: ReactNode }) {
  const frame = useWebPreviewSize();

  if (frame === null) {
    return <>{children}</>;
  }

  return (
    <View style={styles.webPage}>
      <View style={[styles.webFrame, { width: frame.width, height: frame.height }]}>{children}</View>
    </View>
  );
}

export default function RootLayout() {
  return (
    <CountersProvider>
      <StatusBar style="light" />
      <WebPreviewFrame>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
        </Stack>
      </WebPreviewFrame>
    </CountersProvider>
  );
}

const styles = StyleSheet.create({
  webPage: {
    flex: 1,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  webFrame: {
    backgroundColor: '#000000',
    borderRadius: 16,
    overflow: 'hidden',
  },
});
