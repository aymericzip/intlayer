# Intlayer showcase · Vite + Preact

Every Intlayer feature in one Vite + Preact page (one card per feature, 19
locales), with `preact-intlayer` and `vite-intlayer`. Port of `examples/vite-react-app`.
Guide:
[Intlayer with Vite and Preact](https://intlayer.org/doc/environment/vite-and-preact).

## Stack

- Preact 11.3, `preact-iso` 2.12 (routing and pre-rendering),
  `@preact/preset-vite` 2.10
- Vite 8, Tailwind CSS 4, Shiki 4
- Intlayer: `preact-intlayer`, `vite-intlayer`, `@intlayer/db` and
  `@intlayer/analytics`
- Compat adapters card: `@intlayer/i18next`, with `i18next` installed for its
  types. `@intlayer/react-i18next` reads the `react-intlayer` provider, a
  context `preact-intlayer` does not fill, so the card calls i18next directly

## Commands

```sh
bun run dev           # Vite dev server on http://localhost:5173
bun run build         # typecheck, client, SSR renderer, then the 19 pre-rendered pages
bun run preview       # vite preview of dist on http://localhost:4173
bun run start         # vite preview on 4006 behind `intlayer live` on http://localhost:3006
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
| Locale routes      | `src/Router.tsx`: `preact-iso` `useLocation`, page paths from `localeMap` and a localized 404                         |
| Page               | `src/App.tsx` and one folder per card in `src/features/` (list in `featureCards.ts`)                                  |
| Localized `<head>` | `src/utils/getShowcaseHead.ts`, written by the pre-render, updated by `DocumentHeadSync` on a switch                  |
| Pre-rendering      | `src/entry-server.tsx` (`preact-iso/prerender` with `locationStub`) and `scripts/prerender.ts`                        |
| Sitemap and robots | `src/utils/siteFiles.ts`, written into `dist` by the pre-render                                                       |
| 404 page           | `src/components/layout/NotFound.tsx`, `noindex`; pre-rendered to `dist/404.html` and `dist/<locale>/404.html` (below) |
| Locale switch      | `src/components/layout/useLocaleSwitch.ts`: `pushState`, then `route(url, true)` to keep the scroll                   |
| Compat adapters    | `src/features/compat/`, loaded with `lazy()`; the build detects the installed adapters                                |

404 on a static host: Netlify, Vercel and GitHub Pages serve `dist/404.html`
with status 404 for any missing URL; Cloudflare Pages serves the nearest one,
so `/fr/nope` gets `dist/fr/404.html`. Either way the client renders the 404 in
the locale of the URL (`main.tsx` hydrates only the page pre-rendered for that
URL, `data-prerendered-path`). `vite preview` has no 404 page: it answers an
unknown path with `index.html` and status 200, then the client renders the
localized 404 and its `noindex`. The 404 pages are not in `sitemap.xml`.

Pitfalls:

- Keep one page component across locale switches. Keys based on the locale
  would reset the demos and their local state.
- Live fields use `onInput`: Preact's `onChange` fires on blur.
- `LocationProvider scope` (`src/main.tsx`) leaves `?intlayer_force=` links
  to the browser, so the page reloads and Intlayer reads the forced flags.
- Preact patches hydration mismatches silently: compare the HTML with and
  without JavaScript.
- Run the pre-render with Node, not Bun (ICU differences break hydration).
