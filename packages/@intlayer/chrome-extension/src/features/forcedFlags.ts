import type { FlagAPI } from '@intlayer/backend-contract/flag';
import {
  FLAG_FORCE_QUERY_PARAMETER,
  FLAG_FORCE_STORAGE_KEY,
  parseForcedFlagValues,
} from '@intlayer/core/flags';

/** Value a flag can take. */
export type FlagValue = FlagAPI['value'];

/** Values forced in a tab, by flag key. */
export type ForcedFlags = Readonly<Record<string, FlagValue>>;

/**
 * URL of the page with flags forced to a value, for this tab only. Visits with
 * a forced value are left out of the results of the experiments.
 *
 * @param pageUrl - URL of the page.
 * @param forcedFlags - Every forced value: the site forgets the previous ones.
 */
export const getForcedUrl = (
  pageUrl: string,
  forcedFlags: ForcedFlags
): string => {
  const url = new URL(pageUrl);
  url.searchParams.set(
    FLAG_FORCE_QUERY_PARAMETER,
    Object.entries(forcedFlags)
      .map(([flagKey, value]) => `${flagKey}:${value}`)
      .join(',')
  );

  return url.toString();
};

/** URL of the page without its forced values. */
export const getUnforcedUrl = (pageUrl: string): string => {
  const url = new URL(pageUrl);
  url.searchParams.delete(FLAG_FORCE_QUERY_PARAMETER);

  return url.toString();
};

/**
 * Values forced in a tab: those of the URL, else those the site kept for the
 * visit, as `getBrowserForcedFlagValues` reads them.
 *
 * @param pageUrl - URL of the page.
 * @param storedFlags - Session storage entry of the site.
 */
export const parseForcedFlags = (
  pageUrl: string,
  storedFlags: string | null
): ForcedFlags => {
  const urlFlags = parseForcedFlagValues(new URL(pageUrl).search);
  if (urlFlags) return urlFlags;

  try {
    return (JSON.parse(storedFlags ?? '{}') as ForcedFlags | null) ?? {};
  } catch {
    return {};
  }
};

/** Reads the values forced in a tab. */
export const readForcedFlags = async (
  tabId: number,
  pageUrl: string
): Promise<ForcedFlags> => {
  const [injection] = await chrome.scripting.executeScript({
    target: { tabId },
    world: 'ISOLATED',
    func: (storageKey: string) => sessionStorage.getItem(storageKey),
    args: [FLAG_FORCE_STORAGE_KEY],
  });

  return parseForcedFlags(pageUrl, injection?.result ?? null);
};

/** Forgets the forced values the site keeps for the visit. */
export const clearForcedFlags = async (tabId: number): Promise<void> => {
  await chrome.scripting.executeScript({
    target: { tabId },
    world: 'ISOLATED',
    func: (storageKey: string) => sessionStorage.removeItem(storageKey),
    args: [FLAG_FORCE_STORAGE_KEY],
  });
};
