import { ASSET_EXTENSION_PATTERN } from './detection/classifyInternalLinks';
import { normalizeHostname, normalizeUrl, parseUrl } from './detection/url';
import { fetchText, type ScanFetchOptions } from './fetchText';
import { extractAnchors, extractBaseHref, extractHreflangs } from './parseHtml';
import { isPathAllowedByRobots, type ParsedRobots } from './robots';
import { replaceComments } from './scanTags';

/** Limits of {@link crawlPageUrls}. */
export type CrawlOptions = {
  /** Pages downloaded to read their links. */
  maxFetchedPages?: number;
  /** URLs returned at most. */
  maxUrls?: number;
  /** Rules of the site's `robots.txt`, followed when given. */
  robots?: Pick<ParsedRobots, 'disallowedPaths' | 'allowedPaths'>;
};

const DEFAULT_MAX_FETCHED_PAGES = 10;
const DEFAULT_MAX_URLS = 500;
const CRAWL_CONCURRENCY = 5;

/**
 * Page URLs an HTML document links to: `<a href>` of the same host and
 * hreflang alternates, which may live on another domain. Assets are left out.
 *
 * @param html - The raw HTML document.
 * @param pageUrl - URL of the document, after redirects.
 */
export const extractPageUrls = (html: string, pageUrl: string): string[] => {
  const visibleHtml = replaceComments(html, ' ');
  const baseUrl =
    parseUrl(extractBaseHref(visibleHtml) ?? '', pageUrl)?.href ?? pageUrl;
  const pageHostname = normalizeHostname(new URL(pageUrl).hostname);
  const urls = new Set<string>();

  const addUrl = (href: string, isOtherHostAllowed: boolean): void => {
    const url = parseUrl(href, baseUrl);
    if (!url || !/^https?:$/.test(url.protocol)) return;
    if (ASSET_EXTENSION_PATTERN.test(url.pathname)) return;
    if (
      !isOtherHostAllowed &&
      normalizeHostname(url.hostname) !== pageHostname
    ) {
      return;
    }
    url.hash = '';
    urls.add(url.href);
  };

  for (const { href } of extractAnchors(visibleHtml)) addUrl(href, false);
  for (const { href } of extractHreflangs(visibleHtml)) addUrl(href, true);

  return Array.from(urls);
};

/**
 * List the pages of a site by following its links breadth first, starting from
 * `targetUrl`. Only pages of the same host are downloaded.
 *
 * @returns De-duplicated URLs, `targetUrl` first.
 */
export const crawlPageUrls = async (
  targetUrl: string,
  fetchOptions: ScanFetchOptions,
  {
    maxFetchedPages = DEFAULT_MAX_FETCHED_PAGES,
    maxUrls = DEFAULT_MAX_URLS,
    robots,
  }: CrawlOptions = {}
): Promise<string[]> => {
  /** Listed URLs by comparable form, so `/a` and `/a/` count once. */
  const urlsByKey = new Map([[normalizeUrl(targetUrl), targetUrl]]);
  const queue = [targetUrl];
  let siteHostname = normalizeHostname(new URL(targetUrl).hostname);
  let fetchedPageCount = 0;

  while (
    queue.length > 0 &&
    fetchedPageCount < maxFetchedPages &&
    urlsByKey.size < maxUrls &&
    !fetchOptions.signal?.aborted
  ) {
    const batch = queue.splice(
      0,
      Math.min(CRAWL_CONCURRENCY, maxFetchedPages - fetchedPageCount)
    );
    const isFirstPage = fetchedPageCount === 0;
    fetchedPageCount += batch.length;

    const pages = await Promise.all(
      batch.map((url) => fetchText(url, fetchOptions))
    );

    for (const page of pages) {
      if (!page?.ok) continue;

      const pageHostname = normalizeHostname(new URL(page.finalUrl).hostname);
      // The entry page may redirect to the actual host of the site
      if (isFirstPage) siteHostname = pageHostname;
      if (pageHostname !== siteHostname) continue;

      for (const url of extractPageUrls(page.text, page.finalUrl)) {
        if (urlsByKey.size >= maxUrls) break;

        const key = normalizeUrl(url);
        if (urlsByKey.has(key)) continue;

        const { hostname, pathname, search } = new URL(url);
        const isSameHost = normalizeHostname(hostname) === siteHostname;
        if (
          isSameHost &&
          robots &&
          !isPathAllowedByRobots(`${pathname}${search}`, robots)
        ) {
          continue;
        }

        urlsByKey.set(key, url);
        if (isSameHost) queue.push(url);
      }
    }
  }

  return Array.from(urlsByKey.values());
};
