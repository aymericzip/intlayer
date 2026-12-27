'use client';

import { ChevronDown } from '@components/Icons';
import { splitCheckDetails } from '@intlayer/engine/scan/detection';
import { cn } from '@utils/cn';
import { type FC, useState } from 'react';
import { useIntlayer, useLocale } from 'react-intlayer';
import { CodeBlock } from '../IDE';
import { getCheckDetails, getCheckIssue, getCheckValue } from './scanResult';
import { StatusMark } from './StatusMark';
import type { ScanCheckResult } from './types';
import type { ScanCheckDefinition } from './useScanCheckGroups';

const DETAILS_CLASS_NAME =
  'max-h-64 overflow-auto rounded-xl bg-text/5 p-3 text-xs';

/** Everything the check found: a message, links, a list, or raw data. */
const CheckFindings: FC<{ result: ScanCheckResult }> = ({ result }) => {
  const details = getCheckDetails(result);
  const isListOfObjects =
    Array.isArray(details) && details.some((item) => typeof item === 'object');
  const { message, links, items } = isListOfObjects
    ? { message: undefined, links: [], items: [] }
    : splitCheckDetails(details);

  if (!message && links.length === 0 && items.length === 0) {
    return (
      <CodeBlock lang="json" dir="ltr" className={DETAILS_CLASS_NAME}>
        {JSON.stringify(details, null, 2)}
      </CodeBlock>
    );
  }

  return (
    <>
      {message && (
        <p dir="auto" className="wrap-anywhere text-text">
          {message}
        </p>
      )}
      {links.length > 0 && (
        <CodeBlock lang="html" dir="ltr" className={DETAILS_CLASS_NAME}>
          {links.join('\n')}
        </CodeBlock>
      )}
      {items.length > 0 && (
        <ul dir="ltr" className={cn('flex flex-col gap-1', DETAILS_CLASS_NAME)}>
          {items.map((item) => (
            <li key={item} className="font-mono wrap-anywhere">
              {item}
            </li>
          ))}
        </ul>
      )}
    </>
  );
};

type CheckRowProps = Omit<ScanCheckDefinition, 'id'> & {
  result?: ScanCheckResult;
  isScanning: boolean;
};

/** Check with the value it found, or why it failed. Opens on the details. */
export const CheckRow: FC<CheckRowProps> = ({
  label,
  description,
  result,
  isScanning,
}) => {
  const { resultTitle } = useIntlayer('scan-report');
  const { locale } = useLocale();
  // The details are only mounted on demand: they load a syntax highlighter.
  const [isOpen, setIsOpen] = useState(false);

  const value = getCheckValue(result);
  const issue = getCheckIssue(result);
  const details = getCheckDetails(result);
  // A value on the row says it all, except for the size of a list.
  const hasFindings =
    details !== undefined &&
    details !== null &&
    typeof details !== 'boolean' &&
    (value === undefined || Array.isArray(details));

  return (
    <details
      className="group/check border-t border-text/8 first:border-t-0"
      onToggle={({ currentTarget }) => setIsOpen(currentTarget.open)}
    >
      <summary className="-mx-3 flex cursor-pointer list-none items-start gap-3 rounded-lg px-3 py-3 transition-colors hover:bg-text/4 focus-visible:outline-2 focus-visible:outline-text [&::-webkit-details-marker]:hidden">
        <StatusMark status={result?.status} isScanning={isScanning} />
        <span className="flex min-w-0 flex-1 flex-col gap-1 @md:flex-row @md:flex-wrap @md:items-baseline @md:justify-between @md:gap-x-4">
          <span className="text-sm font-medium text-text">{label}</span>
          {value !== undefined && (
            <bdi
              dir="ltr"
              className="max-w-full truncate font-mono text-xs text-muted-foreground"
            >
              {typeof value === 'number'
                ? new Intl.NumberFormat(locale).format(value)
                : value}
            </bdi>
          )}
          {issue && (
            <span
              dir="auto"
              className="text-sm leading-relaxed wrap-anywhere text-muted-foreground group-open/check:hidden @md:w-full"
            >
              {issue}
            </span>
          )}
        </span>
        <ChevronDown
          aria-hidden
          className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform group-open/check:rotate-180 motion-reduce:transition-none"
        />
      </summary>
      {isOpen && (
        <div className="flex flex-col gap-3 ps-8 pb-5 text-sm leading-relaxed text-muted-foreground">
          {hasFindings && result && (
            <>
              <h4 className="font-medium text-text">{resultTitle}</h4>
              <CheckFindings result={result} />
            </>
          )}
          {description && (
            <div className="flex flex-col gap-3 [&_strong]:font-medium [&_strong]:text-text">
              {description}
            </div>
          )}
        </div>
      )}
    </details>
  );
};
