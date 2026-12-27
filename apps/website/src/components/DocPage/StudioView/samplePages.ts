/** Languages of the sample project, the source first. */
export const SAMPLE_LOCALES = ['en', 'fr', 'de', 'ja'] as const;

export type SampleLocale = (typeof SAMPLE_LOCALES)[number];

export type SampleDictionary = {
  key: string;
  title: string;
  tags: readonly string[];
  keyCount: number;
};

export const DICTIONARIES: readonly SampleDictionary[] = [
  { key: 'checkout', title: 'Checkout', tags: ['shop'], keyCount: 24 },
  { key: 'hero-banner', title: 'Hero banner', tags: ['home'], keyCount: 8 },
  { key: 'navigation', title: 'Navigation', tags: ['layout'], keyCount: 14 },
  { key: 'product-card', title: 'Product card', tags: ['shop'], keyCount: 12 },
  { key: 'returns', title: 'Returns', tags: ['legal'], keyCount: 18 },
  { key: 'faq', title: 'FAQ', tags: ['help'], keyCount: 20 },
];

/** Texts of the project, counted once per language. */
export const KEY_COUNT = DICTIONARIES.reduce(
  (total, { keyCount }) => total + keyCount,
  0
);

/** Texts still to translate, by language. */
export const MISSING_KEYS: Record<SampleLocale, number> = {
  en: 0,
  fr: 0,
  de: 12,
  ja: 36,
};

/** Share of the texts translated in the given languages, from 0 to 1. */
export const getCompletion = (
  locales: readonly SampleLocale[],
  missingKeys: Record<SampleLocale, number>
): number => {
  const missing = locales.reduce(
    (total, locale) => total + missingKeys[locale],
    0
  );
  return 1 - missing / (locales.length * KEY_COUNT);
};

/** Dictionaries whose key, title or tags contain the searched text. */
export const searchDictionaries = (
  dictionaries: readonly SampleDictionary[],
  search: string
): readonly SampleDictionary[] => {
  const query = search.trim().toLowerCase();

  return dictionaries.filter(({ key, title, tags }) =>
    [key, title, ...tags].some((text) => text.toLowerCase().includes(query))
  );
};

/** Address of the site of the sample project. */
export const SAMPLE_APPLICATION_URL = 'https://storefront.acme.com';

/** Git repository of the sample project. */
export const SAMPLE_REPOSITORY = 'acme/storefront';

/** AI credits of the sample organization this month. */
export const USED_CREDITS = 38;
export const FREE_CREDITS = 100;
