import type { ReactElement } from 'react';

import { I18nProvider } from '../i18n';
import { UiScaleProvider } from '../layout/ui-scale';
import { CountersProvider } from '../state/counters';

export function withAppProviders(ui: ReactElement): ReactElement {
  return (
    <I18nProvider>
      <UiScaleProvider>
        <CountersProvider>{ui}</CountersProvider>
      </UiScaleProvider>
    </I18nProvider>
  );
}
