import type { AuditEvent } from '@intlayer/backend-contract/scan';
import { splitCheckDetails } from '@intlayer/engine/scan/detection';
import type {
  ScanCheckId,
  ScanCheckResult,
  ScanChecks,
  ScanResult,
} from './types';

/** Longest value shown on the row of a check. */
const MAX_VALUE_LENGTH = 48;

type CheckDetails = NonNullable<ScanCheckResult['data']>['successDetails'];

/** Removes the scanned URL from a check key (`url_htmlLang\https://…`). */
export const getCheckId = (key: string): ScanCheckId =>
  key.split('\\')[0] as ScanCheckId;

/** Indexes streamed or stored results, keyed with their URL, by check. */
export const toScanChecks = (
  results: Readonly<Record<string, ScanCheckResult | undefined>>
): ScanChecks =>
  Object.fromEntries(
    Object.entries(results).map(([key, result]) => [getCheckId(key), result])
  );

/** Adds an event of the scan stream to the result received so far. */
export const applyScanEvent = (
  result: ScanResult,
  { type, status, data, score, domainData, cachedAt }: AuditEvent
): ScanResult => ({
  ...result,
  score: score ?? result.score,
  cachedAt: cachedAt ?? result.cachedAt,
  site: domainData ? { ...result.site, ...domainData } : result.site,
  checks: type
    ? { ...result.checks, [getCheckId(type)]: { status, data } }
    : result.checks,
});

/** Whether a value read from the storage is a result of this version. */
export const isScanResult = (value: unknown): value is ScanResult => {
  if (!value || typeof value !== 'object') return false;
  const { url, score, checks } = value as Partial<ScanResult>;

  return (
    typeof url === 'string' &&
    typeof score === 'number' &&
    typeof checks === 'object' &&
    checks !== null
  );
};

/** Details matching the status of a check. */
export const getCheckDetails = (
  result: ScanCheckResult | undefined
): CheckDetails => {
  if (result?.status === 'error') return result.data?.errorsDetails;
  if (result?.status === 'warning') return result.data?.warningsDetails;
  return result?.data?.successDetails;
};

/**
 * Short value found by a passing check: a locale, a URL, a count… The share of
 * unused content is given whatever the status, as it explains it.
 */
export const getCheckValue = (
  result: ScanCheckResult | undefined
): string | number | undefined => {
  const details = getCheckDetails(result);

  if (
    details &&
    typeof details === 'object' &&
    'unusedPercentOfLocale' in details &&
    typeof details.unusedPercentOfLocale === 'string'
  ) {
    return details.unusedPercentOfLocale;
  }
  if (result?.status !== 'success') return undefined;

  if (typeof details === 'string') {
    return details.length <= MAX_VALUE_LENGTH ? details : undefined;
  }
  if (Array.isArray(details)) return details.length;
  if (details && typeof details === 'object') {
    if (typeof details.urlCount === 'number') return details.urlCount;
    if (typeof details.htmlLang === 'string') return details.htmlLang;
  }
  return undefined;
};

/** Reason why a check did not pass, shown without opening it. */
export const getCheckIssue = (
  result: ScanCheckResult | undefined
): string | undefined => {
  if (result?.status !== 'warning' && result?.status !== 'error') {
    return undefined;
  }
  const { message, items } = splitCheckDetails(getCheckDetails(result));

  return message ?? items[0];
};

type Hreflang = { hreflang: string; href: string };

const isHreflang = (value: unknown): value is Hreflang =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as Hreflang).hreflang === 'string' &&
  typeof (value as Hreflang).href === 'string';

/**
 * hreflang links of the page, read from the `url_hreflang` check: the list
 * itself when it passes, `{ issues, hreflangs }` otherwise.
 */
export const getHreflangs = (checks: ScanChecks): Hreflang[] => {
  const details = getCheckDetails(checks.url_hreflang);
  const list =
    details && typeof details === 'object' && 'hreflangs' in details
      ? details.hreflangs
      : details;

  return Array.isArray(list) ? list.filter(isHreflang) : [];
};

export type BundleChunk = {
  filename: string;
  url: string;
  fileSize: string;
  totalLocaleSize: string;
  usedLocaleSize: string;
  unusedLocaleSize: string;
  dictionariesFound: number;
  unusedPercent: string;
};

export type BundleSummary = {
  totalPageSize: string;
  totalUnusedLocaleSize: string;
  unusedPercentOfLocale: string;
  /** Chunks that hold translated content, loaded with the page first. */
  chunks: (BundleChunk & { isMain: boolean })[];
};

/** Sizes measured by the bundle check, if it could run. */
export const getBundleSummary = (
  checks: ScanChecks
): BundleSummary | undefined => {
  const details = getCheckDetails(checks.url_unusedBundleContent);
  if (
    !details ||
    typeof details !== 'object' ||
    !('unusedPercentOfLocale' in details)
  ) {
    return undefined;
  }

  const {
    totalPageSize,
    totalUnusedLocaleSize,
    unusedPercentOfLocale,
    mainBundleChunks = [],
    lazyBundleChunks = [],
  } = details as unknown as Omit<BundleSummary, 'chunks'> & {
    mainBundleChunks?: BundleChunk[];
    lazyBundleChunks?: BundleChunk[];
  };

  return {
    totalPageSize,
    totalUnusedLocaleSize,
    unusedPercentOfLocale,
    chunks: [
      ...mainBundleChunks.map((chunk) => ({ ...chunk, isMain: true })),
      ...lazyBundleChunks.map((chunk) => ({ ...chunk, isMain: false })),
    ].filter(({ dictionariesFound }) => dictionariesFound > 0),
  };
};
