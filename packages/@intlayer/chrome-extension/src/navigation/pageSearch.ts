import { searchItems } from '@intlayer/design-system/utils';

/** A navigable page of the inspected site. */
export type SitePage = {
  url: string;
  /** `pathname + search + hash`, `/` for the root. */
  path: string;
};

/** Returns the `pathname + search + hash` of a URL, or the raw value. */
export const getUrlPath = (url: string): string => {
  try {
    const { pathname, search, hash } = new URL(url);

    return `${pathname}${search}${hash}` || '/';
  } catch {
    return url;
  }
};

/**
 * Builds a fuzzy search over the sitemap URLs. An empty query returns every
 * page; results are capped at `limit`.
 */
export const createPageSearch = (urls: string[]) => {
  const pages: SitePage[] = urls.map((url) => ({ url, path: getUrlPath(url) }));

  return (query: string, limit: number): SitePage[] =>
    searchItems(pages, query, ({ path, url }) => [path, url]).slice(0, limit);
};
