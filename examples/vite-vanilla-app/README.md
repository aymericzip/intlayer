# Intlayer showcase · Vite + Vanilla TypeScript

Every Intlayer feature in one Vite page without a UI framework (one card per feature, 19
locales), with `vanilla-intlayer` and `vite-intlayer`. Port of
`examples/vite-react-app`. Guide:
[Intlayer with Vite and Vanilla JS](https://intlayer.org/doc/environment/vite-and-vanilla).

## Stack

- Plain TypeScript (7.1), typed template helpers, no UI library
- Vite 8, Tailwind CSS 4, Shiki 4
- Intlayer: `vanilla-intlayer`, `vite-intlayer`, `@intlayer/db` and
  `@intlayer/analytics` (wired by hand in `src/analytics.ts`)

## Commands

```sh
bun run dev           # Vite dev server on http://localhost:5173
bun run build         # typecheck, client, SSR renderer, then the 19 pre-rendered pages
bun run preview       # vite preview of dist on http://localhost:4173
bun run start         # vite preview on 4008 behind `intlayer live` on http://localhost:3008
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

| Concern            | Where                                                                                                              |
| ------------------ | ------------------------------------------------------------------------------------------------------------------ |
| Locale routes      | `src/router.ts`: one URL per locale from `localeMap`; a switch is `pushState` + `setLocale`, no reload             |
| Page               | `src/app.ts` and one folder per card in `src/features/`; `html` tag in `src/components/ui/html.ts` escapes         |
| Rendering          | `src/components/ui/dom.ts`: `defineRegion` re-renders a region, `defineAction` delegates `data-*` events           |
| Localized `<head>` | `src/components/layout/head.ts`: `renderHead` for the pre-render, `applyHead` after a switch                       |
| Pre-rendering      | `src/entry-server.ts` renders again until the dynamic dictionaries load; `scripts/prerender.ts` writes it          |
| Sitemap and robots | `getSitemap` and `getRobots` in `src/entry-server.ts`, written into `dist` by the pre-render                       |
| 404 page           | `src/view.ts`: `layout/notFound.ts` off a locale URL, `noindex`; `dist/404.html`, `dist/<locale>/404.html` (below) |
| Browser entry      | `src/main.ts` attaches to the pre-rendered markup instead of rendering it again                                    |

404 on a static host: Netlify, Vercel and GitHub Pages serve `dist/404.html`
with status 404 for any missing URL; Cloudflare Pages serves the nearest one,
so `/fr/nope` gets `dist/fr/404.html`. Either way the page is in the locale of
the URL: `main.ts` attaches to the markup only when it was pre-rendered for
that URL (`data-prerendered-path`), else it renders the view again. `vite
preview` has no 404 page: it answers an unknown path with `index.html` and
status 200, then the client renders the localized 404 and its `noindex`. The
404 pages are not in `sitemap.xml`.

Pitfalls:

- The same render functions build the HTML in Node and refresh regions in
  the browser: they must not read `window` (use `getPageLocation()`).
- No provider for Markdown and HTML components, and the ambient variant is
  global (`setVariant`).
- Inside the visual editor, the page renders in the browser, with the editor
  wrappers of `String(node)`.
- Run the pre-render with Node, not Bun: Node's ICU formats dates and lists
  like Chrome, so the HTML matches the first client render.
