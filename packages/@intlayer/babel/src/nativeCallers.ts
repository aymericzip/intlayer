/**
 * The intlayer getters the build pipeline recognises without any adapter, and
 * the runtime methods their result carries.
 *
 * Kept apart from the compat registry (`@intlayer/config/callers`) so the
 * native passes never have to reason about adapter descriptors.
 */

/** Canonical intlayer caller names that trigger usage analysis. */
export const INTLAYER_CALLER_NAMES = ['useIntlayer', 'getIntlayer'] as const;

export type IntlayerCallerName = (typeof INTLAYER_CALLER_NAMES)[number];

/**
 * {@link INTLAYER_CALLER_NAMES} as a set — the import scan tests every
 * specifier of every file against it, so membership must not be a linear scan.
 */
export const NATIVE_CALLER_NAME_SET: ReadonlySet<string> = new Set(
  INTLAYER_CALLER_NAMES
);

/**
 * Methods the runtime attaches to a resolved content object rather than fields
 * declared in a `.content` file.
 *
 * `vanilla-intlayer`'s `useIntlayer` / `useDictionary` assign `onChange` onto
 * the content they return, so `useIntlayer('app').onChange(cb)` is a
 * subscription — not a read of a field named `onChange`. Likewise
 * `lit-intlayer`'s `useIntlayer('app').observe(host)` binds a host element.
 * Without this list the analyser records the method as the only consumed field
 * and the purge pass strips every real field from the compiled dictionary.
 *
 * The analyser looks *through* these calls: the callback parameter is analysed
 * as a fresh content root, and the call result is analysed again because the
 * helpers return the content object for chaining.
 */
export const CHAINABLE_RUNTIME_METHOD_NAMES = new Set(['onChange', 'observe']);

/** The {@link CHAINABLE_RUNTIME_METHOD_NAMES} method calling back with content. */
export const SUBSCRIPTION_METHOD_NAME = 'onChange';

/**
 * Read on a content root, `then` is the awaitable `getIntlayer(…)` result
 * handing its content to a callback (`getIntlayer('app').then(cb)`), not a
 * field. The callback is not followed, so the whole dictionary is kept.
 */
export const PROMISE_THEN_PROPERTY_NAME = 'then';
