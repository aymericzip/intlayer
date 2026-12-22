/** Locales a code sample shows before it folds the others. */
const VISIBLE_LOCALE_COUNT = 3;

/**
 * Keeps a code sample short: the first locales of the list, plus the current
 * one when it is further down, in list order. `hiddenCount` is the number of
 * locales left out, for a `// + 15 locales` line.
 */
export const getVisibleLocales = <Locale extends string>(
  locales: Locale[],
  currentLocale: Locale,
  visibleCount: number = VISIBLE_LOCALE_COUNT
): { visibleLocales: Locale[]; hiddenCount: number } => {
  const visibleLocales = locales.filter(
    (locale, index) => index < visibleCount || locale === currentLocale
  );

  return {
    visibleLocales,
    hiddenCount: locales.length - visibleLocales.length,
  };
};
