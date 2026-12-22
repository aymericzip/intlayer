import type { MetaTag } from '@analogjs/router';
import { injectResponse } from '@analogjs/router/tokens';
import { getIntlayer, getLocaleFromPath } from 'intlayer';

/** Crawlers are asked not to index a page that does not exist. */
export const NOT_FOUND_META_TAGS: MetaTag[] = [
  { name: 'robots', content: 'noindex' },
];

/** `<title>` of the 404 page, in the locale of the URL prefix (`/fr/about`). */
export const getNotFoundTitle = (url: string): string => {
  const { notFound, metadata } = getIntlayer(
    'showcase',
    getLocaleFromPath(url)
  );

  return `${notFound.title} · ${metadata.title}`;
};

/**
 * Answers 404 on the server render; the browser has no response to set. Call
 * it in a guard.
 */
export const respondNotFound = (): true => {
  const response = injectResponse();

  if (response) response.statusCode = 404;

  return true;
};
