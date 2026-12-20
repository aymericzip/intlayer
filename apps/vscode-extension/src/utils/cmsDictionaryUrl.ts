/**
 * CMS page editing a dictionary (`https://studio.intlayer.org/dictionary/hero`).
 *
 * @param cmsURL - `studio.url` of the configuration.
 * @param dictionaryKey - Key of the dictionary.
 */
export const getCmsDictionaryUrl = (
  cmsURL: string,
  dictionaryKey: string
): string =>
  `${cmsURL.replace(/\/+$/, '')}/dictionary/${encodeURIComponent(dictionaryKey)}`;
