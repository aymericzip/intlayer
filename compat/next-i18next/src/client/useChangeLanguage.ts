'use client';

import { useTranslation } from '@intlayer/react-i18next';
import type { useChangeLanguage as UpstreamUseChangeLanguage } from 'next-i18next/client';
import { useRouter } from 'next/navigation';
import { useCallback } from 'react';

/** One year, next-i18next's default cookie `maxAge`. */
const ONE_YEAR_IN_SECONDS = 365 * 24 * 60 * 60;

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
  const {
    domain,
    secure,
    sameSite = 'lax',
    path = '/',
    maxAge = ONE_YEAR_IN_SECONDS,
  } = cookieOptions;

  return useCallback(
    async (newLanguage: string) => {
      let cookie = `${cookieName}=${newLanguage};path=${path};max-age=${maxAge};SameSite=${sameSite[0]!.toUpperCase()}${sameSite.slice(1)}`;
      if (domain) cookie += `;domain=${domain}`;
      if (secure) cookie += ';Secure';
      // oxlint-disable-next-line unicorn/no-document-cookie -- mirrors next-i18next, which writes the cookie the proxy reads
      document.cookie = cookie;

      await i18n.changeLanguage(newLanguage);
      router.refresh();
    },
    [i18n, router, cookieName, domain, secure, sameSite, path, maxAge]
  );
};
