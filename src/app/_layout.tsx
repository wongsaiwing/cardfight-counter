import '../global.css';

import { Slot } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { I18nProvider } from '../i18n';
import { CountersProvider } from '../state/counters';
import { colors } from '../theme';

/** 原生與 web：flex 鏈鋪滿視窗，無置中預覽框。 */
function AppShell({ children }: { children: ReactNode }) {
  return <View style={styles.shell}>{children}</View>;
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
  shell: {
    flex: 1,
    minHeight: 0,
    minWidth: 0,
    alignSelf: 'stretch',
    width: '100%',
    height: '100%',
  },
});
