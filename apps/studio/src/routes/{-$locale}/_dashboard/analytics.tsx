import type { VisitorFilter } from '@intlayer/backend-contract/analytics';
import { Filter, Target, Users } from '@intlayer/design-system/icons';
import {
  App_Dashboard,
  App_Dashboard_Analytics,
  App_Dashboard_Analytics_Path,
  Website_Domain,
} from '@intlayer/design-system/routes';
import { buildBreadcrumbsJsonLd } from '@intlayer/design-system/structured-data';
import { INSIGHTS_PAGE_CLASS_NAME } from '@intlayer/design-system/studio';
import { cn } from '@intlayer/design-system/utils';
import {
  createFileRoute,
  type ErrorComponentProps,
} from '@tanstack/react-router';
import {
  defaultLocale,
  getIntlayer,
  getLocalizedUrl,
  localeMap,
} from 'intlayer';
import { useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { DashboardContentLayout } from '#components/Dashboard/DashboardContentLayout';
import { DashboardAudience } from '#components/Dashboard/DashboardOverview/DashboardAudience';
import {
  type DashboardTab,
  DashboardTabs,
} from '#components/Dashboard/DashboardTabs';
import { Funnels } from '#components/Dashboard/Funnels/Funnels.tsx';
import { useHashSection } from '#components/Dashboard/SettingsSectionLayout';
import { TrackedGoals } from '#components/Dashboard/TrackedGoals/TrackedGoals.tsx';
import { VisitorFilterMenu } from '#components/Dashboard/VisitorFilter/VisitorFilterMenu.tsx';
import { ErrorComponent } from '#components/ErrorComponent';

const AnalyticsError = (props: ErrorComponentProps) => {
  const { unavailable } = useIntlayer('analytics-dashboard-page');
  return <ErrorComponent {...props} title={unavailable} />;
};

export const Route = createFileRoute('/{-$locale}/_dashboard/analytics')({
  staticData: { accessRule: 'project-required' },
  component: AnalyticsPage,
  errorComponent: AnalyticsError,
  loader: async ({ params }) => {
    const { locale } = params;

    return {
      content: await getIntlayer('analytics-dashboard-page', locale),
    };
  },
  staleTime: Infinity,
  head: ({ params, loaderData }) => {
    if (!loaderData) return {};

    const { locale } = params;
    const path = App_Dashboard_Analytics;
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
        { name: 'description', content: content.metadata.description },
        { name: 'keywords', content: content.metadata.keywords.join(', ') },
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
                  name: 'Analytics',
                  url: getLocalizedUrl(App_Dashboard_Analytics_Path, locale),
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

type AnalyticsSection = 'audience' | 'signals' | 'funnels';

const ANALYTICS_SECTIONS: AnalyticsSection[] = [
  'audience',
  'signals',
  'funnels',
];

function AnalyticsPage() {
  const { title, audienceTab } = useIntlayer('analytics-dashboard-page');
  const { title: signalsTab } = useIntlayer('tracked-goals');
  const { title: funnelsTab } = useIntlayer('analytics-funnels');
  const [section = 'audience', setSection] = useHashSection(ANALYTICS_SECTIONS);
  const [visitors, setVisitors] = useState<VisitorFilter | undefined>();

  const tabs: DashboardTab<AnalyticsSection>[] = [
    { value: 'audience', label: audienceTab, icon: Users },
    { value: 'signals', label: signalsTab, icon: Target },
    { value: 'funnels', label: funnelsTab, icon: Filter },
  ];

  return (
    <DashboardContentLayout title={title}>
      <DashboardTabs tabs={tabs} selected={section} onSelect={setSection} />
      <div
        className={cn(
          INSIGHTS_PAGE_CLASS_NAME,
          'shrink-0 grow px-4 pt-4 pb-10 sm:px-10'
        )}
      >
        <div className="flex justify-end">
          <VisitorFilterMenu filter={visitors} onFilterChange={setVisitors} />
        </div>
        {section === 'audience' && <DashboardAudience visitors={visitors} />}
        {section === 'signals' && <TrackedGoals visitors={visitors} />}
        {section === 'funnels' && <Funnels visitors={visitors} />}
      </div>
    </DashboardContentLayout>
  );
}
