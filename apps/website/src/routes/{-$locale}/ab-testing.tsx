import {
  Website_ABTesting,
  Website_ABTesting_Path,
} from '@intlayer/design-system/routes';
import { createFileRoute } from '@tanstack/react-router';
import { defaultLocale, getIntlayer } from 'intlayer';
import { ABTestingLandingPage } from '~/components/ABTestingLandingPage';
import { PageLayout } from '~/layouts/PageLayout';
import { buildProductLandingHead } from '~/utils/productLandingHead';
import {
  getSiteStructuredData,
  getSoftwareStructuredData,
} from '~/utils/structuredData';

export const Route = createFileRoute('/{-$locale}/ab-testing')({
  loader: async ({ params }) => {
    const { locale = defaultLocale } = params;

    const [metadata, siteStructuredData, softwareStructuredData] =
      await Promise.all([
        getIntlayer('ab-testing-metadata', locale),
        getSiteStructuredData({ data: locale }),
        getSoftwareStructuredData({ data: locale }),
      ]);

    return { metadata, siteStructuredData, softwareStructuredData };
  },
  head: ({ params, loaderData }) => {
    if (!loaderData) return {};

    return buildProductLandingHead({
      name: 'Intlayer A/B testing',
      path: Website_ABTesting_Path,
      url: Website_ABTesting,
      locale: params.locale ?? defaultLocale,
      ...loaderData,
    });
  },
  component: ABTestingPage,
});

function ABTestingPage() {
  return (
    <PageLayout mainClassName="relative mx-auto max-w-[1300px] border-neutral xl:border-x">
      <ABTestingLandingPage />
    </PageLayout>
  );
}
