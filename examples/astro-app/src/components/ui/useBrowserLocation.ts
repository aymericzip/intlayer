import { useBrowserValue } from './useBrowserValue';

/** Path and query of the page, as links to the current page need them. */
export type PageLocation = { pathname: string; search: string };

/**
 * Location of the page. A pre-rendered page has no query (it is rendered once
 * for every URL), so the server render and the hydration use `pathname` from
 * Astro (`Astro.url.pathname`) with no query, then the browser location.
 */
export const useBrowserLocation = (pathname: string): PageLocation => {
  const search = useBrowserValue(() => window.location.search, '');

  return { pathname, search };
};
