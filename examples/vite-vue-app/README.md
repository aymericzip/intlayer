# Intlayer showcase · Vite + Vue

Every Intlayer feature in one Vite + Vue page (one card per feature, 19
locales), with `vue-intlayer` and `vite-intlayer`. Port of
`examples/vite-react-app`. Guide:
[Intlayer with Vite and Vue](https://intlayer.org/doc/environment/vite-and-vue).

## Stack

- Vue 3.5, Vue Router 5.7, `@vitejs/plugin-vue` 6.1, `vue-tsc` 3.4
  (TypeScript 6.0)
- Vite 8, Tailwind CSS 4, Shiki 4
- Intlayer: `vue-intlayer`, `vite-intlayer`, `@intlayer/db` and
  `@intlayer/analytics`
- Compat adapters card: `@intlayer/vue-i18n` (with `vue-i18n` for its types)

## Commands

```sh
bun run dev           # Vite dev server on http://localhost:5173
bun run build         # vue-tsc, client, SSR renderer, then the 19 pre-rendered pages
bun run typecheck     # vue-tsc --build
bun run preview       # vite preview of dist on http://localhost:4173 (open /fr, not /fr.html)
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

| Concern            | Where                                                                                                                  |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| Locale routes      | `src/createApp.ts`: per locale from `localeMap`, the page and a `:pathMatch(.*)*` 404; `beforeEach` sets the locale    |
| Page               | `src/App.vue` and one folder per card in `src/features/` (list in `featureCards.ts`)                                   |
| Localized `<head>` | `src/utils/getShowcaseHead.ts`, written by the pre-render, applied by `App.vue` with `<html lang dir>`                 |
| Pre-rendering      | `src/entry-server.ts` (memory history, `renderToString`) and `scripts/prerender.ts`; the browser hydrates              |
| Sitemap and robots | `src/utils/siteFiles.ts`, written into `dist` by the pre-render                                                        |
| 404 page           | `src/components/layout/NotFound.vue` (`noindex`), pre-rendered to `dist/404.html` and `dist/<locale>/404.html` (below) |
| Markdown (MDX)     | `app.use(intlayerMarkdown, { components: { Callout } })` in `src/createApp.ts`                                         |
| Compat adapters    | `src/features/compat/`, loaded with `defineAsyncComponent`; the build detects the installed adapters                   |

404 on a static host: Netlify, Vercel and GitHub Pages serve `dist/404.html`
with status 404 for any missing URL; Cloudflare Pages serves the nearest one,
so `/fr/nope` gets `dist/fr/404.html`. Either way the client renders the 404 in
the locale of the URL (`main.ts` hydrates only the page pre-rendered for that
URL, `data-prerendered-path`). `vite preview` has no 404 page: it answers an
unknown path with `index.html` and status 200, then the client renders the
localized 404 and its `noindex`. The 404 pages are not in `sitemap.xml`.

Pitfalls:

- Render content as components (`<content.title />`,
  `<component :is="content.inbox(count)" />`) so the visual editor can select
  them; `{{ }}` only prints a string.
- Don't destructure `useIntlayer` into template bindings: `<footer />` would
  be the native tag.
- Vue drops the whitespace between a component and an element across a line
  break: write `{{ ' ' }}`.
- Nodes built in `<script>` go in a `computed`, so they rebuild on a locale
  switch.
- `ssr.noExternal: ['vue-intlayer']`: the package ships `.vue` files.
- Run the pre-render with Node, not Bun (ICU differences break hydration).
