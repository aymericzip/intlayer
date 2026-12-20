import type { Locale } from '@intlayer/types/allLocales';
import { flagFileByLocale } from './flagFiles';
import { flagGroupIndexByFile, flagGroupLoaders } from './groups';

/** Number of flag groups the flags are bundled into. */
export const FLAG_GROUP_COUNT = flagGroupLoaders.length;

/**
 * Locales whose flag belongs to the given group: rendering only them loads
 * their flags with a single request.
 */
export const getFlagGroupLocales = (groupIndex: number): Locale[] =>
  (Object.entries(flagFileByLocale) as [Locale, string][])
    .filter(([, flagFile]) => flagGroupIndexByFile[flagFile] === groupIndex)
    .map(([locale]) => locale);
