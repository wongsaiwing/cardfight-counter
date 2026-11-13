import { Modal, type ModalProps } from 'react-native';

import { appModalProps } from './app-modal-props';

/** RN `Modal` with landscape orientations required by this app (see `app-modal-props`). */
export function AppModal(props: ModalProps) {
  return <Modal {...props} {...appModalProps} />;
}
