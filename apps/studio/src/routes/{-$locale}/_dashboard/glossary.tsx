import { useGetGlossary } from '@intlayer/design-system/api';
import { App_Dashboard_Glossary_Path } from '@intlayer/design-system/routes';
import { createFileRoute } from '@tanstack/react-router';
import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  localeMap,
} from 'intlayer';
import { useIntlayer } from 'react-intlayer';
import { DashboardContentLayout } from '#components/Dashboard/DashboardContentLayout';
import { DataListSkeleton } from '#components/Dashboard/DictionaryListDashboard/DataTableSkeleton';
import { GlossaryTermList } from '#components/Glossary/GlossaryTermList';
import { PageError } from '#components/PageStates/PageStates';

export const Route = createFileRoute('/{-$locale}/_dashboard/glossary')({
  staticData: { accessRule: 'project-required' },
  component: GlossaryPage,
  loader: async ({ params }) => {
    const { locale } = params;

    return { content: await getIntlayer('glossary-dashboard-page', locale) };
  },
  staleTime: Infinity,
  head: ({ params, loaderData }) => {
    if (!loaderData) return {};

    const { locale } = params;
    const { content } = loaderData;

    return {
      links: [
        {
          rel: 'canonical',
          href: getLocalizedUrl(App_Dashboard_Glossary_Path, locale),
        },
        ...localeMap(({ locale: mapLocale }) => ({
          rel: 'alternate',
          hrefLang: mapLocale,
          href: getLocalizedUrl(App_Dashboard_Glossary_Path, mapLocale),
        })),
        {
          rel: 'alternate',
          hrefLang: 'x-default',
          href: getLocalizedUrl(App_Dashboard_Glossary_Path, defaultLocale),
        },
      ],
      meta: [
        { title: content.metadata.title },
        { name: 'description', content: content.metadata.description },
      ],
    };
  },
});

/** Columns shown while the terms load. */
const GLOSSARY_COLUMN_IDS = ['term', 'translations', 'source', 'actions'];

function GlossaryPage() {
  const { title } = useIntlayer('glossary-dashboard-page');
  const glossaryQuery = useGetGlossary();

  const renderGlossary = () => {
    if (glossaryQuery.isPending)
      return <DataListSkeleton columnIds={GLOSSARY_COLUMN_IDS} />;

    if (glossaryQuery.isError) {
      return (
        <div className="flex flex-1 flex-col px-4 md:px-10">
          <PageError onRetry={() => glossaryQuery.refetch()} />
        </div>
      );
    }

    return <GlossaryTermList terms={glossaryQuery.data?.data ?? []} />;
  };

  return (
    <DashboardContentLayout title={title}>
      <div className="flex w-full flex-1 flex-col py-6 md:py-10">
        {renderGlossary()}
      </div>
    </DashboardContentLayout>
  );
}
