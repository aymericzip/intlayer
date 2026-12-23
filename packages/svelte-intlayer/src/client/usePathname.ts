import {
  getPathWithoutLocale,
  stripBasePath,
} from '@intlayer/core/localization';
import { onMount } from 'svelte';
import { type Readable, readable } from 'svelte/store';

const readPathname = (): string =>
  getPathWithoutLocale(stripBasePath(window.location.pathname));

/**
 * Registers `callback` with `onMount`. Returns `false` when called outside a
 * component, where `onMount` throws.
 */
const tryOnMount = (callback: () => void): boolean => {
  try {
    onMount(callback);

    return true;
  } catch {
    return false;
  }
};

/**
 * Svelte composable that returns a readable store containing the current
 * pathname with the `routing.basePath` and the locale segment removed.
 *
 * Reacts to browser back/forward navigation via the `popstate` event.
 * Falls back to an empty string during server-side rendering and, in a
 * component, until mounted (so hydration matches the server markup).
 *
 * @returns A readable store containing the current pathname without the base path nor the locale prefix.
 *
 * @example
 * ```svelte
 * <script>
 *   import { usePathname } from 'svelte-intlayer';
 *   const pathname = usePathname();
 * </script>
 *
 * <a class:active={$pathname === '/dashboard'} href="/dashboard">
 *   Dashboard
 * </a>
 * ```
 */
export const usePathname = (): Readable<string> => {
  if (typeof window === 'undefined') return readable<string>('');

  let setPathname: ((pathname: string) => void) | undefined;
  // In a component, the URL is read once mounted: hydration must render
  // what the server (which cannot read it) rendered
  let isMounted = false;
  const isInComponent = tryOnMount(() => {
    isMounted = true;
    setPathname?.(readPathname());
  });

  if (!isInComponent) isMounted = true;

  return readable<string>(isMounted ? readPathname() : '', (set) => {
    setPathname = set;

    if (isMounted) set(readPathname());

    const handleLocationChange = (): void => {
      set(readPathname());
    };

    window.addEventListener('popstate', handleLocationChange);

    return () => {
      setPathname = undefined;
      window.removeEventListener('popstate', handleLocationChange);
    };
  });
};
