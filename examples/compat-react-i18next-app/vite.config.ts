import { reactI18nextVitePlugin } from '@intlayer/react-i18next/plugin';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    /**
     * Aliases `react-i18next` and `i18next` to their Intlayer adapters, and
     * registers the Intlayer plugins (dictionaries, compiler, purge, minify).
     */
    reactI18nextVitePlugin(),
  ],
});
