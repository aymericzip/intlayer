/**
 * Browser-safe part of the OG card API: building the card URL in route
 * `head()` runs on the client too, so this module must not import the
 * renderer (node:fs, satori, resvg).
 */

/** Path the handlers are mounted on in every app. */
export const OG_IMAGE_PATH = '/api/og';

/**
 * Bump when the card design changes: cards are served as immutable for a year,
 * so only a new URL makes caches and crawlers fetch the new one.
 */
const OG_IMAGE_VERSION = '2';

export type OgImageParams = {
  title?: string;
  description?: string;
  /** Locale of the page the card is for, e.g. `params.locale`. */
  locale?: string;
};

/**
 * Builds the `/api/og` path (with query) for a page. Prefix it with the site
 * origin: crawlers ignore relative `og:image` URLs.
 */
export const getOgImagePath = ({
  title,
  description,
  locale,
}: OgImageParams = {}): string => {
  const searchParams = new URLSearchParams({ v: OG_IMAGE_VERSION });
  if (title) searchParams.set('title', title);
  if (description) searchParams.set('description', description);
  // Only meaningful alongside text: the default card is locale-independent.
  if (locale && (title || description)) searchParams.set('locale', locale);

  return `${OG_IMAGE_PATH}?${searchParams}`;
};
