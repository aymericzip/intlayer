import type { LocalesValues } from '@intlayer/types/module_augmentation';

/** Value that crawlers assume when `og:locale` is missing. */
const DEFAULT_OG_LOCALE = 'en_US';

const COUNTRY_CODE_PATTERN = /^[A-Z]{2}$/;

/**
 * Open Graph codes that differ from the most likely country of the locale:
 * crawlers know Arabic as `ar_AR` and Latin American Spanish as `es_LA`.
 */
const OG_LOCALE_EXCEPTIONS: Record<string, string> = {
  ar: 'ar_AR',
  'ar-001': 'ar_AR',
  'es-419': 'es_LA',
};

/**
 * Returns the `og:locale` value of the given locale, in the
 * `language_TERRITORY` format that Open Graph requires. A locale without a
 * country gets the most likely country of its language.
 *
 * Example:
 *
 * getOgLocale('en-GB') // 'en_GB'
 * getOgLocale('fr') // 'fr_FR'
 * getOgLocale('ja') // 'ja_JP'
 * getOgLocale('zh-Hant') // 'zh_TW'
 *
 * @param locale The locale to convert.
 * @returns The Open Graph locale, `en_US` if the locale is missing or invalid.
 */
export const getOgLocale = (locale?: LocalesValues): string => {
  if (!locale) return DEFAULT_OG_LOCALE;

  try {
    const { baseName, language, script, region } = new Intl.Locale(
      locale.replaceAll('_', '-')
    );

    const exception = OG_LOCALE_EXCEPTIONS[baseName];
    if (exception) return exception;

    if (region && COUNTRY_CODE_PATTERN.test(region)) {
      return `${language}_${region}`;
    }

    const likelyRegion = new Intl.Locale(
      script ? `${language}-${script}` : language
    ).maximize().region;

    // Languages without a country, such as Esperanto, repeat their own code
    return likelyRegion && COUNTRY_CODE_PATTERN.test(likelyRegion)
      ? `${language}_${likelyRegion}`
      : `${language}_${language.toUpperCase()}`;
  } catch {
    return DEFAULT_OG_LOCALE;
  }
};
