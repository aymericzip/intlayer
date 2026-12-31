const LOCAL_HOSTNAMES = ['localhost', '127.0.0.1', '0.0.0.0', '[::1]'];

/** Lower-cased host of an absolute URL, or `null` when it has none. */
const getHostname = (url: string | undefined): string | null => {
  try {
    return (url && new URL(url).hostname) || null;
  } catch {
    return null;
  }
};

/**
 * Whether a URL or origin is served by the machine that reads it.
 *
 * @param url - URL, or value of an `Origin` header.
 */
export const isLocalURL = (url: string | undefined): boolean => {
  const hostname = getHostname(url);

  return (
    hostname !== null &&
    (LOCAL_HOSTNAMES.includes(hostname) || hostname.endsWith('.localhost'))
  );
};

/**
 * Whether a request comes from the domain of an application, or one of its
 * subdomains. `www.` is ignored in the application URL.
 *
 * Browsers set `Origin` and pages cannot change it, but any other HTTP client
 * can: this keeps other websites out, not forged requests.
 *
 * @param origin - `Origin` header of the request.
 * @param applicationURL - `auth.applicationURL` of the project.
 * @returns `false` when either is missing or invalid.
 *
 * @example
 * isFromApplicationDomain('https://fr.example.com', 'https://example.com'); // true
 * isFromApplicationDomain('https://other.com', 'https://example.com'); // false
 */
export const isFromApplicationDomain = (
  origin: string | undefined,
  applicationURL: string | undefined
): boolean => {
  const hostname = getHostname(origin);
  const domain = getHostname(applicationURL)?.replace(/^www\./, '');

  if (!hostname || !domain) return false;

  return hostname === domain || hostname.endsWith(`.${domain}`);
};

/** Where the URLs of an application are written, in a file or once resolved. */
type ApplicationURLSource = {
  applicationURL?: string | readonly (string | undefined)[];
  otherApplicationURLs?: readonly string[];
};

/**
 * URLs an application is served on, the main one first.
 *
 * @param source - `auth` section of the configuration, or the settings stored
 * on the project.
 */
export const getApplicationURLs = ({
  applicationURL,
  otherApplicationURLs = [],
}: ApplicationURLSource = {}): string[] => [
  ...new Set(
    [applicationURL, otherApplicationURLs]
      .flat()
      .filter((url): url is string => Boolean(url))
  ),
];
