import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { H2 } from '@intlayer/design-system/headers';
import { CodeBlock } from '@intlayer/design-system/ide';
import { Loader } from '@intlayer/design-system/loader';
import {
  External_Github_i18n_benchmark,
  Website_Benchmark_Path,
} from '@intlayer/design-system/routes';
import { buildDatasetJsonLd } from '@intlayer/design-system/structured-data';
import { SwitchSelector } from '@intlayer/design-system/switch-selector';
import { cn } from '@intlayer/design-system/utils';
import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, m } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { type FC, type ReactNode, useMemo, useState } from 'react';
import { useIntlayer } from 'react-intlayer';
import { JsonLd } from '~/components/JsonLd';
import { Link } from '~/components/Link/Link';
import { useTheme } from '~/providers/ThemeProvider';
import { AdaptiveSwitchSelector } from './AdaptiveSwitchSelector';
import {
  BENCHMARK_CATEGORIES,
  fetchBenchmarkData,
  fetchBenchmarkHistoryIndex,
  fetchLibraryTimeline,
  getBenchmarkHistoryUrl,
  getBenchmarkReportUrl,
} from './benchmarkData';
import { BENCHMARK_METRICS, type MetricId } from './benchmarkMetrics';
import { BenchmarkTable } from './BenchmarkTable';
import {
  buildChartData,
  buildLibraries,
  buildVersionChartData,
  buildVersionedLibraries,
} from './benchmarkUtils';
import { ChartComponent } from './ChartComponent';
import type { BenchmarkCategory, FrameworkKey } from './constants';
import { FrameworkSelector } from './FrameworkSelector';
import { LibCard } from './LibCard';

export type { FrameworkKey };

type RenderMode = 'graph' | 'table' | 'json';

/** Libraries side by side, or the releases of one library. */
type CompareMode = 'libraries' | 'versions';

const BENCHMARK_STALE_TIME_MS = 60 * 60 * 1000;

/** Keys of invisible flex items keeping the last library row from stretching. */
const LIB_GRID_FILLER_KEYS = Array.from(
  { length: 6 },
  (_, fillerIndex) => `filler-${fillerIndex}`
);

const getCategory = (
  isDynamicEnabled: boolean,
  isScopedEnabled: boolean
): BenchmarkCategory => {
  if (isDynamicEnabled && isScopedEnabled) return 'scoped-dynamic';
  if (isDynamicEnabled) return 'dynamic';
  if (isScopedEnabled) return 'scoped-static';
  return 'static';
};

type CategoryToggleProps = {
  label: ReactNode;
  description: ReactNode;
  value: boolean;
  onChange: (value: boolean) => void;
};

const CategoryToggle: FC<CategoryToggleProps> = ({
  label,
  description,
  value,
  onChange,
}) => (
  <div className="flex items-start justify-between gap-4">
    <div>
      <p className="text-lg font-bold">{label}</p>
      <p className="text-sm leading-snug text-muted-foreground">
        {description}
      </p>
    </div>
    <SwitchSelector size="sm" value={value} onChange={onChange} color="text" />
  </div>
);

type I18nBenchmarkProps = {
  /** Locks the benchmark to one framework and hides the framework selector. */
  initialFramework?: FrameworkKey;
  vertical?: boolean;
  /** Hides the loading strategy toggles and the render mode selector. */
  hideControls?: boolean;
  /** Hides the benchmark heading, e.g. when embedded under a doc section title. */
  hideTitle?: boolean;
  /** Library ids to show (e.g. `next-intl`); others are filtered out. All shown when omitted. */
  packages?: readonly string[];
};

const LibGrid: FC<{ children: ReactNode }> = ({ children }) => (
  <div className="max-h-60 overflow-y-auto rounded-lg border">
    <div className="flex flex-wrap">
      {children}
      {LIB_GRID_FILLER_KEYS.map((fillerKey) => (
        <div
          key={fillerKey}
          className="m-0 h-0 flex-[1_1_10rem] border-0 p-0"
          aria-hidden="true"
        />
      ))}
    </div>
  </div>
);

const LibGridCell: FC<{ children: ReactNode; isWide?: boolean }> = ({
  children,
  isWide = false,
}) => (
  <div
    className={cn(
      'min-w-max border-e border-b border-dashed border-border p-2',
      isWide ? 'flex-[2_2_16rem]' : 'flex-[1_1_10rem]'
    )}
  >
    {children}
  </div>
);

