# Intlayer showcase · TanStack Start

Every Intlayer feature in one [TanStack Start](https://tanstack.com/start)
page (one card per feature, 19 locales), on React, with `react-intlayer` and
`vite-intlayer`. `examples/tanstack-start-solid-app` is the Solid version.
Guide:
[Intlayer with TanStack Start](https://intlayer.org/doc/environment/tanstack-start).

## Stack

- TanStack Start 1.170 (`@tanstack/react-start`), TanStack Router 1.171,
  React 19.3, Nitro server
- Vite 8, `@vitejs/plugin-react` 6.3, Tailwind CSS 4, Shiki 4
- Intlayer: `react-intlayer`, `vite-intlayer`, `@intlayer/db` and
  `@intlayer/analytics`

## Commands

```sh
bun run dev             # Vite dev server on http://localhost:3000
bun run build           # client, server and the pre-rendered pages, then typecheck
bun run serve           # vite preview of the build on http://localhost:4173
bun run start           # the Nitro server (node .output/server/index.mjs), port 3000
bun run start:live      # vite preview on 4173 behind `intlayer live` on http://localhost:3001
bun run start:editor    # dev server with the visual editor (http://localhost:8000)
bun run typecheck       # bun check
bun run test            # bun test
bun run intlayer:build  # intlayer build
bun run db:push         # push the Intlayer Database tables
bun run db:seed         # create the demo blog posts
```

## Environment

| Variable                                       | Used for                                                                                                                           |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `VITE_SITE_URL`                                | Public origin, read at build time: canonical, `hreflang`, Open Graph, `sitemap.xml`, `robots.txt`. Default `http://localhost:3000` |
| `INTLAYER_CLIENT_ID`, `INTLAYER_CLIENT_SECRET` | Project access key: visual editor, Live Content, analytics, database. Each card explains what to do without it                     |
| `OPENAI_API_KEY`                               | `ai` block of `intlayer.config.ts` (AI commands of the CLI)                                                                        |

## How it is built

| Concern            | Where                                                                                                                                                                      |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Locale routes      | `src/routes/{-$locale}/route.tsx`: `/` for English, `/fr`, `/he-IL`…; `beforeLoad` 404s a non-locale segment                                                               |
| Page               | `src/routes/{-$locale}/index.tsx` and one folder per card in `src/features/`                                                                                               |
| Localized `<head>` | `head()` of the page with `src/utils/getShowcaseHead.ts`, plus `OpenGraphAlternateLocales.tsx`                                                                             |
| `lang` and `dir`   | `src/routes/__root.tsx`, from the locale of the URL, with `IntlayerProvider`                                                                                               |
| Pre-rendering      | `pages` and `prerender` of `tanstackStart()` in `vite.config.ts`: one page per locale, server on port 4174                                                                 |
| Sitemap and robots | Server routes `src/routes/sitemap[.]xml.ts` and `robots[.]txt.ts` (the built-in sitemap is off)                                                                            |
| 404 page           | `src/routes/{-$locale}/$.tsx` and `src/components/NotFoundComponent.tsx`, in the URL's locale                                                                              |
| Markdown (MDX)     | `MarkdownProvider` with `Callout` in `src/routes/{-$locale}/route.tsx`                                                                                                     |
| Compat adapters    | `src/features/compat/`: `LazyCompatDemo.tsx` loads it on demand, the page `loader` preloads it so the server renders it in place; the build detects the installed adapters |

Pitfalls:

- The `head()` of a route keeps one tag per `property`: the 18
  `og:locale:alternate` tags are rendered by React in
  `OpenGraphAlternateLocales.tsx`.
- The pre-render asks for port `0`, which Nitro replaces with 3000, where a
  dev server may run: `prerenderPort` in `vite.config.ts` pins 4174.
- The optional `{-$locale}` segment matches any first segment:
  `isLocaleSegment` (`src/utils/localeSegment.ts`) compares it with
  `locales` and throws `notFound()` otherwise.
- `routeFileIgnorePattern` keeps the `.content.*` files out of the route tree.
- The root `<Outlet>` wraps the page in a Suspense boundary: a plain `lazy()`
  that suspends on the server is streamed after the shell and moved in place
  by a script (the first page each server process renders). The page `loader`
  awaits `preloadCompatDemo()`, and `LazyCompatDemo` renders the loaded card
  in place.
