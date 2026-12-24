import { getCountryName } from '@intlayer/design-system/world-map-utils';
import { getLocaleName } from 'intlayer';
import { type FC, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { AnimatedNumber } from '~/components/AnalyticsLandingPage/AnimatedNumber';
import { BoardRanking } from '~/components/AnalyticsLandingPage/BoardRanking';
import {
  type BoardDimension,
  type BoardFilters,
  getAudienceBoard,
  toggleFilter,
} from '~/components/AnalyticsLandingPage/sampleAudience';
import { GuideCard } from '../GuideCard';

/** Rows of each ranking. */
const LISTED_ROW_COUNT = 5;

/** Audience of the sample site: picking a row filters the others. */
export const AnalyticsPage: FC = () => {
  const labels = useIntlayer('analytics-audience-board');
  const { locale } = useLocale();
  const [filters, setFilters] = useState<BoardFilters>({});
  const board = getAudienceBoard(filters);
  const busiestDay = Math.max(1, ...board.days);

  const select = <Dimension extends BoardDimension>(
    dimension: Dimension,
    value: BoardFilters[Dimension]
  ) => setFilters((current) => toggleFilter(current, dimension, value));

  return (
    <>
      <GuideCard
        title={
          <span className="flex items-baseline gap-2">
            <span className="text-2xl tabular-nums">
              <AnimatedNumber value={board.visitors} />
            </span>
            <span className="text-xs font-normal text-muted-foreground">
              {labels.visitors}
            </span>
          </span>
        }
        aside={
          <span className="text-xs text-muted-foreground">
            {labels.lastDays}
          </span>
        }
      >
        <div aria-hidden className="flex h-20 items-end gap-1">
          {board.days.map((views, dayIndex) => (
            <span
              // oxlint-disable-next-line react/no-array-index-key -- one bar per day, in a fixed order
              key={dayIndex}
              className="flex-1 rounded-t-xs bg-text/30 transition-[height] duration-500 motion-reduce:transition-none"
              style={{ height: `${(views / busiestDay) * 100}%` }}
            />
          ))}
        </div>
      </GuideCard>
      <div className="grid gap-3 md:grid-cols-3">
        <GuideCard title={labels.countries}>
          <BoardRanking
            rows={board.countries.slice(0, LISTED_ROW_COUNT)}
            selectedKey={filters.country}
            onSelect={(country) => select('country', country)}
            getLabel={(country) => getCountryName(country, locale)}
          />
        </GuideCard>
        <GuideCard title={labels.pages}>
          <BoardRanking
            rows={board.pages.slice(0, LISTED_ROW_COUNT)}
            selectedKey={filters.page}
            onSelect={(page) => select('page', page)}
            getLabel={(page) => (
              <span className="font-mono" dir="ltr">
                {page}
              </span>
            )}
          />
        </GuideCard>
        <GuideCard title={labels.languages}>
          <BoardRanking
            rows={board.locales}
            selectedKey={filters.locale}
            onSelect={(siteLocale) => select('locale', siteLocale)}
            getLabel={(siteLocale) => getLocaleName(siteLocale, locale)}
          />
        </GuideCard>
      </div>
    </>
  );
};
