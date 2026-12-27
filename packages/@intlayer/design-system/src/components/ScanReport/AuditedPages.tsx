import { ChevronDown, Pause, Play, Square } from '@components/Icons';
import type { GetRecursiveAuditStatusResult } from '@intlayer/api/audit';
import type { AuditEvent } from '@intlayer/backend-contract/scan';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { Button } from '../Button';
import { applyScanEvent, getCheckIssue } from './scanResult';
import { StatusMark } from './StatusMark';
import type { ScanResult } from './types';
import type { useFullSiteAudit } from './useFullSiteAudit';
import { useScanCheckGroups } from './useScanCheckGroups';

type AuditedPage = GetRecursiveAuditStatusResult['pages'][number];

const PASSING_SCORE = 90;
const AVERAGE_SCORE = 70;

const getPageStatus = ({
  status,
  score,
}: AuditedPage): 'success' | 'warning' | 'error' | undefined => {
  if (status === 'failed') return 'error';
  if (score === undefined) return undefined;
  if (score >= PASSING_SCORE) return 'success';
  return score >= AVERAGE_SCORE ? 'warning' : 'error';
};

/** Audited page, opening on the checks that did not pass. */
const AuditedPageRow: FC<{ page: AuditedPage; isActive: boolean }> = ({
  page,
  isActive,
}) => {
  const groups = useScanCheckGroups();
  const { checks } = ((page.results ?? []) as AuditEvent[]).reduce<ScanResult>(
    applyScanEvent,
    { url: page.url, score: 0, checks: {} }
  );
  const failedChecks = groups
    .flatMap((group) => group.checks)
    .filter(({ id }) => getCheckIssue(checks[id]) !== undefined);
  const hasDetails = failedChecks.length > 0 || Boolean(page.error);

  const content = (
    <>
      <StatusMark status={getPageStatus(page)} isScanning={isActive} />
      <span
        dir="ltr"
        className="min-w-0 flex-1 truncate text-start font-mono text-xs text-text"
      >
        {page.url}
      </span>
      {page.score !== undefined && (
        <bdi dir="ltr" className="text-sm text-muted-foreground tabular-nums">
          <span className="font-medium text-text">{page.score}</span>/100
        </bdi>
      )}
    </>
  );

  if (!hasDetails) {
    return <div className="flex items-center gap-3 py-3 pe-7">{content}</div>;
  }

  return (
    <details className="group/page">
      <summary className="flex cursor-pointer list-none items-center gap-3 py-3 focus-visible:outline-2 focus-visible:outline-text [&::-webkit-details-marker]:hidden">
        {content}
        <ChevronDown
          aria-hidden
          className="size-4 shrink-0 text-muted-foreground transition-transform group-open/page:rotate-180"
        />
      </summary>
      <ul className="flex flex-col gap-3 ps-8 pb-4 text-sm">
        {page.error && (
          <li className="wrap-anywhere text-error">{page.error}</li>
        )}
        {failedChecks.map(({ id, label }) => (
          <li key={id} className="flex items-start gap-3">
            <StatusMark status={checks[id]?.status} />
            <span className="flex min-w-0 flex-col">
              <span className="font-medium text-text">{label}</span>
              <span dir="auto" className="wrap-anywhere text-muted-foreground">
                {getCheckIssue(checks[id])}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </details>
  );
};

type AuditedPagesProps = Pick<
  ReturnType<typeof useFullSiteAudit>,
  'isActive' | 'isPaused' | 'isControlling' | 'control'
> & {
  audit: GetRecursiveAuditStatusResult;
};

/** Progress of a full site audit, with the score of each page. */
export const AuditedPages: FC<AuditedPagesProps> = ({
  audit: { job, pages },
  isActive,
  isPaused,
  isControlling,
  control,
}) => {
  const { title, pagesAudited, pauseButton, resumeButton, stopButton } =
    useIntlayer('recursive-audit-results');

  return (
    <section className="flex flex-col gap-5 border-t border-text/10 p-6 @3xl:px-10 @3xl:py-8">
      <div className="flex items-center gap-2">
        <h3 className="me-auto text-lg font-medium text-text">{title}</h3>
        {isActive && (
          <>
            <Button
              label={isPaused ? resumeButton.value : pauseButton.value}
              Icon={isPaused ? Play : Pause}
              variant="hoverable"
              color="text"
              size="icon-md"
              disabled={isControlling}
              onClick={() => control(isPaused ? 'resume' : 'pause')}
            />
            <Button
              label={stopButton.value}
              Icon={Square}
              variant="hoverable"
              color="text"
              size="icon-md"
              disabled={isControlling}
              onClick={() => control('cancel')}
            />
          </>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <div className="h-1.5 overflow-hidden rounded-full bg-text/8">
          <div
            className="h-full rounded-full bg-text transition-[width] duration-500 ease-out motion-reduce:transition-none"
            style={{ width: `${job.progress}%` }}
          />
        </div>
        <p aria-live="polite" className="text-sm text-muted-foreground">
          <bdi dir="ltr" className="tabular-nums">
            {job.completedPageCount} / {job.totalPageCount}
          </bdi>{' '}
          {pagesAudited}
        </p>
      </div>

      <div className="flex flex-col divide-y divide-text/8">
        {pages.map((page) => (
          <AuditedPageRow
            key={page.url}
            page={page}
            isActive={isActive && !isPaused}
          />
        ))}
      </div>
    </section>
  );
};
