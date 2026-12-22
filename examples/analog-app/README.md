# Intlayer showcase · Analog

Every Intlayer feature in an [Analog](https://analogjs.org) app (Angular, Vite
and Nitro), in 19 locales, with `angular-intlayer`. Guide:
[Intlayer with Analog](https://intlayer.org/doc/environment/analog).

## Commands

```sh
bun run dev        # Vite dev server on http://localhost:5173
bun run build      # client, server and the pre-rendered pages, then ngc
bun run preview    # the built Nitro server on http://localhost:4204
bun run start      # the same server behind `intlayer live` (3004 → 4204)
```

Set `VITE_SITE_URL` to the public origin before the build: it is the base of
the canonical, `hreflang` and Open Graph URLs, of `sitemap.xml` and of
`robots.txt`.

## How it is built

| Concern                 | Where                                                                                                     |
| ----------------------- | --------------------------------------------------------------------------------------------------------- |
| Locale routes           | `src/app/pages/index.page.ts` (`/`) and `[locale].page.ts` (`/fr`, `/he-IL`…)                             |
| Localized `<head>`      | `routeMeta` (`utils/showcaseRouteMeta.ts`) and `utils/injectShowcaseLinks.ts`                             |
| 404 page                | `[...not-found].page.ts`, plus unknown `/:locale` segments, in the language of the URL                    |
| Pre-rendering           | `prerender.routes` in `vite.config.ts`: the 19 locale URLs, the sitemap and robots                        |
| Sitemap with alternates | Nitro routes `src/server/routes/sitemap.xml.ts` and `robots.txt.ts`                                       |
| Per-request locale      | `app.config.server.ts` gives each server render its own `IntlayerProvider`                                |
| Compat adapters card    | `src/app/features/compat/` with `@intlayer/ngx-translate`; `ngxTranslateVitePlugin()` in `vite.config.ts` |
