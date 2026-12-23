import { localeMap } from 'intlayer';

/** CLDR categories, in the order a message lists them after its zero form. */
const PLURAL_CATEGORY_ORDER: readonly Intl.LDMLPluralRule[] = [
  'one',
  'two',
  'few',
  'many',
  'other',
];

/**
 * vue-i18n choice rule of a locale, from its CLDR rules: part 0 for none,
 * then one part per category of the language. A message may stop early: its
 * last part covers the categories left.
 */
const createChoiceRule = (locale: string) => {
  const pluralRules = new Intl.PluralRules(locale);
  const { pluralCategories } = pluralRules.resolvedOptions();
  const categories = PLURAL_CATEGORY_ORDER.filter((category) =>
    pluralCategories.includes(category)
  );

  return (choice: number, choicesLength: number): number =>
    choice === 0
      ? 0
      : Math.min(
          1 + categories.indexOf(pluralRules.select(choice)),
          choicesLength - 1
        );
};

/** The `pluralRules` option of vue-i18n, for every locale of the app. */
export const pluralRules = Object.fromEntries(
  localeMap(({ locale }) => [locale, createChoiceRule(locale)])
);
