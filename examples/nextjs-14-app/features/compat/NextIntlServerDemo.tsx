import { useTranslations } from '@intlayer/next-intl';
import { useIntlayer } from 'next-intlayer';
import type { FC } from 'react';
import { DemoRow } from '../../components/ui/DemoRow';

/** The page is pre-rendered: a Server Component has no counter to follow. */
const SERVER_CLICK_COUNT = 1;

/**
 * next-intl code in a Server Component: no directive, and the same
 * `useTranslations()` as `NextIntlClientDemo`. The `react-server` export
 * condition serves the server version, with the locale of the layout.
 */
export const NextIntlServerDemo: FC = () => {
  const { rows } = useIntlayer('compat-card');
  const t = useTranslations('compat-demo');

  return (
    <div>
      <DemoRow api={rows.interpolation} call="t('greeting', { name: 'Ada' })">
        {t('greeting', { name: 'Ada' })}
      </DemoRow>
      <DemoRow
        api={rows.plural}
        call={`t('clicks', { count: ${SERVER_CLICK_COUNT} })`}
      >
        {t('clicks', { count: SERVER_CLICK_COUNT })}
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
