import tailwindcss from '@tailwindcss/vite';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';
import { intlayer } from 'vite-intlayer';

export default defineConfig({
  resolve: { dedupe: ['vue'] },
  // vue-intlayer ships `.vue` files: let Vite compile them for the renderer.
  // The vue-i18n adapter imports vue-intlayer: bundled too, so both share
  // one copy and one Intlayer client
  ssr: { noExternal: ['vue-intlayer', '@intlayer/vue-i18n'] },
  plugins: [vue(), intlayer(), tailwindcss()],
  preview: {
    // `vite preview` refuses the hosts it does not know
    allowedHosts: ['.intlayer.org', '.vercel.app'],
  },
});
