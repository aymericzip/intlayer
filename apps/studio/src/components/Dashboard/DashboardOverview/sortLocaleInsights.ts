/** Part of a locale insight that decides its position in the list. */
type SortableLocaleInsight = {
  completionRate: number;
  isDefault: boolean;
};

/**
 * Orders locales by what needs attention: the default locale first, then the
 * least translated ones. Equal locales keep the order of the project.
 */
export const sortLocaleInsights = <Insight extends SortableLocaleInsight>(
  localeInsights: readonly Insight[]
): Insight[] =>
  [...localeInsights].sort(
    (first, second) =>
      Number(second.isDefault) - Number(first.isDefault) ||
      first.completionRate - second.completionRate
  );
