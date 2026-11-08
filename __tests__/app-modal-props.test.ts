import { appModalProps } from '../src/components/app-modal-props';

describe('appModalProps', () => {
  test('Modal 使用橫向 supportedOrientations（唔依賴 iOS 預設 portrait）', () => {
    expect(appModalProps.supportedOrientations).toEqual(['landscape-left', 'landscape-right']);
  });
});
