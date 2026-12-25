# Intlayer showcase · Next.js 16

Every Intlayer feature in one Next.js 16 App Router page (one card per
feature, 19 locales), with `next-intlayer`. Guide:
[Intlayer with Next.js](https://intlayer.org/doc/environment/nextjs).

## Stack

- Next.js 16.5 (App Router, Turbopack, with webpack scripts too), React 19.3
- Tailwind CSS 4 (PostCSS), Shiki 4, TypeScript 7.1
- Intlayer: `next-intlayer`, `react-intlayer`, `@intlayer/db` and
  `@intlayer/analytics`

## Commands

```sh
bun run dev            # next dev --turbopack on http://localhost:3000
bun run dev:webpack    # the same with webpack
bun run build          # next build: one static page per locale
bun run build:webpack  # the same with webpack
bun run start          # next start on http://localhost:3000
bun run start:live     # next start on 4173 behind `intlayer live` on http://localhost:3001
bun run start:editor   # dev server with the visual editor (http://localhost:8000)
bun run editor         # the visual editor alone
bun run db:push        # push the Intlayer Database tables
bun run db:seed        # create the demo blog posts
```

## Environment

| Variable                                       | Used for                                                                                                                                           |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_URL`                              | Public origin, read at build time: `metadataBase`, canonical, `hreflang`, Open Graph, `sitemap.xml`, `robots.txt`. Default `http://localhost:3000` |
| `INTLAYER_CLIENT_ID`, `INTLAYER_CLIENT_SECRET` | Project access key: visual editor, Live Content, analytics, database. Each card explains what to do without it                                     |
| `OPENAI_API_KEY`                               | `ai` block of `intlayer.config.ts` (AI commands of the CLI)                                                                                        |

## How it is built

| Concern            | Where                                                                                                                                                                                     |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Locale routes      | `app/[locale]/`: `generateStaticParams` of `next-intlayer`, `dynamicParams = false`; `proxy.tsx` (`intlayerProxy`)                                                                        |
| Page               | `app/[locale]/page.tsx` and one folder per card in `features/` (list in `featureCards.ts`)                                                                                                |
| Localized `<head>` | `generateMetadata` in `app/[locale]/page.tsx`, with `getIntlayer` of `intlayer` (plain strings)                                                                                           |
| `lang` and `dir`   | `components/layout/Document.tsx`, the `<html>` of the locale layout and of the 404 page                                                                                                   |
| Sitemap and robots | `app/sitemap.ts` and `app/robots.ts`                                                                                                                                                      |
| 404 page           | `app/global-not-found.tsx` (`experimental.globalNotFound`), in the locale of the `x-intlayer-locale` header (`getLocale`)                                                                 |
| Code tabs          | `features/readSources.ts` reads the source files in a Server Component, at build time                                                                                                     |
| Server & Client    | `features/serverClient/`: the same `next-intlayer` and `next-intlayer/format` imports in a Server and a Client Component (`react-server` condition)                                       |
| Compat adapters    | `features/compat/`: next-intl in a Server and a Client Component, next-i18next (`getT`, `useT`), react-intl and Lingui on the same dictionaries; the build detects the installed adapters |

Pitfalls:

- The App Router remounts the page when `[locale]` changes. Each demo uses
  `components/ui/createDemoState.ts` to keep the visitor's choices in the
  current tab until reload. The server always renders the initial values.
- Build and run with Node (`next build`, not `bun --bun next build`): under
  Bun, part of the locales fail to hydrate.
- `useSearchParams` empties the static HTML up to the nearest `Suspense`:
  `components/ui/SearchParamsBoundary.tsx` renders the same content as
  fallback.
- The proxy rewrites `/` to `/en`: build links with
  `getLocalizedUrl('/', locale)`, not with the `usePathname` of Next.js.
- `proxy.tsx` must exclude `_intlayer`, the routes of `intlayer live`.
- `HTMLProvider` and `HTMLRenderer` come from `react-intlayer/html`:
  `next-intlayer` has no `/html` entry.
- The 404 is `global-not-found.tsx`, rendered as a page: a `notFound()` thrown
  on demand sends the error shell of Next.js, without `lang`, title or body.
  `routing.storage` includes `header`, so the proxy passes the locale of the
  URL to `getLocale`.
- Canonical, `hreflang` and Open Graph are in the metadata of the page, not of
  the layout.
- `<Trans>` in a Server Component comes from `react-i18next/TransWithoutContext`
  and takes the `t` of `getT()`: the one of `next-i18next/client` reads a
  React context.
- `getT()` gets `lng` from the layout locale: without it, it reads the request
  headers and the page renders on demand.
- Two `next build` less than 30 s apart can lose the per-dictionary
  `importMode`. Wait, or delete `.intlayer`.
