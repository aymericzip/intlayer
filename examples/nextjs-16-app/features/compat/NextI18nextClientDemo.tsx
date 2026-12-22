'use client';

import { Trans, useT } from '@intlayer/next-i18next/client';
import { useIntlayer } from 'next-intlayer';
import type { FC } from 'react';
import { DemoRow } from '../../components/ui/DemoRow';

/**
 * next-i18next code in a Client Component: `useT()`, the hook of the App
 * Router, and `<Trans>`. The namespace is the key of the dictionary.
 */
export const NextI18nextClientDemo: FC<{ count: number }> = ({ count }) => {
  const { rows } = useIntlayer('compat-card');
  const { t } = useT('compat-demo-i18next');

  return (
    <div>
      <DemoRow api={rows.interpolation} call="t('greeting', { name: 'Ada' })">
        {t('greeting', { name: 'Ada' })}
      </DemoRow>
      <DemoRow api={rows.plural} call="t('clicks', { count })">
        {t('clicks', { count })}
      </DemoRow>
      <DemoRow
        api={rows.richText}
        call={
          '<Trans t={t} i18nKey="rich"\n  components={{ bold: <strong /> }} />'
        }
      >
        <Trans
          t={t}
          i18nKey="rich"
          components={{ bold: <strong className="font-semibold" /> }}
        />
      </DemoRow>
    </div>
  );
};
