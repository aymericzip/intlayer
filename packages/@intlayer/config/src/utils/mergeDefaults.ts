type PlainObject = Record<string, unknown>;

/**
 * Overrides how a value is merged.
 *
 * @returns True once `target[key]` is written, false for the default merge.
 */
export type DefaultsMerger = (
  target: PlainObject,
  key: string,
  value: unknown
) => boolean;

type MergedDefaults<
  Source extends object,
  Defaults extends unknown[],
> = Defaults extends [infer First, ...infer Others]
  ? MergedDefaults<Source & NonNullable<First>, Others>
  : Source;

/**
 * Excludes arrays, class instances and built-ins such as `Map`, which are kept
 * as is. Module namespaces have no prototype, and are merged.
 */
const isPlainObject = (value: unknown): value is PlainObject => {
  if (value === null || typeof value !== 'object') return false;

  const prototype = Object.getPrototypeOf(value);

  return (
    prototype === Object.prototype ||
    prototype === null ||
    // The `Object.prototype` of another realm (e.g. a VM context)
    Object.getPrototypeOf(prototype) === null
  );
};

const mergeObjects = (
  source: PlainObject,
  defaults: unknown,
  merger: DefaultsMerger | undefined
): PlainObject => {
  const merged: PlainObject = isPlainObject(defaults) ? { ...defaults } : {};

  for (const key of Object.keys(source)) {
    // Prevents prototype pollution
    if (key === '__proto__' || key === 'constructor') continue;

    const value = source[key];

    if (value === null || value === undefined) continue;
    if (merger?.(merged, key, value)) continue;

    const defaultValue = merged[key];

    if (Array.isArray(value) && Array.isArray(defaultValue)) {
      merged[key] = [...value, ...defaultValue];
    } else if (isPlainObject(value) && isPlainObject(defaultValue)) {
      merged[key] = mergeObjects(value, defaultValue, merger);
    } else {
      merged[key] = value;
    }
  }

  return merged;
};

/**
 * Creates a {@link mergeDefaults} with its own rule for some values.
 *
 * Adapted from defu (MIT License, Copyright (c) Pooya Parsa).
 */
export const createMergeDefaults =
  (merger?: DefaultsMerger) =>
  <Source extends object, Defaults extends (object | undefined)[]>(
    source: Source | undefined,
    ...defaults: Defaults
  ): MergedDefaults<Source, Defaults> => {
    let merged: PlainObject = isPlainObject(source) ? source : {};

    for (const nextDefaults of defaults) {
      merged = mergeObjects(merged, nextDefaults, merger);
    }

    // Without defaults nothing was copied yet: never return the source itself
    return (defaults.length === 0 ? { ...merged } : merged) as MergedDefaults<
      Source,
      Defaults
    >;
  };

/**
 * Fills the `null`, `undefined` and missing values of an object with defaults,
 * recursively. The first arguments take precedence, arrays are concatenated.
 *
 * @example
 * mergeDefaults({ a: { b: 1 } }, { a: { b: 2, c: 3 } }); // { a: { b: 1, c: 3 } }
 */
export const mergeDefaults = createMergeDefaults();

/** {@link mergeDefaults} replacing the arrays instead of concatenating them. */
export const mergeDefaultsReplacingArrays = createMergeDefaults(
  (target, key, value) => {
    if (!Array.isArray(value)) return false;

    target[key] = value;

    return true;
  }
);
