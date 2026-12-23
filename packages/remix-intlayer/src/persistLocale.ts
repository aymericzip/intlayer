import {
  type CookieBuildAttributes,
  setLocaleInStorageClient,
  setLocaleInStorageServer,
} from '@intlayer/core/utils';
import type { Locale } from '@intlayer/types/allLocales';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import { SetCookie } from 'remix/headers';

/**
 * Serializes a locale cookie as a `Set-Cookie` header value.
 */
const serializeCookie = (
  name: string,
  value: string,
  attributes: CookieBuildAttributes
): string =>
  new SetCookie({
    name,
    value,
    path: attributes.path,
    domain: attributes.domain,
    expires:
      attributes.expires === undefined
        ? undefined
        : new Date(attributes.expires),
    secure: attributes.secure,
    httpOnly: attributes.httpOnly,
    sameSite: attributes.sameSite
      ? ((attributes.sameSite.charAt(0).toUpperCase() +
          attributes.sameSite.slice(1)) as 'Strict' | 'Lax' | 'None')
      : undefined,
  }).toString();

/**
 * Writes the locale into the storage headers configured in `routing.storage`
 * (custom header, and the cookie when `includeCookie` is set).
 */
export const writeLocaleHeaders = (
  headers: Headers,
  locale: Locale,
  { includeCookie = false }: { includeCookie?: boolean } = {}
): void =>
  setLocaleInStorageServer(locale, {
    setHeader: (name, value) => headers.set(name, value),
    setCookieStore: includeCookie
      ? (name, value, attributes) =>
          headers.append('set-cookie', serializeCookie(name, value, attributes))
      : undefined,
  });

/**
 * Returns the response with `headers` added: `set-cookie` values are
 * appended, the other headers replace their current value. A response whose
 * headers are immutable (`Response.redirect`, `Response.error`) is re-created.
 */
export const withResponseHeaders = (
  response: Response,
  headers: Headers
): Response => {
  const setCookies = headers.getSetCookie();
  const otherHeaders = [...headers].filter(
    ([name]) => name.toLowerCase() !== 'set-cookie'
  );

  if (setCookies.length === 0 && otherHeaders.length === 0) return response;

  const applyHeaders = (target: Headers): void => {
    for (const [name, value] of otherHeaders) target.set(name, value);
    for (const cookie of setCookies) target.append('set-cookie', cookie);
  };

  try {
    applyHeaders(response.headers);

    return response;
  } catch {
    const copiedHeaders = new Headers(response.headers);
    applyHeaders(copiedHeaders);

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: copiedHeaders,
    });
  }
};

/**
 * Locale cookies of `routing.storage`, serialized for `document.cookie`.
 *
 * A Remix locale switcher is a link: the server renders the target in the
 * locale of its URL, but `/` (default locale, `prefix-no-default`) is
 * redirected to the locale of the cookie. Give these strings to the client
 * entry of the switcher, which assigns them before navigating, as `setLocale`
 * of `react-intlayer` does.
 *
 * @param locale - Locale to store.
 * @returns One `document.cookie` value per configured cookie.
 *
 * @example
 * ```tsx
 * // Server component
 * <LocaleLink href="/" cookies={serializeLocaleCookies('en')} />
 *
 * // Client entry
 * on('click', () => {
 *   for (const cookie of handle.props.cookies) document.cookie = cookie;
 * });
 * ```
 */
export const serializeLocaleCookies = (locale: LocalesValues): string[] => {
  const cookies: string[] = [];

  setLocaleInStorageClient(locale, {
    setCookieString: (_name, cookie) => cookies.push(cookie),
  });

  return cookies;
};
