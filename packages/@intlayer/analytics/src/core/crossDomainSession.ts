import { getCookie } from '@intlayer/core/utils';

/** Cookie holding the visit id shared by the subdomains of a site. */
export const SESSION_COOKIE_NAME = 'INTLAYER_SESSION';
/** The visit ends after 30 minutes without a page view or a goal. */
export const SESSION_COOKIE_MAX_AGE_SECONDS = 30 * 60;
const PROBE_COOKIE_NAME = 'INTLAYER_SESSION_PROBE';

/** Visit id shared by the subdomains of a site (`analytics.crossDomain`). */
export type CrossDomainSession = {
  /**
   * Joins the visit in progress on the site, or starts it with the id of the
   * tab, and extends it.
   *
   * @param tabSessionId - Id used by the tab so far.
   * @returns The id of the shared visit.
   */
  join: (tabSessionId: string) => string;
  /** Deletes the cookie: the visitor refused the cookies. */
  leave: () => void;
};

const writeCookie = (
  name: string,
  value: string,
  maxAge: number,
  domain: string | undefined
): void => {
  const attributes = [
    `${name}=${encodeURIComponent(value)}`,
    'path=/',
    `max-age=${maxAge}`,
    'samesite=lax',
  ];

  if (domain) attributes.push(`domain=${domain}`);
  if (window.location.protocol === 'https:') attributes.push('secure');

  // oxlint-disable-next-line unicorn/no-document-cookie -- read right after, the Cookie Store API is asynchronous
  document.cookie = attributes.join('; ');
};

/**
 * Broadest domain of a host that accepts cookies: `example.co.uk` for
 * `app.example.co.uk`. Browsers refuse the cookies of a public suffix
 * (`co.uk`, `vercel.app`), so no list of suffixes is needed.
 *
 * @param hostname - Host of the page.
 * @returns The domain, `undefined` for a host without one (`localhost`, an IP).
 */
export const getSharedCookieDomain = (hostname: string): string | undefined => {
  const isIPAddress = /^[\d.]+$/.test(hostname) || hostname.includes(':');

  if (isIPAddress) return undefined;

  const labels = hostname.split('.');

  for (let index = labels.length - 2; index >= 0; index--) {
    const domain = labels.slice(index).join('.');

    writeCookie(PROBE_COOKIE_NAME, '1', 10, domain);

    if (getCookie(PROBE_COOKIE_NAME)) {
      writeCookie(PROBE_COOKIE_NAME, '', 0, domain);
      return domain;
    }
  }

  return undefined;
};

/**
 * Creates the visit shared by the subdomains of the site. Nothing is written
 * before the first `join`.
 */
export const createCrossDomainSession = (): CrossDomainSession => {
  let isDomainResolved = false;
  let domain: string | undefined;

  const write = (value: string, maxAge: number): void => {
    if (!isDomainResolved) {
      domain = getSharedCookieDomain(window.location.hostname);
      isDomainResolved = true;
    }
    writeCookie(SESSION_COOKIE_NAME, value, maxAge, domain);
  };

  return {
    join: (tabSessionId) => {
      try {
        const sessionId = getCookie(SESSION_COOKIE_NAME) || tabSessionId;
        write(sessionId, SESSION_COOKIE_MAX_AGE_SECONDS);

        return sessionId;
      } catch {
        // Native runtime or sandboxed page: the visit stays in the tab
        return tabSessionId;
      }
    },
    leave: () => {
      try {
        if (getCookie(SESSION_COOKIE_NAME)) write('', 0);
      } catch {
        // No cookie to delete
      }
    },
  };
};
