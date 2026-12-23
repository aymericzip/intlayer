import {
  getPathWithoutLocale,
  stripBasePath,
} from '@intlayer/core/localization';
import { type Accessor, createSignal, getOwner } from 'solid-js';
import { onMounted } from '../solidCompat';

/**
 * Solid hook that returns an accessor containing the current pathname with
 * the `routing.basePath` and the locale segment removed.
 *
 * Reacts to browser back/forward navigation via the `popstate` event.
 * Falls back to an empty string during server-side rendering, and until
 * mounted (so hydration matches the server markup), then reads the browser
 * URL.
 *
 * @returns An accessor containing the current pathname without the base path nor the locale prefix.
 *
 * @example
 * ```tsx
 * import { usePathname } from 'solid-intlayer';
 *
 * const NavItem = ({ href }: { href: string }) => {
 *   const pathname = usePathname();
 *   return (
 *     <a class={pathname() === href ? 'active' : ''} href={href}>
 *       {href}
 *     </a>
 *   );
 * };
 * ```
 */
export const usePathname = (): Accessor<string> => {
  // The server cannot read the browser URL: a component hydrates with its
  // value, then reads the URL once mounted
  const [rawPathname, setRawPathname] = createSignal<string>(
    !getOwner() && typeof window !== 'undefined' ? window.location.pathname : ''
  );

  onMounted(() => {
    if (typeof window === 'undefined') return;

    const handleLocationChange = (): void => {
      setRawPathname(window.location.pathname);
    };

    handleLocationChange();
    window.addEventListener('popstate', handleLocationChange);

    return () => window.removeEventListener('popstate', handleLocationChange);
  });

  return () => getPathWithoutLocale(stripBasePath(rawPathname()));
};
