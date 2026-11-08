/* global jest */
// Jest 設定：用官方 mock 取代 AsyncStorage 原生模組。
// 見 https://react-native-async-storage.github.io/async-storage/docs/advanced/jest
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
