'use client';

import { useTranslation } from '@intlayer/react-i18next';
import type { useChangeLanguage as UpstreamUseChangeLanguage } from 'next-i18next/client';
import { useRouter } from 'next/navigation';
import { useCallback } from 'react';
import { ONE_YEAR_IN_SECONDS } from '../config';

type CookieOptions = NonNullable<
  Parameters<typeof UpstreamUseChangeLanguage>[1]
>;

/** A `document.cookie` assignment with the attributes of the proxy's cookie. */
const serializeCookie = (
  name: string,
  value: string,
  { path, maxAge, sameSite, domain, secure }: CookieOptions
): string =>
  [
    `${name}=${value}`,
    `path=${path ?? '/'}`,
    `max-age=${maxAge ?? ONE_YEAR_IN_SECONDS}`,
    `SameSite=${sameSite ?? 'lax'}`,
    domain && `domain=${domain}`,
    secure && 'Secure',
  ]
    .filter(Boolean)
    .join(';');

/**
 * Changes the language without URL navigation: writes the language cookie,
 * switches the client language and refreshes Server Components.
 *
 * @param cookieName - Cookie read by the proxy and `getT` (default `i18next`).
 * @param cookieOptions - Same attributes as the proxy's `cookieOptions`.
 *
 * @example
 * ```tsx
 * const changeLanguage = useChangeLanguage();
 * <button onClick={() => changeLanguage('de')}>Deutsch</button>;
 * ```
 */
export const useChangeLanguage: typeof UpstreamUseChangeLanguage = (
  cookieName = 'i18next',
  cookieOptions = {}
) => {
  const { i18n } = useTranslation();
  const router = useRouter();
  const { path, maxAge, sameSite, domain, secure } = cookieOptions;

  return useCallback(
    async (newLanguage: string) => {
      // oxlint-disable-next-line unicorn/no-document-cookie -- mirrors next-i18next, which writes the cookie the proxy reads
      document.cookie = serializeCookie(cookieName, newLanguage, {
        path,
        maxAge,
        sameSite,
        domain,
        secure,
      });

      await i18n.changeLanguage(newLanguage);
      router.refresh();
    },
    [i18n, router, cookieName, path, maxAge, sameSite, domain, secure]
  );
};
