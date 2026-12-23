export type HeroSentence = {
  locale: string;
  /** Name of the language in its own language. */
  name: string;
  sentence: string;
};

/** Title of the page, in the languages the hero goes through. */
export const HERO_SENTENCES: readonly HeroSentence[] = [
  { locale: 'en', name: 'English', sentence: 'Translate your app with AI' },
  {
    locale: 'fr',
    name: 'Français',
    sentence: 'Traduisez votre application avec l’IA',
  },
  { locale: 'ja', name: '日本語', sentence: 'アプリを AI で翻訳する' },
  {
    locale: 'ar',
    name: 'العربية',
    sentence: 'ترجم تطبيقك بالذكاء الاصطناعي',
  },
  { locale: 'es', name: 'Español', sentence: 'Traduce tu aplicación con IA' },
  { locale: 'hi', name: 'हिन्दी', sentence: 'AI से अपने ऐप का अनुवाद करें' },
  { locale: 'de', name: 'Deutsch', sentence: 'Übersetzen Sie Ihre App mit KI' },
  { locale: 'zh', name: '中文', sentence: '用 AI 翻译您的应用' },
  {
    locale: 'pt',
    name: 'Português',
    sentence: 'Traduza seu aplicativo com IA',
  },
  { locale: 'ko', name: '한국어', sentence: 'AI로 앱을 번역하세요' },
];

/**
 * Sentences of the hero, starting with the language of the page.
 *
 * @param pageLocale - Locale of the page.
 * @param pageTitle - Title of the page, for a locale without a sentence.
 * @param pageLocaleName - Name of the language of the page.
 */
export const getHeroSentences = (
  pageLocale: string,
  pageTitle: string,
  pageLocaleName: string
): HeroSentence[] => {
  const pageSentence = HERO_SENTENCES.find(
    ({ locale }) => locale === pageLocale
  ) ?? { locale: pageLocale, name: pageLocaleName, sentence: pageTitle };

  return [
    pageSentence,
    ...HERO_SENTENCES.filter(({ locale }) => locale !== pageLocale),
  ];
};

/** Command that translates to a language, or to all of them from English. */
export const getHeroCommand = (locale: string): string =>
  locale === 'en'
    ? 'npx intlayer fill'
    : `npx intlayer fill --output-locales ${locale}`;
