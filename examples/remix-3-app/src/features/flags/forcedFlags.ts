import { FLAG_FORCE_QUERY_PARAMETER } from '@intlayer/core/flags';
import type { FlagRegistryValues } from 'intlayer/flags';

/** Public URL of the page: pathname with its locale prefix, and its query. */
type PageLocation = { pathname: string; search: string };

/**
 * Link to the current page forcing `flagValues`, such as
 * `/fr?intlayer_force=new-checkout:true,card-accent:amber#flags`. The server
 * reads the values from the URL on each request: nothing is stored.
 */
export const getForcedFlagsUrl = (
  flagValues: Partial<FlagRegistryValues>,
  { pathname, search }: PageLocation
): string => {
  const forcedPairs = Object.entries(flagValues).map(
    ([flagKey, flagValue]) => `${flagKey}:${String(flagValue)}`
  );
  const searchParams = new URLSearchParams(search);

  searchParams.set(FLAG_FORCE_QUERY_PARAMETER, forcedPairs.join(','));

  return `${pathname}?${searchParams}#flags`;
};

/** The current page without forced values. */
export const getResetFlagsUrl = ({
  pathname,
  search,
}: PageLocation): string => {
  const searchParams = new URLSearchParams(search);

  searchParams.delete(FLAG_FORCE_QUERY_PARAMETER);

  const query = searchParams.toString();

  return `${pathname}${query ? `?${query}` : ''}#flags`;
};
