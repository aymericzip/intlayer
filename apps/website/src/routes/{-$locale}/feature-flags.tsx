import {
  Website_FeatureFlags,
  Website_FeatureFlags_Path,
} from '@intlayer/design-system/routes';
import { createFileRoute } from '@tanstack/react-router';
import { defaultLocale, getIntlayer } from 'intlayer';
import { FeatureFlagsLandingPage } from '~/components/FeatureFlagsLandingPage';
import { PageLayout } from '~/layouts/PageLayout';
import { buildProductLandingHead } from '~/utils/productLandingHead';
import {
  getSiteStructuredData,
  getSoftwareStructuredData,
} from '~/utils/structuredData';

export const Route = createFileRoute('/{-$locale}/feature-flags')({
  loader: async ({ params }) => {
    const { locale = defaultLocale } = params;

    const [metadata, siteStructuredData, softwareStructuredData] =
      await Promise.all([
        getIntlayer('feature-flags-metadata', locale),
        getSiteStructuredData({ data: locale }),
        getSoftwareStructuredData({ data: locale }),
      ]);

    return { metadata, siteStructuredData, softwareStructuredData };
  },
  head: ({ params, loaderData }) => {
    if (!loaderData) return {};

    return buildProductLandingHead({
      name: 'Intlayer feature flags',
      path: Website_FeatureFlags_Path,
      url: Website_FeatureFlags,
      locale: params.locale ?? defaultLocale,
      ...loaderData,
    });
  },
  component: FeatureFlagsPage,
});

function FeatureFlagsPage() {
  return (
    <PageLayout mainClassName="relative mx-auto max-w-[1300px] border-neutral xl:border-x">
      <FeatureFlagsLandingPage />
    </PageLayout>
  );
}
