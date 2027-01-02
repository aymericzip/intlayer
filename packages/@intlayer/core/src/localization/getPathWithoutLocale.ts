import { internationalization } from '@intlayer/config/built';
import type {
  DeclaredLocales,
  LocalesValues,
  PathWithoutLocale,
} from '@intlayer/types/module_augmentation';
import { checkIsURLAbsolute } from '../utils/checkIsURLAbsolute';
import { joinBasePath, splitBasePath } from './basePath';
import { parsePath } from './parsePath';

/**
 * Removes the locale segment from the given URL or pathname if present.
 * Also removes locale from search parameters if present.
 *
 * This function get the locales from the configuration if not provided.
 *
 * Example:
 *
 * ```ts
 * getPathWithoutLocale('/en/dashboard') // Returns '/dashboard'
 * getPathWithoutLocale('/fr/dashboard') // Returns '/dashboard'
 * getPathWithoutLocale('/dashboard') // Returns '/dashboard'
 * getPathWithoutLocale('dashboard') // Returns 'dashboard'
 * getPathWithoutLocale('/dashboard?locale=fr') // Returns '/dashboard'
 * getPathWithoutLocale('https://example.com/en/dashboard') // Returns 'https://example.com/dashboard'
 * getPathWithoutLocale('https://example.com/fr/dashboard') // Returns 'https://example.com/dashboard'
 * getPathWithoutLocale('https://example.com/dashboard') // Returns 'https://example.com/dashboard'
 * getPathWithoutLocale('https://example.com/dashboard?locale=fr') // Returns 'https://example.com/dashboard'
 *
 * // routing: { basePath: '/app' } — the base path is kept
 * getPathWithoutLocale('/app/fr/dashboard') // Returns '/app/dashboard'
 * ```
 *
 * @param inputUrl - The complete URL string or pathname to process.
 * @param locales - Optional array of supported locales. Defaults to `localesDefault`.
 * @returns The URL string or pathname without the locale segment or locale search parameter.
 */
/**
 * The return type is narrowed to a template-literal type when both `inputUrl`
 * and `locales` are string literals known at compile time. Absolute URLs fall
 * back to `string`.
 */
export const getPathWithoutLocale = <
  const T extends string,
  const L extends LocalesValues = DeclaredLocales,
>(
  inputUrl: T,
  locales: L[] = internationalization?.locales as L[]
): PathWithoutLocale<T, L> => {
  const parsedUrl = parsePath(inputUrl);
  let { pathname, search } = parsedUrl;

  // Only the path loses its trailing slash, not `?next=/`
  if (pathname.length > 1 && pathname.endsWith('/')) {
    pathname = pathname.slice(0, -1);
  }

  // Only strip locale path prefix in prefix-based routing modes
  if (
    !process.env.INTLAYER_ROUTING_MODE ||
    process.env.INTLAYER_ROUTING_MODE === 'prefix-all' ||
    process.env.INTLAYER_ROUTING_MODE === 'prefix-no-default'
  ) {
    // The locale follows the base path: `/app/fr/about`
    const { basePath, pathname: applicationPathname } = splitBasePath(pathname);
    const firstSegment = applicationPathname.split('/', 2)[1] ?? '';

    if (locales?.includes(firstSegment as L)) {
      // A single leading slash: `/fr//evil.com` must not become `//evil.com`,
      // which targets another origin
      pathname = joinBasePath(
        basePath,
        applicationPathname.slice(firstSegment.length + 1).replace(/^\/*/, '/')
      );
    }
  }

  // Only strip locale from search parameters in search-params routing mode
  if (
    search &&
    (!process.env.INTLAYER_ROUTING_MODE ||
      process.env.INTLAYER_ROUTING_MODE === 'search-params')
  ) {
    const searchParams = new URLSearchParams(search);

    if (searchParams.has('locale')) {
      searchParams.delete('locale');
      search = `?${searchParams.toString()}`.replace(/^\?$/, '');
    }
  }

  if (checkIsURLAbsolute(inputUrl)) {
    const url = new URL(inputUrl);

    url.pathname = pathname;
    url.search = search;

    return url.toString() as PathWithoutLocale<T, L>;
  }

  return `${pathname}${search}${parsedUrl.hash}` as PathWithoutLocale<T, L>;
};
