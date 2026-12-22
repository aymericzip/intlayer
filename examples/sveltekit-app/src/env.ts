import { defineEnvVars } from '@sveltejs/kit/env';

/** Environment variables of the app, imported from `$app/env/public`. */
export const variables = defineEnvVars({
  SITE_URL: {
    description:
      'Public origin of the site, for the canonical, hreflang and Open Graph URLs, sitemap.xml and robots.txt',
    // Inlined at build time, like the pre-rendered pages that print it
    public: true,
    static: true,
    schema: (value) => (value || 'http://localhost:4330').replace(/\/$/, ''),
  },
});
