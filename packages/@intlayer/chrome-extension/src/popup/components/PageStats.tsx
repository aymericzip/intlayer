import type { SitePageStats } from '@intlayer/backend-contract/siteFeatures';
import type { FunctionComponent } from 'preact';
import { useIntlayer, useLocale } from 'preact-intlayer';
import { useStudioData } from '../../features/useStudioData';
import type { StudioFeatureProps } from './studioFeatureProps';

/** Languages listed, most viewed first. */
const MAX_LISTED_LOCALES = 5;

/** Views of each day, as bars. */
const ViewsChart: FunctionComponent<{
  series: SitePageStats['series'];
  label: string;
}> = ({ series, label }) => {
  const { locale } = useLocale();
  const maxViews = Math.max(1, ...series.map(({ views }) => views));
  const formatDay = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });

  return (
    <div role="img" aria-label={label} className="flex h-12 items-end gap-0.5">
      {series.map(({ day, views }) => (
        <span
          key={day}
          title={`${formatDay.format(new Date(day))}: ${views.toLocaleString(locale)}`}
          className="flex h-full min-w-0 flex-1 items-end"
        >
          <span
            className={
              views > 0
                ? 'w-full rounded-sm bg-text'
                : 'w-full rounded-sm bg-text/20'
            }
            style={{ height: `max(2px, ${(views / maxViews) * 100}%)` }}
          />
        </span>
      ))}
    </div>
  );
};

/** Visits of the inspected page over the last 30 days. */
export const PageStats: FunctionComponent<
  Pick<StudioFeatureProps, 'backendUrl' | 'scope'> & { pageUrl: string }
> = ({ backendUrl, scope, pageUrl }) => {
  const content = useIntlayer('page-stats');
  const { locale } = useLocale();
  const { state } = useStudioData('getSitePageStats', {
    backendUrl,
    scope,
    // The query of the page stays in the browser
    path: new URL(pageUrl).pathname,
  });

  if (state.step === 'failed') {
    return (
      <p role="alert" className="m-0 text-xs text-muted-foreground">
        {content.failed}
      </p>
    );
  }

  if (state.step !== 'ready') {
    return (
      <p role="status" className="m-0 text-xs text-muted-foreground">
        {content.loading}
      </p>
    );
  }

  const {
    path,
    views,
    previousViews,
    visits,
    activeVisits,
    series,
    byLocale,
  }: SitePageStats = state.data;
  const change = previousViews ? (views - previousViews) / previousViews : null;
  const figures = [
    { key: 'views', label: content.views, value: views },
    { key: 'visits', label: content.visits, value: visits },
    { key: 'active', label: content.active, value: activeVisits },
  ];

  return (
    <div className="flex flex-col gap-3 text-xs text-muted-foreground">
      <h4 className="m-0 flex min-w-0 gap-2 text-xs font-medium text-text">
        <span className="shrink-0">{content.title}</span>
        <bdi dir="ltr" className="truncate font-mono font-normal" title={path}>
          {path}
        </bdi>
      </h4>
      <dl className="m-0 grid grid-cols-3 gap-3">
        {figures.map(({ key, label, value }) => (
          <div key={key} className="flex flex-col-reverse justify-end gap-1">
            <dt>{label}</dt>
            <dd className="m-0 text-lg leading-none font-medium text-text tabular-nums">
              {value.toLocaleString(locale)}
            </dd>
          </div>
        ))}
      </dl>
      <ViewsChart series={series} label={content.chart.value} />
      {change !== null && (
        <p className="m-0">
          {content.change({
            percentage: change.toLocaleString(locale, {
              style: 'percent',
              signDisplay: 'exceptZero',
              maximumFractionDigits: 0,
            }),
          })}
        </p>
      )}
      {byLocale.length > 0 && (
        <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0">
          {byLocale
            .slice(0, MAX_LISTED_LOCALES)
            .map(({ locale: pageLocale, views: localeViews }) => (
              <li key={pageLocale} className="flex gap-1.5">
                <bdi dir="ltr" className="text-text">
                  {pageLocale}
                </bdi>
                {localeViews.toLocaleString(locale)}
              </li>
            ))}
        </ul>
      )}
      <p className="m-0">{content.note}</p>
    </div>
  );
};
