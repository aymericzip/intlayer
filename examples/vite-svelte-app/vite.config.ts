import { svelte } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { intlayer } from 'vite-intlayer';
import { localServices } from './scripts/localServices.ts';

export default defineConfig({
  resolve: { dedupe: ['svelte'] },
  // Bundled into the renderer: the compat adapter then reads the same
  // `svelte-intlayer` locale store as the page
  ssr: { noExternal: ['svelte-intlayer', '@intlayer/svelte-i18n'] },
  plugins: [localServices, svelte(), intlayer(), tailwindcss()],
  preview: {
    // `vite preview` refuses the hosts it does not know
    allowedHosts: ['.intlayer.org', '.vercel.app'],
  },
});
