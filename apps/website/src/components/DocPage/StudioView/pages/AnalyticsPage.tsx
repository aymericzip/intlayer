import { AnimatedNumber } from '@intlayer/design-system/animated-number';
import { FileText, Globe, MapPin } from '@intlayer/design-system/icons';
import {
  InsightsHeader,
  Stat,
  StatStrip,
} from '@intlayer/design-system/studio';
import { ChoiceTabs } from '@intlayer/design-system/tab-selector';
import { getCountryName } from '@intlayer/design-system/world-map-utils';
import { getLocaleName } from 'intlayer';
import { type FC, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { BoardRanking } from '~/components/AnalyticsLandingPage/BoardRanking';
import {
  type BoardDimension,
  type BoardFilters,
  getAudienceBoard,
  toggleFilter,
} from '~/components/AnalyticsLandingPage/sampleAudience';

/** Rows of each ranking. */
const LISTED_ROW_COUNT = 8;

type Breakdown = 'locales' | 'location' | 'pages';

/** Audience of the sample site: picking a row filters the others. */
export const AnalyticsPage: FC = () => {
  const { analytics: labels } = useIntlayer('studio-guide');
  const { lastDays } = useIntlayer('analytics-audience-board');
  const { locale } = useLocale();
  const [breakdown, setBreakdown] = useState<Breakdown>('locales');
  const [filters, setFilters] = useState<BoardFilters>({});
  const board = getAudienceBoard(filters);
  const busiestDay = Math.max(1, ...board.days);

  /** Visitors of the last days, following the page views of these days. */
  const getRecentVisitors = (dayCount: number) => {
    const recentViews = board.days
      .slice(-dayCount)
      .reduce((total, views) => total + views, 0);

    return Math.round(
      (board.visitors * recentViews) / Math.max(1, board.views)
    );
  };

  const select = <Dimension extends BoardDimension>(
    dimension: Dimension,
    value: BoardFilters[Dimension]
  ) => setFilters((current) => toggleFilter(current, dimension, value));

  return (
    <div className="flex w-full min-w-0 flex-col gap-8">
      <InsightsHeader title={labels.title} description={labels.subtitle} />
      <StatStrip>
        <Stat
          label={labels.activeUsers}
          value={<AnimatedNumber value={board.visitors} />}
          hint={lastDays}
        />
        <Stat
          label={labels.today}
          value={<AnimatedNumber value={getRecentVisitors(1)} />}
        />
        <Stat
          label={labels.lastWeek}
          value={<AnimatedNumber value={getRecentVisitors(7)} />}
        />
        <Stat
          label={labels.views}
          value={<AnimatedNumber value={board.views} />}
        />
      </StatStrip>
      <div className="grid grid-cols-1 gap-x-10 gap-y-8 md:grid-cols-[3fr_2fr]">
        <div className="flex min-h-60 flex-col gap-4">
          <h3 className="text-base font-medium text-text">
            {labels.evolution}
          </h3>
          <div
            aria-hidden
            className="flex min-h-0 flex-1 items-end gap-1 border-b border-neutral/20"
          >
            {board.days.map((views, dayIndex) => (
              <span
                // oxlint-disable-next-line react/no-array-index-key -- one bar per day, in a fixed order
                key={dayIndex}
                className="flex-1 rounded-t-xs bg-text/60 transition-[height] duration-500 motion-reduce:transition-none"
                style={{ height: `${(views / busiestDay) * 100}%` }}
              />
            ))}
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <ChoiceTabs
            label={labels.breakdown.value}
            choices={[
              {
                value: 'locales',
                label: (
                  <>
                    <Globe className="size-3.5" />
                    {labels.locales}
                  </>
                ),
              },
              {
                value: 'location',
                label: (
                  <>
                    <MapPin className="size-3.5" />
                    {labels.location}
                  </>
                ),
              },
              {
                value: 'pages',
                label: (
                  <>
                    <FileText className="size-3.5" />
                    {labels.pages}
                  </>
                ),
              },
            ]}
            selected={breakdown}
            onSelect={setBreakdown}
            isFullWidth
          />
          {breakdown === 'locales' && (
            <BoardRanking
              rows={board.locales}
              selectedKey={filters.locale}
              onSelect={(siteLocale) => select('locale', siteLocale)}
              getLabel={(siteLocale) => getLocaleName(siteLocale, locale)}
            />
          )}
          {breakdown === 'location' && (
            <BoardRanking
              rows={board.countries.slice(0, LISTED_ROW_COUNT)}
              selectedKey={filters.country}
              onSelect={(country) => select('country', country)}
              getLabel={(country) => getCountryName(country, locale)}
            />
          )}
          {breakdown === 'pages' && (
            <BoardRanking
              rows={board.pages.slice(0, LISTED_ROW_COUNT)}
              selectedKey={filters.page}
              onSelect={(page) => select('page', page)}
              getLabel={(page) => (
                <bdi dir="ltr" className="font-mono">
                  {page}
                </bdi>
              )}
            />
          )}
        </div>
      </div>
    </div>
  );
};
