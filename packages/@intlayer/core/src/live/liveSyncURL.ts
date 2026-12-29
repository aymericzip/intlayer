import { liveContent } from '@intlayer/config/built';

/**
 * Set by `intlayer live` for the `--with` process: the origin the application
 * server reaches `intlayer live` at (`http://127.0.0.1:3000`).
 */
export const LIVE_SYNC_URL_ENVIRONMENT_VARIABLE = 'INTLAYER_LIVE_SYNC_URL';

/** Path prefix of every live route, on the proxy and on the own port alike. */
export const LIVE_ROUTE_PREFIX = '/_intlayer';

export const LIVE_STATE_PATH = '/state';

export const LIVE_EVENTS_PATH = '/events';

export const LIVE_DICTIONARIES_PATH = '/dictionaries';

/** Runs the functions of the `.db` files (`POST`). */
export const LIVE_DATABASE_FUNCTIONS_PATH = '/db';

/** Reads of the public tables: the path of the backend, after the prefix. */
export const LIVE_DATABASE_READS_PATH = '/api/public/database';

/** Set on the reads `intlayer live` answers: anything else is another server. */
export const LIVE_DATABASE_HEADER = 'X-Intlayer-Database';

const trimTrailingSlashes = (url: string): string => url.replace(/\/+$/, '');

/**
 * The `liveContent` of the built configuration. Read in a try: a test double of
 * `@intlayer/config/built` (vitest) throws on a missing export.
 */
const readLiveContentConfiguration = (): typeof liveContent | undefined => {
  try {
    return liveContent;
  } catch {
    return undefined;
  }
};

/** Whether the built configuration enables Live Content. */
export const isLiveContentEnabled = (): boolean =>
  Boolean(readLiveContentConfiguration()?.enabled);

/** Whether the code runs on a server (no `window`). */
export const isServerEnvironment = (): boolean => typeof window === 'undefined';

/**
 * The origin set by `intlayer live` for its `--with` process, if any.
 *
 * @returns The origin without trailing slash.
 */
export const readInternalLiveSyncURL = (): string | undefined => {
  if (typeof process === 'undefined') return undefined;

  const internalURL = process.env?.[LIVE_SYNC_URL_ENVIRONMENT_VARIABLE];

  return internalURL ? trimTrailingSlashes(internalURL) : undefined;
};

/**
 * Base URL of the live routes (`<origin>/_intlayer`), or `undefined` when
 * live sync is off. Without `liveContent.url`, the browser uses the origin
 * of the page; a server uses the origin set by `intlayer live`.
 *
 * @example
 * // liveContent.url unset, in the browser
 * getLiveSyncBaseURL(); // '/_intlayer'
 * // liveContent.url: 'http://localhost:4000'
 * getLiveSyncBaseURL(); // 'http://localhost:4000/_intlayer'
 */
export const getLiveSyncBaseURL = (): string | undefined => {
  const liveSyncConfiguration = readLiveContentConfiguration();

  if (!liveSyncConfiguration?.enabled) return undefined;

  const liveSyncURL = liveSyncConfiguration.url
    ? trimTrailingSlashes(liveSyncConfiguration.url)
    : undefined;

  if (isServerEnvironment()) {
    const origin = readInternalLiveSyncURL() ?? liveSyncURL;

    return origin ? `${origin}${LIVE_ROUTE_PREFIX}` : undefined;
  }

  return `${liveSyncURL ?? ''}${LIVE_ROUTE_PREFIX}`;
};

/**
 * URL of one locale of a dictionary at a revision. The revision makes the
 * response cacheable for good.
 *
 * @example
 * getLiveDictionaryURL('/_intlayer', 'home', 'fr', 'k2x9');
 * // '/_intlayer/dictionaries/home/fr?revision=k2x9'
 */
export const getLiveDictionaryURL = (
  baseURL: string,
  key: string,
  locale: string,
  revision: string
): string =>
  `${baseURL}${LIVE_DICTIONARIES_PATH}/${encodeURIComponent(key)}/${encodeURIComponent(locale)}?revision=${encodeURIComponent(revision)}`;

/**
 * Reads a state tag from an ETag (`W/"k2x9"`) or an event id (`k2x9`).
 */
export const normalizeLiveStateTag = (
  value: string | null | undefined
): string | undefined =>
  value ? value.replace(/^W\//, '').replace(/^"|"$/g, '') : undefined;
