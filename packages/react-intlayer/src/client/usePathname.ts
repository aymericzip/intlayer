'use client';

import {
  getPathWithoutLocale,
  stripBasePath,
} from '@intlayer/core/localization';
import { useMemo } from 'react';
import { useSyncExternalStoreCompat } from '../useSyncExternalStoreCompat';

/** Re-reads the pathname on browser back/forward navigation */
const subscribeToLocation = (onLocationChange: () => void): (() => void) => {
  window.addEventListener('popstate', onLocationChange);

  return () => window.removeEventListener('popstate', onLocationChange);
};

const getLocationPathname = (): string => window.location.pathname;

/** The server cannot read the browser URL: hydration renders this value too */
const getServerPathname = (): string => '';

/**
 * React hook that returns the current pathname with the `routing.basePath` and
 * the locale segment removed.
 *
 * Reacts to browser back/forward navigation via the `popstate` event.
 * Falls back to an empty string during server-side rendering, and while
 * hydrating server markup (so it matches), then reads the browser URL.
 *
 * @returns The current pathname without the base path nor the locale prefix.
 *
 * @example
 * ```tsx
 * import { usePathname } from 'react-intlayer';
 *
 * const NavItem = ({ href }: { href: string }) => {
 *   const pathname = usePathname();
 *   return <a className={pathname === href ? 'active' : ''}>{href}</a>;
 * };
 * ```
 */
export const usePathname = (): string => {
  const rawPathname = useSyncExternalStoreCompat(
    subscribeToLocation,
    getLocationPathname,
    getServerPathname
  );

  return useMemo(
    () => getPathWithoutLocale(stripBasePath(rawPathname)),
    [rawPathname]
  );
};
