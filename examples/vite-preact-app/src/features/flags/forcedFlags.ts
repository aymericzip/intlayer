import type { FlagRegistryValues } from 'preact-intlayer/flags';

/** Query parameter that forces flag values for the rest of the visit. */
const FORCE_QUERY_PARAMETER = 'intlayer_force';
/**
 * Links the router handles: all but those that force flags. Intlayer reads the
 * forced values when the page loads, so the browser must follow these links.
 */
export const ROUTED_LINK_PATTERN = new RegExp(
  `^(?!.*[?&]${FORCE_QUERY_PARAMETER}=)`
);
/** Where Intlayer keeps the forced values of the visit. */
const FORCED_VALUES_STORAGE_KEY = '__intlayer_flag_force__';

/**
 * Link to the current page forcing `flagValues`, such as
 * `/fr?intlayer_force=new-checkout:true,card-accent:amber`. Built from the
 * router location, so it renders the same on the server and in the browser.
 */
export const getForcedFlagsUrl = (
  flagValues: Partial<FlagRegistryValues>,
  { path, query }: { path: string; query: Record<string, string> }
): string => {
  const forcedPairs = Object.entries(flagValues).map(
    ([flagKey, flagValue]) => `${flagKey}:${String(flagValue)}`
  );
  const searchParams = new URLSearchParams(query);

  searchParams.set(FORCE_QUERY_PARAMETER, forcedPairs.join(','));

  return `${path}?${searchParams.toString()}`;
};

/** Drops the forced values and reloads the page without them. */
export const resetForcedFlags = () => {
  sessionStorage.removeItem(FORCED_VALUES_STORAGE_KEY);

  const url = new URL(window.location.href);
  url.searchParams.delete(FORCE_QUERY_PARAMETER);
  window.location.assign(url.toString());
};
