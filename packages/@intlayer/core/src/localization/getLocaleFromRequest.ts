import { routing } from '@intlayer/config/built';
import type {
  DeclaredLocales,
  LocalesValues,
} from '@intlayer/types/module_augmentation';
import { getCookie } from '../utils/getCookie';
import {
  getDomainHostname,
  getLocaleFromDomain,
  getRequestHostname,
} from './domainUtils';
import { getLocale } from './getLocale';
import { getLocaleFromPath } from './getLocaleFromPath';
import { isDeclaredLocale } from './getPrefix';

// ── Tree-shake constants ──────────────────────────────────────────────────────
// When these env vars are injected at build time, bundlers eliminate the
// branches guarded by these constants.

/**
 * True when the build-time routing mode is known and is NOT 'no-prefix'.
 */
const TREE_SHAKE_NO_PREFIX =
  process.env.INTLAYER_ROUTING_MODE &&
  process.env.INTLAYER_ROUTING_MODE !== 'no-prefix';

/**
 * True when the build-time routing mode is known and is NOT 'search-params'.
 */
const TREE_SHAKE_SEARCH_PARAMS =
  process.env.INTLAYER_ROUTING_MODE &&
  process.env.INTLAYER_ROUTING_MODE !== 'search-params';

/**
 * True when the build-time routing mode is known and is not a prefix-based
 * mode (neither 'prefix-all' nor 'prefix-no-default').
 */
const TREE_SHAKE_PREFIX_MODES =
  process.env.INTLAYER_ROUTING_MODE &&
  process.env.INTLAYER_ROUTING_MODE !== 'prefix-all' &&
  process.env.INTLAYER_ROUTING_MODE !== 'prefix-no-default';

/**
 * The part of a Web `Request` (or of a framework request context such as a
 * Remix `RequestContext`) the locale is resolved from.
 */
export type LocaleRequest = {
  url: string | URL;
  headers: Headers;
};

/** Locale of the domain of a request, when it belongs to a single locale. */
const getDomainLocale = (
  url: string | URL,
  headers?: Headers
): DeclaredLocales | undefined => {
  const domains = routing?.domains;

  if (process.env.INTLAYER_ROUTING_DOMAINS === 'false' || !domains) {
    return undefined;
  }

  const localeDomains = Object.values(domains).map((domain) =>
    getDomainHostname(domain ?? '')
  );
  const hostname = getRequestHostname(
    (name) => headers?.get(name),
    new URL(url.toString(), 'http://localhost').hostname,
    (candidate) => localeDomains.includes(candidate)
  );

  return hostname ? getLocaleFromDomain(hostname, domains) : undefined;
};

/**
 * Locale explicitly carried by the URL, or `undefined` when it carries none
 * (`no-prefix` mode, or a URL without the locale its mode expects).
 *
 * Unlike {@link getLocaleFromPath}, a missing `?locale=` in `search-params`
 * mode is not read as the default locale: the request may still be served
 * without the proxy that appends the param, so the stored locale and
 * `Accept-Language` must get a chance to resolve it.
 *
 * A domain mapped to a single locale names it too, in every mode. A locale in
 * the path or in the search params wins over it.
 *
 * @param url - The URL, absolute for its domain to be read.
 * @param headers - Headers of the request, which tell the domain the visitor
 *   used when the server runs behind a reverse proxy.
 */
export const getExplicitUrlLocale = (
  url: string | URL,
  headers?: Headers
): DeclaredLocales | undefined => {
  if (!TREE_SHAKE_NO_PREFIX && routing?.mode === 'no-prefix') {
    return getDomainLocale(url, headers);
  }

  if (!TREE_SHAKE_SEARCH_PARAMS && routing?.mode === 'search-params') {
    const localeParam = new URL(
      url.toString(),
      'http://localhost'
    ).searchParams.get('locale') as LocalesValues | null;

    return isDeclaredLocale(localeParam)
      ? localeParam
      : getDomainLocale(url, headers);
  }

  if (!TREE_SHAKE_PREFIX_MODES) {
    const domainLocale = getDomainLocale(url, headers);

    // In `prefix-all` mode, only a prefix resolves to a locale
    return domainLocale
      ? (getLocaleFromPath(url.toString(), { mode: 'prefix-all' }) ??
          domainLocale)
      : getLocaleFromPath(url.toString());
  }

  return undefined;
};

/**
 * Resolves the locale of an incoming Web request.
 *
 * Priority:
 * 1. The URL: path prefix or `?locale=` search param per routing mode, then the
 *    domain when it belongs to a single locale.
 * 2. The locale persisted by the client (cookie or custom header).
 * 3. `Accept-Language` negotiation, falling back to the default locale.
 *
 * @example
 * ```ts
 * const locale = await getLocaleFromRequest(request);
 * ```
 */
export const getLocaleFromRequest = async ({
  url,
  headers,
}: LocaleRequest): Promise<DeclaredLocales> => {
  const urlLocale = getExplicitUrlLocale(url, headers);

  if (urlLocale) return urlLocale;

  return getLocale({
    getHeader: (name) => headers.get(name),
    getCookie: (name) => getCookie(name, headers.get('cookie') ?? undefined),
  });
};
