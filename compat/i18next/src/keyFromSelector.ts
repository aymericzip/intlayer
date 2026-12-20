import type { keyFromSelector as UpstreamKeyFromSelector } from 'i18next';

/** Property of the recording proxy that returns the path read so far. */
const PATH_KEY = Symbol('i18next/PATH_KEY');

/** Options steering how a selector path becomes a key. */
export type SelectorOptions = {
  keySeparator?: string | false;
  nsSeparator?: string | false;
  ns?: string | readonly string[];
  enableSelector?: boolean | 'optimize' | 'strict';
};

/** A selector, as accepted by `t()` in place of a key: `($) => $.a.b`. */
export type KeySelector = (path: Record<PropertyKey, unknown>) => unknown;

/**
 * A proxy recording every property read on it, so `$ => $.a.b` reports
 * `['a', 'b']` through {@link PATH_KEY}.
 */
const createRecordingProxy = (): Record<PropertyKey, unknown> => {
  const path: PropertyKey[] = [];
  const handler: ProxyHandler<object> = Object.create(null);
  let current: { proxy: object; revoke: () => void } | undefined;

  handler.get = (target, property) => {
    current?.revoke();
    if (property === PATH_KEY) return path;

    path.push(property);
    current = Proxy.revocable(target, handler);
    return current.proxy;
  };

  return Proxy.revocable(Object.create(null), handler).proxy as Record<
    PropertyKey,
    unknown
  >;
};

/**
 * The key a selector designates: `keyFromSelector($ => $.home.title)` →
 * `'home.title'`. When the first segment names one of the `ns` namespaces
 * (any of them in `strict` mode, else one past the first), it becomes the
 * namespace prefix: `'home:title'`.
 *
 * @param selector - Function reading the key path on its argument.
 * @param options - i18next options: separators, `ns`, `enableSelector`.
 */
export const resolveSelectorKey = (
  selector: KeySelector,
  options?: SelectorOptions
): string => {
  const { [PATH_KEY]: path } = selector(createRecordingProxy()) as {
    [PATH_KEY]: string[];
  };
  const keySeparator = options?.keySeparator || '.';
  const nsSeparator = options?.nsSeparator ?? ':';
  const isStrict = options?.enableSelector === 'strict';

  if (path.length > 1 && nsSeparator) {
    const namespaces = options?.ns;
    const namespaceList = Array.isArray(namespaces)
      ? namespaces
      : isStrict && namespaces
        ? [namespaces as string]
        : undefined;

    if (namespaceList) {
      const candidates = isStrict ? namespaceList : namespaceList.slice(1);
      if (candidates.includes(path[0]!)) {
        return `${path[0]}${nsSeparator}${path.slice(1).join(keySeparator)}`;
      }
    }
  }

  return path.join(keySeparator);
};

/** A key as written, or the key a selector designates. */
export const toTranslationKey = (
  key: unknown,
  options?: SelectorOptions
): string =>
  typeof key === 'function'
    ? resolveSelectorKey(key as KeySelector, options)
    : String(key);

/** Drop-in for i18next's `keyFromSelector`. */
export const keyFromSelector =
  resolveSelectorKey as unknown as typeof UpstreamKeyFromSelector;
