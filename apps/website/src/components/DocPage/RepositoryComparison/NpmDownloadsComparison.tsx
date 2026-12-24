import { buildDatasetJsonLd } from '@intlayer/design-system/structured-data';
import { useSuspenseQuery } from '@tanstack/react-query';
import { type FC, Suspense, useMemo } from 'react';
import { useIntlayer } from 'react-intlayer';
import { JsonLd } from '~/components/JsonLd';
import { loadDownloadHistories } from '~/serverFunctions/repositoryStats';
import { HistoryChart, type HistoryEntry } from './HistoryChart';
import { HistoryChartPlaceholder } from './HistoryChartPlaceholder';
import { getTemporalCoverage } from './historyData';

export type NpmDownloadsComparisonProps = {
  /** npm package names, e.g. `next-intl`. */
  packageNames: string[];
};

/**
 * Suspends on the histories, so the prerender runs `loadDownloadHistories` and
 * bakes its payload for the browser to read back.
 */
const NpmDownloadsChart: FC<NpmDownloadsComparisonProps> = ({
  packageNames,
}) => {
  const {
    downloads,
    downloadsPerMonth,
    downloadsPerYear,
    downloadsSource,
    downloadsDatasetName,
    downloadsDatasetDescription,
  } = useIntlayer('repository-comparison');
  const { data: histories } = useSuspenseQuery({
    queryKey: ['npm-download-histories', packageNames],
    // No history beats an error boundary: the chart shows it as unavailable
    queryFn: () =>
      loadDownloadHistories({ data: { packageNames } }).catch(() =>
        packageNames.map((name) => ({ name, series: null }))
      ),
    staleTime: Number.POSITIVE_INFINITY,
    retry: false,
  });
  const entries = useMemo(
    () =>
      histories.map((history): HistoryEntry => ({
        ...history,
        label: history.name,
        libraryId: history.name,
      })),
    [histories]
  );

  return (
    <>
      <JsonLd
        jsonLd={buildDatasetJsonLd({
          name: downloadsDatasetName.value,
          description: `${downloadsDatasetDescription.value} ${packageNames.join(', ')}.`,
          keywords: ['i18n', 'npm', 'downloads', ...packageNames],
          isBasedOn: packageNames.map(
            (packageName) => `https://www.npmjs.com/package/${packageName}`
          ),
          measurementTechnique: 'npm registry downloads API',
          temporalCoverage: getTemporalCoverage(histories),
          variableMeasured: histories.map(({ name, series }) => ({
            name,
            value: series?.values.at(-1) ?? null,
            unitText: downloads.value,
          })),
        })}
      />
      <HistoryChart
        entries={entries}
        initialYears={3}
        unit={downloadsPerMonth}
        title={downloadsDatasetName}
        tableCaption={
          <>
            {downloadsDatasetName} ({downloadsPerYear})
          </>
        }
        source={downloadsSource}
      />
    </>
  );
};

/** Compares the npm downloads of several packages over time. */
export const NpmDownloadsComparison: FC<NpmDownloadsComparisonProps> = (
  props
) => (
  <Suspense
    fallback={<HistoryChartPlaceholder rowCount={props.packageNames.length} />}
  >
    <NpmDownloadsChart {...props} />
  </Suspense>
);
