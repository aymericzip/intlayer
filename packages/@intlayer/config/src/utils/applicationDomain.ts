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

/** Application URL split into the main one and the others. */
export type ApplicationURLs<URLString extends string = string> = {
  /** Opened by the editor, the screenshots and the setup checks. */
  applicationURL?: URLString;
  /** Other sites of the same application. */
  additionalApplicationURLs?: URLString[];
};

/**
 * Splits the value of `auth.applicationURL`: the first URL is the main one.
 * Empty values, such as unset environment variables, are ignored.
 *
 * @param applicationURL - One URL, or the URLs of every domain.
 *
 * @example
 * splitApplicationURL(['https://example.com', 'https://example.fr']);
 * // {
 * //   applicationURL: 'https://example.com',
 * //   additionalApplicationURLs: ['https://example.fr'],
 * // }
 */
export const splitApplicationURL = <URLString extends string>(
  applicationURL: URLString | readonly URLString[] | undefined
): ApplicationURLs<URLString> => {
  const [mainURL, ...additionalURLs] = new Set(
    [applicationURL ?? []].flat().filter(Boolean) as URLString[]
  );

  return {
    applicationURL: mainURL,
    ...(additionalURLs.length > 0 && {
      additionalApplicationURLs: additionalURLs,
    }),
  };
};

/**
 * Every URL of an application, the main one first.
 *
 * @param applicationURLs - Result of {@link splitApplicationURL}, or the
 * settings of a project storing the same fields.
 */
export const getApplicationURLs = (
  applicationURLs:
    | {
        applicationURL?: string;
        additionalApplicationURLs?: readonly string[];
      }
    | null
    | undefined
): string[] =>
  [
    applicationURLs?.applicationURL,
    ...(applicationURLs?.additionalApplicationURLs ?? []),
  ].filter((url): url is string => Boolean(url));

/**
 * Whether a request comes from a domain of an application, or one of its
 * subdomains. `www.` is ignored in the application URLs.
 *
 * Browsers set `Origin` and pages cannot change it, but any other HTTP client
 * can: this keeps other websites out, not forged requests.
 *
 * @param origin - `Origin` header of the request.
 * @param applicationURL - One URL of the application, or all of them.
 * @returns `false` when either is missing or invalid.
 *
 * @example
 * isFromApplicationDomain('https://fr.example.com', 'https://example.com'); // true
 * isFromApplicationDomain('https://other.com', 'https://example.com'); // false
 */
export const isFromApplicationDomain = (
  origin: string | undefined,
  applicationURL: string | readonly string[] | undefined
): boolean => {
  const hostname = getHostname(origin);
  if (!hostname) return false;

  return [applicationURL ?? []].flat().some((url) => {
    const domain = getHostname(url)?.replace(/^www\./, '');

    return (
      Boolean(domain) &&
      (hostname === domain || hostname.endsWith(`.${domain}`))
    );
  });
};
