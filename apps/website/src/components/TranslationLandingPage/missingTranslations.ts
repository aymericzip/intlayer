import {
  BOOKING_TEXTS,
  type SampleText,
  type TargetLocale,
} from './bookingSample';

/** Languages of the table of missing translations. */
export const TABLE_LOCALES = [
  'fr',
  'ja',
] as const satisfies readonly TargetLocale[];

export type TableLocale = (typeof TABLE_LOCALES)[number];

/** Texts of the card, with one the developer has just added. */
export const TABLE_TEXTS: readonly SampleText[] = [
  ...BOOKING_TEXTS,
  {
    key: 'doorsOpenAtSeven',
    values: {
      en: 'Doors open at seven.',
      fr: 'Ouverture des portes à 19 h.',
      ja: '開場は19時です。',
      ar: 'تفتح الأبواب في السابعة.',
      es: 'Apertura de puertas a las siete.',
    },
  },
];

/** `--mode` of `intlayer fill`. */
export type FillMode = 'complete' | 'review';

export const getCellId = (textKey: string, locale: TableLocale): string =>
  `${textKey}.${locale}`;

/** Cells missing at first: the translations of the added text. */
export const INITIAL_MISSING_CELLS: readonly string[] = TABLE_LOCALES.map(
  (locale) => getCellId('doorsOpenAtSeven', locale)
);

/**
 * Texts the CLI sends for a language: the missing ones, or all of them in
 * `review` mode. They are numbered, as in the request.
 */
export const getSentTexts = (
  locale: TableLocale,
  missingCells: readonly string[],
  mode: FillMode
): Record<string, string> =>
  Object.fromEntries(
    TABLE_TEXTS.filter(
      ({ key }) =>
        mode === 'review' || missingCells.includes(getCellId(key, locale))
    ).map(({ values }, index) => [String(index + 1), values.en])
  );
