# Intlayer showcase · SolidStart

Every Intlayer feature in one [SolidStart](https://start.solidjs.com) page (one
card per feature, 19 locales), on SolidStart 2 and Solid 1.9, with
`solid-intlayer` and `vite-intlayer`. Guide:
[Intlayer with SolidStart](https://intlayer.org/doc/environment/solid-start).

## Stack

- SolidStart 2.2 (Vite plugin + Nitro `3.0.260610-beta`), Solid 1.9,
  `@solidjs/router` 1.0, `@solidjs/meta` 0.29, Node >= 24
- Vite 8, Tailwind CSS 4, Shiki 4
- Intlayer: `solid-intlayer`, `vite-intlayer`, `@intlayer/db` and
  `@intlayer/analytics`
- Compat adapters card: `@intlayer/i18next` (Solid has no react-i18next), with
  `i18next` installed for its types

## Commands

```sh
bun run dev           # Vite dev server on http://localhost:3000
bun run build         # client, server and the pre-rendered pages, then typecheck
bun run preview       # vite preview of the build on http://localhost:4173
bun run start         # the Nitro server (node .output/server/index.mjs), port 3000
bun run start:live    # vite preview on 4173 behind `intlayer live` on http://localhost:3001
bun run start:editor  # dev server with the visual editor (http://localhost:8000)
bun run typecheck     # bun check
bun run db:push       # push the Intlayer Database tables
bun run db:seed       # create the demo blog posts
```

## Environment

| Variable                                       | Used for                                                                                                                           |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `VITE_SITE_URL`                                | Public origin, read at build time: canonical, `hreflang`, Open Graph, `sitemap.xml`, `robots.txt`. Default `http://localhost:3000` |
| `INTLAYER_CLIENT_ID`, `INTLAYER_CLIENT_SECRET` | Project access key: visual editor, Live Content, analytics, database. Each card explains what to do without it                     |
| `OPENAI_API_KEY`                               | `ai` block of `intlayer.config.ts` (AI commands of the CLI)                                                                        |

## How it is built

| Concern            | Where                                                                                               |
| ------------------ | --------------------------------------------------------------------------------------------------- |
| Locale routes      | `src/routes/[[locale]].tsx`: optional segment, `matchFilters` accepts the configured locales only   |
| Page               | `src/routes/[[locale]]/index.tsx` and one folder per card in `src/features/`                        |
| Providers          | `src/app.tsx`: `IntlayerProvider` follows the URL, `MarkdownProvider` with `Callout`                |
| Localized `<head>` | `src/components/layout/PageHead.tsx` (`@solidjs/meta`) with `src/utils/getShowcaseHead.ts`          |
| `lang` and `dir`   | `src/entry-server.tsx` from the request URL; an effect of `src/app.tsx` updates them after a switch |
| Pre-rendering      | `nitro({ prerender })` in `vite.config.ts`: the 19 locale URLs, `/sitemap.xml`, `/robots.txt`       |
| Sitemap and robots | API routes `src/routes/sitemap.xml.ts` and `robots.txt.ts`                                          |
| 404 page           | `src/routes/[...404].tsx`: `HttpStatusCode` 404, `noindex`, in the locale of the URL                |
| Compat adapters    | `src/features/compat/`, loaded with `lazy()`; the build detects the installed adapters              |

Pitfalls:

- Only `#app` hydrates: the document of `entry-server.tsx` is server-only.
- Call `use*` hooks in component bodies, never inside JSX expressions (it
  loops with dynamic dictionaries).
- `explicitLinks` on the router: `#card` and `?intlayer_force=` links keep
  the browser behavior.
- With the editor enabled, don't call `solid-intlayer`'s `getIntlayer` while
  hydrating: read plain strings from `intlayer`.
- The Studio health check is a server function (`'use server'` in
  `src/features/database/studioStatus.ts`).
