import { buildDatasetJsonLd } from '@intlayer/design-system/structured-data';
import { useSuspenseQuery } from '@tanstack/react-query';
import { type FC, Suspense, useMemo } from 'react';
import { useIntlayer } from 'react-intlayer';
import { JsonLd } from '~/components/JsonLd';
import { loadCommitHistories } from '~/serverFunctions/repositoryStats';
import { HistoryChart } from './HistoryChart';
import { HistoryChartPlaceholder } from './HistoryChartPlaceholder';
import { getTemporalCoverage } from './historyData';
import { toRepositoryEntry } from './repositoryEntry';

export type GithubCommitsComparisonProps = {
  /** GitHub repositories as `owner/name`, e.g. `amannn/next-intl`. */
  repositories: string[];
};

/** Suspends on the histories, baked at prerender like the npm ones. */
const GithubCommitsChart: FC<GithubCommitsComparisonProps> = ({
  repositories,
}) => {
  const {
    commits,
    totalCommits,
    commitsPerMonth,
    sinceFirstCommit,
    commitsSource,
    commitsDatasetName,
    commitsDatasetDescription,
  } = useIntlayer('repository-comparison');
  const { data: histories } = useSuspenseQuery({
    queryKey: ['github-commit-histories', repositories],
    // No history beats an error boundary: the chart shows it as unavailable
    queryFn: () =>
      loadCommitHistories({ data: { repositories } }).catch(() =>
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
          name: commitsDatasetName.value,
          description: `${commitsDatasetDescription.value} ${repositories.join(', ')}.`,
          keywords: ['i18n', 'GitHub', 'commits', ...repositories],
          isBasedOn: repositories.map(
            (repository) => `https://github.com/${repository}`
          ),
          measurementTechnique: 'git log',
          temporalCoverage: getTemporalCoverage(histories),
          variableMeasured: histories.map(({ name, series }) => ({
            name,
            value: series?.values.at(-1) ?? null,
            unitText: commits.value,
          })),
        })}
      />
      <HistoryChart
        entries={entries}
        isCumulative
        initialYears={5}
        alignedOrigin={sinceFirstCommit}
        unit={totalCommits}
        monthlyUnit={commitsPerMonth}
        title={commitsDatasetName}
        tableCaption={
          <>
            {commitsDatasetName} ({totalCommits})
          </>
        }
        source={commitsSource}
      />
    </>
  );
};

/** Compares the commit history of several GitHub repositories. */
export const GithubCommitsComparison: FC<GithubCommitsComparisonProps> = (
  props
) => (
  <Suspense
    fallback={<HistoryChartPlaceholder rowCount={props.repositories.length} />}
  >
    <GithubCommitsChart {...props} />
  </Suspense>
);
