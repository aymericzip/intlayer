import {
  Showcase_Root_Path,
  Showcase_Submit_Path,
} from '@intlayer/design-system/routes';
import { createFileRoute } from '@tanstack/react-router';
import { generateSitemap, type SitemapUrlEntry } from 'intlayer';
import { SITE_URL } from '#/lib/site';

/** Converts a date to the `YYYY-MM-DD` form of `<lastmod>`. */
const toLastmod = (date: Date | undefined): string | undefined =>
  date ? new Date(date).toISOString().split('T')[0] : undefined;

/**
 * Builds one entry per showcased project. A rescan refreshes the page, so it
 * dates the entry when there is one.
 */
const getProjectEntries = async (): Promise<SitemapUrlEntry[]> => {
  try {
    const { findProjectDates } = await import('#/server/projects');
    const projects = await findProjectDates();

    return projects.map((project) => ({
      path: `/project/${project._id.toHexString()}`,
      changefreq: 'weekly',
      priority: 0.8,
      lastmod: toLastmod(project.lastScanDate ?? project.createdAt),
    }));
  } catch (error) {
    // The static pages are still worth a sitemap
    console.error('Failed to list the showcase projects:', error);

    return [];
  }
};

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: async () => {
        const sitemap = generateSitemap(
          [
            { path: Showcase_Root_Path, changefreq: 'daily', priority: 1.0 },
            {
              path: Showcase_Submit_Path,
              changefreq: 'monthly',
              priority: 0.5,
            },
            ...(await getProjectEntries()),
          ],
          {
            siteUrl: SITE_URL,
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
            // Rebuilt from scratch on every request, and one entry per locale
            // makes it large — a crawler re-fetching it must not recompute it.
            'Cache-Control': 'public, max-age=3600, s-maxage=3600',
          },
        });
      },
    },
  },
});
