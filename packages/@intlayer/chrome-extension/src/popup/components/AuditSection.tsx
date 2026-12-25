import { Button } from '@intlayer/design-system/button';
import {
  ScanErrorMessage,
  ScoreSquares,
  StatusMark,
} from '@intlayer/design-system/scan-report';
import { splitCheckDetails } from '@intlayer/engine/scan/detection';
import type { FunctionComponent } from 'preact';
import { useIntlayer, useLocale } from 'preact-intlayer';
import { formatElapsedTime } from '../../format/formatElapsedTime';
import {
  baseCheckType,
  checkSection,
  fallbackCheckLabel,
  getCheckDetails,
  getCheckIssueLines,
} from '../../scan/checkLabels';
import type { MergedAuditData } from '../../scan/types';
import type { AuditScan } from '../useAuditScan';
import { DetailsPopover } from './DetailsPopover';

const sectionOrder = ['page', 'domain', 'robots', 'sitemap'] as const;

/**
 * Full details of a check (message, offending links, listed items), or the
 * raw payload as JSON when it has none of them (bundle summaries…).
 */
const CheckDetails: FunctionComponent<{ details: unknown }> = ({ details }) => {
  const { message, links, items } = splitCheckDetails(details);

  if (!message && links.length === 0 && items.length === 0) {
    return (
      <pre
        dir="ltr"
        className="m-0 font-mono text-[11px] break-all whitespace-pre-wrap"
      >
        {JSON.stringify(details, null, 2)}
      </pre>
    );
  }

  return (
    <>
      {message && <p className="m-0 font-medium text-text">{message}</p>}
      {links.length > 0 && (
        <pre
          dir="ltr"
          className="m-0 rounded-lg bg-text/5 p-3 font-mono text-[11px] break-all whitespace-pre-wrap"
        >
          {links.join('\n')}
        </pre>
      )}
      {items.length > 0 && (
        <ul className="m-0 flex list-disc flex-col gap-1 ps-4">
          {items.map((item) => (
            <li key={item} className="break-all">
              {item}
            </li>
          ))}
        </ul>
      )}
    </>
  );
};

/** Keeps one check type per section and base type, in streaming order. */
const groupCheckTypes = (mergedData: MergedAuditData) => {
  const groups: Partial<Record<(typeof sectionOrder)[number], string[]>> = {};

  for (const type of Object.keys(mergedData)) {
    const section = checkSection(baseCheckType(type));
    const sectionTypes = groups[section] ?? [];
    groups[section] = sectionTypes;

    // The same base check can be streamed for several URLs — keep one row.
    if (
      sectionTypes.some(
        (existingType) => baseCheckType(existingType) === baseCheckType(type)
      )
    ) {
      continue;
    }

    sectionTypes.push(type);
  }

  return groups;
};

/**
 * Backend audit results: run button, live progress, score and the streamed
 * checks grouped by section.
 */
export const AuditSection: FunctionComponent<{
  scan: AuditScan;
  tabUrl: string | null;
}> = ({ scan, tabUrl }) => {
  const {
    runAudit,
    runAgain,
    cancel,
    scoreTitle,
    scoreLabel,
    localesDiscovered,
    sectionTitles,
    checkLabels,
  } = useIntlayer('audit-section');
  const { locale } = useLocale();
  const hasResults = Object.keys(scan.mergedData).length > 0;
  const groups = groupCheckTypes(scan.mergedData);
  const discoveredLocaleCount = scan.domainData?.discoveredLocales?.length ?? 0;

  const getCheckLabel = (type: string) => {
    const base = baseCheckType(type);

    return base in checkLabels
      ? checkLabels[base as keyof typeof checkLabels]
      : fallbackCheckLabel(type);
  };

  const runButtonLabel = hasResults ? runAgain : runAudit;

  const displayedValue = scan.isScanning ? scan.progress : scan.score;

  return (
    <div className="flex flex-col gap-6">
      {(scan.isScanning || hasResults) && (
        <div className="flex items-center gap-5">
          <ScoreSquares
            value={displayedValue}
            isGrowing={scan.isScanning}
            className="w-24 shrink-0 gap-0.5"
          />
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <p
              dir="ltr"
              className="m-0 flex items-baseline gap-1 rtl:justify-end"
            >
              <span
                aria-hidden
                className="text-5xl leading-none font-medium tracking-tight text-text tabular-nums"
              >
                {displayedValue}
              </span>
              <span aria-hidden className="text-sm text-muted-foreground">
                {scan.isScanning ? '%' : '/100'}
              </span>
              {!scan.isScanning && (
                <span className="sr-only">
                  {scoreLabel({ score: scan.score })}
                </span>
              )}
            </p>
            <div
              aria-live="polite"
              className="flex flex-col gap-0.5 text-xs text-muted-foreground"
            >
              {scan.isScanning ? (
                <bdi>{scan.stepMessage}</bdi>
              ) : (
                <>
                  <span>{scoreTitle}</span>
                  {discoveredLocaleCount > 0 && (
                    <span>
                      {localesDiscovered({ count: discoveredLocaleCount })}
                    </span>
                  )}
                  {scan.cachedAt && (
                    <span>{formatElapsedTime(scan.cachedAt, locale)}</span>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {scan.error && (
        <ScanErrorMessage
          error={{ origin: 'request', message: scan.error }}
          className="m-0 text-start"
        />
      )}

      {scan.isScanning ? (
        <Button
          label={cancel.value}
          variant="outline"
          color="text"
          roundedSize="full"
          isFullWidth
          onClick={scan.cancelScan}
        >
          {cancel}
        </Button>
      ) : (
        <Button
          label={runButtonLabel.value}
          variant={hasResults ? 'outline' : 'default'}
          color="text"
          roundedSize="full"
          isFullWidth
          disabled={!tabUrl}
          // "Run again" bypasses the one-hour backend cache.
          onClick={() =>
            tabUrl && scan.startScan(tabUrl, { refresh: hasResults })
          }
        >
          {runButtonLabel}
        </Button>
      )}

      {sectionOrder.map((section) => {
        const checkTypes = groups[section];

        if (!checkTypes || checkTypes.length === 0) return null;

        return (
          <div key={section} className="flex flex-col gap-2">
            <h3 className="m-0 text-sm font-medium text-text">
              {sectionTitles[section]}
            </h3>
            <ul className="m-0 flex list-none flex-col p-0">
              {checkTypes.map((type) => {
                const check = scan.mergedData[type];
                const [issueLine] = getCheckIssueLines(check);
                const details = getCheckDetails(check);

                const row = (
                  <span className="flex items-start gap-3 py-1.5">
                    <StatusMark status={check?.status} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-text">
                        {getCheckLabel(type)}
                      </span>
                      {issueLine && (
                        <span className="block truncate text-xs text-muted-foreground">
                          <bdi>{issueLine}</bdi>
                        </span>
                      )}
                    </span>
                  </span>
                );

                return (
                  <li key={type}>
                    {details === undefined ? (
                      row
                    ) : (
                      <DetailsPopover
                        identifier={`audit-check-${type.replace(/[^\w-]/g, '-')}`}
                        trigger={row}
                      >
                        <CheckDetails details={details} />
                      </DetailsPopover>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </div>
  );
};
