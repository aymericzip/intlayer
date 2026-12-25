import analog from '@analogjs/platform';
import angular from '@analogjs/vite-plugin-angular';
import nitro from '@analogjs/vite-plugin-nitro';
import { ngxTranslateVitePlugin } from '@intlayer/ngx-translate/plugin';
import tailwindcss from '@tailwindcss/vite';
import { localeMap } from 'intlayer';
import { defineConfig, loadEnv } from 'vite';

// Joined, not written whole: the page shows this file in a code block, whose
// text the replacement would break
const SITE_URL_EXPRESSION = ['import.meta.env', 'VITE_SITE_URL'].join('.');

/** One URL per locale: `/` for English (no prefix), `/fr`, `/he-IL`… */
const localizedPageRoutes = localeMap(({ urlPrefix }) => urlPrefix || '/');

// https://analogjs.org/docs/packages/vite-plugin-angular/overview
export default defineConfig(({ mode }) => {
  // `VITE_SITE_URL` from the shell or a `.env` file: Vite inlines it in the
  // app, `replace` gives the same value to the Nitro routes (sitemap, robots)
  const { VITE_SITE_URL } = loadEnv(mode, process.cwd(), 'VITE_');

  return {
    build: {
      target: ['es2022'],
    },
    plugins: [
      analog({
        // The server renders every request; the 19 locale pages, the sitemap
        // and robots.txt are rendered once at build time, as static files
        prerender: {
          routes: [...localizedPageRoutes, '/sitemap.xml', '/robots.txt'],
        },
      }),
      angular(),
      nitro({
        replace: {
          [SITE_URL_EXPRESSION]: JSON.stringify(VITE_SITE_URL ?? null),
        },
      }),
      tailwindcss(),
      // `intlayer()` of vite-intlayer, plus what the compat card needs: the
      // ngx-translate callers (purge keeps the keys they read), the
      // `@ngx-translate/core` alias and the linking of the adapter's Angular
      // declarations. It builds the dictionaries, watches the `.content` files
      // and, on the dev server, redirects `/` to the stored or
      // `Accept-Language` locale
      ngxTranslateVitePlugin(),
    ],
  };
});