export const I18nBenchmark: FC<I18nBenchmarkProps> = ({
  initialFramework,
  vertical = true,
  hideControls = false,
  hideTitle = false,
  packages,
}) => {
  const {
    title,
    description,
    framework: frameworkLabel,
    metric: metricLabel,
    seeBenchmark,
    readFullReport,
    whatIsThisMetric,
    whyItsImportant,
    renderLabel,
    renderGraph,
    renderTable,
    renderJson,
    metrics: metricsContent,
    noData,
    errorLoadingData,
    dynamicLoading,
    dynamicLoadingDesc,
    scopedNamespacing,
    scopedNamespacingDesc,
    library,
    value,
    range,
    version,
    baseApp,
    nextjs,
    tanstack,
    vite_vue,
    vite_solid,
    vite_svelte,
    compareBy,
    compareLibraries,
    compareVersions,
    allVersions,
    latestVersionsOnly,
  } = useIntlayer('i18n-benchmark');

  const frameworkLabels = {
    nextjs,
    tanstack,
    'vite-vue': vite_vue,
    'vite-solid': vite_solid,
    'vite-svelte': vite_svelte,
  } satisfies Record<FrameworkKey, ReactNode>;

  const { resolvedTheme } = useTheme();
  const isDarkMode = resolvedTheme === 'dark';

  const [framework, setFramework] = useState<FrameworkKey>(
    initialFramework ?? 'nextjs'
  );
  const [selectedMetricId, setSelectedMetricId] =
    useState<MetricId>('lib-size');
  // Only explicit toggles are stored; a library missing here is active.
  const [activeLibs, setActiveLibs] = useState<Record<string, boolean>>({});
  const [isDynamicEnabled, setIsDynamicEnabled] = useState(false);
  const [isScopedEnabled, setIsScopedEnabled] = useState(false);
  const [renderMode, setRenderMode] = useState<RenderMode>('graph');
  const [compareMode, setCompareMode] = useState<CompareMode>('libraries');
  const [versionLibId, setVersionLibId] = useState<string | null>(null);
  // Only explicit toggles are stored; a release missing here is active.
  const [showAllVersions, setShowAllVersions] = useState(false);
  const [activeVersions, setActiveVersions] = useState<Record<string, boolean>>(
    {}
  );

  const category = getCategory(isDynamicEnabled, isScopedEnabled);

  const summaryQuery = useQuery({
    queryKey: ['benchmarkData', framework, category],
    queryFn: () => fetchBenchmarkData(framework, category),
    staleTime: BENCHMARK_STALE_TIME_MS,
  });
  const summary = summaryQuery.data;

  // Small file; read up front so the version switch only shows when a
  // library of this framework has measured releases.
  const historyIndexQuery = useQuery({
    queryKey: ['benchmarkHistoryIndex'],
    queryFn: fetchBenchmarkHistoryIndex,
    staleTime: BENCHMARK_STALE_TIME_MS,
    enabled: !hideControls,
    retry: false,
  });

  const selectedMetric =
    BENCHMARK_METRICS.find((metric) => metric.id === selectedMetricId) ??
    BENCHMARK_METRICS[0];
  const selectedMetricContent = metricsContent[selectedMetric.id];

  // Dictionary nodes are rebuilt on every render: depend on `.value` only.
  const baseAppLabel = baseApp.value;
  // Callers may pass a new array every render: depend on its content only.
  const packagesKey = packages?.join(',') ?? '';

  const libraries = useMemo(
    () =>
      buildLibraries(
        summary,
        baseAppLabel,
        packagesKey.split(',').filter(Boolean)
      ),
    [summary, baseAppLabel, packagesKey]
  );

  const versionedLibraries = useMemo(
    () =>
      buildVersionedLibraries(
        historyIndexQuery.data,
        framework,
        baseAppLabel,
        packagesKey.split(',').filter(Boolean)
      ),
    [historyIndexQuery.data, framework, baseAppLabel, packagesKey]
  );

  const canCompareVersions = versionedLibraries.length > 0;
  const isVersionMode = compareMode === 'versions' && canCompareVersions;

  // Keep the picked library while it has releases on this framework.
  const selectedVersionLibId =
    versionedLibraries.find((libraryInfo) => libraryInfo.id === versionLibId)
      ?.id ??
    versionedLibraries[0]?.id ??
    null;

  // One request per library and framework: the latest releases by default,
  // every release only on demand.
  const timelineRef = selectedVersionLibId
    ? historyIndexQuery.data?.libs[selectedVersionLibId]?.timelines?.[framework]
    : undefined;
  const timelinePath = showAllVersions ? timelineRef?.all : timelineRef?.latest;

  const timelineQuery = useQuery({
    queryKey: ['benchmarkTimeline', timelinePath],
    queryFn: () => fetchLibraryTimeline(timelinePath ?? ''),
    staleTime: BENCHMARK_STALE_TIME_MS,
    enabled: isVersionMode && Boolean(timelinePath),
  });
  const timeline = timelineQuery.data;
  const hasOlderVersions =
    (timelineRef?.versions ?? 0) > (timeline?.versions.length ?? 0);

  const chartData = useMemo(
    () =>
      isVersionMode
        ? buildVersionChartData({
            metric: selectedMetric,
            timeline,
            activeVersions,
            category,
            isDarkMode,
          })
        : buildChartData({
            metric: selectedMetric,
            summary,
            libraries,
            activeLibs,
            category,
            isDarkMode,
          }),
    [
      isVersionMode,
      selectedMetric,
      timeline,
      activeVersions,
      summary,
      libraries,
      activeLibs,
      category,
      isDarkMode,
    ]
  );

  const isLoading = isVersionMode
    ? timelineQuery.isLoading
    : summaryQuery.isLoading;
  const isError = isVersionMode ? timelineQuery.isError : summaryQuery.isError;

  const toggleLib = (libId: string) =>
    setActiveLibs((previousActiveLibs) => ({
      ...previousActiveLibs,
      [libId]: !(previousActiveLibs[libId] ?? true),
    }));

  const toggleVersion = (version: string) =>
    setActiveVersions((previousActiveVersions) => ({
      ...previousActiveVersions,
      [version]: !(previousActiveVersions[version] ?? true),
    }));

  const selectVersionLib = (libId: string) => {
    setVersionLibId(libId);
    setActiveVersions({});
    setShowAllVersions(false);
  };

  const renderChartContent = () => {
    if (isLoading) return <Loader className="h-full min-h-40" />;

    if (isError) {
      return (
        <div className="flex h-full items-center justify-center text-sm text-error">
          {errorLoadingData}
        </div>
      );
    }

    if (chartData.length === 0) {
      return (
        <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
          {noData}
        </div>
      );
    }

    if (renderMode === 'table') {
      return (
        <BenchmarkTable
          data={chartData}
          unit={selectedMetric.unit}
          headers={{
            library: library.value,
            value: value.value,
            range: range.value,
            version: version.value,
          }}
        />
      );
    }

    if (renderMode === 'json') {
      return (
        <div className="size-full overflow-auto">
          <CodeBlock lang="json" className="h-full text-xs">
            {JSON.stringify(chartData, null, 2)}
          </CodeBlock>
        </div>
      );
    }

    return <ChartComponent data={chartData} unit={selectedMetric.unit} />;
  };

  return (
    <>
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
      <div
        className={cn(
          'flex flex-col gap-8',
          vertical ? 'flex-col' : 'lg:flex-row'
        )}
      >
        {/* Left sidebar */}
        <div className="flex h-auto min-w-1/4 flex-col gap-10">
          <div className="w-full shrink-0 space-y-6">
            {!initialFramework && (
              <div>
                <p className="mb-4 text-base font-bold text-muted-foreground">
                  {frameworkLabel}
                </p>
                <FrameworkSelector
                  value={framework}
                  onChange={setFramework}
                  labels={frameworkLabels}
                />
              </div>
            )}

            <div>
              <p className="mb-4 text-base font-bold text-muted-foreground">
                {metricLabel}
              </p>
              <AdaptiveSwitchSelector<MetricId>
                choices={BENCHMARK_METRICS.map((metric) => ({
                  value: metric.id,
                  content: metricsContent[metric.id].label.value,
                }))}
                value={selectedMetric.id}
                onChange={setSelectedMetricId}
              />
            </div>

            {!hideControls && canCompareVersions && (
              <div>
                <p className="mb-4 text-base font-bold text-muted-foreground">
                  {compareBy}
                </p>
                <SwitchSelector<CompareMode>
                  size="sm"
                  choices={[
                    { content: compareLibraries.value, value: 'libraries' },
                    { content: compareVersions.value, value: 'versions' },
                  ]}
                  value={compareMode}
                  onChange={setCompareMode}
                  className="w-full"
                  color="text"
                />
              </div>
            )}

            {!hideControls && (
              <div className="space-y-4">
                <CategoryToggle
                  label={dynamicLoading}
                  description={dynamicLoadingDesc}
                  value={isDynamicEnabled}
                  onChange={setIsDynamicEnabled}
                />
                <CategoryToggle
                  label={scopedNamespacing}
                  description={scopedNamespacingDesc}
                  value={isScopedEnabled}
                  onChange={setIsScopedEnabled}
                />
              </div>
            )}
          </div>
        </div>

        {/* Main content */}
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <div className="flex flex-wrap justify-between gap-4 align-middle">
            {!hideTitle && <H2>{title}</H2>}
            {!vertical && (
              <div className="mb-2 flex flex-wrap items-center justify-end gap-4 max-md:w-full">
                <Link
                  label={seeBenchmark.value}
                  variant="button-outlined"
                  color="text"
                  size="md"
                  roundedSize="sm"
                  className="max-md:w-full"
                  to={External_Github_i18n_benchmark}
                >
                  {seeBenchmark}
                </Link>
                <Link
                  label={readFullReport.value}
                  variant="button"
                  color="text"
                  size="md"
                  roundedSize="sm"
                  className="max-md:w-full"
                  to={Website_Benchmark_Path}
                >
                  <span className="flex items-center gap-1">
                    {readFullReport}
                    <ChevronRight />
                  </span>
                </Link>
              </div>
            )}
          </div>

          <Container
            padding="md"
            roundedSize="2xl"
            background="none"
            border
            borderColor="neutral"
            className={cn(
              'flex',
              vertical ? 'flex-col' : 'flex-col md:flex-row'
            )}
          >
            <div className="min-w-0 flex-1">
              <AnimatePresence mode="wait">
                <m.div
                  key={`${framework}-${selectedMetric.id}-${category}-${compareMode}-${selectedVersionLibId}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.12 }}
                  className="size-full"
                >
                  {renderChartContent()}
                </m.div>
              </AnimatePresence>
            </div>

            {/* Insight panel */}
            <div
              className={cn(
                'relative flex w-full flex-col gap-3 border-neutral/10 pt-10',
                vertical
                  ? 'md:w-full'
                  : 'md:w-56 md:shrink-0 md:border-s md:ps-6'
              )}
            >
              <AnimatePresence mode="wait">
                <m.div
                  key={selectedMetric.id}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.18 }}
                  className="flex h-full flex-col justify-between"
                >
                  <div className="flex flex-col gap-6">
                    <div className="flex flex-col gap-2">
                      <p className="text-lg font-bold">{whatIsThisMetric}</p>
                      <p className="text-xs leading-relaxed text-neutral-500 dark:text-muted-foreground">
                        {selectedMetricContent.whatIsIt}
                      </p>
                    </div>

                    <div className="flex flex-col gap-2">
                      <p className="text-lg font-bold">{whyItsImportant}</p>
                      <p className="text-xs leading-relaxed text-neutral-500 dark:text-muted-foreground">
                        {selectedMetricContent.whyItsImportant}
                      </p>
                    </div>
                  </div>

                  {!hideControls && (
                    <div className="mt-6 flex flex-col gap-2 border-t border-neutral/20 pt-2 dark:border-neutral/10">
                      <p className="text-sm font-semibold">{renderLabel}</p>
                      <SwitchSelector<RenderMode>
                        size="sm"
                        choices={[
                          { content: renderGraph.value, value: 'graph' },
                          { content: renderTable.value, value: 'table' },
                          { content: renderJson.value, value: 'json' },
                        ]}
                        value={renderMode}
                        onChange={setRenderMode}
                        className="w-full"
                        color="text"
                      />
                    </div>
                  )}
                </m.div>
              </AnimatePresence>
            </div>
          </Container>
        </div>
      </div>

      {/* Library selector: toggles libraries, or picks the one whose releases are compared */}
      <LibGrid>
        {(isVersionMode ? versionedLibraries : libraries).map(
          (libraryInfo, index) => (
            <LibGridCell key={libraryInfo.id} isWide={index < 2}>
              <LibCard
                lib={libraryInfo}
                isActive={
                  isVersionMode
                    ? libraryInfo.id === selectedVersionLibId
                    : (activeLibs[libraryInfo.id] ?? true)
                }
                onToggle={() =>
                  isVersionMode
                    ? selectVersionLib(libraryInfo.id)
                    : toggleLib(libraryInfo.id)
                }
              />
            </LibGridCell>
          )
        )}
      </LibGrid>

      {/* Release selector of the picked library */}
      {isVersionMode && selectedVersionLibId && (
        <LibGrid>
          {timeline?.versions.map((release) => (
            <LibGridCell key={release.version}>
              <LibCard
                lib={{
                  id: selectedVersionLibId,
                  name: `v${release.version}`,
                  version: null,
                }}
                isActive={activeVersions[release.version] ?? true}
                onToggle={() => toggleVersion(release.version)}
              />
            </LibGridCell>
          ))}
          {(hasOlderVersions || showAllVersions) && (
            <LibGridCell>
              <Button
                label={
                  showAllVersions
                    ? latestVersionsOnly.value
                    : allVersions({ count: timelineRef?.versions ?? 0 }).value
                }
                type="button"
                color="text"
                size="sm"
                variant="hoverable"
                onClick={() => setShowAllVersions(!showAllVersions)}
                className="min-h-12 w-full"
              >
                {showAllVersions
                  ? latestVersionsOnly
                  : allVersions({ count: timelineRef?.versions ?? 0 })}
              </Button>
            </LibGridCell>
          )}
        </LibGrid>
      )}
    </>
  );
};
