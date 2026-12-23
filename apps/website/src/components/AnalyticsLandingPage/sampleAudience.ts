import { apportion } from './apportion';
import { getDayWeight } from './sampleDayWeight';

/** Languages the sample site is translated into. */
export const SITE_LOCALES = ['en', 'fr', 'de'] as const;

export type SiteLocale = (typeof SITE_LOCALES)[number];

export const SITE_PAGES = [
  '/',
  '/features',
  '/pricing',
  '/doc',
  '/blog',
  '/signup',
] as const;

export type SitePage = (typeof SITE_PAGES)[number];

export const SITE_GOALS = ['cta_click', 'signup', 'purchase'] as const;

export type SiteGoal = (typeof SITE_GOALS)[number];

/** Days covered by the board. */
export const BOARD_DAY_COUNT = 30;

type AudienceGroup = {
  /** ISO 3166-1 alpha-2 code. */
  country: string;
  /** Language the site was served in. */
  locale: SiteLocale;
  visitors: number;
};

/** Fictional visitors of the last 30 days, each counted in one group. */
export const AUDIENCE_GROUPS: readonly AudienceGroup[] = [
  { country: 'US', locale: 'en', visitors: 4120 },
  { country: 'FR', locale: 'fr', visitors: 2870 },
  { country: 'FR', locale: 'en', visitors: 240 },
  { country: 'DE', locale: 'de', visitors: 2310 },
  { country: 'DE', locale: 'en', visitors: 330 },
  { country: 'GB', locale: 'en', visitors: 1860 },
  { country: 'CA', locale: 'en', visitors: 980 },
  { country: 'CA', locale: 'fr', visitors: 410 },
  { country: 'BR', locale: 'en', visitors: 890 },
  { country: 'AU', locale: 'en', visitors: 640 },
  { country: 'ES', locale: 'en', visitors: 620 },
  { country: 'JP', locale: 'en', visitors: 540 },
  { country: 'MX', locale: 'en', visitors: 480 },
  { country: 'AT', locale: 'de', visitors: 420 },
  { country: 'IT', locale: 'en', visitors: 390 },
  { country: 'CH', locale: 'de', visitors: 260 },
  { country: 'CH', locale: 'fr', visitors: 150 },
  { country: 'NL', locale: 'en', visitors: 310 },
  { country: 'KR', locale: 'en', visitors: 260 },
  { country: 'PL', locale: 'en', visitors: 240 },
  { country: 'AR', locale: 'en', visitors: 230 },
  { country: 'PT', locale: 'en', visitors: 210 },
  { country: 'SE', locale: 'en', visitors: 170 },
  { country: 'CL', locale: 'en', visitors: 120 },
];

/** Share of the visitors who open a page, and how often they do. */
const PAGE_HABITS: Record<
  SitePage,
  { reach: Record<SiteLocale, number>; viewsPerVisitor: number }
> = {
  '/': { reach: { en: 0.68, fr: 0.74, de: 0.71 }, viewsPerVisitor: 1.4 },
  '/features': {
    reach: { en: 0.41, fr: 0.46, de: 0.52 },
    viewsPerVisitor: 1.2,
  },
  '/pricing': { reach: { en: 0.34, fr: 0.29, de: 0.38 }, viewsPerVisitor: 1.5 },
  '/doc': { reach: { en: 0.31, fr: 0.18, de: 0.27 }, viewsPerVisitor: 2.6 },
  '/blog': { reach: { en: 0.22, fr: 0.35, de: 0.09 }, viewsPerVisitor: 1.3 },
  '/signup': { reach: { en: 0.12, fr: 0.09, de: 0.14 }, viewsPerVisitor: 1.1 },
};

/** Share of the visitors who reach a goal. */
const GOAL_RATES: Record<SiteGoal, Record<SiteLocale, number>> = {
  cta_click: { en: 0.21, fr: 0.19, de: 0.24 },
  signup: { en: 0.082, fr: 0.061, de: 0.097 },
  purchase: { en: 0.021, fr: 0.013, de: 0.027 },
};

/** One value at most per dimension; an absent one means "all". */
export type BoardFilters = {
  country?: string;
  locale?: SiteLocale;
  page?: SitePage;
};

export type BoardDimension = keyof BoardFilters;

export type BoardRow<Key extends string = string> = {
  key: Key;
  value: number;
};

export type AudienceBoard = {
  visitors: number;
  views: number;
  /** Visitors by country, largest first. */
  countries: BoardRow[];
  /** Visitors by language, largest first. */
  locales: BoardRow<SiteLocale>[];
  /** Page views by page, largest first. */
  pages: BoardRow<SitePage>[];
  /** Page views by day, oldest first. */
  days: number[];
  goals: BoardRow<SiteGoal>[];
};

