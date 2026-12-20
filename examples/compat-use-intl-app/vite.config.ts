import { useIntlVitePlugin } from '@intlayer/use-intl/plugin';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    /**
     * Aliases `use-intl` to `@intlayer/use-intl` and registers the Intlayer
     * plugins (dictionaries, compiler, purge, minify).
     */
    useIntlVitePlugin(),
  ],
});
