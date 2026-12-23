import {
  Website_Analytics,
  Website_Analytics_Path,
} from '@intlayer/design-system/routes';
import { createFileRoute } from '@tanstack/react-router';
import { defaultLocale, getIntlayer } from 'intlayer';
import { AnalyticsLanding } from '~/components/AnalyticsLandingPage/AnalyticsLanding';
import { PageLayout } from '~/layouts/PageLayout';
import { buildProductLandingHead } from '~/utils/productLandingHead';
import {
  getSiteStructuredData,
  getSoftwareStructuredData,
} from '~/utils/structuredData';

export const Route = createFileRoute('/{-$locale}/analytics')({
  loader: async ({ params }) => {
    const { locale = defaultLocale } = params;

    const [metadata, siteStructuredData, softwareStructuredData] =
      await Promise.all([
        getIntlayer('analytics-metadata', locale),
        getSiteStructuredData({ data: locale }),
        getSoftwareStructuredData({ data: locale }),
      ]);

    return { metadata, siteStructuredData, softwareStructuredData };
  },
  head: ({ params, loaderData }) => {
    if (!loaderData) return {};

    return buildProductLandingHead({
      name: 'Intlayer Analytics',
      path: Website_Analytics_Path,
      url: Website_Analytics,
      locale: params.locale ?? defaultLocale,
      ...loaderData,
    });
  },
  component: AnalyticsPage,
});

function AnalyticsPage() {
  return (
    <PageLayout>
      <AnalyticsLanding />
    </PageLayout>
  );
}
