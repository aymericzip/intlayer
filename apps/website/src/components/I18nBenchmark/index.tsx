import { Button } from '@intlayer/design-system/button';
import { H2 } from '@intlayer/design-system/headers';
import { Checkbox } from '@intlayer/design-system/input';
import {
  External_Github_i18n_benchmark,
  Website_Benchmark_Path,
} from '@intlayer/design-system/routes';
import { buildDatasetJsonLd } from '@intlayer/design-system/structured-data';
import { useQuery } from '@tanstack/react-query';
import { type FC, type ReactNode, useId, useMemo, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { JsonLd } from '~/components/JsonLd';
import { Link } from '~/components/Link/Link';
import { useTheme } from '~/providers/ThemeProvider';
import { BASE_LIBRARY_ID } from './benchmarkComparison';
import {
  BENCHMARK_CATEGORIES,
  fetchBenchmarkData,
  getBenchmarkHistoryUrl,
  getBenchmarkReportUrl,
} from './benchmarkData';
import {
  BENCHMARK_METRICS,
  type MetricDefinition,
  type MetricId,
} from './benchmarkMetrics';
import { BenchmarkTable } from './BenchmarkTable';
import {
  buildLibraries,
  buildLibraryRows,
  getMetricValue,
} from './benchmarkUtils';
import {
  type BenchmarkCategory,
  type FrameworkKey,
  isMainIntlayerLib,
} from './constants';
import { FrameworkSelector } from './FrameworkSelector';
import { LibraryChart, type LibraryChartLayout } from './LibraryChart';
import { LibraryChartSkeleton } from './LibraryChartSkeleton';
import { type MetricTab, MetricTabs } from './MetricTabs';
import { useLibraryTimelines } from './useLibraryTimelines';

export type { FrameworkKey };

const BENCHMARK_STALE_TIME_MS = 60 * 60 * 1000;

const getCategory = (
  isDynamicEnabled: boolean,
  isScopedEnabled: boolean
): BenchmarkCategory => {
  if (isDynamicEnabled && isScopedEnabled) return 'scoped-dynamic';
  if (isDynamicEnabled) return 'dynamic';
  if (isScopedEnabled) return 'scoped-static';
  return 'static';
};

type OptionButtonProps = {
  label: string;
  isOpen: boolean;
  onToggle: (isOpen: boolean) => void;
};

const OptionButton: FC<OptionButtonProps> = ({ label, isOpen, onToggle }) => (
  <Button
    type="button"
    label={label}
    variant={isOpen ? 'fade' : 'hoverable'}
    color="text"
    size="sm"
    aria-pressed={isOpen}
    onClick={() => onToggle(!isOpen)}
  >
    {label}
  </Button>
);

type LoadingOptionProps = {
  label: ReactNode;
  description: ReactNode;
  isEnabled: boolean;
  onChange: (isEnabled: boolean) => void;
};

const LoadingOption: FC<LoadingOptionProps> = ({
  label,
  description,
  isEnabled,
  onChange,
}) => {
  const id = useId();

  return (
    <label htmlFor={id} className="flex cursor-pointer items-start gap-2.5">
      <Checkbox
        id={id}
        name={id}
        size="sm"
        checked={isEnabled}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 shrink-0"
      />
      <span>
        <span className="font-medium">{label}</span>
        <span className="block text-xs text-muted-foreground">
          {description}
        </span>
      </span>
    </label>
  );
};

type I18nBenchmarkProps = {
  /** Locks the benchmark to one framework and hides the framework selector. */
  initialFramework?: FrameworkKey;
  /**
   * `columns` is the wide landing page section, with its heading. `rows` fits
   * a doc column and adds the table and the loading strategies.
   */
  layout?: LibraryChartLayout;
  /** Library ids to show (e.g. `next-intl`); others are filtered out. All shown when omitted. */
  packages?: readonly string[];
};

export const I18nBenchmark: FC<I18nBenchmarkProps> = ({
  initialFramework,
  layout = 'rows',
  packages,
}) => {
  const {
    title,
    description,
    tagline,
    framework: frameworkLabel,
    metric: metricLabel,
    readFullReport,
    previousVersions,
    showAllLibraries,
    categoriesTitle,
    whatIsThisMetric,
    renderTable,
    metrics: metricsContent,
    noData,
    errorLoadingData,
    dynamicLoading,
    dynamicLoadingDesc,
    scopedNamespacing,
    scopedNamespacingDesc,
    library: libraryLabel,
    baseApp,
    nextjs,
    tanstack,
    vite_vue,
    vite_solid,
    vite_svelte,
  } = useIntlayer('i18n-benchmark');

  const frameworkLabels = {
    nextjs,
    tanstack,
    'vite-vue': vite_vue,
    'vite-solid': vite_solid,
    'vite-svelte': vite_svelte,
  } satisfies Record<FrameworkKey, ReactNode>;

  const { locale } = useLocale();
  const { resolvedTheme } = useTheme();
  const isDarkMode = resolvedTheme === 'dark';
  const isLandingSection = layout === 'columns';

  const [framework, setFramework] = useState<FrameworkKey>(
    initialFramework ?? 'nextjs'
  );
  const [selectedMetricId, setSelectedMetricId] =
    useState<MetricId>('page-size');
  const [hiddenLibraryIds, setHiddenLibraryIds] = useState<ReadonlySet<string>>(
    new Set()
  );
  const [isDynamicEnabled, setIsDynamicEnabled] = useState(false);
  const [isScopedEnabled, setIsScopedEnabled] = useState(false);
  const [showPreviousVersions, setShowPreviousVersions] = useState(false);
  const [showTable, setShowTable] = useState(false);
  const [showLoadingOptions, setShowLoadingOptions] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  const category = getCategory(isDynamicEnabled, isScopedEnabled);

  const {
    data: summary,
    isPending,
    isError,
  } = useQuery({
    queryKey: ['benchmarkData', framework, category],
    queryFn: () => fetchBenchmarkData(framework, category),
    staleTime: BENCHMARK_STALE_TIME_MS,
  });

  const selectedMetric =
    BENCHMARK_METRICS.find((metric) => metric.id === selectedMetricId) ??
    BENCHMARK_METRICS[0];
  const selectedMetricContent = metricsContent[selectedMetric.id];

  // Callers may pass a new array every render: depend on its content only.
  const packagesKey = packages?.join(',') ?? '';
  const libraries = useMemo(
    () => buildLibraries(summary, packagesKey.split(',').filter(Boolean)),
    [summary, packagesKey]
  );

  const { timelines, isError: isHistoryError } = useLibraryTimelines({
    libraries,
    framework,
    isEnabled: showPreviousVersions,
    staleTime: BENCHMARK_STALE_TIME_MS,
  });

  const numberFormat = useMemo(
    () => new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }),
    [locale]
  );
  const formatNumber = (value: number): string => numberFormat.format(value);

  const getValue = (metric: MetricDefinition, libId: string): number | null =>
    getMetricValue(metric, summary, libId, category);

  const intlayerLibraryId = Object.keys(summary?.libs ?? {}).find(
    isMainIntlayerLib
  );
  const metricTabs = BENCHMARK_METRICS.map((metric): MetricTab => ({
    metric,
    label: metricsContent[metric.id].shortLabel.value,
    score: intlayerLibraryId ? getValue(metric, intlayerLibraryId) : null,
  }));

  const rows = buildLibraryRows({
    metric: selectedMetric,
    summary,
    libraries,
    hiddenLibraryIds,
    timelines,
    category,
    isDarkMode,
  });
  const hasHiddenLibraries = rows.some(({ isVisible }) => !isVisible);
  const baseValue = getValue(selectedMetric, BASE_LIBRARY_ID);

  const toggleLibrary = (libraryId: string) =>
    setHiddenLibraryIds((previousIds) => {
      const nextIds = new Set(previousIds);
      if (!nextIds.delete(libraryId)) nextIds.add(libraryId);
      return nextIds;
    });

  const renderContent = () => {
    if (isPending) return <LibraryChartSkeleton layout={layout} />;

    if (isError || rows.length === 0) {
      return (
        <p className="flex min-h-88 items-center justify-center text-sm text-muted-foreground">
          {isError ? errorLoadingData : noData}
        </p>
      );
    }

    if (showTable) {
      return (
        <BenchmarkTable
          libraries={rows
            .filter(({ isVisible }) => isVisible)
            .map(({ library }) => library)}
          metrics={metricTabs}
          getValue={getValue}
          formatNumber={formatNumber}
          libraryLabel={libraryLabel.value}
        />
      );
    }

    return (
      <LibraryChart
        rows={rows}
        unit={selectedMetric.unit}
        formatNumber={formatNumber}
        onToggle={toggleLibrary}
        layout={layout}
      />
    );
  };

  return (
    <div className="not-prose flex flex-col gap-5 text-text">
      <JsonLd
        jsonLd={buildDatasetJsonLd({
          name: `${title.value} (${frameworkLabels[framework].value})`,
          description: description.value,
          keywords: ['i18n', 'benchmark', 'bundle size', 'performance'],
          isBasedOn: [External_Github_i18n_benchmark],
          distribution: [
            ...BENCHMARK_CATEGORIES.map((benchmarkCategory) => ({
              name: benchmarkCategory,
              contentUrl: getBenchmarkReportUrl(framework, benchmarkCategory),
              encodingFormat: 'application/json',
            })),
            {
              name: 'version-history',
              contentUrl: getBenchmarkHistoryUrl(),
              encodingFormat: 'application/json',
            },
          ],
          variableMeasured: BENCHMARK_METRICS.map((metric) => ({
            name: metricsContent[metric.id].label.value,
            description: metricsContent[metric.id].whatIsIt.value,
            unitText: metric.unit,
          })),
        })}
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          {isLandingSection && <H2>{title}</H2>}
          <p className="text-sm text-muted-foreground">{tagline}</p>
        </div>
        {!initialFramework && (
          <fieldset
            aria-label={frameworkLabel.value}
            className="w-full min-w-0 md:w-md"
          >
            <FrameworkSelector
              value={framework}
              onChange={setFramework}
              labels={frameworkLabels}
            />
          </fieldset>
        )}
      </div>

      <MetricTabs
        tabs={metricTabs}
        selectedMetricId={selectedMetric.id}
        onSelect={setSelectedMetricId}
        formatNumber={formatNumber}
        label={metricLabel.value}
        isLarge={isLandingSection}
      />

      {showExplanation && (
        <div className="flex max-w-3xl flex-col gap-1 text-sm text-muted-foreground">
          <p>
            <strong className="font-semibold text-text">
              {selectedMetricContent.label}
            </strong>{' '}
            {selectedMetricContent.whatIsIt}
          </p>
          <p>{selectedMetricContent.whyItsImportant}</p>
          {baseValue !== null && baseValue > 0 && (
            <p>
              {baseApp}: {formatNumber(baseValue)} {selectedMetric.unit}
            </p>
          )}
        </div>
      )}

      {showLoadingOptions && (
        <div className="grid gap-3 text-sm sm:grid-cols-2">
          <LoadingOption
            label={dynamicLoading}
            description={dynamicLoadingDesc}
            isEnabled={isDynamicEnabled}
            onChange={setIsDynamicEnabled}
          />
          <LoadingOption
            label={scopedNamespacing}
            description={scopedNamespacingDesc}
            isEnabled={isScopedEnabled}
            onChange={setIsScopedEnabled}
          />
        </div>
      )}

      <div role="tabpanel" aria-label={selectedMetricContent.label.value}>
        {renderContent()}
      </div>

      {isHistoryError && (
        <p className="text-sm text-error">{errorLoadingData}</p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2">
        <div className="-ms-3 flex flex-wrap gap-1">
          <OptionButton
            label={previousVersions.value}
            isOpen={showPreviousVersions && !showTable}
            onToggle={(isOpen) => {
              setShowPreviousVersions(isOpen);
              setShowTable(false);
            }}
          />
          {!isLandingSection && (
            <>
              <OptionButton
                label={renderTable.value}
                isOpen={showTable}
                onToggle={setShowTable}
              />
              <OptionButton
                label={categoriesTitle.value}
                isOpen={showLoadingOptions}
                onToggle={setShowLoadingOptions}
              />
            </>
          )}
          <OptionButton
            label={whatIsThisMetric.value}
            isOpen={showExplanation}
            onToggle={setShowExplanation}
          />
          {hasHiddenLibraries && (
            <Button
              type="button"
              label={showAllLibraries.value}
              variant="hoverable"
              color="text"
              size="sm"
              onClick={() => setHiddenLibraryIds(new Set())}
            >
              {showAllLibraries}
            </Button>
          )}
        </div>
        {isLandingSection && (
          <Link
            label={readFullReport.value}
            to={Website_Benchmark_Path}
            color="text"
            className="text-sm"
          >
            {readFullReport}
          </Link>
        )}
      </div>
    </div>
  );
};
