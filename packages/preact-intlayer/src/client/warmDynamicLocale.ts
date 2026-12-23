/**
 * Loads the chunks a rendered dictionary needs for a locale. Returns the
 * pending loads, which settle but never reject; empty when all are readable.
 */
export type DynamicLocaleWarmer = (locale: string) => Promise<void>[];

/** One warmer per mounted dynamic read. */
const warmers = new Set<DynamicLocaleWarmer>();

/**
 * Records how a mounted read loads any locale.
 *
 * @param warmer - Loads the chunks of the read for a locale.
 * @returns Removes the warmer, on unmount.
 */
export const registerDynamicLocaleWarmer = (
  warmer: DynamicLocaleWarmer
): (() => void) => {
  warmers.add(warmer);

  return () => {
    warmers.delete(warmer);
  };
};

/**
 * Loads, in parallel, every mounted dictionary for `locale`.
 *
 * Kept free of the chunk cache: the provider imports it, and an app without
 * dynamic dictionaries must not ship that cache.
 *
 * @param locale - The locale about to be rendered.
 * @returns A promise settling once every dictionary is readable, or
 *   `undefined` when all of them already are.
 */
export const warmDynamicLocale = (
  locale: string
): Promise<void> | undefined => {
  const pendingLoads = Array.from(warmers, (warmer) => warmer(locale)).flat();

  return pendingLoads.length > 0
    ? Promise.all(pendingLoads).then(() => undefined)
    : undefined;
};
