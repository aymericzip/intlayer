import { Button } from '@intlayer/design-system/button';
import { CodeBlock } from '@intlayer/design-system/ide';
import { Input } from '@intlayer/design-system/input';
import { ChoiceTabs } from '@intlayer/design-system/tab-selector';
import { cn } from '@intlayer/design-system/utils';
import { type FC, type ReactNode, useId, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { Reveal } from '~/components/ProductLanding/motion';
import { BLOG_POSTS, SAMPLE_LOCALES } from './blogPosts';
import {
  buildQueryCode,
  type PostQuery,
  type PostSort,
  runPostQuery,
} from './postQuery';
import { SegmentedChoice } from './SegmentedChoice';

type OrderKey = 'newest' | 'oldest' | 'title';

const ORDERS: Record<OrderKey, PostSort> = {
  newest: { field: 'publishedAt', direction: 'desc' },
  oldest: { field: 'publishedAt', direction: 'asc' },
  title: { field: 'title', direction: 'asc' },
};

const ORDER_KEYS = Object.keys(ORDERS) as OrderKey[];

/** Days the posts can be filtered from. */
const SINCE_DAYS = ['2026-10-01', '2026-12-01'] as const;

const LIMITS = [2, 3, 6] as const;

const ANY_DATE = 'any';

type QueryControlProps = {
  label: ReactNode;
  /** Shares its row with the next control on small screens. */
  isHalf?: boolean;
  children: ReactNode;
};

/** Control of the query, with its name above. */
const QueryControl: FC<QueryControlProps> = ({
  label,
  isHalf = false,
  children,
}) => (
  <div
    className={cn(
      'flex flex-col gap-2.5 border-b border-text/15 px-4 py-4 md:px-6',
      !isHalf && '@max-5xl:col-span-2'
    )}
  >
    <span aria-hidden className="text-xs text-muted-foreground">
      {label}
    </span>
    {children}
  </div>
);

/**
 * Query written with controls: they change the code and the rows it returns.
 * Laid out on the width of its container, narrow in an article.
 */
export const QueryBuilderPanel: FC = () => {
  const { query: content } = useIntlayer('database-page');
  const { locale: pageLocale } = useLocale();
  const titleFilterId = useId();
  const [orderKey, setOrderKey] = useState<OrderKey>('newest');
  const [filters, setFilters] = useState<Omit<PostQuery, 'sort'>>({
    titleContains: '',
    publishedSince: '2026-10-01',
    locale: 'fr',
    limit: 3,
  });
  const [offset, setOffset] = useState(0);

  const query: PostQuery = { ...filters, sort: ORDERS[orderKey] };
  const { items, nextOffset } = runPostQuery(BLOG_POSTS, query, offset);
  const dateFormat = new Intl.DateTimeFormat(pageLocale, {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
  const formatDay = (day: string) => dateFormat.format(new Date(day));

  const changeFilters = (changes: Partial<typeof filters>) => {
    setFilters((current) => ({ ...current, ...changes }));
    setOffset(0);
  };

  return (
    <div className="@container">
      <div className="grid grid-cols-1 border-t border-text/15 @5xl:grid-cols-12">
        <div className="grid grid-cols-2 content-start border-text/15 @5xl:col-span-4 @5xl:grid-cols-1 @5xl:border-e @5xl:[&>:last-child]:border-b-0">
          <QueryControl
            label={<label htmlFor={titleFilterId}>{content.titleFilter}</label>}
          >
            <Input
              id={titleFilterId}
              type="search"
              aria-label={content.titleFilter.value}
              value={filters.titleContains}
              maxLength={24}
              placeholder={content.titlePlaceholder.value}
              onChange={({ target }) =>
                changeFilters({ titleContains: target.value })
              }
            />
          </QueryControl>
          <QueryControl label={content.language} isHalf>
            <ChoiceTabs
              label={content.language.value}
              selected={filters.locale}
              onSelect={(locale) => changeFilters({ locale })}
              choices={SAMPLE_LOCALES.map((locale) => ({
                value: locale,
                label: <span className="font-mono text-sm">{locale}</span>,
              }))}
            />
          </QueryControl>
          <QueryControl label={content.limit} isHalf>
            <SegmentedChoice<number>
              label={content.limit.value}
              value={filters.limit}
              onChange={(limit) => changeFilters({ limit })}
              choices={LIMITS.map((limit) => ({
                value: limit,
                content: limit,
              }))}
            />
          </QueryControl>
          <QueryControl label={content.dateFilter}>
            <SegmentedChoice<string>
              label={content.dateFilter.value}
              value={filters.publishedSince ?? ANY_DATE}
              onChange={(day) =>
                changeFilters({ publishedSince: day === ANY_DATE ? null : day })
              }
              choices={[
                { value: ANY_DATE, content: content.anyDate },
                ...SINCE_DAYS.map((day) => ({
                  value: day,
                  content: formatDay(day),
                })),
              ]}
            />
          </QueryControl>
          <QueryControl label={content.order}>
            <SegmentedChoice
              label={content.order.value}
              value={orderKey}
              onChange={(nextOrderKey) => {
                setOrderKey(nextOrderKey);
                setOffset(0);
              }}
              choices={ORDER_KEYS.map((key) => ({
                value: key,
                content: content.orders[key],
              }))}
            />
          </QueryControl>
        </div>

        <div className="flex min-w-0 flex-col @5xl:col-span-8">
          {/* Tall enough for the longest query, so that the rows stay in place */}
          <div
            dir="ltr"
            className="min-h-60 border-b border-text/15 px-4 py-4 md:min-h-72 md:px-6"
          >
            <CodeBlock
              lang="typescript"
              className="text-xs md:text-sm [&_code]:leading-5 md:[&_code]:leading-6"
            >
              {buildQueryCode(query, offset > 0)}
            </CodeBlock>
          </div>
          <ul
            aria-label={content.resultsLabel.value}
            aria-live="polite"
            className="min-h-42 flex-1 divide-y divide-text/15"
          >
            {items.map(({ slug, title, publishedAt }) => (
              <li
                key={slug}
                className="animate-in fade-in grid h-14 grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 duration-300 motion-reduce:animate-none sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_auto] md:px-6"
              >
                <span
                  lang={filters.locale}
                  className="truncate font-medium text-foreground"
                >
                  {title[filters.locale]}
                </span>
                <span className="hidden truncate font-mono text-xs text-muted-foreground sm:block">
                  {slug}
                </span>
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  {publishedAt}
                </span>
              </li>
            ))}
            {items.length === 0 && (
              <li className="flex h-14 items-center px-4 text-muted-foreground md:px-6">
                {content.empty}
              </li>
            )}
          </ul>
          <div className="flex h-14 items-center justify-between gap-4 border-t border-text/15 px-4 md:px-6">
            <code dir="ltr" className="font-mono text-xs text-muted-foreground">
              {nextOffset === null ? 'cursor: null' : "cursor: 'eyJwIjoi…'"}
            </code>
            {(nextOffset !== null || offset > 0) && (
              <Button
                label={
                  (nextOffset === null ? content.firstPage : content.nextPage)
                    .value
                }
                variant="outline"
                color="text"
                size="sm"
                onClick={() => setOffset(nextOffset ?? 0)}
              >
                {nextOffset === null ? content.firstPage : content.nextPage}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/** Section of the landing page about queries. */
export const QueryBuilder: FC = () => {
  const { query: content } = useIntlayer('database-page');

  return (
    <section className="border-b border-neutral pt-20 md:pt-32">
      <Reveal className="mb-10 px-4 sm:px-6 md:mb-14 md:px-12">
        <h2 className="max-w-3xl text-4xl leading-tight font-medium text-balance [word-break:auto-phrase] text-foreground md:text-6xl">
          {content.title}
        </h2>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted-foreground">
          {content.description}
        </p>
      </Reveal>
      <QueryBuilderPanel />
    </section>
  );
};
