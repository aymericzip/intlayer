import { useLocale } from 'next-intlayer';
import type { FC } from 'react';
import { CompatTabs } from './CompatTabs';
import { NextI18nextServerDemo } from './NextI18nextServerDemo';
import { NextIntlServerDemo } from './NextIntlServerDemo';

/**
 * Server Component: renders the Server Components of next-intl and
 * next-i18next, and hands them to the tabs, a Client Component. Imported as
 * is: `next/dynamic` in a Server Component fails to resolve its loadable
 * context in this Next.js version.
 */
export const CompatDemo: FC = () => {
  const { locale } = useLocale();

  return (
    <CompatTabs
      serverDemos={{
        nextIntl: <NextIntlServerDemo />,
        nextI18next: (
          // @ts-expect-error -- the React 18 types have no async components
          <NextI18nextServerDemo locale={locale} />
        ),
      }}
    />
  );
};
