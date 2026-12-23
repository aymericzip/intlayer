import { solidStart } from '@solidjs/start/config';
import tailwindcss from '@tailwindcss/vite';
import { localeMap } from 'intlayer';
import { nitro } from 'nitro/vite';
import { defineConfig } from 'vite';
import { intlayer } from 'vite-intlayer';

/** One page per locale: `/` for the default locale, `/fr`, `/he-IL`… */
const localizedPages = localeMap(({ urlPrefix }) => urlPrefix || '/');

export default defineConfig({
  // The app and the workspace packages share one Solid runtime
  resolve: { dedupe: ['solid-js', '@solidjs/router', '@solidjs/meta'] },
  plugins: [
    solidStart(),
    nitro({
      // The build writes the 19 pages, the sitemap and robots.txt as static
      // files. Everything else (404, server functions) stays on the server.
      prerender: {
        routes: [...localizedPages, '/sitemap.xml', '/robots.txt'],
        crawlLinks: false,
        failOnError: true,
      },
    }),
    intlayer(),
    tailwindcss(),
  ],
});
