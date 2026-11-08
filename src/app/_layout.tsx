import '../global.css';

import { Slot } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { Platform, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { I18nProvider } from '../i18n';
import { CountersProvider } from '../state/counters';
import { colors } from '../theme';

/** iPhone 17 Pro 橫向比例（2556×1179）——僅 web 預覽置中框；原生全螢幕。 */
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

/** 原生：flex 鏈鋪滿視窗，無置中 letterbox。 */
function NativeShell({ children }: { children: ReactNode }) {
  return <View style={styles.nativeRoot}>{children}</View>;
}

/** 網頁：固定比例預覽框（會產生四周黑邊，僅 web）。 */
function WebShell({ children }: { children: ReactNode }) {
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

function AppShell({ children }: { children: ReactNode }) {
  if (Platform.OS === 'web') {
    return <WebShell>{children}</WebShell>;
  }
  return <NativeShell>{children}</NativeShell>;
}

export default function RootLayout() {
  return (
    <SafeAreaProvider style={styles.appRoot}>
      <I18nProvider>
        <CountersProvider>
          <View style={styles.appRoot}>
            <StatusBar style="light" />
            <View style={styles.appMain}>
              <AppShell>
                <Slot />
              </AppShell>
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
