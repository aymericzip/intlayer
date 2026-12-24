import { buildDatasetJsonLd } from '@intlayer/design-system/structured-data';
import { useSuspenseQuery } from '@tanstack/react-query';
import { type FC, Suspense, useMemo } from 'react';
import { useIntlayer } from 'react-intlayer';
import { JsonLd } from '~/components/JsonLd';
import { loadStarHistories } from '~/serverFunctions/repositoryStats';
import { HistoryChart } from './HistoryChart';
import { HistoryChartPlaceholder } from './HistoryChartPlaceholder';
import { getTemporalCoverage } from './historyData';
import { toRepositoryEntry } from './repositoryEntry';

export type GithubStarsComparisonProps = {
  /** GitHub repositories as `owner/name`, e.g. `amannn/next-intl`. */
  repositories: string[];
};

/** Suspends on the histories, baked at prerender like the npm ones. */
const GithubStarsChart: FC<GithubStarsComparisonProps> = ({ repositories }) => {
  const {
    stars,
    totalStars,
    sinceFirstStar,
    starsSource,
    starsDatasetName,
    starsDatasetDescription,
  } = useIntlayer('repository-comparison');
  const { data: histories } = useSuspenseQuery({
    queryKey: ['github-star-histories', repositories],
    // No history beats an error boundary: the chart shows it as unavailable
    queryFn: () =>
      loadStarHistories({ data: { repositories } }).catch(() =>
        repositories.map((name) => ({ name, series: null }))
      ),
    staleTime: Number.POSITIVE_INFINITY,
    retry: false,
  });
  const entries = useMemo(() => histories.map(toRepositoryEntry), [histories]);

  return (
    <>
      <JsonLd
        jsonLd={buildDatasetJsonLd({
          name: starsDatasetName.value,
          description: `${starsDatasetDescription.value} ${repositories.join(', ')}.`,
          keywords: ['i18n', 'GitHub', 'stars', ...repositories],
          isBasedOn: repositories.map(
            (repository) => `https://github.com/${repository}`
          ),
          measurementTechnique: 'star-history.com',
          temporalCoverage: getTemporalCoverage(histories),
          variableMeasured: histories.map(({ name, series }) => ({
            name,
            value: series?.values.at(-1) ?? null,
            unitText: stars.value,
          })),
        })}
      />
      <HistoryChart
        entries={entries}
        isCumulative
        initialYears={5}
        alignedOrigin={sinceFirstStar}
        unit={totalStars}
        title={starsDatasetName}
        tableCaption={
          <>
            {starsDatasetName} ({totalStars})
          </>
        }
        source={starsSource}
      />
    </>
  );
};

/** Compares the star history of several GitHub repositories. */
export const GithubStarsComparison: FC<GithubStarsComparisonProps> = (
  props
) => (
  <Suspense
    fallback={<HistoryChartPlaceholder rowCount={props.repositories.length} />}
  >
    <GithubStarsChart {...props} />
  </Suspense>
);
