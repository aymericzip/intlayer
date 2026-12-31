import { isVisitFilter } from '@intlayer/backend-contract/analytics';
import type {
  AudienceGranularity,
  AudienceRange,
  AudienceSeriesPoint,
  AudienceStats,
} from '@intlayer/backend-contract/analytics';
import { AnimatedNumber } from '@intlayer/design-system/animated-number';
import {
  useGetAnalyticsAudience,
  useGetPageMetadata,
  useSession,
  getSessionApplicationURL,
} from '@intlayer/design-system/api';
import { BreakdownList } from '@intlayer/design-system/breakdown-list';
import { usePersistedStore } from '@intlayer/design-system/hooks';
import {
  ExternalLink,
  FileText,
  Globe,
  MapPin,
} from '@intlayer/design-system/icons';
import { ScrollFade } from '@intlayer/design-system/scroll-fade';
import {
  INSIGHTS_SECTION_CLASS_NAME,
  InsightsHeader,
  Stat,
  StatStrip,
} from '@intlayer/design-system/studio';
import {
  SwitchSelector,
  type SwitchSelectorChoices,
} from '@intlayer/design-system/switch-selector';
import {
  ChoiceTabs,
  type TabChoice,
} from '@intlayer/design-system/tab-selector';
import { cn } from '@intlayer/design-system/utils';
import {
  countryToFlag,
  getCountryName,
  UNKNOWN_COUNTRY_CODE,
  WORLD_MAP_HEIGHT,
  WORLD_MAP_WIDTH,
} from '@intlayer/design-system/world-map';
import { getLocaleName } from 'intlayer';
import {
  type FC,
  lazy,
  type PointerEvent,
  type ReactNode,
  Suspense,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { ListToolbar } from '#components/ListToolbar/ListToolbar';
import { Skeleton } from '#components/Skeleton';
import { AnalyticsEmptyState } from '../AnalyticsEmptyState';
import { StatStripSkeleton } from '../Insights/InsightsSkeleton';
import { AttributeName } from '../VisitorFilter/AttributeName';
import { AttributeValue } from '../VisitorFilter/AttributeValue';
import { useVisitorFilter } from '../VisitorFilter/useVisitorFilter';
import { VisitorFilterMenu } from '../VisitorFilter/VisitorFilterMenu';
import { AnalyticsSetupTest } from './AnalyticsSetupTest';
import { getAvailableAudienceRanges } from './audienceRanges';
import { DeviceBreakdowns } from './DeviceBreakdowns';
import { buildSmoothLinePath } from './smoothLinePath';
import { useAnimatedRatios } from './useAnimatedRatios';
import {
  EMPTY_LIVE_VISITOR_SELECTION,
  getHighlightedMinutes,
  type LiveVisitorSelection,
  selectLiveMinute,
} from './WorldMap/liveVisitorSelection';

/** Installs the package that collects audience data. */
const INSTALL_ANALYTICS_COMMAND = 'npm install @intlayer/analytics';

/** The map ships ~70 KB of country outlines, so it loads in its own chunk. */
const WorldMap = lazy(() =>
  import('@intlayer/design-system/world-map').then((module) => ({
    default: module.WorldMap,
  }))
);

/** Averaged page-to-page user flow (Sankey diagram). */
const PageFlow = lazy(() =>
  import('./PageFlow/PageFlow').then((module) => ({
    default: module.PageFlow,
  }))
);

/** Most visited pages offered as starting points of the user flow. */
const MAX_FLOW_START_OPTIONS = 20;

/** Live map (dots, zoom, visitor journeys) — only loaded in the live view. */
const LiveVisitorMap = lazy(() =>
  import('./WorldMap/LiveVisitorMap').then((module) => ({
    default: module.LiveVisitorMap,
  }))
);

/** Selectable rolling windows for the audience report, shortest first. */
const RANGE_OPTIONS = [
  'live',
  '1h',
  '24h',
  '7d',
  '30d',
  '90d',
  '6mo',
  '1y',
  '3y',
  'all',
] as const satisfies readonly AudienceRange[];

/** Ranges longer than the visits are kept. */
const LONG_RANGES: AudienceRange[] = ['6mo', '1y', '3y', 'all'];

/** How often the `live` view polls for fresh activity. */
const LIVE_REFRESH_INTERVAL_MS = 15_000;

/** Which breakdown tab is active. */
type BreakdownTab = 'locales' | 'location' | 'pages';

const BREAKDOWN_TABS: BreakdownTab[] = ['locales', 'location', 'pages'];

/**
 * Dot marking the realtime view. Pulses only while it shows live data, so a
 * view with nothing to report stays still.
 */
const LiveDot: FC<{ isPulsing?: boolean }> = ({ isPulsing = false }) => (
  <span className="relative flex size-2 shrink-0" aria-hidden>
    {isPulsing && (
      <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-75" />
    )}
    <span className="relative inline-flex size-2 rounded-full bg-success" />
  </span>
);

type EvolutionChartProps = {
  series: AudienceSeriesPoint[];
  /** `area` for trends, `bars` for the per-minute live activity. */
  variant: 'area' | 'bars';
  granularity: AudienceGranularity;
  locale: string;
  /** Noun written after a number of users, in its plural form. */
  getUsersLabel: (count: number) => string;
  maxLabel: string;
  chartLabel: string;
  /** Buckets kept opaque, the others are dimmed; `null` dims none. */
  highlightedBuckets?: Set<string> | null;
  /** Makes non-empty bars clickable. */
  onBucketSelect?: (bucket: string) => void;
  /** Shown over the chart when no visitor is in the series. */
  emptyLabel: ReactNode;
};

/**
 * Formats a series bucket for the axis ends. Sub-day buckets carry a time and
 * read as a clock value; day and week buckets as a date; month buckets as a
 * month and year. Day and wider buckets are UTC days, so they are read in UTC.
 */
const formatBucket = (
  bucket: string | undefined,
  granularity: AudienceGranularity,
  locale: string
): string => {
  if (!bucket) return '';

  const isSubDay = granularity === 'minute' || granularity === 'hour';
  const date = new Date(isSubDay ? `${bucket}:00.000Z` : `${bucket}T00:00:00Z`);

  if (Number.isNaN(date.getTime())) return '';

  if (isSubDay) {
    return date.toLocaleTimeString(locale, {
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  if (granularity === 'month') {
    return date.toLocaleDateString(locale, {
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    });
  }

  return date.toLocaleDateString(locale, {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
};

/**
 * Formats a series bucket in full for the hover cursor: a date (with the time
 * for sub-day buckets), or a month and year for month buckets.
 */
const formatBucketDetail = (
  bucket: string,
  granularity: AudienceGranularity,
  locale: string
): string => {
  const isSubDay = granularity === 'minute' || granularity === 'hour';
  const date = new Date(isSubDay ? `${bucket}:00.000Z` : `${bucket}T00:00:00Z`);

  if (Number.isNaN(date.getTime())) return bucket;

  if (isSubDay) {
    return date.toLocaleString(locale, {
      dateStyle: 'short',
      timeStyle: 'short',
    });
  }

  if (granularity === 'month') {
    return date.toLocaleDateString(locale, {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    });
  }

  return date.toLocaleDateString(locale, {
    dateStyle: 'short',
    timeZone: 'UTC',
  });
};

/** Area fill under the curve: text color fading out toward the baseline. */
const AREA_GRADIENT_STOPS = [
  { offset: '0%', opacity: 0.35 },
  { offset: '40%', opacity: 0.1 },
  { offset: '100%', opacity: 0 },
] as const;

/** Horizontal share of the chart past which the cursor label flips inward. */
const CURSOR_LABEL_EDGE_RATIO = 0.15;

/** Share of a bar slot left empty between two bars. */
const BAR_GAP_RATIO = 0.25;

/** Bar opacity: default, emphasized, dimmed by a selection. */
const BAR_OPACITY = 0.7;
const BAR_HIGHLIGHTED_OPACITY = 0.9;
const BAR_DIMMED_OPACITY = 0.15;

/**
 * Lightweight inline SVG chart of distinct visitors, as an area or as bars.
 * Dependency-free and theme-aware (uses the `text` token via `currentColor`).
 */
const EvolutionChart: FC<EvolutionChartProps> = ({
  series,
  variant,
  granularity,
  locale,
  getUsersLabel,
  maxLabel,
  chartLabel,
  highlightedBuckets = null,
  onBucketSelect,
  emptyLabel,
}) => {
  const width = 600;
  const height = 160;
  const paddingTop = 12;
  const paddingBottom = 18;

  const usableHeight = height - paddingTop - paddingBottom;
  // Unique per instance: two charts must not share one gradient definition
  // (useId's `:`/`«` characters are not valid inside `url(#…)`)
  const areaGradientId = `audience-area-${useId().replace(/[^\w-]/g, '')}`;

  const { targetRatios, maxUsers, peak } = useMemo(() => {
    const values = series.map((point) => point.users);
    const max = Math.max(1, ...values);

    return {
      targetRatios: values.map((value) => value / max),
      maxUsers: max,
      peak: Math.max(...values, 0),
    };
  }, [series]);

  // The area curve morphs from the previous range to the new one
  const displayedRatios = useAnimatedRatios(targetRatios, variant === 'area');

  const { areaPath, linePath, chartPoints } = useMemo(() => {
    const step =
      displayedRatios.length > 1 ? width / (displayedRatios.length - 1) : 0;

    const points = displayedRatios.map((ratio, index): [number, number] => [
      displayedRatios.length > 1 ? index * step : width / 2,
      paddingTop + usableHeight * (1 - ratio),
    ]);
    const line = buildSmoothLinePath(points);
    const area =
      points.length > 0
        ? `${line} L${points[points.length - 1][0]},${height - paddingBottom} L${points[0][0]},${height - paddingBottom} Z`
        : '';

    return { areaPath: area, linePath: line, chartPoints: points };
  }, [displayedRatios, usableHeight]);

  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  /** Snaps the pointer to the nearest series point. */
  const handleCursorMove = (event: PointerEvent<HTMLDivElement>) => {
    if (series.length === 0) return;

    const bounds = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - bounds.left) / Math.max(1, bounds.width);
    const nearestIndex = Math.round(ratio * (series.length - 1));

    setHoveredIndex(Math.min(series.length - 1, Math.max(0, nearestIndex)));
  };

  const hoveredPoint = hoveredIndex === null ? undefined : series[hoveredIndex];
  const hoveredChartPoint =
    hoveredIndex === null ? undefined : chartPoints[hoveredIndex];

  const barSlotWidth = width / Math.max(1, series.length);

  const getBarLabel = (point: AudienceSeriesPoint): string =>
    `${formatBucket(point.bucket, granularity, locale)} · ${point.users} ${getUsersLabel(point.users)}`;

  const getBarOpacity = (bucket: string): number =>
    !highlightedBuckets
      ? BAR_OPACITY
      : highlightedBuckets.has(bucket)
        ? BAR_HIGHLIGHTED_OPACITY
        : BAR_DIMMED_OPACITY;

  const firstBucket = series[0]?.bucket;
  const lastBucket = series[series.length - 1]?.bucket;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-1">
      {/* Top of the scale: there is no vertical axis */}
      <span className="text-xs text-neutral tabular-nums">
        {maxLabel} {peak} {getUsersLabel(peak)}
      </span>
      {/* Absolutely-positioned SVG so the chart fills whatever height the row
          gets from its tallest sibling instead of imposing its own. */}
      <div className="relative min-h-40 flex-1">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="absolute inset-0 h-full w-full text-text"
          preserveAspectRatio="none"
          role="img"
          aria-label={chartLabel}
        >
          <defs>
            {/* Spans the plot area (not the curve's bounding box) so the fade
                is the same whatever the peak. */}
            <linearGradient
              id={areaGradientId}
              gradientUnits="userSpaceOnUse"
              x1="0"
              y1={paddingTop}
              x2="0"
              y2={height - paddingBottom}
            >
              {AREA_GRADIENT_STOPS.map(({ offset, opacity }) => (
                <stop
                  key={offset}
                  offset={offset}
                  // Styles, not `stopColor`/`stopOpacity` props: Redact only
                  // kebab-cases `fill*`/`stroke*`/`clip*` SVG props. A CSS
                  // variable, not `currentColor`, which Chrome never repaints
                  // on a theme change.
                  style={{
                    stopColor: 'var(--color-text)',
                    stopOpacity: opacity,
                  }}
                />
              ))}
            </linearGradient>
          </defs>
          {variant === 'bars' &&
            series.map((point, index) => {
              const barHeight = usableHeight * (point.users / maxUsers);

              return (
                <rect
                  key={point.bucket}
                  x={index * barSlotWidth + (barSlotWidth * BAR_GAP_RATIO) / 2}
                  y={height - paddingBottom - barHeight}
                  width={barSlotWidth * (1 - BAR_GAP_RATIO)}
                  height={barHeight}
                  rx={2}
                  opacity={getBarOpacity(point.bucket)}
                  className="fill-current transition-opacity"
                >
                  <title>{getBarLabel(point)}</title>
                </rect>
              );
            })}
          {variant === 'area' && areaPath && (
            <path d={areaPath} fill={`url(#${areaGradientId})`} />
          )}
          {variant === 'area' && linePath && (
            <path
              d={linePath}
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
              className="[vector-effect:non-scaling-stroke]"
            />
          )}
        </svg>
        {peak === 0 && (
          <p className="absolute inset-0 flex items-center justify-center p-4 text-center text-sm text-neutral">
            {emptyLabel}
          </p>
        )}
        {/* Hover cursor: snaps to the nearest point and shows its exact value */}
        {variant === 'area' && peak > 0 && (
          <div
            className="absolute inset-0 cursor-crosshair"
            dir="ltr"
            onPointerMove={handleCursorMove}
            onPointerLeave={() => setHoveredIndex(null)}
            aria-hidden
          >
            {hoveredPoint && hoveredChartPoint && (
              <CursorMarker
                xRatio={hoveredChartPoint[0] / width}
                yRatio={hoveredChartPoint[1] / height}
                label={`${formatBucketDetail(hoveredPoint.bucket, granularity, locale)} · ${hoveredPoint.users} ${getUsersLabel(hoveredPoint.users)}`}
              />
            )}
          </div>
        )}
        {/* Full-height hit areas over the bars, in the SVG's (LTR) order. */}
        {variant === 'bars' && onBucketSelect && (
          <div className="absolute inset-0 flex" dir="ltr">
            {series.map((point) =>
              point.users > 0 ? (
                <button
                  key={point.bucket}
                  type="button"
                  onClick={() => onBucketSelect(point.bucket)}
                  aria-label={getBarLabel(point)}
                  aria-pressed={highlightedBuckets?.has(point.bucket) ?? false}
                  title={getBarLabel(point)}
                  className="flex-1 cursor-pointer rounded-sm transition-colors hover:bg-neutral/10"
                />
              ) : (
                <span key={point.bucket} className="flex-1" aria-hidden />
              )
            )}
          </div>
        )}
      </div>
      {/* The chart runs left to right in every language, so its dates too */}
      <div className="flex items-center justify-between text-xs text-neutral rtl:flex-row-reverse">
        <span>{formatBucket(firstBucket, granularity, locale)}</span>
        <span>{formatBucket(lastBucket, granularity, locale)}</span>
      </div>
    </div>
  );
};

type CursorMarkerProps = {
  /** Point position as a share of the chart width / height, in `[0, 1]`. */
  xRatio: number;
  yRatio: number;
  label: string;
};

/**
 * Vertical guide, dot and value label of the hovered chart point. Drawn in
 * HTML so the dot stays round despite the stretched SVG.
 */
const CursorMarker: FC<CursorMarkerProps> = ({ xRatio, yRatio, label }) => {
  const labelTranslate =
    xRatio < CURSOR_LABEL_EDGE_RATIO
      ? '0%'
      : xRatio > 1 - CURSOR_LABEL_EDGE_RATIO
        ? '-100%'
        : '-50%';

  return (
    <div className="pointer-events-none absolute inset-0">
      <span
        className="absolute inset-y-0 w-px bg-text/30"
        style={{ left: `${xRatio * 100}%` }}
      />
      <span
        className="absolute size-2.5 -translate-1/2 rounded-full border-2 border-card bg-text"
        style={{ left: `${xRatio * 100}%`, top: `${yRatio * 100}%` }}
      />
      <span
        dir="auto"
        className="absolute rounded-md bg-text px-2 py-1 text-xs font-medium whitespace-nowrap text-text-opposite shadow-sm"
        style={{
          left: `${xRatio * 100}%`,
          top: `${yRatio * 100}%`,
          // Above the dot, or below it when the point is near the top edge
          transform: `translate(${labelTranslate}, ${
            yRatio < CURSOR_LABEL_EDGE_RATIO * 2
              ? '0.75rem'
              : 'calc(-100% - 0.75rem)'
          })`,
        }}
      >
        {label}
      </span>
    </div>
  );
};

/** Placeholder mirroring the report layout during the first load. */
const AudienceSkeleton: FC = () => (
  <div className="flex flex-col gap-10" aria-busy>
    <StatStripSkeleton />
    <div className="@container">
      <div className="grid grid-cols-1 gap-x-12 gap-y-10 @4xl:grid-cols-3">
        <Skeleton className="h-80 @4xl:col-span-2 @4xl:h-96" />
        <Skeleton className="h-80 @4xl:h-96" />
      </div>
    </div>
    <Skeleton
      className="w-full"
      style={{ aspectRatio: `${WORLD_MAP_WIDTH} / ${WORLD_MAP_HEIGHT}` }}
    />
    <Skeleton className="h-60 w-full" />
  </div>
);

type PageBreakdownRowProps = {
  pageUrl: string;
  applicationURL?: string | null;
};

/** Full URL of a tracked page, with its title and description (cached 24h). */
const usePageDetails = ({ pageUrl, applicationURL }: PageBreakdownRowProps) => {
  const fullUrl = useMemo(() => {
    if (pageUrl.startsWith('http://') || pageUrl.startsWith('https://')) {
      return pageUrl;
    }
    if (applicationURL) {
      try {
        return new URL(pageUrl, applicationURL).href;
      } catch {
        const cleanBase = applicationURL.replace(/\/$/, '');
        const cleanPath = pageUrl.startsWith('/') ? pageUrl : `/${pageUrl}`;
        return `${cleanBase}${cleanPath}`;
      }
    }
    return pageUrl;
  }, [pageUrl, applicationURL]);

  const { data } = useGetPageMetadata(fullUrl || pageUrl);

  return {
    fullUrl,
    title: data?.data?.title?.trim(),
    description: data?.data?.description?.trim(),
  };
};

/** Label of a page row: its title, or its path, linked to the page. */
const PageBreakdownLabel: FC<PageBreakdownRowProps> = (props) => {
  const { fullUrl, title } = usePageDetails(props);

  return (
    <div className="flex min-w-0 items-center gap-1.5">
      <FileText className="size-3.5 shrink-0 text-neutral" />
      <a
        href={fullUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="group inline-flex min-w-0 items-center gap-1 font-medium text-text hover:underline"
        title={title ?? fullUrl}
      >
        <span className="truncate" dir="auto">
          {title || props.pageUrl}
        </span>
        <ExternalLink className="size-3 shrink-0 text-neutral opacity-60 transition-opacity group-hover:opacity-100" />
      </a>
    </div>
  );
};

/** Path and description of a page, under its label. */
const PageBreakdownDetails: FC<PageBreakdownRowProps> = (props) => {
  const { title, description } = usePageDetails(props);

  if (!title && !description) return null;

  return (
    <div className="flex min-w-0 flex-col items-start gap-0.5 ps-5 text-xs text-neutral">
      {title && (
        <span
          dir="ltr"
          className="max-w-full truncate font-mono"
          title={props.pageUrl}
        >
          {props.pageUrl}
        </span>
      )}
      {description && (
        <p
          dir="auto"
          className="line-clamp-2 leading-relaxed"
          title={description}
        >
          {description}
        </p>
      )}
    </div>
  );
};

type DashboardAudienceProps = {
  /**
   * Section of the dashboard home: with a heading, without filters, and nothing
   * (no skeleton, no install hint) for a project that never collected analytics.
   */
  isOverview?: boolean;
};

/**
 * Audience analytics section: distinct visitors (today / 7d / range), page
 * views, a visitor-evolution graph, Locales / Location / Pages breakdown tabs,
 * and a world map of visitors. The `live` range polls every 15s and shows
 * sessions active in the last 30 minutes, per minute.
 * Backed by `@intlayer/analytics` ingestion; renders an install hint until
 * data is collected, or nothing with `isOverview`.
 */
export const DashboardAudience: FC<DashboardAudienceProps> = ({
  isOverview = false,
}) => {
  const content = useIntlayer('dashboard-audience');
  const filterContent = useIntlayer('visitor-filter');
  const { locale } = useLocale();
  const { session } = useSession();
  const applicationURL = getSessionApplicationURL(session) ?? null;
  const [sharedVisitors, setVisitors] = useVisitorFilter();
  // The overview has no filter button to tell or change them
  const visitors = isOverview ? undefined : sharedVisitors;
  const [selectedRange, setRange] = useState<AudienceRange>('30d');
  // Visits are kept 91 days: the longer ranges cannot be filtered
  const rangeOptions = isVisitFilter(visitors)
    ? RANGE_OPTIONS.filter((option) => !LONG_RANGES.includes(option))
    : RANGE_OPTIONS;
  const range = rangeOptions.some((option) => option === selectedRange)
    ? selectedRange
    : '90d';
  const [storedTab, setTab] = usePersistedStore<BreakdownTab>(
    'intlayer:analytics:audience-breakdown',
    'locales'
  );
  // An old stored value must not leave the breakdown empty
  const tab = BREAKDOWN_TABS.includes(storedTab) ? storedTab : 'locales';
  const [liveSelection, setLiveSelection] = useState<LiveVisitorSelection>(
    EMPTY_LIVE_VISITOR_SELECTION
  );
  const mapContainerRef = useRef<HTMLDivElement>(null);

  const isLive = range === 'live';
  const { data, isLoading, isPlaceholderData, dataUpdatedAt } =
    useGetAnalyticsAudience(
      range,
      { refetchInterval: isLive ? LIVE_REFRESH_INTERVAL_MS : false },
      visitors
    );
  const audience = data?.data as AudienceStats | undefined;
  const liveVisitors = audience?.liveVisitors ?? [];

  const handleRangeChange = (nextRange: AudienceRange) => {
    setRange(nextRange);
    setLiveSelection(EMPTY_LIVE_VISITOR_SELECTION);
  };

  /** A clicked activity bar lists who was active then, next to the map. */
  const handleMinuteSelect = (minute: string) => {
    setLiveSelection((selection) =>
      selectLiveMinute(selection, liveVisitors, minute)
    );
    mapContainerRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
    });
  };

  const getUsersLabel = (count: number): string =>
    content.usersUnit(count).value;
  const getViewsLabel = (count: number): string =>
    content.viewsUnit(count).value;

  const rangeLabels: Record<AudienceRange, string> = {
    live: content.rangeLive.value,
    '1h': content.rangeLast1Hour.value,
    '24h': content.rangeLast24Hours.value,
    '7d': content.rangeLast7Days.value,
    '30d': content.rangeLast30Days.value,
    '90d': content.rangeLast90Days.value,
    '6mo': content.rangeLast6Months.value,
    '1y': content.rangeLast1Year.value,
    '3y': content.rangeLast3Years.value,
    all: content.rangeAllTime.value,
  };

  const rangeChoices: SwitchSelectorChoices<AudienceRange> =
    getAvailableAudienceRanges(rangeOptions, audience?.dataSince).map(
      (option) => ({
        content: (
          <span className="flex items-center gap-1.5 whitespace-nowrap">
            {option === 'live' && <LiveDot />}
            {rangeLabels[option]}
          </span>
        ),
        value: option,
      })
    );

  const breakdownChoices: TabChoice<BreakdownTab>[] = [
    {
      label: (
        <>
          <Globe className="size-3.5" />
          {content.tabLocales}
        </>
      ),
      value: 'locales',
    },
    {
      label: (
        <>
          <MapPin className="size-3.5" />
          {content.tabLocation}
        </>
      ),
      value: 'location',
    },
    {
      label: (
        <>
          <FileText className="size-3.5" />
          {content.tabPages}
        </>
      ),
      value: 'pages',
    },
  ];

  const localeRows = useMemo(
    () =>
      (audience?.byLocale ?? []).map((row) => ({
        label: (
          <>
            <Globe className="size-3.5 shrink-0 text-neutral" />
            <span className="truncate">{getLocaleName(row.key, locale)}</span>
            <span className="shrink-0 text-xs text-neutral">{row.key}</span>
          </>
        ),
        users: row.users,
        views: row.views,
      })),
    [audience?.byLocale, locale]
  );

  const countryRows = useMemo(
    () =>
      (audience?.byCountry ?? []).map((row) => ({
        label: (
          <>
            <span aria-hidden>{countryToFlag(row.key)}</span>
            <span className="truncate">
              {row.key === UNKNOWN_COUNTRY_CODE
                ? content.unknownCountry
                : getCountryName(row.key, locale)}
            </span>
            <span className="shrink-0 text-xs text-neutral">{row.key}</span>
          </>
        ),
        users: row.users,
        views: row.views,
      })),
    [audience?.byCountry, content.unknownCountry, locale]
  );

  const pageRows = useMemo(
    () =>
      (audience?.byPage ?? []).map((row) => ({
        label: (
          <PageBreakdownLabel
            pageUrl={row.key}
            applicationURL={applicationURL}
          />
        ),
        details: (
          <PageBreakdownDetails
            pageUrl={row.key}
            applicationURL={applicationURL}
          />
        ),
        users: row.users,
        views: row.views,
      })),
    [audience?.byPage, applicationURL]
  );

  // The install hint is for projects that never collected anything; a quiet
  // period shows per-section messages instead
  const hasData =
    audience &&
    (audience.dataSince !== null ||
      audience.usersInRange > 0 ||
      audience.viewsInRange > 0 ||
      audience.usersToday > 0);

  if (isOverview && !hasData) return null;

  // A filter without a match keeps the toolbar, to change it
  if (!hasData && !isLoading && !visitors) {
    return (
      <AnalyticsEmptyState
        glyph="chartLine"
        title={content.noData.title}
        description={content.noData.description}
        code={INSTALL_ANALYTICS_COMMAND}
        lang="bash"
      >
        <AnalyticsSetupTest />
      </AnalyticsEmptyState>
    );
  }

  // The ranges overflow a narrow row: scroll rather than wrap
  const rangeSelector = (
    <ScrollFade
      orientation="horizontal"
      className="-mx-1 max-w-[calc(100%+0.5rem)] px-1"
    >
      <SwitchSelector
        choices={rangeChoices}
        value={range}
        onChange={handleRangeChange}
        shape="squircle"
        size="sm"
        className="w-max"
      />
    </ScrollFade>
  );

  return (
    <section
      aria-label={content.title.value}
      className={cn(
        INSIGHTS_SECTION_CLASS_NAME,
        isOverview ? 'gap-8' : 'gap-10'
      )}
    >
      {isOverview ? (
        <InsightsHeader
          title={content.title}
          description={content.subtitle}
          actions={rangeSelector}
        />
      ) : (
        <ListToolbar
          hasSideMargins={false}
          actions={rangeSelector}
          tools={
            <VisitorFilterMenu filter={visitors} onFilterChange={setVisitors} />
          }
        />
      )}

      {!hasData && isLoading && <AudienceSkeleton />}

      {!hasData && !isLoading && (
        <p className="py-10 text-center text-sm text-neutral">
          {filterContent.noVisitor}
        </p>
      )}

      {hasData && (
        <div
          className={cn(
            'flex flex-col gap-12 transition-opacity',
            isPlaceholderData && 'opacity-50'
          )}
          aria-busy={isPlaceholderData}
        >
          <StatStrip>
            <Stat
              label={content.statActiveUsers}
              value={<AnimatedNumber value={audience.usersInRange} />}
              hint={
                isLive
                  ? content.liveActiveUsersHint
                  : `${content.statActiveUsersHint} (${rangeLabels[range]})`
              }
            />
            <Stat
              label={content.statToday}
              value={<AnimatedNumber value={audience.usersToday} />}
            />
            <Stat
              label={content.statLast7Days}
              value={<AnimatedNumber value={audience.usersLast7Days} />}
            />
            <Stat
              label={content.statViews}
              value={<AnimatedNumber value={audience.viewsInRange} />}
              hint={rangeLabels[range]}
            />
          </StatStrip>

          {/* Fixed 2/3 + 1/3 columns: switching tabs never resizes them. The
              graph keeps its height and stays in view while a long breakdown
              list is expanded below it. The columns follow the width of the
              section, which the side panels reduce, not the window. */}
          <div className="@container">
            <div className="grid grid-cols-1 gap-x-12 gap-y-10 @4xl:grid-cols-3 @4xl:items-start">
              {/* Evolution graph */}
              <div className="flex min-h-80 flex-col gap-4 @4xl:sticky @4xl:top-24 @4xl:col-span-2 @4xl:h-96">
                <h3 className="flex items-center gap-2 text-base font-medium text-text">
                  {isLive && <LiveDot isPulsing />}
                  {isLive ? content.liveEvolutionTitle : content.evolutionTitle}
                </h3>
                <EvolutionChart
                  series={audience.series}
                  variant={isLive ? 'bars' : 'area'}
                  granularity={audience.granularity}
                  locale={locale}
                  getUsersLabel={getUsersLabel}
                  maxLabel={content.maxLabel.value}
                  chartLabel={
                    isLive
                      ? content.liveEvolutionChartLabel.value
                      : content.evolutionChartLabel.value
                  }
                  highlightedBuckets={
                    isLive
                      ? getHighlightedMinutes(liveSelection, liveVisitors)
                      : null
                  }
                  onBucketSelect={isLive ? handleMinuteSelect : undefined}
                  emptyLabel={
                    isLive ? content.liveNoVisitors : content.rangeNoVisitors
                  }
                />
                {isLive && (
                  <span className="text-xs text-neutral">
                    {content.liveEvolutionHint}
                  </span>
                )}
              </div>

              {/* Locales / Location tabs */}
              <div className="flex min-w-0 flex-col gap-4 @4xl:min-h-96">
                <ChoiceTabs
                  label={content.breakdownTabsLabel.value}
                  choices={breakdownChoices}
                  selected={tab}
                  onSelect={setTab}
                  isFullWidth
                />

                {tab === 'locales' && (
                  <BreakdownList
                    locale={locale}
                    rows={localeRows}
                    getUsersLabel={getUsersLabel}
                    getViewsLabel={getViewsLabel}
                    emptyLabel={content.breakdownEmpty}
                    metric="views"
                  />
                )}
                {tab === 'location' && (
                  <BreakdownList
                    locale={locale}
                    rows={countryRows}
                    getUsersLabel={getUsersLabel}
                    getViewsLabel={getViewsLabel}
                    emptyLabel={content.breakdownEmpty}
                    metric="users"
                  />
                )}
                {tab === 'pages' && (
                  <BreakdownList
                    locale={locale}
                    rows={pageRows}
                    getUsersLabel={getUsersLabel}
                    getViewsLabel={getViewsLabel}
                    emptyLabel={content.breakdownEmpty}
                    metric="views"
                  />
                )}
              </div>
            </div>
          </div>

          {audience.byDevice && audience.byDevice.length > 0 && (
            <DeviceBreakdowns devices={audience.byDevice} />
          )}

          {/* Attributes given to `identify()` */}
          {audience.byAttribute && audience.byAttribute.length > 0 && (
            <div className="flex flex-col gap-6 border-t border-neutral/20 pt-10">
              <h3 className="text-base font-medium text-text">
                {filterContent.signedInUsers}
              </h3>
              <div className="grid grid-cols-1 gap-x-16 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                {audience.byAttribute.map(({ name, rows }) => (
                  <div key={name} className="flex min-w-0 flex-col gap-4">
                    <h4 className="text-sm text-neutral">
                      <AttributeName name={name} />
                    </h4>
                    <BreakdownList
                      locale={locale}
                      rows={rows.map(({ key, users, views }) => ({
                        label: (
                          <span className="truncate">
                            <AttributeValue name={name} value={key} />
                          </span>
                        ),
                        users,
                        views,
                      }))}
                      getUsersLabel={getUsersLabel}
                      getViewsLabel={getViewsLabel}
                      emptyLabel={content.breakdownEmpty}
                      metric="users"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Visitor location map */}
          <div
            ref={mapContainerRef}
            className="flex flex-col gap-6 border-t border-neutral/20 pt-10"
          >
            <h3 className="text-base font-medium text-text">
              {content.mapTitle}
            </h3>
            {/* Placeholder keeps the map's aspect ratio while its chunk loads. */}
            <Suspense
              fallback={
                <Skeleton
                  className="w-full rounded-xl"
                  style={{
                    aspectRatio: `${WORLD_MAP_WIDTH} / ${WORLD_MAP_HEIGHT}`,
                  }}
                />
              }
            >
              {isLive ? (
                <LiveVisitorMap
                  visitors={liveVisitors}
                  rows={audience.byCountry}
                  referenceTime={dataUpdatedAt}
                  selection={liveSelection}
                  onSelectionChange={setLiveSelection}
                  locale={locale}
                  usersLabel={content.usersLabel.value}
                  chartLabel={content.mapChartLabel.value}
                />
              ) : (
                <WorldMap
                  rows={audience.byCountry}
                  locale={locale}
                  usersLabel={content.usersLabel.value}
                  chartLabel={content.mapChartLabel.value}
                />
              )}
            </Suspense>
          </div>

          {/* Averaged user flow */}
          <div className="flex flex-col border-t border-neutral/20 pt-10">
            <Suspense
              fallback={<Skeleton className="h-40 w-full rounded-xl" />}
            >
              <PageFlow
                // The pages offered change with these: start again from the home
                key={`${isVisitFilter(visitors)}-${visitors?.locales ?? ''}-${visitors?.domains ?? ''}`}
                range={range}
                visitors={visitors}
                pageOptions={audience.byPage
                  .slice(0, MAX_FLOW_START_OPTIONS)
                  .map((row) => row.key)}
                locale={locale}
              />
            </Suspense>
            {visitors?.locales && LONG_RANGES.includes(range) && (
              <p className="pt-3 text-sm text-neutral">
                {filterContent.flowLimit}
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
