/**
 * Props view of a localized component: the destinations of `source`, its
 * `params`, `search` and `locale` are read through `localizeObject` at each
 * access, and the other props straight from `source`. Solid props are
 * getters: reading them late keeps them, and the locale, tracked.
 *
 * @param source - Props the localized component receives.
 * @param destinationKeys - Keys holding a destination (`to`, `href`).
 * @param localizeObject - Localizes an object holding those keys.
 * @returns A view of `source` with its destinations localized.
 */
export const createLocalizedPropsView = (
  source: Record<string, unknown>,
  destinationKeys: readonly string[],
  localizeObject: (object: Record<string, unknown>) => Record<string, unknown>
): Record<string, unknown> => {
  // The localizer also sets `params` or `search` (route patterns) and removes
  // `locale`
  const localizedKeys = [...destinationKeys, 'params', 'search', 'locale'];
  const overriddenKeys = new Set<PropertyKey>(localizedKeys);

  const snapshot = (): Record<string, unknown> => {
    const picked: Record<string, unknown> = {};

    for (const key of localizedKeys) {
      if (key in source) picked[key] = source[key];
    }

    return localizeObject(picked);
  };

  return new Proxy({} as Record<string, unknown>, {
    get: (_target, key) =>
      overriddenKeys.has(key)
        ? snapshot()[key as string]
        : source[key as string],
    has: (_target, key) =>
      overriddenKeys.has(key) ? key in snapshot() : key in source,
    ownKeys: () => {
      const localized = snapshot();
      const keys = Reflect.ownKeys(source).filter(
        (key) => !overriddenKeys.has(key)
      );

      return [...keys, ...Reflect.ownKeys(localized)];
    },
    getOwnPropertyDescriptor: (_target, key) => {
      const owner = overriddenKeys.has(key) ? snapshot() : source;

      if (!Reflect.has(owner, key)) return undefined;

      return {
        configurable: true,
        enumerable: true,
        get: () => owner[key as string],
      };
    },
  });
};
