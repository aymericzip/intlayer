import type { FlagRegistryValues } from 'angular-intlayer/flags';

/** Query parameter that forces flag values for the rest of the visit. */
const FORCE_QUERY_PARAMETER = 'intlayer_force';
/** Where Intlayer keeps the forced values of the visit. */
const FORCED_VALUES_STORAGE_KEY = '__intlayer_flag_force__';

/**
 * Link to the current page forcing `flagValues`, such as
 * `/fr?intlayer_force=new-checkout:true,card-accent:amber`. Built from the
 * router URL, so it renders the same on the server and in the browser.
 */
export const getForcedFlagsUrl = (
  flagValues: Partial<FlagRegistryValues>,
  routerUrl: string
): string => {
  const forcedPairs = Object.entries(flagValues).map(
    ([flagKey, flagValue]) => `${flagKey}:${String(flagValue)}`
  );
  const [pathname = '/', search = ''] = routerUrl.split('?');
  const searchParams = new URLSearchParams(search);

  searchParams.set(FORCE_QUERY_PARAMETER, forcedPairs.join(','));

  return `${pathname}?${searchParams.toString()}`;
};

/** Drops the forced values and reloads the page without them. */
export const resetForcedFlags = () => {
  sessionStorage.removeItem(FORCED_VALUES_STORAGE_KEY);

  const url = new URL(window.location.href);
  url.searchParams.delete(FORCE_QUERY_PARAMETER);
  window.location.assign(url.toString());
};
