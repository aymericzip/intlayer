import { useGetFlags } from '@intlayer/design-system/api';
import {
  App_Dashboard,
  App_Dashboard_Flags_Path,
} from '@intlayer/design-system/routes';
import { createFileRoute } from '@tanstack/react-router';
import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  localeMap,
} from 'intlayer';
import { useIntlayer, useLocale } from 'react-intlayer';
import { AuthenticationBarrier } from '#components/Auth/AuthenticationBarrier/AuthenticationBarrier';
import { DashboardContentLayout } from '#components/Dashboard/DashboardContentLayout';
import { DataListSkeleton } from '#components/Dashboard/DictionaryListDashboard/DataTableSkeleton';
import { EmptyFlags } from '#components/Flags/EmptyFlags';
import { FlagList } from '#components/Flags/FlagList';
import { PageError } from '#components/PageStates/PageStates';

export const Route = createFileRoute('/{-$locale}/_dashboard/flags')({
  component: FlagsPage,
  loader: async ({ params }) => {
    const { locale } = params;

    return { content: await getIntlayer('flags-dashboard-page', locale) };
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
          href: getLocalizedUrl(App_Dashboard_Flags_Path, locale),
        },
        ...localeMap(({ locale: mapLocale }) => ({
          rel: 'alternate',
          hrefLang: mapLocale,
          href: getLocalizedUrl(App_Dashboard_Flags_Path, mapLocale),
        })),
        {
          rel: 'alternate',
          hrefLang: 'x-default',
          href: getLocalizedUrl(App_Dashboard_Flags_Path, defaultLocale),
        },
      ],
      meta: [
        { title: content.metadata.title },
        { name: 'description', content: content.metadata.description },
      ],
    };
  },
});

/** Columns shown while the flags load. */
const FLAG_COLUMN_IDS = [
  'key',
  'type',
  'value',
  'default',
  'rules',
  'drivenContent',
  'lastUpdate',
  'actions',
];

function FlagsPage() {
  const { title } = useIntlayer('flags-dashboard-page');
  const { locale } = useLocale();
  const flagsQuery = useGetFlags();
  const flags = flagsQuery.data?.data ?? [];

  const renderFlags = () => {
    if (flagsQuery.isPending)
      return <DataListSkeleton columnIds={FLAG_COLUMN_IDS} />;

    if (flagsQuery.isError) {
      return (
        <div className="flex flex-1 flex-col px-10">
          <PageError onRetry={() => flagsQuery.refetch()} />
        </div>
      );
    }

    if (flags.length === 0) {
      return (
        <div className="flex flex-1 flex-col px-10">
          <EmptyFlags />
        </div>
      );
    }

    return <FlagList flags={flags} />;
  };

  return (
    <AuthenticationBarrier
      accessRule={['authenticated', 'project-required']}
      locale={locale}
      redirectionRoute={App_Dashboard}
    >
      <DashboardContentLayout title={title}>
        <div className="flex w-full flex-1 flex-col py-6 md:py-10">
          {renderFlags()}
        </div>
      </DashboardContentLayout>
    </AuthenticationBarrier>
  );
}
