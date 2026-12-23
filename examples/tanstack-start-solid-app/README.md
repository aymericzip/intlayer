# Intlayer showcase · TanStack Start + Solid

Every Intlayer feature in one [TanStack Start](https://tanstack.com/start)
page (one card per feature, 19 locales), on Solid 2 and TanStack Start
2.0.0-rc.12, with `solid-intlayer` and `vite-intlayer`. Guide:
[Intlayer with TanStack Start and Solid](https://intlayer.org/doc/environment/tanstack-start/solid).

## Stack

- Solid 2 (`solid-js` and `@solidjs/web` 2.0.5, `@solidjs/vite-plugin` 3)
- TanStack Start and Solid Router 2.0.0-rc.12, Nitro server
- Vite 8, Tailwind CSS 4
- Intlayer: `solid-intlayer`, `vite-intlayer`, `@intlayer/db` and
  `@intlayer/analytics`
- Compat adapters card: `@intlayer/i18next` (Solid has no react-i18next), with
  `i18next` installed for its types

## Commands

```sh
bun run dev           # Vite dev server on http://localhost:3000
bun run build         # client, server and the pre-rendered pages, then typecheck
bun run serve         # the built app with vite preview on http://localhost:4173
bun run start         # the Nitro server (node .output/server), port 3000
bun run start:live    # vite preview behind `intlayer live` (3001 → 4173)
bun run start:editor  # dev server with the visual editor
bun run db:push       # push the Intlayer Database tables
bun run db:seed       # create the demo blog posts
```

Set `VITE_SITE_URL` to the public origin before the build: it is the base of
the canonical, `hreflang` and Open Graph URLs, of `sitemap.xml` and of
`robots.txt`.

## How it is built

| Concern                 | Where                                                                                  |
| ----------------------- | -------------------------------------------------------------------------------------- |
| Locale routes           | `src/routes/{-$locale}/route.tsx`: `/` for English, `/fr`, `/he-IL`… for the others    |
| Page                    | `src/routes/{-$locale}/index.tsx` and one folder per card in `src/features/`           |
| Localized `<head>`      | `head()` of the page with `src/utils/getShowcaseHead.ts`                               |
| `lang` and `dir`        | `src/routes/__root.tsx`, from the locale of the URL, with `IntlayerProvider`           |
| 404 page                | `src/routes/{-$locale}/$.tsx` and unknown `/:locale` segments, in the URL's language   |
| Pre-rendering           | `pages` and `prerender` in `vite.config.ts`: one page per locale, on port 4174         |
| Sitemap with alternates | `src/routes/sitemap[.]xml.ts` and `robots[.]txt.ts`                                    |
| Markdown components     | `MarkdownProvider` in `src/routes/{-$locale}/route.tsx`, synchronous render, `Callout` |
| Compat adapters         | `src/features/compat/`, loaded with `lazy()`; the build detects the installed adapters |
