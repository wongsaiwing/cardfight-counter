import { Platform, type ModalProps } from 'react-native';

/**
 * RN Modal defaults to supportedOrientations `['portrait']` on iOS.
 * This app is landscape-only; without explicit landscape orientations,
 * presenting a modal can crash the native host on iOS.
 */
export const appModalProps: Pick<ModalProps, 'supportedOrientations' | 'presentationStyle'> =
  Platform.OS === 'ios'
    ? {
        supportedOrientations: ['landscape-left', 'landscape-right'],
        presentationStyle: 'overFullScreen',
      }
    : {
        supportedOrientations: ['landscape-left', 'landscape-right'],
      };
