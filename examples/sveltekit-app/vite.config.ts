import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { intlayer } from 'vite-intlayer';

export default defineConfig({
  resolve: { dedupe: ['svelte'] },
  plugins: [
    // Before SvelteKit: compiles the `.content.ts` files and runs the locale
    // proxy of the dev server (the production server runs it in
    // `src/hooks.server.ts`)
    intlayer({
      // Server endpoints are not pages: no locale prefix (as in
      // `src/hooks.server.ts`)
      proxy: { ignore: ({ url }) => url?.startsWith('/api/') },
    }),
    tailwindcss(),
    sveltekit({
      // Node server: serves the pre-rendered pages as static files and
      // renders the rest (404 pages, `/api/studio-status`) on request
      adapter: adapter({ precompress: false }),
      prerender: {
        // The HTML card renders a sample `<a href="#plan-pro">`: its target
        // is part of the sample text, not of the page
        handleMissingId: ({ id, message }) => {
          if (!id.startsWith('plan-')) throw new Error(message);
        },
      },
    }),
  ],
});
