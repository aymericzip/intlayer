import type { LocaleRouteSegment } from '@intlayer/types/config';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import {
  getPrefix,
  type RoutingOptions,
  resolveRoutingConfig,
} from './getPrefix';
import {
  createDestinationLocalizer,
  type DestinationLocalizer,
  type DestinationLocalizerOptions,
  isPlainObject,
  type RoutePattern,
} from './localizeDestination';
import { isStaticFile } from './localizeHref';

export type RoutePatternOptions = {
  /**
   * Route segment holding the locale, for routers taking route patterns:
   * with `'{-$locale}'`, `'/about'` goes to `'/{-$locale}/about'`. Without a
   * locale in the URL path (`no-prefix`, `search-params` modes), `'/about'` is
   * kept: no segment holds the locale.
   */
  prefix?: LocaleRouteSegment;
  /**
   * Route parameter holding the locale in route patterns.
   * @default the parameter of `prefix` (`'{-$lang}'` → `'lang'`), else `'locale'`
   */
  localeParam?: string;
  /** Routing overrides, as for `getLocalizedUrl`. */
  routing?: RoutingOptions;
};

const escapeRegExp = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Route parameter of a segment: `'{-$lang}'`, `':lang?'`, `'[[lang]]'` →
 * `'lang'`.
 */
export const getRouteSegmentParam = (segment: string): string | undefined => {
  const match = /[$:]([A-Za-z_]\w*)|\[{1,2}(?:\.{3})?([A-Za-z_]\w*)/.exec(
    segment
  );

  return match?.[1] ?? match?.[2];
};

/**
 * Matches a locale parameter segment in a route pattern: `{-$locale}`,
 * `$locale` (TanStack Router), `:locale` / `:locale?` (React Router, Vue
 * Router), `[locale]` / `[[locale]]` (file-system routers).
 */
const getLocaleParamPattern = (param: string): RegExp => {
  const name = escapeRegExp(param);

  return new RegExp(
    `(^|/)(\\{-?\\$${name}\\}|\\$${name}|:${name}\\??|\\[\\[?${name}\\]\\]?)(?=/|$|[?#])`
  );
};

/**
 * Route patterns holding the locale, where the routing mode puts it: the
 * locale segment (`params`), the `locale` query parameter (`search`), or
 * nowhere (`no-prefix`). With a `prefix`, absolute destinations are patterns:
 * `'/about'` and `'/fr/about'` → `'/{-$locale}/about'` with a locale segment.
 */
export const createRoutePattern = ({
  prefix,
  localeParam: localeParamOption,
  routing = {},
}: RoutePatternOptions = {}): RoutePattern => {
  const localeParam =
    localeParamOption ??
    (prefix ? getRouteSegmentParam(prefix) : undefined) ??
    'locale';

  const localeParamPattern = getLocaleParamPattern(localeParam);
  const { mode, locales } = resolveRoutingConfig(routing);
  const isSearchMode = mode === 'search-params';
  const isLocaleInPath = mode === 'prefix-all' || mode === 'prefix-no-default';
  /** Name of the locale in `params`, or `locale`, the query parameter. */
  const localeName = isSearchMode ? 'locale' : localeParam;
  /** Value of the locale in `params` or `search`, by locale. */
  const localeValues = new Map<LocalesValues, LocalesValues | undefined>();
  const declaredLocales: ReadonlySet<string> = new Set(locales);

  /**
   * `path` without its leading locale segment: `'/fr/about'` → `'/about'`,
   * `'/fr?tab=team'` → `'/?tab=team'`.
   */
  const stripLocaleSegment = (path: string): string => {
    const segmentLength = path.slice(1).search(/[/?#]/);
    const segment =
      segmentLength === -1 ? path.slice(1) : path.slice(1, segmentLength + 1);

    if (!declaredLocales.has(segment)) return path;

    const rest = path.slice(segment.length + 1);

    return rest.startsWith('/') ? rest : `/${rest}`;
  };

  const toPattern = (destination: string): string | undefined => {
    if (localeParamPattern.test(destination)) return destination;

    if (
      !prefix ||
      !destination.startsWith('/') ||
      destination.startsWith('//') ||
      isStaticFile(destination)
    ) {
      return undefined;
    }

    if (!isLocaleInPath) return destination;

    const path = stripLocaleSegment(destination);

    // The root keeps no trailing slash: `'/'` → `'/{-$locale}'`
    const isRoot = path.length === 1 || path[1] === '?' || path[1] === '#';

    return `/${prefix}${isRoot ? path.slice(1) : path}`;
  };

  const setLocaleParam = (value: unknown, locale: LocalesValues): unknown => {
    if (!isSearchMode && !isLocaleInPath) return value;

    if (!localeValues.has(locale)) {
      localeValues.set(
        locale,
        isSearchMode ? locale : getPrefix(locale, routing).localePrefix
      );
    }

    const localeValue = localeValues.get(locale);

    // A function or `true` (TanStack Router) updates the current values
    if (typeof value === 'function' || value === true) {
      return (previousValue: Record<string, unknown>) => ({
        ...(value === true
          ? previousValue
          : (value as (previous: unknown) => object)(previousValue)),
        [localeName]: localeValue,
      });
    }

    if (isPlainObject(value)) {
      return localeName in value
        ? value
        : { ...value, [localeName]: localeValue };
    }

    return { [localeName]: localeValue };
  };

  return {
    toPattern,
    localeKey: isSearchMode ? 'search' : 'params',
    setLocaleParam,
  };
};

/**
 * {@link DestinationLocalizer} for routers taking route patterns (TanStack
 * Router): `'/{-$locale}/about'` is kept and the locale set in `params`.
 */
export const createRoutePatternLocalizer = ({
  keys,
  ...options
}: RoutePatternOptions &
  Pick<DestinationLocalizerOptions, 'keys'> = {}): DestinationLocalizer =>
  createDestinationLocalizer({
    keys,
    routing: options.routing,
    routePattern: createRoutePattern(options),
  });
