import {
  App_Dashboard,
  App_Dashboard_Scanner,
  App_Dashboard_Scanner_Path,
  Website_Domain,
} from '@intlayer/design-system/routes';
import { buildBreadcrumbsJsonLd } from '@intlayer/design-system/structured-data';
import { createFileRoute } from '@tanstack/react-router';
import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  localeMap,
} from 'intlayer';
import { Suspense } from 'react';
import { useIntlayer } from 'react-intlayer';
import { DashboardContentLayout } from '#components/Dashboard/DashboardContentLayout';
import { DashboardLocalizationScanner } from '#components/ScannerPage';

export const Route = createFileRoute('/{-$locale}/_dashboard/scanner')({
  staticData: { accessRule: 'project-required' },
  component: ScannerPage,
  loader: async ({ params }) => {
    const { locale } = params;

    return {
      content: await getIntlayer('scanner-dashboard-page', locale),
    };
  },
  staleTime: Infinity,
  head: ({ params, loaderData }) => {
    if (!loaderData) return {};

    const { locale } = params;
    const path = App_Dashboard_Scanner;
    const { content } = loaderData;

    return {
      links: [
        { rel: 'canonical', href: getLocalizedUrl(path, locale) },
        ...localeMap(({ locale: mapLocale }) => ({
          rel: 'alternate',
          hrefLang: mapLocale,
          href: getLocalizedUrl(path, mapLocale),
        })),
        {
          rel: 'alternate',
          hrefLang: 'x-default',
          href: getLocalizedUrl(path, defaultLocale),
        },
      ],
      meta: [
        { title: content.metadata.title },
        {
          name: 'description',
          content: content.metadata.description,
        },
        {
          name: 'keywords',
          content: content.metadata.keywords.join(', '),
        },
      ],
      scripts: [
        {
          type: 'application/ld+json',
          children: JSON.stringify(
            buildBreadcrumbsJsonLd({
              breadcrumbs: [
                {
                  name: 'Dashboard',
                  url: getLocalizedUrl(App_Dashboard, locale),
                },
                {
                  name: 'Scanner',
                  url: getLocalizedUrl(App_Dashboard_Scanner_Path, locale),
                },
              ],
              domain: Website_Domain,
            })
          ),
        },
      ],
    };
  },
});

function ScannerPage() {
  const { title } = useIntlayer('scanner-dashboard-page');

  return (
    <DashboardContentLayout title={title} help="scanner">
      <Suspense>
        <DashboardLocalizationScanner />
      </Suspense>
    </DashboardContentLayout>
  );
}
