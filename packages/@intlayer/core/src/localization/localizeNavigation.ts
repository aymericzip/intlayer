import type { LocalesValues } from '@intlayer/types/module_augmentation';
import { resolveInterpreterLocale } from '../interpreter/resolveInterpreterLocale';
import {
  type DestinationLocalizer,
  localizeDestination,
} from './localizeDestination';
import { getIsWeakKey, setNativeTarget } from './nativeTarget';

/** Returns the locale to localize for, read each time a value is localized. */
export type LocaleGetter = () => LocalesValues | undefined;

/** Locale read outside any framework: ambient (request) → storage → default. */
export const getGlobalLocale: LocaleGetter = () => resolveInterpreterLocale();

const localeGetters = new Map<LocalesValues, LocaleGetter>();

/**
 * One getter per locale, for frameworks reading the locale as a value (React,
 * Preact): what is localized for a getter is cached by it, so it keeps its
 * identity across renders.
 */
export const getLocaleGetter = (locale: LocalesValues): LocaleGetter => {
  let getLocale = localeGetters.get(locale);

  if (!getLocale) {
    getLocale = () => locale;
    localeGetters.set(locale, getLocale);
  }

  return getLocale;
};

/** Whether a proxy `get` trap must return the property untouched. */
export const isFixedProperty = (target: object, key: PropertyKey): boolean => {
  const descriptor = Reflect.getOwnPropertyDescriptor(target, key);

  return Boolean(
    descriptor && !descriptor.configurable && descriptor.writable === false
  );
};

/** Returns `create()`, cached by a pair of objects without holding them. */
export const createPairCache = <Value>() => {
  const cache = new WeakMap<object, WeakMap<object, Value>>();

  return (first: object, second: object, create: () => Value): Value => {
    let bySecond = cache.get(first);

    if (!bySecond) {
      bySecond = new WeakMap();
      cache.set(first, bySecond);
    }

    let value = bySecond.get(second);

    if (value === undefined) {
      value = create();
      bySecond.set(second, value);
    }

    return value;
  };
};

/** Methods of router objects taking a destination as first argument. */
const NAVIGATION_METHODS: ReadonlySet<PropertyKey> = new Set([
  'push',
  'replace',
  'prefetch',
  'resolve',
  'navigate',
  'route',
  'dismissTo',
]);

type NavigationFunction = (...args: unknown[]) => unknown;

/**
 * `target` with the destination its calls receive localized for the locale
 * `getLocale` gives at each call: a navigation function (`navigate`, `goto`),
 * or an object holding them (`router.push`, `location.route`). Anything else
 * is returned as is.
 *
 * Lighter than `localize()`: no option resolution, no component handling.
 * For the modules the `navigation` option generates.
 */
export const localizeNavigation = <T>(
  target: T,
  getLocale: LocaleGetter,
  localizer: DestinationLocalizer = localizeDestination
): T => {
  const wrap =
    (callable: NavigationFunction): NavigationFunction =>
    (destination, ...rest) =>
      callable(localizer(destination, getLocale()), ...rest);

  if (typeof target === 'function') {
    return setNativeTarget(wrap(target as NavigationFunction) as T, target);
  }

  if (typeof target !== 'object' || target === null) return target;

  // Stable identity per method, for effect dependencies
  const methods = new Map<PropertyKey, NavigationFunction>();

  const localized = new Proxy(target, {
    get: (object, key) => {
      const property = Reflect.get(object, key);

      if (
        !NAVIGATION_METHODS.has(key) ||
        typeof property !== 'function' ||
        isFixedProperty(object, key)
      ) {
        return property;
      }

      let method = methods.get(key);

      if (!method) {
        method = wrap((...args) =>
          Reflect.apply(
            Reflect.get(object, key) as NavigationFunction,
            object,
            args
          )
        );
        methods.set(key, method);
      }

      return method;
    },
  });

  return setNativeTarget(localized, target);
};

/**
 * A navigation function, or an object of them, called anywhere (`goto`,
 * Next.js `Router`): localized for the global locale at each call.
 */
export const localizeFunction = <Target>(
  target: Target,
  localizer: DestinationLocalizer = localizeDestination
): Target => localizeNavigation(target, getGlobalLocale, localizer);

/**
 * Builds the `localizeHook` of a framework runtime: a hook (`useNavigate`,
 * `useRouter`) returning what the native one returns, with its navigation
 * localized for the locale `useLocaleGetter` reads. Cached by result and
 * getter, so a stable `navigate` stays stable.
 */
export const createLocalizeHook =
  (useLocaleGetter: () => LocaleGetter) =>
  <Hook extends (...args: never[]) => unknown>(
    useHook: Hook,
    localizer: DestinationLocalizer = localizeDestination
  ): Hook => {
    const getLocalized = createPairCache<unknown>();

    const useLocalizedHook = (...args: Parameters<Hook>): unknown => {
      const result = useHook(...args);
      const getLocale = useLocaleGetter();

      return getIsWeakKey(result)
        ? getLocalized(result, getLocale, () =>
            localizeNavigation(result, getLocale, localizer)
          )
        : result;
    };

    return setNativeTarget(useLocalizedHook as Hook, useHook);
  };
