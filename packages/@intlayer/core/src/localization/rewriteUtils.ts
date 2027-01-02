import { internationalization } from '@intlayer/config/built';
import type { RewriteRules, RoutingConfig } from '@intlayer/types/config';
import type {
  LocalesValues,
  ResolvedDefaultLocale,
} from '@intlayer/types/module_augmentation';
import { joinBasePath, splitBasePath } from './basePath';
import { getCanonicalPath } from './getCanonicalPath';
import { decodePathname } from './pathEncoding';
import { findLocalizedPath, getRewriteRules } from './rewriteMatch';

/**
 * Outcome of resolving a canonical path against the rewrite rules.
 *
 * Discriminated on `isRewritten`: when no rule matched, `path` is the very
 * input that was passed in, so a literal input keeps its literal type. Only a
 * rewritten path is computed at runtime and therefore widens to `string`.
 */
export type LocalizedPathResult<CanonicalPath extends string = string> =
  | { path: CanonicalPath; isRewritten: false }
  | { path: string; isRewritten: true };

/** Adds the leading slash a path may be missing. */
type WithLeadingSlash<Path extends string> = Path extends `/${string}`
  ? Path
  : `/${Path}`;

/**
 * Computes the locale-prefixed internal path for a path and a locale, mirroring
 * `getInternalPath`'s runtime behaviour: an already-prefixed path is returned
 * untouched, the root collapses to `/${Locale}` (never a trailing slash), and
 * anything else gets the prefix prepended.
 *
 * Falls back to `string` for a non-literal path, where the prefixed and
 * already-prefixed cases cannot be told apart.
 *
 * @example
 * type A = InternalPath<'/about', 'fr'>;    // '/fr/about'
 * type B = InternalPath<'/', 'fr'>;         // '/fr'
 * type C = InternalPath<'/fr/about', 'fr'>; // '/fr/about' (already prefixed)
 */
export type InternalPath<
  Path extends string,
  Locale extends string,
> = string extends Path
  ? string
  : WithLeadingSlash<Path> extends infer Prefixed extends string
    ? Prefixed extends `/${Locale}` | `/${Locale}/${string}`
      ? Prefixed
      : Prefixed extends '/'
        ? `/${Locale}`
        : `/${Locale}${Prefixed}`
    : never;

/**
 * Given a canonical path (e.g., "/products/123"), finds the localized URL pattern
 * (e.g., "/produits/123") and reports whether a rule actually matched.
 *
 * Takes already-normalized rules, so callers that resolve the rules once (proxies,
 * static emitters) can reuse them. {@link getLocalizedPath} is the user-facing
 * counterpart: it accepts the raw `routing.rewrite` configuration, defaults to the
 * project configuration, and returns the path alone.
 *
 * @param canonicalPath - The internal application path (e.g. `/product/:id`, `/about`).
 * @param locale - The target locale. Defaults to the configured default locale.
 * @param rewriteRules - Normalized rules, as returned by {@link getRewriteRules}.
 * @returns The localized path, discriminated on whether a rewrite rule matched.
 */
export const resolveLocalizedPath = <
  const CanonicalPath extends string,
  const Locale extends LocalesValues = ResolvedDefaultLocale,
>(
  canonicalPath: CanonicalPath,
  locale?: Locale,
  rewriteRules?: RewriteRules
): LocalizedPathResult<CanonicalPath> => {
  if (process.env.INTLAYER_ROUTING_REWRITE_RULES !== 'false' && rewriteRules) {
    const localizedPath = findLocalizedPath(
      decodePathname(canonicalPath),
      locale ?? internationalization.defaultLocale,
      rewriteRules
    );

    if (localizedPath !== undefined) {
      return { path: localizedPath, isRewritten: true };
    }
  }

  return { path: canonicalPath, isRewritten: false };
};

/**
 * Returns the internal path for a given canonical path and locale.
 * Ensures the locale prefix is present exactly once.
 */
export const getInternalPath = <
  const Path extends string,
  const Locale extends LocalesValues,
>(
  canonicalPath: Path,
  locale: Locale
): InternalPath<Path, Locale> => {
  const pathWithLeadingSlash = canonicalPath.startsWith('/')
    ? canonicalPath
    : `/${canonicalPath}`;

  if (
    pathWithLeadingSlash.startsWith(`/${locale}/`) ||
    pathWithLeadingSlash === `/${locale}`
  ) {
    return pathWithLeadingSlash as InternalPath<Path, Locale>;
  }

  return `/${locale}${
    pathWithLeadingSlash === '/' ? '' : pathWithLeadingSlash
  }` as InternalPath<Path, Locale>;
};

/**
 * Given a current pathname and locale, returns the pretty localized path if a rewrite rule exists and the path is not already localized.
 */
export const getRewritePath = <
  const Path extends string,
  const Locale extends LocalesValues = ResolvedDefaultLocale,
>(
  pathname: Path,
  locale: Locale,
  rewrite?: RoutingConfig['rewrite']
): string | undefined => {
  if (process.env.INTLAYER_ROUTING_REWRITE_RULES !== 'false') {
    const rules = getRewriteRules(rewrite, 'url');

    if (!rules) return undefined;

    // The rules are relative to the base path
    const { basePath, pathname: applicationPathname } = splitBasePath(pathname);

    const { path: localizedPath, isRewritten } = resolveLocalizedPath(
      getCanonicalPath(applicationPathname, undefined, rules),
      locale,
      rules
    );

    if (isRewritten && localizedPath !== applicationPathname) {
      return joinBasePath(basePath, localizedPath);
    }
  }

  return undefined;
};
