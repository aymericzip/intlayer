/** Locales the hero preview can show the sample record in. */
export const SAMPLE_RECORD_LOCALES = ['en', 'fr', 'es', 'ja'] as const;

export type SampleRecordLocale = (typeof SAMPLE_RECORD_LOCALES)[number];

/** Locale the sample record was written in: the others come from Auto Fill. */
export const SAMPLE_SOURCE_LOCALE: SampleRecordLocale = 'en';

type TranslatedValue = Record<SampleRecordLocale, string>;

/** `blogPost` record shown in the hero preview. */
export const SAMPLE_RECORD = {
  id: 'post_7f3a9c',
  slug: 'intlayer-in-five-minutes',
  /** ISO date, formatted in UTC so server and client render the same text. */
  publishedAt: '2026-12-16T00:00:00Z',
  title: {
    en: 'Intlayer in five minutes',
    fr: 'Intlayer en cinq minutes',
    es: 'Intlayer en cinco minutos',
    ja: '5分でわかるIntlayer',
  },
  excerpt: {
    en: 'Set up a multilingual app and translate it with AI.',
    fr: "Configurez une application multilingue et traduisez-la avec l'IA.",
    es: 'Configura una aplicación multilingüe y tradúcela con IA.',
    ja: '多言語アプリを構築し、AIで翻訳します。',
  },
} as const satisfies {
  id: string;
  slug: string;
  publishedAt: string;
  title: TranslatedValue;
  excerpt: TranslatedValue;
};
