import { createFileRoute } from '@tanstack/react-router';
import { generateSitemap } from 'intlayer';
import { SITE_URL } from '../utils/siteUrl';

/** Sitemap with the localized URLs of each page and their alternates. */
export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: () =>
        new Response(
          generateSitemap([{ path: '/', changefreq: 'monthly', priority: 1 }], {
            siteUrl: SITE_URL,
            // One entry per localized URL, each with its alternates
            entryPerLocale: true,
          }),
          { headers: { 'Content-Type': 'application/xml; charset=utf-8' } }
        ),
    },
  },
});
