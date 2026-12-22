import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { intlayer } from 'astro-intlayer';
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  // Public origin of the site: canonical URLs, hreflang links and the sitemap
  // are absolute. Set `PUBLIC_SITE_URL` at build time; defaults to `astro preview`.
  site: process.env.PUBLIC_SITE_URL ?? 'http://localhost:4321',
  // Every page is pre-rendered at build time: one HTML file per locale
  output: 'static',
  integrations: [
    // Interactive demos are React islands, hydrated with `react-intlayer`
    react(),
    // Builds the dictionaries, registers the locale middleware
    // (`Astro.locals.intlayer`) and the hooks of `astro-intlayer`
    intlayer(),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
