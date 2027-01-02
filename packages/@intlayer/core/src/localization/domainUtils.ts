import type { RoutingConfig } from '@intlayer/types/config';
import type {
  DeclaredLocales,
  LocalesValues,
} from '@intlayer/types/module_augmentation';

/**
 * The locale → domain map configured under `routing.domains`
 * (e.g. `{ en: 'intlayer.org', zh: 'intlayer.cn' }`).
 */
export type LocaleDomainMap = RoutingConfig['domains'];

/**
 * Strips the protocol, port and path from a domain string and returns only the
 * hostname.
 *
 * Example:
 *
 * ```ts
 * getDomainHostname('https://intlayer.cn') // 'intlayer.cn'
 * getDomainHostname('intlayer.cn')         // 'intlayer.cn'
 * getDomainHostname('localhost:3001')      // 'localhost'
 * ```
 *
 * @param domain - A domain value from `routing.domains`, with or without protocol.
 * @returns The bare hostname.
 */
export const getDomainHostname = (domain: string): string => {
  // A bare hostname needs no parsing
  if (!/[:/]/.test(domain)) return domain.toLowerCase();

  try {
    return new URL(getDomainOrigin(domain)).hostname;
  } catch {
    return domain;
  }
};

/**
 * Returns the absolute origin for a domain value, prepending `https://`
 * when no protocol is present and dropping a trailing slash.
 *
 * Example:
 *
 * ```ts
 * getDomainOrigin('intlayer.cn')        // 'https://intlayer.cn'
 * getDomainOrigin('http://intlayer.cn') // 'http://intlayer.cn'
 * ```
 *
 * @param domain - A domain value from `routing.domains`, with or without protocol.
 * @returns The origin usable as a URL base.
 */
export const getDomainOrigin = (domain: string): string =>
  (/^https?:\/\//.test(domain) ? domain : `https://${domain}`).replace(
    /\/+$/,
    ''
  );

/**
 * Returns the hostname the visitor of a request used. `Host` comes first, as
 * clients can forge `X-Forwarded-Host`, unless a reverse proxy replaced it: the
 * first hostname that is a configured domain wins.
 *
 * @param getHeader - Reads a request header by its lower-case name.
 * @param hostname - Hostname to use when the headers do not tell it.
 * @param isLocaleDomain - Whether a hostname is one of `routing.domains`.
 * @returns The hostname, or `undefined` when nothing tells it.
 */
export const getRequestHostname = (
  getHeader: (name: string) => string | null | undefined,
  hostname: string | undefined,
  isLocaleDomain: (hostname: string) => boolean
): string | undefined => {
  const hostnames = [
    getHeader('host'),
    getHeader('x-forwarded-host')?.split(',')[0]?.trim(),
    hostname,
  ]
    .filter((candidate): candidate is string => Boolean(candidate))
    .map(getDomainHostname);

  return hostnames.find(isLocaleDomain) ?? hostnames[0];
};

/**
 * Returns the locale exclusively mapped to a given hostname via `routing.domains`,
 * or `undefined` when zero or more than one locale share that hostname.
 *
 * Example: with `domains = { zh: 'intlayer.cn', en: 'intlayer.org', fr: 'intlayer.org' }`
 *
 * ```ts
 * getLocaleFromDomain('intlayer.cn', domains)  // 'zh'
 * getLocaleFromDomain('intlayer.org', domains) // undefined (en and fr share it)
 * getLocaleFromDomain('example.com', domains)  // undefined (not mapped)
 * ```
 *
 * @param hostname - The bare hostname of the incoming request.
 * @param domains - The configured locale → domain map.
 * @returns The exclusively mapped locale, or `undefined`.
 */
export const getLocaleFromDomain = (
  hostname: string,
  domains: LocaleDomainMap
): DeclaredLocales | undefined => {
  if (!domains) return undefined;

  const matchingLocales = Object.entries(domains).filter(
    ([, domain]) =>
      typeof domain === 'string' && getDomainHostname(domain) === hostname
  );

  return matchingLocales.length === 1
    ? (matchingLocales[0]?.[0] as DeclaredLocales)
    : undefined;
};

/**
 * Checks whether a locale is the only locale mapped to its configured domain.
 * When true, the domain alone identifies the locale and no URL prefix is needed.
 * Hostnames are compared after protocol stripping, so
 * `{ en: 'https://intlayer.org', fr: 'intlayer.org' }` counts as a shared domain.
 *
 * @param locale - The locale to check.
 * @param domains - The configured locale → domain map.
 * @returns `true` when the locale has a domain shared with no other locale.
 */
export const isLocaleExclusiveOnDomain = (
  locale: LocalesValues,
  domains: LocaleDomainMap
): boolean => {
  const localeDomain = domains?.[locale];

  if (!localeDomain) return false;

  const localeHostname = getDomainHostname(localeDomain);

  const localesOnSameDomain = Object.values(domains).filter(
    (domain) =>
      typeof domain === 'string' && getDomainHostname(domain) === localeHostname
  ).length;

  return localesOnSameDomain === 1;
};
