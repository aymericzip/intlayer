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
export const parseAcceptLanguage = (header: string | null): string[] => {
  if (!header) return [];

  return header
    .split(',')
    .map((part) => {
      const [language = '', qualityPart] = part.trim().split(';');
      const trimmedQuality = qualityPart?.trim();
      const quality = trimmedQuality?.startsWith('q=')
        ? Number.parseFloat(trimmedQuality.slice(2))
        : 1;

      return {
        language: language.trim(),
        quality: Number.isNaN(quality) ? 0 : quality,
      };
    })
    .filter(({ language, quality }) => language && quality > 0)
    .sort((first, second) => second.quality - first.quality)
    .map(({ language }) => language);
};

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
  const lowerCode = code.toLowerCase();
  const exact = supportedLanguages.find(
    (language) => language.toLowerCase() === lowerCode
  );
  if (exact) return exact;

  const parts = lowerCode.split('-');
  const baseLanguage = parts[0];
  const scriptPrefix =
    parts.length > 2 ? parts.slice(0, -1).join('-') : undefined;
  const partial =
    supportedLanguages.find(
      (language) => language.toLowerCase() === scriptPrefix
    ) ??
    supportedLanguages.find(
      (language) => language.toLowerCase() === baseLanguage
    );
  if (partial) return partial;

  if (nonExplicitSupportedLngs) {
    return supportedLanguages.find(
      (language) => language.toLowerCase().split('-')[0] === baseLanguage
    );
  }

  return undefined;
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
