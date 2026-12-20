import { i18nextVitePlugin } from '@intlayer/i18next/plugin';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    /**
     * Aliases `i18next` to `@intlayer/i18next` and registers the Intlayer
     * plugin (dictionaries, purge, minify).
     */
    i18nextVitePlugin(),
  ],
});
