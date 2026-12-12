/**
 * Native target of each localized component, function or object, shared by
 * `localize()` and the modules the `navigation` option generates.
 */
const nativeTargets = new WeakMap<object, unknown>();

/** Whether `value` can be a key of a `WeakMap`. */
export const getIsWeakKey = (value: unknown): value is object =>
  (typeof value === 'object' && value !== null) || typeof value === 'function';

/**
 * Remembers `localized` as the localized `native`: localizing it again
 * starts from `native`, so it is localized once.
 */
export const setNativeTarget = <T>(localized: T, native: unknown): T => {
  if (getIsWeakKey(localized) && localized !== native) {
    nativeTargets.set(localized, native);
  }

  return localized;
};

/** The native target of a localized value, or the value itself. */
export const getNativeTarget = <T>(value: T): T =>
  getIsWeakKey(value) ? ((nativeTargets.get(value) as T) ?? value) : value;
