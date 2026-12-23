/** Languages of the record shown side by side, the source first. */
export const RECORD_LOCALES = [
  'en',
  'fr',
  'es',
  'de',
  'ja',
  'ar',
  'pt',
] as const;

export type RecordLocale = (typeof RECORD_LOCALES)[number];

export const SOURCE_LOCALE: RecordLocale = 'en';

/** Language translated by hand, which Auto Fill never overwrites. */
export const MANUAL_LOCALE: RecordLocale = 'fr';

/** Titles the source can take. */
export const TITLE_KEYS = ['back', 'europe', 'vienna'] as const;

export type TitleKey = (typeof TITLE_KEYS)[number];

export const RECORD_TITLES: Record<TitleKey, Record<RecordLocale, string>> = {
  back: {
    en: 'Night trains are back',
    fr: 'Le retour des trains de nuit',
    es: 'Vuelven los trenes nocturnos',
    de: 'Nachtzüge sind zurück',
    ja: '夜行列車が帰ってきた',
    ar: 'عودة القطارات الليلية',
    pt: 'Os comboios noturnos voltaram',
  },
  europe: {
    en: 'Europe by night train',
    fr: 'L’Europe en train de nuit',
    es: 'Europa en tren nocturno',
    de: 'Mit dem Nachtzug durch Europa',
    ja: '夜行列車でめぐるヨーロッパ',
    ar: 'أوروبا بالقطار الليلي',
    pt: 'A Europa em comboio noturno',
  },
  vienna: {
    en: 'Asleep in Paris, awake in Vienna',
    fr: 'Endormi à Paris, réveillé à Vienne',
    es: 'Dormir en París, despertar en Viena',
    de: 'In Paris einschlafen, in Wien aufwachen',
    ja: 'パリで眠り、ウィーンで目覚める',
    ar: 'تنام في باريس وتستيقظ في فيينا',
    pt: 'Adormecer em Paris, acordar em Viena',
  },
};

/** Status of a translation, named as in `_translation`. */
export type TranslationStatus =
  | 'source'
  | 'manual'
  | 'auto'
  | 'pending'
  | 'stale';

type LocaleTranslation = {
  /** Source title the value was written from. */
  titleKey: TitleKey;
  status: TranslationStatus;
};

export type RecordTranslations = Record<RecordLocale, LocaleTranslation>;

export type RecordAction =
  | { type: 'writeSource'; titleKey: TitleKey }
  | { type: 'autoFill'; locale: RecordLocale }
  | { type: 'writeManual'; locale: RecordLocale };

const getInitialStatus = (locale: RecordLocale): TranslationStatus => {
  if (locale === SOURCE_LOCALE) return 'source';
  return locale === MANUAL_LOCALE ? 'manual' : 'auto';
};

export const INITIAL_TRANSLATIONS = Object.fromEntries(
  RECORD_LOCALES.map((locale) => [
    locale,
    { titleKey: 'back', status: getInitialStatus(locale) },
  ])
) as RecordTranslations;

/**
 * Follows the translations of a title, with the rules of Intlayer Database: a
 * new source sends Auto Fill translations back to `pending` and marks manual
 * ones `stale`.
 */
export const translationsReducer = (
  translations: RecordTranslations,
  action: RecordAction
): RecordTranslations => {
  const { titleKey: sourceTitleKey } = translations[SOURCE_LOCALE];

  if (action.type !== 'writeSource') {
    return {
      ...translations,
      [action.locale]: {
        titleKey: sourceTitleKey,
        status: action.type === 'autoFill' ? 'auto' : 'manual',
      },
    };
  }

  if (action.titleKey === sourceTitleKey) return translations;

  return Object.fromEntries(
    RECORD_LOCALES.map((locale) => {
      const { titleKey, status } = translations[locale];
      if (status === 'source') {
        return [locale, { titleKey: action.titleKey, status }];
      }

      const isManual = status === 'manual' || status === 'stale';
      return [locale, { titleKey, status: isManual ? 'stale' : 'pending' }];
    })
  ) as RecordTranslations;
};

/** Languages waiting for Auto Fill, in the order they are shown. */
export const getPendingLocales = (
  translations: RecordTranslations
): RecordLocale[] =>
  RECORD_LOCALES.filter((locale) => translations[locale].status === 'pending');
