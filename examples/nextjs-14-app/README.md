# Intlayer showcase · Next.js 14

Every Intlayer feature in one Next.js 14 App Router page (one card per
feature, 19 locales), with `next-intlayer`. Guide:
[Intlayer with Next.js 14](https://intlayer.org/doc/environment/nextjs/14).

## Stack

- Next.js 14.2 (App Router, webpack), React 18 (the App Router runs the React
  18.3 canary that Next.js 14 ships)
- Tailwind CSS 4 (PostCSS), Shiki 4, TypeScript 6.0
- Intlayer: `next-intlayer`, `react-intlayer`, `@intlayer/db` and
  `@intlayer/analytics`

## Commands

```sh
bun run dev            # next dev on http://localhost:3000
bun run build          # next build: one static page per locale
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
| Locale routes      | `app/[locale]/`: `generateStaticParams` of `next-intlayer`, `dynamicParams = false`; `middleware.tsx` (`intlayerMiddleware`)                                                              |
| Page               | `app/[locale]/page.tsx` and one folder per card in `features/` (list in `featureCards.ts`)                                                                                                |
| Localized `<head>` | `generateMetadata` in `app/[locale]/page.tsx`, with `getIntlayer` of `intlayer` (plain strings)                                                                                           |
| `lang` and `dir`   | `components/layout/Document.tsx`, the `<html>` of the locale layout and of the 404 page                                                                                                   |
| Sitemap and robots | `app/sitemap.ts` and `app/robots.ts`                                                                                                                                                      |
| 404 page           | `app/not-found.tsx` under a root `app/layout.tsx` without `<html>`, in the locale of the `x-intlayer-locale` header (`getLocale`)                                                         |
| Code tabs          | `features/readSources.ts` reads the source files in a Server Component, at build time                                                                                                     |
| Server & Client    | `features/serverClient/`: the same `next-intlayer` and `next-intlayer/format` imports in a Server and a Client Component (`react-server` condition)                                       |
| Compat adapters    | `features/compat/`: next-intl in a Server and a Client Component, next-i18next (`getT`, `useT`), react-intl and Lingui on the same dictionaries; the build detects the installed adapters |

Next.js 14 compared with Next.js 15 and 16:

- `params` is a plain object: `({ params: { locale } })`, typed with
  `LocalParams`, `Next14LayoutIntlayer` and `Next14PageIntlayer` of
  `next-intlayer`. Next.js 15 made it a promise.
- `middleware.tsx` exports `intlayerMiddleware` from `next-intlayer/middleware`.
  Next.js 16 renamed the file `proxy.ts`.
- `next.config.mjs`: Next.js 14 can't load a `next.config.ts`.
- TypeScript 6.0, not 7: `next build` loads `typescript/lib/typescript.js` and
  its compiler API to check the types, and TypeScript 7 has neither.

Pitfalls:

- The App Router remounts the page when `[locale]` changes. Each demo uses
  `components/ui/createDemoState.ts` to keep the visitor's choices in the
  current tab until reload. The server always renders the initial values.
- Build and run with Node (`next build`, not `bun --bun next build`).
- Canonical, `hreflang` and Open Graph are in the metadata of the page, not of
  the layout.
- The 404 is the root `app/not-found.tsx`, rendered as a page: a `notFound()`
  thrown on demand sends the error shell of Next.js, without `lang`, title or
  body. Next.js 14 has no `global-not-found.tsx`, so the root layout renders no
  `<html>` and the locale layout and the 404 render their own. `routing.storage`
  includes `header`, so the middleware passes the locale of the URL to
  `getLocale`.
- Next.js 14 ignores `dynamicParams = false` once `not-found.tsx` reads the
  request. The locale layout calls `notFound()` for an unknown locale.
  The middleware matches unknown paths with an extension, such as `/zz.txt`,
  so they also receive the localized 404 page.
- `useSearchParams` empties the static HTML up to the nearest `Suspense`:
  `components/ui/SearchParamsBoundary.tsx` renders the same content as
  fallback.
- The middleware rewrites `/` to `/en`: build links with
  `getLocalizedUrl('/', locale)`, not with the `usePathname` of Next.js.
- `middleware.tsx` must exclude `_intlayer`, the routes of `intlayer live`.
- `HTMLProvider` and `HTMLRenderer` come from `react-intlayer/html`:
  `next-intlayer` has no `/html` entry.
- In this monorepo, `tsconfig.json` maps `react`, `react-dom` and `next` to
  the copies of the app: the workspace packages would otherwise bring their
  own React 19 and Next.js 16 types.
- `<Trans>` in a Server Component comes from `react-i18next/TransWithoutContext`
  and takes the `t` of `getT()`: the one of `next-i18next/client` reads a
  React context.
- Next.js 14 has no root params: `getT()` gets `lng` from the layout locale.
  Without it, it reads the request headers, which makes the page dynamic.
- The React 18 types reject async Server Components in JSX:
  `NextI18nextServerDemo` needs a `@ts-expect-error`.
- Two `next build` less than 30 s apart can lose the per-dictionary
  `importMode`. Wait, or delete `.intlayer`.
