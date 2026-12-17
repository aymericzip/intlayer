import {
  Website_Database,
  Website_Database_Path,
} from '@intlayer/design-system/routes';
import { createFileRoute } from '@tanstack/react-router';
import { defaultLocale, getIntlayer } from 'intlayer';
import { DatabaseLandingPage } from '~/components/DatabaseLandingPage';
import { PageLayout } from '~/layouts/PageLayout';
import { buildProductLandingHead } from '~/utils/productLandingHead';
import {
  getSiteStructuredData,
  getSoftwareStructuredData,
} from '~/utils/structuredData';

export const Route = createFileRoute('/{-$locale}/database')({
  loader: async ({ params }) => {
    const { locale = defaultLocale } = params;

    const [metadata, siteStructuredData, softwareStructuredData] =
      await Promise.all([
        getIntlayer('database-metadata', locale),
        getSiteStructuredData({ data: locale }),
        getSoftwareStructuredData({ data: locale }),
      ]);

    return { metadata, siteStructuredData, softwareStructuredData };
  },
  head: ({ params, loaderData }) => {
    if (!loaderData) return {};

    return buildProductLandingHead({
      name: 'Intlayer Database',
      path: Website_Database_Path,
      url: Website_Database,
      locale: params.locale ?? defaultLocale,
      ...loaderData,
    });
  },
  component: DatabasePage,
});

function DatabasePage() {
  return (
    <PageLayout mainClassName="relative mx-auto max-w-[1300px] border-neutral xl:border-x">
      <DatabaseLandingPage />
    </PageLayout>
  );
}
