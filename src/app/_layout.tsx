import '../global.css';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { Platform, StyleSheet, View, useWindowDimensions } from 'react-native';

import { I18nProvider } from '../i18n';
import { UiScaleProvider } from '../layout/ui-scale';
import { CountersProvider } from '../state/counters';

/** iPhone 17 Pro 橫向比例（2556×1179）——響應式鋪版面，無裝置外框。 */
const LANDSCAPE_ASPECT = 2556 / 1179;

function useWebAspectBox(): { width: number; height: number } | null {
  const { width, height } = useWindowDimensions();
  if (Platform.OS !== 'web') {
    return null;
  }
  let boxW = width;
  let boxH = boxW / LANDSCAPE_ASPECT;
  if (boxH > height) {
    boxH = height;
    boxW = boxH * LANDSCAPE_ASPECT;
  }
  return { width: boxW, height: boxH };
}

/** 網頁：按橫向比例置中內容區，唔加邊框／圓角；原生全螢幕。 */
function WebAspectLayout({ children }: { children: ReactNode }) {
  const box = useWebAspectBox();

  if (box === null) {
    return <>{children}</>;
  }

  return (
    <View style={styles.webRoot}>
      <View style={{ width: box.width, height: box.height, overflow: 'hidden' }}>{children}</View>
    </View>
  );
}

export default function RootLayout() {
  return (
    <I18nProvider>
      <CountersProvider>
        <StatusBar style="light" />
        <WebAspectLayout>
          <UiScaleProvider>
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="index" />
            </Stack>
          </UiScaleProvider>
        </WebAspectLayout>
      </CountersProvider>
    </I18nProvider>
  );
}

const styles = StyleSheet.create({
  webRoot: {
    flex: 1,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
