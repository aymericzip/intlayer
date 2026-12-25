import solid from '@solidjs/vite-plugin';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { intlayer } from 'vite-intlayer';
import { localServices } from './scripts/localServices.ts';

export default defineConfig({
  // The app and the workspace packages share one Solid runtime.
  resolve: { dedupe: ['solid-js', '@solidjs/web'] },
  build: { manifest: true },
  plugins: [localServices, solid({ ssr: true }), intlayer(), tailwindcss()],
  preview: {
    // `vite preview` refuses the hosts it does not know
    allowedHosts: ['.intlayer.org', '.vercel.app'],
  },
});
