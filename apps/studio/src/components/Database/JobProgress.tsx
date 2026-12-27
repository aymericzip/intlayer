import type { DatabaseJobAPI } from '@intlayer/backend-contract/database';
import {
  useControlDatabaseJob,
  useGetDatabaseJob,
} from '@intlayer/design-system/api';
import { Button } from '@intlayer/design-system/button';
import { Container } from '@intlayer/design-system/container';
import { Pause, Play, Square } from '@intlayer/design-system/icons';
import { getAppDatabaseRecordRoute } from '@intlayer/design-system/routes';
import { formatFieldLabel } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { Link } from '#components/Link/Link';
import { CopyableId } from './CopyableId';
import { ProgressBar } from './ProgressBar';

/** Statuses of a job still moving. */
const ACTIVE_STATUSES: ReadonlySet<DatabaseJobAPI['status']> = new Set([
  'queued',
  'running',
  'paused',
]);

/** Whether a job still moves. */
export const isActiveJob = (job: Pick<DatabaseJobAPI, 'status'>): boolean =>
  ACTIVE_STATUSES.has(job.status);

type JobProgressProps = {
  /** Job as first returned; its progress is then read from the server. */
  job: DatabaseJobAPI;
};

/**
 * Progress of a background job: translation (UI-45), migration between
 * environments (UI-63) or end of an A/B test (UI-72). The state comes from the
 * server, so it survives a reload. Failures are listed with their reason and
 * a link to the record (UI-46).
 */
export const JobProgress: FC<JobProgressProps> = ({ job: initialJob }) => {
  const { locale } = useLocale();
  const { jobs, actions } = useIntlayer('database-common');
  // Refreshed by the hook while the job moves
  const jobQuery = useGetDatabaseJob(initialJob.id);
  const controlJob = useControlDatabaseJob();
  const job = jobQuery.data?.data?.job ?? initialJob;
  const numberFormat = new Intl.NumberFormat(locale);
  const isActive = isActiveJob(job);
  const title = jobs.types[job.type].value;

  return (
    <Container
      roundedSize="2xl"
      border
      borderColor="neutral"
      padding="md"
      gap="md"
      aria-live="polite"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-medium">
          {title}
          {job.table && (
            <span className="ms-2 text-neutral" dir="ltr">
              {formatFieldLabel(job.table)}
            </span>
          )}
        </span>
        <span className="text-sm">{jobs.statuses[job.status]}</span>
      </div>
      <ProgressBar processed={job.processed} total={job.total} label={title} />
      <span className="text-xs text-neutral">
        {jobs.progress({
          processed: numberFormat.format(job.processed),
          total: numberFormat.format(job.total),
        })}
      </span>
      {job.progressByLocale && (
        <ul className="grid gap-2 sm:grid-cols-2">
          {Object.entries(job.progressByLocale).map(
            ([progressLocale, progress]) => (
              <li key={progressLocale} className="flex flex-col gap-1 text-xs">
                <span dir="ltr">
                  {progressLocale} {numberFormat.format(progress.processed)} /{' '}
                  {numberFormat.format(progress.total)}
                </span>
                <ProgressBar
                  processed={progress.processed}
                  total={progress.total}
                  label={`${title} ${progressLocale}`}
                />
              </li>
            )
          )}
        </ul>
      )}
      {job.report && (
        <dl className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
          {Object.entries(job.report).map(([outcome, count]) => (
            <div key={outcome} className="flex gap-1">
              <dt className="text-neutral">{outcome}</dt>
              <dd>{numberFormat.format(count)}</dd>
            </div>
          ))}
        </dl>
      )}
      {isActive && (
        <div className="flex flex-wrap gap-2">
          {job.status === 'paused' ? (
            <Button
              label={actions.resume.value}
              variant="outline"
              color="text"
              size="sm"
              Icon={Play}
              isLoading={controlJob.isPending}
              onClick={() =>
                controlJob.mutate({ jobId: job.id, action: 'resume' })
              }
            >
              {actions.resume}
            </Button>
          ) : (
            <Button
              label={actions.pause.value}
              variant="outline"
              color="text"
              size="sm"
              Icon={Pause}
              isLoading={controlJob.isPending}
              onClick={() =>
                controlJob.mutate({ jobId: job.id, action: 'pause' })
              }
            >
              {actions.pause}
            </Button>
          )}
          <Button
            label={actions.cancel.value}
            variant="outline"
            color="error"
            size="sm"
            Icon={Square}
            isLoading={controlJob.isPending}
            onClick={() =>
              controlJob.mutate({ jobId: job.id, action: 'cancel' })
            }
          >
            {actions.cancel}
          </Button>
        </div>
      )}
      {job.failures.length > 0 && (
        <details>
          <summary className="cursor-pointer text-sm text-error">
            {jobs.failures({ count: job.failures.length })}
          </summary>
          <ul className="mt-2 flex flex-col gap-1 text-xs">
            {job.failures.map((failure) => (
              <li
                key={`${failure.table ?? ''}-${failure.recordId ?? ''}-${failure.locale ?? ''}-${failure.reason}`}
                className="flex flex-wrap gap-2"
              >
                {failure.recordId && (failure.table ?? job.table) ? (
                  <Link
                    to={getAppDatabaseRecordRoute(
                      failure.table ?? job.table ?? '',
                      failure.recordId
                    )}
                    label={failure.recordId}
                    color="text"
                    underlined
                  >
                    <CopyableId id={failure.recordId} />
                  </Link>
                ) : null}
                {failure.locale && <span dir="ltr">{failure.locale}</span>}
                <span className="text-neutral">
                  {jobs.failureReasons[
                    failure.reason as keyof typeof jobs.failureReasons
                  ] ?? failure.reason}
                </span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </Container>
  );
};
