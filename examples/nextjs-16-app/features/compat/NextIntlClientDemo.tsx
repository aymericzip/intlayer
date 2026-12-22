'use client';

import { useTranslations } from '@intlayer/next-intl';
import { useIntlayer } from 'next-intlayer';
import type { FC } from 'react';
import { DemoRow } from '../../components/ui/DemoRow';

/**
 * next-intl code in a Client Component: the same `useTranslations()` as
 * `NextIntlServerDemo`, after `'use client'`.
 */
export const NextIntlClientDemo: FC<{ count: number }> = ({ count }) => {
  const { rows } = useIntlayer('compat-card');
  const t = useTranslations('compat-demo');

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
          "t.rich('rich', {\n  bold: (chunks) => <strong>{chunks}</strong>,\n})"
        }
      >
        {t.rich('rich', {
          bold: (chunks) => <strong className="font-semibold">{chunks}</strong>,
        })}
      </DemoRow>
    </div>
  );
};
