# Intlayer showcase · Vite + React

Every Intlayer feature in one Vite + React page (one card per feature, 19
locales), with `react-intlayer` and `vite-intlayer`. This is the reference app: the other
showcase examples port it. Guide:
[Intlayer with Vite and React](https://intlayer.org/doc/environment/vite-and-react).

## Stack

- React 19.3 (`react`, `react-dom` 19.3.1), React Router 7.18 (`react-router-dom`)
- Vite 8, Tailwind CSS 4, Shiki 4
- Intlayer: `react-intlayer`, `vite-intlayer` (`intlayer()` and
  `intlayerCompiler()` plugins), `@intlayer/db` and `@intlayer/analytics`
- Compat adapters card: `@intlayer/react-i18next`, `@intlayer/react-intl`,
  `@intlayer/use-intl` and `@intlayer/lingui`, with the original libraries
  (`react-i18next`, `i18next`, `react-intl`, `use-intl`, `@lingui/core`,
  `@lingui/react`) installed for their types

## Commands

```sh
bun run dev           # Vite dev server on http://localhost:5173
bun run build         # typecheck, client, SSR renderer, then the 19 pre-rendered pages
bun run preview       # vite preview of dist on http://localhost:4173
bun run start         # vite preview on 4173 behind `intlayer live` on http://localhost:3001
bun run start:editor  # dev server with the visual editor (http://localhost:8000)
bun run db:push       # push the Intlayer Database tables
bun run db:seed       # create the demo blog posts
```

## Environment

| Variable                                       | Used for                                                                                                                           |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `VITE_SITE_URL`                                | Public origin, read at build time: canonical, `hreflang`, Open Graph, `sitemap.xml`, `robots.txt`. Default `http://localhost:4173` |
| `INTLAYER_CLIENT_ID`, `INTLAYER_CLIENT_SECRET` | Project access key: visual editor, Live Content, analytics, database. Each card explains what to do without it                     |
| `OPENAI_API_KEY`                               | `ai` block of `intlayer.config.ts` (AI commands of the CLI)                                                                        |

## How it is built

| Concern            | Where                                                                                                                 |
| ------------------ | --------------------------------------------------------------------------------------------------------------------- |
| Locale routes      | `src/Router.tsx`: one `<Route>` per locale from `localeMap` (`/`, `/fr`, `/he-IL`…), page + `*` 404                   |
| Page               | `src/App.tsx` and one folder per card in `src/features/` (list in `featureCards.ts`)                                  |
| Localized `<head>` | `src/utils/getShowcaseHead.ts`, written by the pre-render, updated by `DocumentHeadSync` on a switch                  |
| Pre-rendering      | `src/entry-server.tsx` (`prerender` of `react-dom/static`, `StaticRouter`) and `scripts/prerender.ts`                 |
| Sitemap and robots | `src/utils/siteFiles.ts`, written into `dist` by the pre-render                                                       |
| 404 page           | `src/components/layout/NotFound.tsx`, `noindex`; pre-rendered to `dist/404.html` and `dist/<locale>/404.html` (below) |
| Code tabs          | `?raw` imports of the source files of each card                                                                       |
| Compat adapters    | `src/features/compat/`; the build detects the installed adapters                                                      |

404 on a static host: Netlify, Vercel and GitHub Pages serve `dist/404.html`
with status 404 for any missing URL; Cloudflare Pages serves the nearest one,
so `/fr/nope` gets `dist/fr/404.html`. Either way the client renders the 404 in
the locale of the URL (`main.tsx` hydrates only the page pre-rendered for that
URL, `data-prerendered-path`). `vite preview` has no 404 page: it answers an
unknown path with `index.html` and status 200, then the client renders the
localized 404 and its `noindex`. The 404 pages are not in `sitemap.xml`.

Pitfalls:

- Run the pre-render with Node, not Bun: Bun's ICU formats dates and lists
  differently from Chrome, which breaks hydration in ja, zh, ar, hi, he-IL…
- The pre-render renders the app without `<head>`, so React 19 tag hoisting
  is not used: head tags come from `getShowcaseHead` on both sides.
- Read `localStorage`, `window` and the theme after hydration
  (`src/components/ui/useBrowserValue.ts`).
