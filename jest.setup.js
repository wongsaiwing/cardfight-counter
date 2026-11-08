/* global jest */
// Jest 設定：用官方 mock 取代 AsyncStorage 原生模組。
// 見 https://react-native-async-storage.github.io/async-storage/docs/advanced/jest
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('expo-symbols', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return {
    SymbolView: ({ name }) =>
      React.createElement(
        Text,
        { testID: 'sf-symbol' },
        typeof name === 'string' ? name : name?.ios ?? 'symbol',
      ),
  };
});

jest.mock('expo-localization', () => ({
  getLocales: () => [{ languageCode: 'en', languageTag: 'en-US', regionCode: 'US' }],
  useLocales: () => [{ languageCode: 'en', languageTag: 'en-US', regionCode: 'US' }],
  getCalendars: () => [{ calendar: 'gregory', timeZone: 'UTC', uses24hourClock: true, firstWeekday: 1 }],
  useCalendars: () => [{ calendar: 'gregory', timeZone: 'UTC', uses24hourClock: true, firstWeekday: 1 }],
}));
