import { AnimatedNumber } from '@intlayer/design-system/animated-number';
import { Button } from '@intlayer/design-system/button';
import { X } from '@intlayer/design-system/icons';
import { cn } from '@intlayer/design-system/utils';
import { getCountryName } from '@intlayer/design-system/world-map-utils';
import { getLocaleName } from 'intlayer';
import {
  type FC,
  type PropsWithChildren,
  type ReactNode,
  useState,
} from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { useNumber } from 'react-intlayer/format';
import { Reveal } from '~/components/ProductLanding/motion';
import { BoardMap } from './BoardMap';
import { BoardRanking } from './BoardRanking';
import {
  type BoardDimension,
  type BoardFilters,
  getAudienceBoard,
  toggleFilter,
} from './sampleAudience';

/** Countries listed before the others are added together. */
const LISTED_COUNTRY_COUNT = 6;

const FILTER_DIMENSIONS = [
  'country',
  'locale',
  'page',
] as const satisfies readonly BoardDimension[];

type BoardTileProps = PropsWithChildren<{
  title?: ReactNode;
  aside?: ReactNode;
  className?: string;
}>;

const BoardTile: FC<BoardTileProps> = ({
  title,
  aside,
  className,
  children,
}) => (
  <div
    className={cn(
      'flex min-w-0 flex-col gap-4 rounded-3xl border border-text/10 bg-card p-5 md:p-7',
      className
    )}
  >
    {title && (
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-base font-medium text-foreground">{title}</h3>
        {aside && (
          <span className="text-sm text-muted-foreground">{aside}</span>
        )}
      </div>
    )}
    {children}
  </div>
);

