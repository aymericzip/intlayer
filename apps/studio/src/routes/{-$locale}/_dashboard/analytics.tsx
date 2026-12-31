import { useSession } from '@intlayer/design-system/api';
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
import { useIntlayer } from 'react-intlayer';
import { AnalyticsDangerZone } from '#components/Dashboard/AnalyticsDangerZone/AnalyticsDangerZone';
import { DashboardContentLayout } from '#components/Dashboard/DashboardContentLayout';
import { DashboardAudience } from '#components/Dashboard/DashboardOverview/DashboardAudience';
import { Funnels } from '#components/Dashboard/Funnels/Funnels.tsx';
import {
  type AnalyticsSectionId,
  getAnalyticsSections,
  useHashSection,
} from '#components/Dashboard/SettingsSectionLayout';
import { TrackedGoals } from '#components/Dashboard/TrackedGoals/TrackedGoals.tsx';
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

function AnalyticsPage() {
  const { title } = useIntlayer('analytics-dashboard-page');
  const { sections: sectionLabels } = useIntlayer('settings-section-layout');
  const { session } = useSession();
  const sections = getAnalyticsSections(session?.permissions);
  const [sectionId = 'audience'] = useHashSection<AnalyticsSectionId>(
    sections.map(({ id }) => id)
  );
  const labelKey = sections.find(({ id }) => id === sectionId)?.labelKey;

  return (
    <DashboardContentLayout title={title} help="analytics">
      {labelKey && <h2 className="sr-only">{sectionLabels[labelKey]}</h2>}
      <div
        className={cn(
          INSIGHTS_PAGE_CLASS_NAME,
          'shrink-0 grow px-4 pt-4 pb-10 md:px-10',
          // Its search bar starts where the one of the other lists does
          sectionId === 'funnels' && 'max-w-none',
          sectionId === 'danger-zone' && 'pt-10'
        )}
      >
        {sectionId === 'audience' && <DashboardAudience />}
        {sectionId === 'signals' && <TrackedGoals />}
        {sectionId === 'funnels' && <Funnels />}
        {sectionId === 'danger-zone' && <AnalyticsDangerZone />}
      </div>
    </DashboardContentLayout>
  );
}
