import solid from '@solidjs/vite-plugin';
import tailwindcss from '@tailwindcss/vite';
import { tanstackStart } from '@tanstack/solid-start/plugin/vite';
import { localeMap } from 'intlayer';
import { nitro } from 'nitro/vite';
import { defineConfig, type Plugin } from 'vite';
import { intlayer } from 'vite-intlayer';

/** One page per locale: `/` for the default locale, `/fr`, `/es`… */
const localizedPages = localeMap(({ urlPrefix }) => ({
  path: urlPrefix || '/',
  prerender: { enabled: true },
}));

const PRERENDER_PORT = 4174;

/**
 * Port of the server the build pre-renders from. TanStack Start asks for any
 * free port with `0`, which Nitro replaces with 3000: a dev server running
 * there would stop the build. Goes before `nitro()`.
 */
const prerenderPort = (): Plugin => ({
  name: 'prerender-port',
  config: ({ preview }) =>
    preview?.port === 0 ? { preview: { port: PRERENDER_PORT } } : undefined,
});

export default defineConfig({
  // The app and the workspace packages share one Solid runtime
  resolve: { dedupe: ['solid-js', '@solidjs/web'] },
  plugins: [
    prerenderPort(),
    nitro(),
    intlayer(),
    tailwindcss(),
    tanstackStart({
      router: {
        routeFileIgnorePattern:
          '.content.(ts|tsx|js|mjs|cjs|jsx|json|jsonc|json5|md|mdx|yaml|yml)$',
      },
      // `routes/sitemap[.]xml.ts` serves the localized sitemap
      sitemap: { enabled: false },
      // The pages render in the build process, one at a time: while it renders
      // a page, the connection of the next request would time out
      prerender: { enabled: true, crawlLinks: false, concurrency: 1 },
      pages: localizedPages,
    }),
    solid({ ssr: true }),
  ],
});
