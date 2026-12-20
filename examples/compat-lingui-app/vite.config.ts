import { linguiVitePlugin } from '@intlayer/lingui/plugin';
import babel from '@rolldown/plugin-babel';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    /** Compiles the Lingui macros (`t`, `<Trans>`, `<Plural>`), as usual. */
    babel({ plugins: ['@lingui/babel-plugin-lingui-macro'] }),
    /**
     * Aliases `@lingui/core` and `@lingui/react` to `@intlayer/lingui`, and
     * registers the Intlayer plugins (dictionaries, compiler, purge, minify).
     */
    linguiVitePlugin(),
  ],
});
