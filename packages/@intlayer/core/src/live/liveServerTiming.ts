/** Name of the `Server-Timing` metric telling a page what changed. */
export const LIVE_SERVER_TIMING_NAME = 'intlayer-live';

/**
 * A page older than this comes from a cache: its metric is ignored, and the
 * page reads `/state` instead.
 */
export const LIVE_SERVER_TIMING_MAX_AGE_MS = 60_000;

/** Proxies reject large response headers: longer metrics are left out. */
export const LIVE_SERVER_TIMING_MAX_LENGTH = 2048;

/**
 * `Server-Timing` metric holding the dictionaries changed since the build, sent
 * by `intlayer live` with each page. A script can read it before the page
 * renders, without a request. `dur` is the time of the answer.
 *
 * @param changedRevisions - Revision of each changed dictionary, by key.
 * @param now - Time of the answer.
 * @returns The metric, or `undefined` when it is too long for a header.
 *
 * @example
 * getLiveServerTiming({ home: 'k2x9' }, 1767139200000);
 * // 'intlayer-live;dur=1767139200000;desc="home=k2x9"'
 */
export const getLiveServerTiming = (
  changedRevisions: Record<string, string>,
  now: number
): string | undefined => {
  const description = Object.entries(changedRevisions)
    .map((entry) => entry.map(encodeURIComponent).join('='))
    .join('&');
  const metric = `${LIVE_SERVER_TIMING_NAME};dur=${now};desc="${description}"`;

  return metric.length > LIVE_SERVER_TIMING_MAX_LENGTH ? undefined : metric;
};
