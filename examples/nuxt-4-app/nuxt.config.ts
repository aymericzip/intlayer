import tailwindcss from '@tailwindcss/vite';
import { localeMap } from 'intlayer';
import { DEFAULT_SITE_URL } from './shared/utils/siteUrl';

/** One URL per locale: `/` for English (no prefix), `/fr`, `/he-IL`… */
const localizedPageRoutes = localeMap(({ urlPrefix }) => urlPrefix || '/');

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },

  // The @nuxtjs/i18n API on Intlayer: installs nuxt-intlayer (vue-intlayer, a
  // `/:locale(fr|es|…)` variant of every page, the dictionaries built by the
  // Vite plugin), then `#i18n`, `$t`, `<i18n-t>` and `<NuxtLinkLocale>`
  modules: ['@intlayer/nuxtjs-i18n'],

  // An app on vue-i18n keeps its imports: they resolve to the adapter
  alias: { 'vue-i18n': '@intlayer/vue-i18n' },

  // The components are imported where they are used
  components: { dirs: [] },

  css: ['~/assets/css/main.css'],

  // `NUXT_PUBLIC_SITE_URL` overrides it, at build time for the pre-rendered
  // pages and at run time for the server routes
  runtimeConfig: {
    public: { siteUrl: DEFAULT_SITE_URL },
  },

  app: {
    head: {
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        {
          rel: 'icon',
          type: 'image/png',
          sizes: '16x16',
          href: '/favicon-16x16.png',
        },
        {
          rel: 'icon',
          type: 'image/png',
          sizes: '32x32',
          href: '/favicon-32x32.png',
        },
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        {
          rel: 'apple-touch-icon',
          sizes: '180x180',
          href: '/apple-touch-icon.png',
        },
        {
          rel: 'preload',
          href: '/Geist-VariableFont_wght.woff2',
          as: 'font',
          type: 'font/woff2',
          crossorigin: 'anonymous',
        },
      ],
      script: [
        {
          // Applies the saved theme, else the system one, before the first paint
          innerHTML: `try{const t=localStorage.getItem('theme');document.documentElement.dataset.theme=t==='light'||t==='dark'?t:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}catch{}`,
          tagPosition: 'head',
        },
      ],
    },
  },

  // The server renders every request; the 19 locale pages, the sitemap and
  // robots.txt are rendered once at build time and served as static files
  nitro: {
    prerender: {
      routes: [...localizedPageRoutes, '/sitemap.xml', '/robots.txt'],
      crawlLinks: false,
    },
  },

  vite: {
    plugins: [tailwindcss()],
  },
});
