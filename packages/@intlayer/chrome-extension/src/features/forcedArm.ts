import type { FlagAPI } from '@intlayer/backend-contract/flag';
import {
  FLAG_FORCE_QUERY_PARAMETER,
  FLAG_FORCE_STORAGE_KEY,
  parseForcedFlagValues,
} from '@intlayer/core/flags';

/** Value a flag can take. */
export type FlagValue = FlagAPI['value'];

/**
 * URL of the page with a flag forced to a value, for this tab only. Visits
 * with a forced value are left out of the results.
 */
export const getForcedArmUrl = (
  pageUrl: string,
  flagKey: string,
  value: FlagValue
): string => {
  const url = new URL(pageUrl);
  url.searchParams.set(FLAG_FORCE_QUERY_PARAMETER, `${flagKey}:${value}`);

  return url.toString();
};

/** URL of the page without its forced values. */
export const getUnforcedUrl = (pageUrl: string): string => {
  const url = new URL(pageUrl);
  url.searchParams.delete(FLAG_FORCE_QUERY_PARAMETER);

  return url.toString();
};

/** Value the URL of the page forces for a flag, if any. */
export const getForcedArm = (
  pageUrl: string,
  flagKey: string
): FlagValue | undefined =>
  parseForcedFlagValues(new URL(pageUrl).search)?.[flagKey];

/** Forgets the forced values the site keeps for the visit. */
export const clearForcedArms = async (tabId: number): Promise<void> => {
  await chrome.scripting.executeScript({
    target: { tabId },
    world: 'ISOLATED',
    func: (storageKey: string) => sessionStorage.removeItem(storageKey),
    args: [FLAG_FORCE_STORAGE_KEY],
  });
};
