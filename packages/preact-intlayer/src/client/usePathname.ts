import {
  getPathWithoutLocale,
  stripBasePath,
} from '@intlayer/core/localization';
import { useLayoutEffect, useMemo, useState } from 'preact/hooks';

/**
 * Preact hook that returns the current pathname with the `routing.basePath` and
 * the locale segment removed.
 *
 * Reacts to browser back/forward navigation via the `popstate` event.
 * Falls back to an empty string during server-side rendering, and on the
 * first render (so hydration matches the server markup), then reads the
 * browser URL before the first paint.
 *
 * @returns The current pathname without the base path nor the locale prefix.
 *
 * @example
 * ```tsx
 * import { usePathname } from 'preact-intlayer';
 *
 * const NavItem = ({ href }: { href: string }) => {
 *   const pathname = usePathname();
 *   return <a class={pathname === href ? 'active' : ''}>{href}</a>;
 * };
 * ```
 */
export const usePathname = (): string => {
  // The server cannot read the browser URL: hydration renders its value
  const [rawPathname, setRawPathname] = useState<string>('');

  useLayoutEffect(() => {
    const handleLocationChange = (): void => {
      setRawPathname(window.location.pathname);
    };

    handleLocationChange();
    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  return useMemo(
    () => getPathWithoutLocale(stripBasePath(rawPathname)),
    [rawPathname]
  );
};
