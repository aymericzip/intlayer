# Intlayer showcase · Nuxt

Every Intlayer feature in one Nuxt 4 page (one card per feature, 19 locales),
with `nuxt-intlayer` and `vue-intlayer`.

- `app/pages/index.vue`: the page. `nuxt-intlayer` serves it at `/` (English)
  and adds a `/:locale(fr|es|…)` route for the other locales.
- `app/composables/useShowcaseHead.ts`: localized `<head>` with `useHead` and
  `useSeoMeta` (canonical, hreflang, Open Graph).
- `app/error.vue`: localized 404 and error page.
- `server/routes/`: `sitemap.xml` and `robots.txt`.
- `app/features/compat/`: the compat adapters card. `@intlayer/nuxtjs-i18n`
  (listed in `modules`, it installs `nuxt-intlayer`) serves the @nuxtjs/i18n
  API from `#i18n`; `@intlayer/vue-i18n` serves the vue-i18n one.
  The build detects both adapters once installed.
- `nuxt.config.ts`: the 19 locale pages, the sitemap and robots.txt are
  pre-rendered at build time; set `NUXT_PUBLIC_SITE_URL` to the public origin.

```bash
bun run dev       # http://localhost:3000
bun run build     # intlayer build, then nuxt build
bun run preview   # http://localhost:4202
bun run start     # behind `intlayer live` on http://localhost:3001
```
