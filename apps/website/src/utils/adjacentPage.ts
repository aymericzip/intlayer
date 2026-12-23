/** Link to the page before or after an article. */
export type AdjacentPage = { title: string; relativeUrl: string };

/**
 * Keeps the title and the URL of a neighbouring page.
 *
 * @param title - Title of the page in the navigation.
 * @param metadata - Metadata of the page, undefined past either end.
 */
export const toAdjacentPage = (
  title: string | undefined,
  metadata: { relativeUrl: string } | undefined
): AdjacentPage | undefined =>
  metadata && title ? { title, relativeUrl: metadata.relativeUrl } : undefined;
