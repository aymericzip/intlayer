import { RotateCw } from '@components/Icons';
import { relativeTime } from 'intlayer/format';
import type { FC } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { AnimatedNumber } from '../AnimatedNumber';
import { Button } from '../Button';
import { Tag } from '../Tag';
import { ScoreSquares } from './ScoreSquares';
import { StatusMark } from './StatusMark';
import type { ScanProgress, ScanResult } from './types';

const COUNTED_STATUSES = ['success', 'warning', 'error'] as const;

/** Largest whole unit elapsed since a date. */
const getElapsedUnit = (date: Date): Intl.RelativeTimeFormatUnit => {
  const elapsedSeconds = (Date.now() - date.getTime()) / 1000;
  if (elapsedSeconds < 60) return 'second';
  if (elapsedSeconds < 3600) return 'minute';
  return 'hour';
};

type ScanVerdictProps = {
  result: ScanResult;
  /** Progress of the scan, `null` once it is complete. */
  progress: ScanProgress | null;
  onRerun?: () => void;
};

/** Progress of the scan, then its score and the number of checks by status. */
export const ScanVerdict: FC<ScanVerdictProps> = ({
  result: { score, checks, cachedAt },
  progress,
  onRerun,
}) => {
  const { statuses } = useIntlayer('scan-report');
  const { score: scoreContent, status: getVerdict } =
    useIntlayer('analyzer-results');
  const { cachedResult, cacheDescription, rerun } = useIntlayer(
    'cached-result-notice'
  );
  const { locale } = useLocale();

  const value = progress ? progress.percent : score;
  const verdict = getVerdict(score);
  const results = Object.values(checks);
  const cachedDate = cachedAt ? new Date(cachedAt) : undefined;

  return (
    <header className="flex flex-col gap-8 p-6 @xl:flex-row @xl:items-center @xl:gap-12 @3xl:p-10">
      <ScoreSquares
        value={value}
        isGrowing={progress !== null}
        className="w-36 shrink-0 @3xl:w-48"
      />

      <div className="flex min-w-0 flex-1 flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <p dir="ltr" className="flex items-baseline gap-2">
            <span className="sr-only">{scoreContent.title}</span>
            <span className="text-7xl leading-none font-medium tracking-tight text-text tabular-nums @3xl:text-8xl">
              <AnimatedNumber value={value} />
            </span>
            <span className="text-xl text-muted-foreground">
              {progress ? '%' : '/100'}
            </span>
          </p>
          {!progress && (
            <Tag color={verdict.color.value} size="md">
              {verdict.label}
            </Tag>
          )}
        </div>

        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          {COUNTED_STATUSES.map((status) => (
            <li key={status} className="flex items-center gap-2 text-sm">
              <StatusMark status={status} />
              <span aria-hidden className="text-muted-foreground">
                {statuses[status]}
              </span>
              <span className="font-medium text-text tabular-nums">
                <AnimatedNumber
                  value={
                    results.filter((check) => check?.status === status).length
                  }
                />
              </span>
            </li>
          ))}
        </ul>

        <div
          aria-live="polite"
          className="flex min-h-8 flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground"
        >
          {progress ? (
            <span dir="ltr">{progress.message}</span>
          ) : (
            <>
              {cachedDate && (
                <span title={cacheDescription.value}>
                  {cachedResult({
                    time: relativeTime(new Date(), cachedDate, {
                      locale,
                      unit: getElapsedUnit(cachedDate),
                      numeric: 'auto',
                    }),
                  })}
                </span>
              )}
              {onRerun && (
                <Button
                  label={rerun.value}
                  variant="outline"
                  color="text"
                  size="sm"
                  roundedSize="full"
                  Icon={RotateCw}
                  onClick={onRerun}
                >
                  {rerun}
                </Button>
              )}
            </>
          )}
        </div>
      </div>
    </header>
  );
};
