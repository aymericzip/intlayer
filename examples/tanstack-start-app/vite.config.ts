import tailwindcss from '@tailwindcss/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import { localeMap } from 'intlayer';
import { nitro } from 'nitro/vite';
import { visualizer } from 'rollup-plugin-visualizer';
import { defineConfig, type Plugin } from 'vite';
import { intlayer } from 'vite-intlayer';
import { PRERENDER_HEADER } from './src/utils/prerenderHeader';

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
      prerender: {
        enabled: true,
        crawlLinks: false,
        // Read by `src/server.ts`, which then waits for the whole page
        headers: { [PRERENDER_HEADER]: 'yes' },
      },
      pages: localizedPages,
    }),
    viteReact(),
    visualizer({ emitFile: true, filename: 'stats.html' }),
  ],
});
