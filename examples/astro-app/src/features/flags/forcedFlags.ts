import type { FlagRegistryValues } from 'react-intlayer/flags';
import type { PageLocation } from '../../components/ui/useBrowserLocation';

/** Query parameter that forces flag values for the rest of the visit. */
const FORCE_QUERY_PARAMETER = 'intlayer_force';
/** Where Intlayer keeps the forced values of the visit. */
const FORCED_VALUES_STORAGE_KEY = '__intlayer_flag_force__';

/**
 * Link to the current page forcing `flagValues`, such as
 * `/fr?intlayer_force=new-checkout:true,card-accent:amber`. A plain link: the
 * new values need a full load of the page.
 */
export const getForcedFlagsUrl = (
  flagValues: Partial<FlagRegistryValues>,
  { pathname, search }: PageLocation
): string => {
  const forcedPairs = Object.entries(flagValues).map(
    ([flagKey, flagValue]) => `${flagKey}:${String(flagValue)}`
  );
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
