import { Trans } from '@intlayer/react-i18next/TransWithoutContext';
import type { LocalesValues } from 'intlayer';
import { getIntlayer } from 'next-intlayer';
import type { ReactElement } from 'react';
import { DemoRow } from '../../components/ui/DemoRow';
import { getT } from './i18n.server';

/** The page is pre-rendered: a Server Component has no counter to follow. */
const SERVER_CLICK_COUNT = 1;

type NextI18nextServerDemoProps = {
  /** Locale of the layout, read by the parent. */
  locale: LocalesValues;
};

/**
 * next-i18next code in a Server Component: `await getT()`, and `<Trans>` of
 * `react-i18next/TransWithoutContext`, which takes `t` and no context. `lng`
 * is the locale of the layout, so the page stays pre-rendered (without it,
 * `getT` reads the request headers).
 *
 * React hooks cannot suspend in an async component: the labels are read with
 * `await getIntlayer()`, not `useIntlayer()`.
 */
export const NextI18nextServerDemo = async ({
  locale,
}: NextI18nextServerDemoProps): Promise<ReactElement> => {
  const { rows } = await getIntlayer('compat-card', locale);
  const { t } = await getT('compat-demo-i18next', { lng: locale });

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
