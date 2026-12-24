import { getPathWithoutLocale } from 'intlayer';

/** Page of the website the visitor is reading while asking. */
export type CurrentPage = {
  /** Address on the public website, without locale nor query string. */
  url: string;
  /** Section the visitor is on, from the URL hash. */
  section?: string;
};

/**
 * Reads the page a visitor asks from out of the URL sent by the browser.
 *
 * The value ends up in the system prompt: only the encoded path and hash are
 * kept, on the origin of the website, so that a client can neither point the
 * assistant to another site nor leak its query string.
 *
 * @param pageUrl - URL sent by the browser.
 * @param websiteUrl - Origin of the website.
 * @returns The page, or `undefined` when the URL cannot be read.
 */
export const getCurrentPage = (
  pageUrl: string | undefined,
  websiteUrl: string = process.env.WEBSITE_URL ?? 'https://intlayer.org'
): CurrentPage | undefined => {
  if (!pageUrl || !URL.canParse(pageUrl)) return undefined;

  const { protocol, pathname, hash } = new URL(pageUrl);

  if (protocol !== 'https:' && protocol !== 'http:') return undefined;

  // `new URL` keeps a leading `//`, which would target another origin
  const path = getPathWithoutLocale(pathname.replace(/^\/+/, '/'));
  const section = hash.slice(1);

  return {
    url: `${new URL(websiteUrl).origin}${path.replace(/\/$/, '')}`,
    ...(section && { section }),
  };
};

/** Describes the page to the model, in the system prompt. */
export const formatCurrentPage = (
  currentPage: CurrentPage | undefined
): string => {
  if (!currentPage) return 'Unknown.';

  return [
    `url: "${currentPage.url}"`,
    ...(currentPage.section ? [`section: "#${currentPage.section}"`] : []),
  ].join('\n');
};

/** Whether a documentation file is the one displayed by the page. */
export const isDocOfCurrentPage = (
  docUrl: string | undefined,
  currentPage: CurrentPage | undefined
): boolean => {
  if (!docUrl || !currentPage || !URL.canParse(docUrl)) return false;

  return (
    new URL(docUrl).pathname.replace(/\/$/, '') ===
    new URL(currentPage.url).pathname.replace(/\/$/, '')
  );
};
