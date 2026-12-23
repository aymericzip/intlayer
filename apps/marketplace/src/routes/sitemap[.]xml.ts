import {
  getMarketplaceReviewerRoute,
  Marketplace_Origin,
  Marketplace_Root_Path,
} from '@intlayer/design-system/routes';
import { createFileRoute } from '@tanstack/react-router';
import { generateSitemap, type SitemapUrlEntry } from 'intlayer';

/**
 * Canonical marketplace origin. Not read from `VITE_SITE_URL`: production
 * builds were baked with a local value (`http://localhost:3300`).
 */
const siteUrl = Marketplace_Origin;

/** Converts a date to the `YYYY-MM-DD` form of `<lastmod>`. */
const toLastmod = (date: Date | string | undefined): string | undefined =>
  date ? new Date(date).toISOString().split('T')[0] : undefined;

/**
 * Builds one entry per public reviewer profile.
 *
 * The dashboard is absent on purpose: it is disallowed by
 * `routes/robots[.]txt.ts`, and a sitemap must never submit a URL robots.txt
 * blocks.
 */
const getReviewerEntries = async (): Promise<SitemapUrlEntry[]> => {
  // A database outage must not drop the other URLs: list no profile then
  const reviewers = await import('#/server/reviewers')
    .then(({ findReviewerDates }) => findReviewerDates())
    .catch(() => []);

  return reviewers.map((reviewer) => ({
    path: getMarketplaceReviewerRoute(reviewer.id),
    changefreq: 'weekly',
    priority: 0.8,
    lastmod: toLastmod(reviewer.updatedAt),
  }));
};

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: async () => {
        const sitemap = generateSitemap(
          [
            { path: Marketplace_Root_Path, changefreq: 'daily', priority: 1.0 },
            ...(await getReviewerEntries()),
          ],
          {
            siteUrl,
            // One `<loc>` per locale rather than alternates alone: an
            // alternate-only URL is discoverable, but Search Console reports
            // it as having no referring sitemap.
            entryPerLocale: true,
          }
        );

        return new Response(sitemap, {
          headers: {
            'Content-Type': 'application/xml; charset=utf-8',
            'X-Robots-Tag': 'noindex, follow',
            'Cache-Control': 'public, max-age=3600, s-maxage=3600',
          },
        });
      },
    },
  },
});
