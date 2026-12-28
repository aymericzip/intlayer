'use client';

import { getPathWithoutLocale } from '@intlayer/core/localization';
import { usePathname as useNextPathname } from 'next/navigation.js';
import { useCallback, useMemo, useSyncExternalStore } from 'react';

const getSearch = () => window.location.search;
const getServerSearch = () => '';

/**
 * Next.js hook that returns the current pathname with the locale segment removed.
 *
 * Wraps Next.js `usePathname()` so it re-renders on client navigations and
 * appends any search parameters before stripping the locale prefix.
 *
 * @returns The current pathname without the locale prefix.
 *
 * @example
 * ```tsx
 * 'use client';
 *
 * import { usePathname } from 'next-intlayer';
 *
 * const NavItem = ({ href }: { href: string }) => {
 *   const pathname = usePathname();
 *   return <a className={pathname === href ? 'active' : ''}>{href}</a>;
 * };
 * ```
 */
export const usePathname = (): string => {
  const nextPathname = useNextPathname();
  // Next.js renders the new pathname before it updates `window.location`:
  // subscribing again on each pathname reads the search after the navigation
  const subscribe = useCallback(
    (onSearchChange: () => void) => {
      onSearchChange();

      return () => {};
    },
    [nextPathname]
  );
  const searchParams = useSyncExternalStore(
    subscribe,
    getSearch,
    getServerSearch
  );

  const fullPath = searchParams
    ? `${nextPathname}${searchParams}`
    : nextPathname;

  return useMemo(() => getPathWithoutLocale(fullPath), [fullPath]);
};
