/** The parts of a URL the localization reads. */
export type ParsedPath = { pathname: string; search: string; hash: string };

/**
 * A path the URL API returns as is: no query, no hash, no `.` or `..` segment,
 * and no character to encode.
 */
const PLAIN_PATH_PATTERN = /^(?:\/[\w~@:-][\w~@:.-]*)*\/?$/;

/**
 * Splits a path, or an absolute URL, into its pathname, query and hash.
 *
 * Most links are plain paths, which skip the URL API: it costs more than the
 * localization itself.
 */
export const parsePath = (url: string): ParsedPath =>
  url && PLAIN_PATH_PATTERN.test(url)
    ? { pathname: url, search: '', hash: '' }
    : new URL(url, 'http://e.com');
