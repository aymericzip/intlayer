# Intlayer showcase · Vite + Solid

Every Intlayer feature in one Vite + Solid page (one card per feature, 19
locales), on Solid 2, with `solid-intlayer` and `vite-intlayer`. Port of
`examples/vite-react-app`. Guide:
[Intlayer with Vite and Solid](https://intlayer.org/doc/environment/vite-and-solid).

## Stack

- Solid 2 (`solid-js` and `@solidjs/web` 2.0.5, `@solidjs/vite-plugin` 3.0),
  `@solidjs/router` 2.0.1
- Vite 8, Tailwind CSS 4, Shiki 4
- Intlayer: `solid-intlayer`, `vite-intlayer`, `@intlayer/db` and
  `@intlayer/analytics`
- Compat adapters card: `@intlayer/i18next` (Solid has no react-i18next), with
  `i18next` installed for its types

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
| Locale routes      | `src/Router.tsx`: `createRouter`, page and `*rest` 404 routes shared by all locales from `localeMap`                  |
| Page               | `src/App.tsx` and one folder per card in `src/features/` (list in `featureCards.ts`)                                  |
| Localized `<head>` | `src/utils/getShowcaseHead.ts`, written by the pre-render, applied by an effect of the route on a switch              |
| Pre-rendering      | `src/entry-server.tsx` (`renderToStream` with the Vite manifest) and `scripts/prerender.ts`                           |
| Sitemap and robots | `src/utils/siteFiles.ts`, written into `dist` by the pre-render                                                       |
| 404 page           | `src/components/layout/NotFound.tsx`, `noindex`; pre-rendered to `dist/404.html` and `dist/<locale>/404.html` (below) |
| Local services     | `scripts/localServices.ts`: `/_intlayer/events` and the Studio health check, without the live proxy                   |
| Compat adapters    | `src/features/compat/`, loaded with `lazy()`; the build detects the installed adapters                                |

404 on a static host: Netlify, Vercel and GitHub Pages serve `dist/404.html`
with status 404 for any missing URL; Cloudflare Pages serves the nearest one,
so `/fr/nope` gets `dist/fr/404.html`. Either way the client renders the 404 in
the locale of the URL (`main.tsx` hydrates only the page pre-rendered for that
URL, `data-prerendered-path`). `vite preview` has no 404 page: it answers an
unknown path with `index.html` and status 200, then the client renders the
localized 404 and its `noindex`. The 404 pages are not in `sitemap.xml`.

Pitfalls:

- `resolve.dedupe` in `vite.config.ts`: the app and the workspace packages
  must share one Solid runtime.
- `explicitLinks: true`: only `<A>` navigates in the router, so `#card` links
  scroll and `?intlayer_force=` links reload the page.
- The router scrolls to the hash on every navigation, even with
  `scroll: false`: `useLocaleSwitch.ts` navigates without the hash and puts it
  back with `onSettled` and `history.replaceState`.
- Run the pre-render with Node, not Bun (ICU differences break hydration).
