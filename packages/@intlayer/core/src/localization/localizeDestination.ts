import { internationalization } from '@intlayer/config/built';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import type { RoutingOptions } from './getPrefix';
import { type Href, localizeHref } from './localizeHref';

/**
 * Localizes one destination for `locale`: a path, its object form
 * (`{ pathname }`), or the props / options object holding it (`{ to }`).
 * Returns the value itself when nothing changes.
 */
export type DestinationLocalizer = ((
  value: unknown,
  locale?: LocalesValues
) => unknown) & {
  /** Keys of props and option objects holding a destination. */
  readonly keys: readonly string[];
};

/**
 * Destinations written as route patterns (`'/{-$locale}/about'`): kept, the
 * locale going to their `params`, or `search` in the `search-params` mode.
 */
export type RoutePattern = {
  /** `destination` as a route pattern, or `undefined` for a plain path. */
  toPattern: (destination: string) => string | undefined;
  /** Navigation option taking the locale. */
  localeKey: 'params' | 'search';
  /** `value` (`params` or `search`) with the locale set; a set locale wins. */
  setLocaleParam: (value: unknown, locale: LocalesValues) => unknown;
};

export type DestinationLocalizerOptions = {
  /**
   * Keys of props and option objects holding a destination.
   * @default ['to', 'href']
   */
  keys?: readonly string[];
  /** Routing overrides, as for `getLocalizedUrl`. */
  routing?: RoutingOptions;
  /** Route patterns, for routers taking them (TanStack Router). */
  routePattern?: RoutePattern;
};

export const DEFAULT_DESTINATION_KEYS = ['to', 'href'] as const;

export const isPlainObject = (
  value: unknown
): value is Record<string, unknown> => {
  if (typeof value !== 'object' || value === null) return false;

  const prototype = Object.getPrototypeOf(value);

  return prototype === Object.prototype || prototype === null;
};

/** Copy of `object`, without its `locale` override. */
const copyProps = (
  object: Record<string, unknown>,
  hasLocaleOverride: boolean
): Record<string, unknown> => {
  if (!hasLocaleOverride) return { ...object };

  const { locale: _locale, ...withoutLocale } = object;

  return withoutLocale;
};

/**
 * Builds a {@link DestinationLocalizer}. In an object, the destination keys
 * are localized, and a `locale` key is read as the locale to localize for,
 * then removed.
 */
export const createDestinationLocalizer = ({
  keys = DEFAULT_DESTINATION_KEYS,
  routing = {},
  routePattern,
}: DestinationLocalizerOptions = {}): DestinationLocalizer => {
  /**
   * Localizes a path or its object form. An object form whose `pathname` is a
   * route pattern (Expo Router's `{ pathname: '/[locale]/about' }`) keeps it,
   * the locale going to its own `params`.
   */
  const localizeTarget = (
    destination: Href,
    locale: LocalesValues
  ): unknown => {
    const object = destination as Record<string, unknown>;

    if (
      !routePattern ||
      typeof object.pathname !== 'string' ||
      routePattern.toPattern(object.pathname) !== object.pathname
    ) {
      return localizeHref(destination, locale, routing);
    }

    const { localeKey } = routePattern;
    const localeValue = routePattern.setLocaleParam(object[localeKey], locale);

    return localeValue === object[localeKey]
      ? destination
      : { ...object, [localeKey]: localeValue };
  };

  const localizeObject = (
    object: Record<string, unknown>,
    currentLocale: LocalesValues
  ): Record<string, unknown> => {
    const hasLocaleOverride = 'locale' in object;
    const locale =
      (hasLocaleOverride
        ? (object.locale as LocalesValues | undefined)
        : undefined) ?? currentLocale;
    let result: Record<string, unknown> | undefined;
    let hasDestination = false;

    for (const key of keys) {
      const destination = object[key];

      if (destination === undefined || destination === null) continue;

      hasDestination = true;

      const pattern =
        typeof destination === 'string'
          ? routePattern?.toPattern(destination)
          : undefined;

      if (pattern !== undefined && routePattern) {
        const { localeKey } = routePattern;
        const localeValue = routePattern.setLocaleParam(
          object[localeKey],
          locale
        );

        if (pattern !== destination || localeValue !== object[localeKey]) {
          result ??= copyProps(object, hasLocaleOverride);
          result[key] = pattern;
          result[localeKey] = localeValue;
        }

        continue;
      }

      if (typeof destination !== 'string' && !isPlainObject(destination)) {
        continue;
      }

      const localized = localizeTarget(destination as Href, locale);

      if (localized !== destination) {
        result ??= copyProps(object, hasLocaleOverride);
        result[key] = localized;
      }
    }

    // Object form of a destination itself (`{ pathname }`, `{ path }`)
    if (
      !hasDestination &&
      (typeof object.pathname === 'string' || typeof object.path === 'string')
    ) {
      return localizeTarget(object as Href, currentLocale) as Record<
        string,
        unknown
      >;
    }

    return result ?? (hasLocaleOverride ? copyProps(object, true) : object);
  };

  const localize = (value: unknown, locale?: LocalesValues): unknown => {
    const resolvedLocale = (locale ??
      internationalization?.defaultLocale) as LocalesValues;

    if (typeof value === 'string') {
      return (
        routePattern?.toPattern(value) ??
        localizeHref(value, resolvedLocale, routing)
      );
    }

    return isPlainObject(value) ? localizeObject(value, resolvedLocale) : value;
  };

  return Object.assign(localize, { keys });
};

/** {@link DestinationLocalizer} for routers taking final URLs: no route patterns. */
export const localizeDestination: DestinationLocalizer =
  /* @__PURE__ */ createDestinationLocalizer();
