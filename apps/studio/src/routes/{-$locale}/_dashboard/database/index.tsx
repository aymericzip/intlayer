import { useGetDatabaseTables } from '@intlayer/design-system/api';
import { App_Dashboard_Database_Path } from '@intlayer/design-system/routes';
import { createFileRoute } from '@tanstack/react-router';
import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  localeMap,
} from 'intlayer';
import { useIntlayer } from 'react-intlayer';
import { DatabaseLayout } from '#components/Database/DatabaseLayout';
import { TableListSkeleton } from '#components/Database/DatabaseSkeletons';
import { EmptyTables } from '#components/Database/TableList/EmptyTables';
import { TableList } from '#components/Database/TableList/TableList';
import { PageError } from '#components/PageStates/PageStates';

export const Route = createFileRoute('/{-$locale}/_dashboard/database/')({
  component: DatabaseTablesPage,
  // Strings only: the dictionary holds functions (`insert()`), which the SSR
  // payload cannot serialize
  loader: async ({ params }) => {
    const { metadata } = await getIntlayer(
      'database-tables-page',
      params.locale
    );

    return {
      metadata: { title: metadata.title, description: metadata.description },
    };
  },
  staleTime: Infinity,
  head: ({ params, loaderData }) => {
    if (!loaderData) return {};

    const { locale } = params;
    const { metadata } = loaderData;

    return {
      links: [
        {
          rel: 'canonical',
          href: getLocalizedUrl(App_Dashboard_Database_Path, locale),
        },
        ...localeMap(({ locale: mapLocale }) => ({
          rel: 'alternate',
          hrefLang: mapLocale,
          href: getLocalizedUrl(App_Dashboard_Database_Path, mapLocale),
        })),
        {
          rel: 'alternate',
          hrefLang: 'x-default',
          href: getLocalizedUrl(App_Dashboard_Database_Path, defaultLocale),
        },
      ],
      meta: [
        { title: metadata.title },
        { name: 'description', content: metadata.description },
      ],
    };
  },
});

function DatabaseTablesPage() {
  const { states } = useIntlayer('database-common');
  const tablesQuery = useGetDatabaseTables();
  const tables = tablesQuery.data?.data?.tables ?? [];

  const renderTables = () => {
    if (tablesQuery.isPending) return <TableListSkeleton />;
    if (tablesQuery.isError) {
      return (
        <div className="flex flex-1 flex-col px-10">
          <PageError
            title={states.tablesErrorTitle}
            onRetry={() => tablesQuery.refetch()}
          />
        </div>
      );
    }
    if (tables.length === 0) {
      return (
        <div className="flex flex-1 flex-col px-10">
          <EmptyTables />
        </div>
      );
    }

    return <TableList tables={tables} />;
  };

  return (
    <DatabaseLayout section="tables" layout="list">
      {renderTables()}
    </DatabaseLayout>
  );
}