const getPageVisitors = (
  { locale, visitors }: AudienceGroup,
  page: SitePage
): number => Math.round(visitors * PAGE_HABITS[page].reach[locale]);

const getPageViews = (group: AudienceGroup, page: SitePage): number =>
  Math.round(getPageVisitors(group, page) * PAGE_HABITS[page].viewsPerVisitor);

/** Visitors of a group, or only those who opened the filtered page. */
const getVisitors = (group: AudienceGroup, page?: SitePage): number =>
  page ? getPageVisitors(group, page) : group.visitors;

const getGroups = ({
  country,
  locale,
}: Pick<BoardFilters, 'country' | 'locale'>): AudienceGroup[] =>
  AUDIENCE_GROUPS.filter(
    (group) =>
      (!country || group.country === country) &&
      (!locale || group.locale === locale)
  );

const sumBy = <Item>(
  items: readonly Item[],
  getValue: (item: Item) => number
): number => items.reduce((total, item) => total + getValue(item), 0);

const toRanking = <Key extends string>(
  keys: readonly Key[],
  getValue: (key: Key) => number
): BoardRow<Key>[] =>
  keys
    .map((key) => ({ key, value: getValue(key) }))
    .filter(({ value }) => value > 0)
    .sort((first, second) => second.value - first.value);

const COUNTRIES = [...new Set(AUDIENCE_GROUPS.map(({ country }) => country))];

/**
 * Every number of the board for a set of filters. A ranking ignores the filter
 * of its own dimension, so the other values stay there to be picked.
 */
export const getAudienceBoard = (filters: BoardFilters): AudienceBoard => {
  const { country, locale, page } = filters;
  const groups = getGroups({ country, locale });
  const viewedPages = page ? [page] : SITE_PAGES;
  const views = sumBy(groups, (group) =>
    sumBy(viewedPages, (viewedPage) => getPageViews(group, viewedPage))
  );
  const dayWeights = Array.from({ length: BOARD_DAY_COUNT }, (_, index) =>
    getDayWeight(BOARD_DAY_COUNT - 1 - index)
  );

  return {
    visitors: sumBy(groups, (group) => getVisitors(group, page)),
    views,
    countries: toRanking(COUNTRIES, (rowCountry) =>
      sumBy(getGroups({ country: rowCountry, locale }), (group) =>
        getVisitors(group, page)
      )
    ),
    locales: toRanking(SITE_LOCALES, (rowLocale) =>
      sumBy(getGroups({ country, locale: rowLocale }), (group) =>
        getVisitors(group, page)
      )
    ),
    pages: toRanking(SITE_PAGES, (rowPage) =>
      sumBy(groups, (group) => getPageViews(group, rowPage))
    ),
    days: apportion(views, dayWeights),
    goals: SITE_GOALS.map((goal) => ({
      key: goal,
      value: sumBy(groups, (group) =>
        Math.round(getVisitors(group, page) * GOAL_RATES[goal][group.locale])
      ),
    })),
  };
};

/** Selects a value, or clears it when it was already selected. */
export const toggleFilter = <Dimension extends BoardDimension>(
  filters: BoardFilters,
  dimension: Dimension,
  value: BoardFilters[Dimension]
): BoardFilters => ({
  ...filters,
  [dimension]: filters[dimension] === value ? undefined : value,
});

/** Main language of the countries of the sample. */
const COUNTRY_LANGUAGES: Record<string, string> = {
  US: 'en',
  GB: 'en',
  CA: 'en',
  AU: 'en',
  FR: 'fr',
  DE: 'de',
  AT: 'de',
  CH: 'de',
  ES: 'es',
  MX: 'es',
  AR: 'es',
  CL: 'es',
  BR: 'pt',
  PT: 'pt',
  JP: 'ja',
  IT: 'it',
  NL: 'nl',
  KR: 'ko',
  PL: 'pl',
  SE: 'sv',
};

/** Visitors by main language of their country, largest first. */
export const getCountryLanguageRanking = (): BoardRow[] =>
  toRanking([...new Set(Object.values(COUNTRY_LANGUAGES))], (language) =>
    sumBy(
      AUDIENCE_GROUPS.filter(
        ({ country }) => COUNTRY_LANGUAGES[country] === language
      ),
      ({ visitors }) => visitors
    )
  );

/**
 * Share of the visitors whose country has its main language on the site.
 *
 * @param languages - Languages the site offers.
 */
export const getLanguageCoverage = (languages: readonly string[]): number => {
  const ranking = getCountryLanguageRanking();
  const covered = ranking.filter(({ key }) => languages.includes(key));

  return (
    sumBy(covered, ({ value }) => value) / sumBy(ranking, ({ value }) => value)
  );
};
