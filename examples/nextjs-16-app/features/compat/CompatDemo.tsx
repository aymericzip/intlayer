import { useLocale } from 'next-intlayer';
import dynamic from 'next/dynamic';
import type { FC } from 'react';
import { NextI18nextServerDemo } from './NextI18nextServerDemo';
import { NextIntlServerDemo } from './NextIntlServerDemo';

/**
 * The tabs bundle the adapters: their own chunk keeps them out of the code of
 * the page. Still rendered on the server, so the HTML holds every tab.
 */
const CompatTabs = dynamic(
  async () => (await import('./CompatTabs')).CompatTabs
);

/**
 * Server Component: renders the Server Components of next-intl and
 * next-i18next, and hands them to the tabs, a Client Component.
 */
export const CompatDemo: FC = () => {
  const { locale } = useLocale();

  return (
    <CompatTabs
      serverDemos={{
        nextIntl: <NextIntlServerDemo />,
        nextI18next: <NextI18nextServerDemo locale={locale} />,
      }}
    />
  );
};
