import { reactIntlVitePlugin } from '@intlayer/react-intl/plugin';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    /**
     * Aliases `react-intl` to `@intlayer/react-intl` and registers the Intlayer
     * plugins (dictionaries, compiler, purge, minify).
     */
    reactIntlVitePlugin(),
  ],
});
