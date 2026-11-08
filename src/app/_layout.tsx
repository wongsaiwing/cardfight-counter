import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { Platform, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { CountersProvider } from '../state/counters';

/** iPhone 17 Pro 橫向物理解像度（2556 × 1179 物理像素） */
const PREVIEW_WIDTH = 2556;
const PREVIEW_HEIGHT = 1179;
const FRAME_MARGIN = 48;

/** iPhone 17 Pro 橫向邏輯解像度（points）——App 排版基準 */
const BASE_WIDTH = 874;
const BASE_HEIGHT = 402;

/**
 * 網頁版預覽框：App 先以手機邏輯解像度（874×402）排版，
 * 再放大到物理解像度（2556×1179）——預覽同真機完全一致（字體/按鈕比例相同）。
 * 視窗大細唔影響；細過框就成個框按比例縮細置中。
 * 原生（iOS/Android）唔受影響。
 */
function WebPreviewFrame({ children }: { children: ReactNode }) {
  const { width, height } = useWindowDimensions();
  const scale = Math.min(
    1,
    (width - FRAME_MARGIN) / PREVIEW_WIDTH,
    (height - FRAME_MARGIN) / PREVIEW_HEIGHT,
  );
  const innerScale = PREVIEW_WIDTH / BASE_WIDTH; // ≈ 2.92×

  if (Platform.OS !== 'web') {
    return <>{children}</>;
  }

  return (
    <View style={styles.webPage}>
      <View
        style={{
          width: PREVIEW_WIDTH * scale,
          height: PREVIEW_HEIGHT * scale + 22,
          alignItems: 'center',
          justifyContent: 'flex-start',
        }}
      >
        <View
          style={[
            styles.webFrame,
            {
              width: PREVIEW_WIDTH,
              height: PREVIEW_HEIGHT,
              transform: [{ scale }],
              transformOrigin: 'top left',
            },
          ]}
        >
          <View
            style={{
              width: BASE_WIDTH,
              height: BASE_HEIGHT,
              transform: [{ scale: innerScale }],
              transformOrigin: 'top left',
            }}
          >
            {children}
          </View>
        </View>
        <Text style={styles.webCaption}>iPhone 17 Pro 預覽（2556 × 1179）</Text>
      </View>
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
    shadowColor: '#000',
    shadowOpacity: 0.6,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 0 },
  },
  webCaption: {
    color: '#6b6b6b',
    fontSize: 11,
    marginTop: 8,
  },
});
