import preact from '@astrojs/preact';
import react from '@astrojs/react';
import solid from '@astrojs/solid-js';
import svelte from '@astrojs/svelte';
import vue from '@astrojs/vue';
import tailwindcss from '@tailwindcss/vite';
import { intlayer } from 'astro-intlayer';
import { defineConfig } from 'astro/config';

// The three frameworks that share the `.tsx` extension are told apart by folder
const PREACT_FILES = '**/islands/preact/**';
// `solid-intlayer` ships its JSX uncompiled, for the Solid compiler of the app
const SOLID_FILES = ['**/islands/solid/**', '**/solid-intlayer/**'];

// https://astro.build/config
export default defineConfig({
  // Public origin of the site: canonical URLs, hreflang links and the sitemap
  // are absolute. Set `PUBLIC_SITE_URL` at build time; defaults to `astro preview`.
  site: process.env.PUBLIC_SITE_URL ?? 'http://localhost:4321',
  // Every page is pre-rendered at build time: one HTML file per locale
  output: 'static',
  // `astro preview` refuses the hosts it does not know
  server: { allowedHosts: ['.intlayer.org', '.vercel.app'] },
  integrations: [
    // Interactive demos are React islands, hydrated with `react-intlayer`
    react({ exclude: [PREACT_FILES, ...SOLID_FILES] }),
    // The other frameworks of the islands card, each with its Intlayer package
    preact({ include: [PREACT_FILES] }),
    solid({ include: SOLID_FILES }),
    vue(),
    svelte(),
    // Builds the dictionaries, registers the locale middleware
    // (`Astro.locals.intlayer`) and the hooks of `astro-intlayer`
    intlayer(),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
