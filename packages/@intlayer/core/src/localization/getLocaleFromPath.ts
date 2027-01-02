import type { DeclaredLocales } from '@intlayer/types/module_augmentation';
import { stripBasePath } from './basePath';
import {
  isDeclaredLocale,
  type RoutingOptions,
  resolveRoutingConfig,
} from './getPrefix';
import { parsePath } from './parsePath';

/**
 * Extracts the locale segment from the given URL or pathname based on the routing mode.
 *
 * Mode Behaviors:
 * - 'prefix-no-default': Checks path prefix. If no prefix found, assumes default locale.
 * - 'prefix-all': Checks path prefix.
 * - 'search-params': Checks for 'locale' query parameter.
 * - 'no-prefix': Returns the default locale.
 *
 * @param inputUrl - The complete URL string or pathname to process.
 * @returns The detected locale, default locale (if fallback/implicit), or undefined.
 */
export const getLocaleFromPath = (
  inputUrl: string = '/',
  options?: RoutingOptions
): DeclaredLocales | undefined => {
  const { defaultLocale, locales, mode, basePath } =
    resolveRoutingConfig(options);

  if (!defaultLocale || !locales) {
    return defaultLocale as DeclaredLocales | undefined;
  }

  const { pathname, search } = parsePath(inputUrl);

  // Handle 'search-params' mode — locale is in query string
  if (
    (!process.env.INTLAYER_ROUTING_MODE ||
      process.env.INTLAYER_ROUTING_MODE === 'search-params') &&
    mode === 'search-params'
  ) {
    const localeParam = new URLSearchParams(search).get('locale');
    if (isDeclaredLocale(localeParam, locales)) {
      return localeParam;
    }
    return defaultLocale as DeclaredLocales;
  }

  // Handle 'no-prefix' mode — locale is not in the URL
  if (mode === 'no-prefix') {
    return defaultLocale as DeclaredLocales;
  }

  // Handle prefix modes ('prefix-all' | 'prefix-no-default')
  if (
    !process.env.INTLAYER_ROUTING_MODE ||
    process.env.INTLAYER_ROUTING_MODE === 'prefix-all' ||
    process.env.INTLAYER_ROUTING_MODE === 'prefix-no-default'
  ) {
    const firstSegment = stripBasePath(pathname, basePath).split('/')[1];

    if (isDeclaredLocale(firstSegment, locales)) return firstSegment;
  }

  // In 'prefix-no-default', no prefix implies the default locale
  if (mode === 'prefix-no-default') {
    return defaultLocale as DeclaredLocales;
  }

  return undefined;
};