/** Board of sample reports: picking a value filters all of them. */
export const AudienceBoard: FC = () => {
  const content = useIntlayer('analytics-audience-board');
  const { locale } = useLocale();
  const formatNumber = useNumber();
  const [filters, setFilters] = useState<BoardFilters>({});
  const board = getAudienceBoard(filters);
  const activeDimensions = FILTER_DIMENSIONS.filter(
    (dimension) => filters[dimension] !== undefined
  );

  const select = <Dimension extends BoardDimension>(
    dimension: Dimension,
    value: BoardFilters[Dimension]
  ) => setFilters((current) => toggleFilter(current, dimension, value));

  const getFilterLabel = (dimension: BoardDimension): string => {
    if (dimension === 'country') {
      return getCountryName(filters.country ?? '', locale);
    }
    return dimension === 'locale' && filters.locale
      ? getLocaleName(filters.locale, locale)
      : (filters.page ?? '');
  };

  // A country picked on the map joins the list when it is not in it
  const listedCountries = board.countries.filter(
    ({ key }, index) => index < LISTED_COUNTRY_COUNT || key === filters.country
  );
  const otherVisitors = board.countries
    .filter((row) => !listedCountries.includes(row))
    .reduce((total, { value }) => total + value, 0);
  const busiestDay = Math.max(1, ...board.days);
  const isEmpty = board.visitors === 0;

  return (
    <section className="px-4 py-16 sm:px-6 md:px-8 md:py-32">
      <Reveal>
        <h2 className="mx-auto max-w-4xl text-center text-3xl leading-[1.05] font-medium text-balance [word-break:auto-phrase] text-foreground md:text-6xl">
          {content.title}
        </h2>
      </Reveal>

      <div
        className={cn(
          activeDimensions.length > 0 && 'sticky top-16 z-20',
          'mx-auto mt-10 mb-4 flex min-h-12 max-w-430 flex-wrap items-center justify-center gap-2 md:mt-14'
        )}
      >
        <div
          aria-live="polite"
          className={cn(
            'flex flex-wrap items-center justify-center gap-2 rounded-3xl border bg-background px-4 py-1.5 text-sm',
            activeDimensions.length > 0
              ? 'border-text/15'
              : 'border-transparent'
          )}
        >
          {activeDimensions.length === 0 ? (
            <span className="py-1 text-base text-muted-foreground">
              {content.hint}
            </span>
          ) : (
            <>
              <span className="text-muted-foreground max-sm:sr-only">
                {content.filteredBy}
              </span>
              {activeDimensions.map((dimension) => (
                <Button
                  key={dimension}
                  type="button"
                  variant="outline"
                  color="text"
                  size="sm"
                  roundedSize="full"
                  IconRight={X}
                  label={`${content.removeFilter.value}: ${getFilterLabel(dimension)}`}
                  onClick={() => select(dimension, filters[dimension])}
                >
                  {getFilterLabel(dimension)}
                </Button>
              ))}
              {activeDimensions.length > 1 && (
                <Button
                  type="button"
                  variant="hoverable"
                  color="text"
                  size="sm"
                  roundedSize="full"
                  label={content.clearAll.value}
                  onClick={() => setFilters({})}
                >
                  {content.clearAll}
                </Button>
              )}
            </>
          )}
        </div>
      </div>

      <div className="grid gap-3 md:gap-4 lg:grid-cols-12">
        <BoardTile className="justify-center lg:col-span-8 lg:row-span-2">
          <BoardMap
            countries={board.countries}
            selectedCountry={filters.country}
            onSelect={(country) => select('country', country)}
          />
        </BoardTile>

        <BoardTile
          title={content.visitors}
          aside={content.lastDays}
          className="justify-between lg:col-span-4"
        >
          <span className="text-6xl leading-none font-medium text-foreground md:text-8xl">
            <AnimatedNumber value={board.visitors} />
          </span>
          <span className="text-base text-muted-foreground">
            {isEmpty ? (
              content.empty
            ) : (
              <>
                {formatNumber(board.views)}{' '}
                {content.views.value.toLocaleLowerCase(locale)}
              </>
            )}
          </span>
        </BoardTile>

        <BoardTile
          title={content.languages}
          aside={content.visitors}
          className="lg:col-span-4"
        >
          <BoardRanking
            rows={board.locales}
            selectedKey={filters.locale}
            onSelect={(siteLocale) => select('locale', siteLocale)}
            getLabel={(siteLocale) => getLocaleName(siteLocale, locale)}
          />
        </BoardTile>

        <BoardTile
          title={content.countries}
          aside={content.visitors}
          className="lg:col-span-3 lg:row-span-2"
        >
          <BoardRanking
            rows={listedCountries}
            selectedKey={filters.country}
            onSelect={(country) => select('country', country)}
            getLabel={(country) => getCountryName(country, locale)}
            remainder={{ label: content.otherCountries, value: otherVisitors }}
          />
        </BoardTile>

        <BoardTile
          title={content.pages}
          aside={content.views}
          className="lg:col-span-4 lg:row-span-2"
        >
          <BoardRanking
            rows={board.pages}
            selectedKey={filters.page}
            onSelect={(page) => select('page', page)}
            getLabel={(page) => (
              <span className="font-mono" dir="ltr">
                {page}
              </span>
            )}
          />
        </BoardTile>

        <BoardTile
          title={content.viewsPerDay}
          // The opening chart of the page already shows them
          className="max-md:hidden lg:col-span-5"
        >
          <div
            dir="ltr"
            aria-hidden="true"
            className="flex h-28 items-end gap-0.5"
          >
            {board.days.map((views, index) => (
              <span
                // oxlint-disable-next-line react/no-array-index-key -- days are positional
                key={index}
                title={formatNumber(views)}
                className="flex-1 rounded-t-sm bg-text/70 transition-[height] duration-500 ease-out hover:bg-text motion-reduce:transition-none"
                style={{ height: `${(views / busiestDay) * 100}%` }}
              />
            ))}
          </div>
        </BoardTile>

        <BoardTile title={content.goals} className="lg:col-span-5">
          <dl className="grid grid-cols-3 gap-4">
            {board.goals.map(({ key, value }) => (
              <div key={key} className="flex min-w-0 flex-col-reverse gap-1">
                <dt
                  className="truncate font-mono text-xs text-muted-foreground"
                  dir="ltr"
                >
                  {key}
                </dt>
                <dd className="text-2xl font-medium text-foreground md:text-4xl">
                  <AnimatedNumber value={value} />
                </dd>
              </div>
            ))}
          </dl>
        </BoardTile>
      </div>

      <p className="mx-auto mt-8 max-w-3xl text-center text-sm leading-relaxed text-balance text-muted-foreground">
        {content.note}
      </p>
    </section>
  );
};
