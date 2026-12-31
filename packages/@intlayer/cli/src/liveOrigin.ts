import type { IncomingMessage } from 'node:http';
import {
  getApplicationURLs,
  isFromApplicationDomain,
  isLocalURL,
} from '@intlayer/config/utils';
import type { AuthConfig } from '@intlayer/types/config';

/** First value of a header a chain of proxies may repeat. */
const getFirstValue = (
  header: string | string[] | undefined
): string | undefined =>
  String(header ?? '')
    .split(',')[0]
    ?.trim() || undefined;

/**
 * Whether a page may read the live routes: the origin serving them, the
 * domains of `auth.applicationURL`, or a local page. A request without `Origin` is a
 * same-origin read or the application server, so it is accepted.
 *
 * @param request - Request of a live route.
 * @param auth - `auth` section of the configuration.
 */
export const isAllowedLiveOrigin = (
  { headers }: Pick<IncomingMessage, 'headers'>,
  auth: Pick<AuthConfig, 'applicationURL' | 'otherApplicationURLs'>
): boolean => {
  const { origin } = headers;

  if (!origin) return true;

  const host = getFirstValue(headers['x-forwarded-host']) ?? headers.host;

  return (
    origin === `https://${host}` ||
    origin === `http://${host}` ||
    isLocalURL(origin) ||
    getApplicationURLs(auth).some((applicationURL) =>
      isFromApplicationDomain(origin, applicationURL)
    )
  );
};
