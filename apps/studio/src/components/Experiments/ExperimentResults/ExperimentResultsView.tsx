import type { ExperimentAPI } from '@intlayer/backend-contract/experiment';
import { useGetExperimentStats } from '@intlayer/design-system/api';
import { Container } from '@intlayer/design-system/container';
import { TriangleAlert } from '@intlayer/design-system/icons';
import type { FC, ReactNode } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { ProgressBar } from '#components/Database/ProgressBar';
import { PageError } from '#components/PageStates/PageStates';
import { ExperimentResultsSkeleton } from '../ExperimentSkeletons';
import {
  formatArmValue,
  formatCount,
  getSampleProgress,
} from '../utils/experimentUtils';
import { PromotePanel } from './PromotePanel';
import { ResultsChart } from './ResultsChart';
import { ResultsTable } from './ResultsTable';
import { SegmentResults } from './SegmentResults';

/** Warning above the results, in the style of the table banners. */
const ResultsBanner: FC<{ title: ReactNode; children: ReactNode }> = ({
  title,
  children,
}) => (
  <Container roundedSize="xl" border borderColor="warning" padding="md">
    <div className="flex items-start gap-3 text-sm">
      <TriangleAlert
        className="mt-0.5 size-4 shrink-0 text-warning"
        aria-hidden
      />
      <div className="flex flex-col gap-1">
        <p className="font-medium">{title}</p>
        <p className="text-neutral">{children}</p>
      </div>
    </div>
  </Container>
);

/** Verdict, table per arm, daily curve, breakdowns, warnings and promotion. */
export const ExperimentResultsView: FC<{ experiment: ExperimentAPI }> = ({
  experiment,
}) => {
  const { locale } = useLocale();
  const { results: content } = useIntlayer('experiments-dashboard');
  const isStarted = experiment.status !== 'draft';
  const resultsQuery = useGetExperimentStats(experiment.key, {
    enabled: isStarted,
    refetchInterval: experiment.status === 'running' ? 5 * 60 * 1000 : false,
  });

  if (!isStarted) {
    return (
      <p className="px-4 text-sm text-neutral md:px-10">
        {content.verdictSentence.notStarted}
      </p>
    );
  }

  if (resultsQuery.isPending) return <ExperimentResultsSkeleton />;

  const results = resultsQuery.data?.data;

  if (resultsQuery.isError || !results) {
    return (
      <div className="flex flex-1 flex-col px-4 md:px-10">
        <PageError onRetry={() => resultsQuery.refetch()} />
      </div>
    );
  }

  const { verdict } = results;
  // A flagged imbalance cancels the verdict (spec 6.4)
  const state = results.sampleRatioMismatch.detected
    ? 'inconclusive'
    : verdict.state;
  const winnerValue = state === 'winner' ? verdict.winnerValue : undefined;
  const sentence =
    winnerValue !== undefined
      ? content.verdictSentence.winner({ value: formatArmValue(winnerValue) })
      : content.verdictSentence[state === 'winner' ? 'inconclusive' : state];

  const remainingSample = state === 'collecting' ? verdict.remainingSample : 0;
  const progress = getSampleProgress(results.arms, remainingSample);
  const progressLabel = content.sampleProgress({
    count: formatCount(remainingSample, locale),
  });

  return (
    <div className="flex flex-col gap-10 px-4 pb-10 md:px-10">
      <header className="flex max-w-xl flex-col gap-3" aria-live="polite">
        <h3 className="text-xl font-medium">{sentence}</h3>
        {remainingSample > 0 && (
          <>
            <ProgressBar
              label={String(progressLabel)}
              processed={progress.collected}
              total={progress.required}
            />
            <p className="text-sm text-neutral">{progressLabel}</p>
          </>
        )}
      </header>

      {(results.sampleRatioMismatch.detected ||
        results.contentChanged.detected) && (
        <div className="flex flex-col gap-3">
          {results.sampleRatioMismatch.detected && (
            <ResultsBanner title={content.banners.srmTitle}>
              {content.banners.srmBody}
            </ResultsBanner>
          )}
          {results.contentChanged.detected && (
            <ResultsBanner title={content.banners.contentTitle}>
              {content.banners.contentBody}{' '}
              <code dir="ltr">{results.contentChanged.targets.join(', ')}</code>
            </ResultsBanner>
          )}
        </div>
      )}

      <div className="flex flex-col gap-3">
        <ResultsTable arms={results.arms} winnerValue={winnerValue} />
        <p className="px-4 text-xs text-neutral">
          {content.computedAt({
            date: new Intl.DateTimeFormat(locale, {
              dateStyle: 'medium',
              timeStyle: 'short',
            }).format(new Date(results.computedAt)),
          })}
        </p>
      </div>

      <PromotePanel experiment={experiment} winnerValue={winnerValue} />
      <ResultsChart results={results} />
      <SegmentResults results={results} />
    </div>
  );
};
