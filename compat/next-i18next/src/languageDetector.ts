/**
 * Edge-safe language matching, mirroring next-i18next's detector (itself
 * modelled on i18next's `LanguageUtils.getBestMatchFromCodes`).
 */

/**
 * Languages of an `Accept-Language` header, by descending quality, without
 * the ones refused (`q=0`).
 *
 * @param header - Raw header value, e.g. `fr-CA,fr;q=0.9,en;q=0.8`.
 */
export const parseAcceptLanguage = (header: string | null): string[] =>
  (header ?? '')
    .split(',')
    .map((entry) => {
      const [language = '', ...attributes] = entry
        .split(';')
        .map((part) => part.trim());
      const quality = attributes[0]?.match(/^q=(.*)$/)?.[1];

      return {
        language,
        // An unreadable quality refuses the language.
        quality: quality === undefined ? 1 : Number.parseFloat(quality) || 0,
      };
    })
    .filter(({ language, quality }) => language && quality > 0)
    .sort((first, second) => second.quality - first.quality)
    .map(({ language }) => language);

/**
 * The supported language serving `code`: an exact match (case-insensitive),
 * then the script (`zh-Hant-TW` → `zh-Hant`) or base language (`en-US` →
 * `en`), then, with `nonExplicitSupportedLngs`, a regional variant (`en` →
 * `en-US`).
 */
export const findSupportedMatch = (
  code: string,
  supportedLanguages: readonly string[],
  nonExplicitSupportedLngs: boolean
): string | undefined => {
  const subtags = code.toLowerCase().split('-');
  const [baseLanguage] = subtags;
  const candidates = [
    subtags.join('-'),
    subtags.slice(0, -1).join('-'),
    baseLanguage,
  ];

  for (const candidate of candidates) {
    const match = supportedLanguages.find(
      (language) => language.toLowerCase() === candidate
    );
    if (match) return match;
  }

  return nonExplicitSupportedLngs
    ? supportedLanguages.find(
        (language) => language.toLowerCase().split('-')[0] === baseLanguage
      )
    : undefined;
};

/** The first preferred language that is supported, else `defaultLanguage`. */
export const matchLanguage = (
  preferredLanguages: readonly string[],
  supportedLanguages: readonly string[],
  defaultLanguage: string,
  nonExplicitSupportedLngs = false
): string => {
  for (const preferred of preferredLanguages) {
    const match = findSupportedMatch(
      preferred,
      supportedLanguages,
      nonExplicitSupportedLngs
    );
    if (match) return match;
  }

  return defaultLanguage;
};
