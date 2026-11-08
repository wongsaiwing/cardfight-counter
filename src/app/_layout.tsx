import '../global.css';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { Platform, StyleSheet, View, useWindowDimensions } from 'react-native';

import { I18nProvider } from '../i18n';
import { UiScaleProvider } from '../layout/ui-scale';
import { CountersProvider } from '../state/counters';
import { colors } from '../theme';
import { SafeAreaProvider } from 'react-native-safe-area-context';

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
    return <View style={styles.nativeRoot}>{children}</View>;
  }

  return (
    <View style={styles.webRoot}>
      <View style={{ width: box.width, height: box.height, overflow: 'hidden' }}>{children}</View>
    </View>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider style={styles.appRoot}>
      <I18nProvider>
        <CountersProvider>
          <View style={styles.appRoot}>
            <StatusBar style="light" />
            <View style={styles.appMain}>
              <WebAspectLayout>
                <UiScaleProvider>
                  <Stack
                    screenOptions={{
                      headerShown: false,
                      contentStyle: styles.stackContent,
                      animation: 'none',
                    }}
                  >
                    <Stack.Screen name="index" />
                  </Stack>
                </UiScaleProvider>
              </WebAspectLayout>
            </View>
          </View>
        </CountersProvider>
      </I18nProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  appRoot: {
    flex: 1,
    minHeight: 0,
    minWidth: 0,
    backgroundColor: colors.bg,
  },
  stackContent: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  appMain: {
    flex: 1,
    minHeight: 0,
    minWidth: 0,
    alignSelf: 'stretch',
    width: '100%',
  },
  nativeRoot: {
    flex: 1,
    minHeight: 0,
    minWidth: 0,
    alignSelf: 'stretch',
    width: '100%',
    height: '100%',
  },
  webRoot: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
