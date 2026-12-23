# Intlayer showcase · Vite + Svelte

Every Intlayer feature in one Vite + Svelte 5 page (one card per feature, 19 locales),
with `svelte-intlayer` and `vite-intlayer`. Port of `examples/vite-react-app`.
Guide:
[Intlayer with Vite and Svelte](https://intlayer.org/doc/environment/vite-and-svelte).

## Stack

- Svelte 5.62, `@sveltejs/vite-plugin-svelte` 7.3, `svelte-check` 4.8
- Vite 8, Tailwind CSS 4, Shiki 4, DOMPurify 3.5 (Markdown and HTML demos)
- Intlayer: `svelte-intlayer`, `vite-intlayer`, `@intlayer/db` and
  `@intlayer/analytics`
- Compat adapters card: `@intlayer/svelte-i18n` (the svelte-i18n API: `$_`,
  `$locale`, ICU messages)

## Commands

```sh
bun run dev           # Vite dev server on http://localhost:5173
bun run build         # svelte-check, client, SSR renderer, then the 19 pre-rendered pages
bun run check:svelte  # svelte-check, then the typecheck of the Node files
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

| Concern            | Where                                                                                                                           |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| Locale routes      | `src/Router.svelte`: a locale home renders `App`, any other path `NotFound` in its prefix locale; no routing library            |
| Page               | `src/App.svelte` and one folder per card in `src/features/` (list in `featureCards.ts`)                                         |
| Localized `<head>` | `src/components/layout/ShowcaseHead.svelte` in `<svelte:head>`, driven by `$locale`                                             |
| Pre-rendering      | `src/entry-server.ts` (`render` of `svelte/server`, its `head` injected) and `scripts/prerender.ts`                             |
| Sitemap and robots | `src/utils/seoFiles.ts`, written into `dist` by the pre-render                                                                  |
| 404 page           | `layout/NotFound.svelte`, `noindex` in `NotFoundHead.svelte`; pre-rendered to `dist/404.html`, `dist/<locale>/404.html` (below) |
| Locale switch      | `useLocaleSwitch.ts` calls `pushState` to keep the cards mounted. `Router.svelte` handles Back and Forward                      |
| Local services     | `scripts/localServices.ts`: `/_intlayer/events` and the Studio health check, without the live proxy                             |
| Compat adapters    | `src/features/compat/`; the build detects the installed adapters                                                                |

404 on a static host: Netlify, Vercel and GitHub Pages serve `dist/404.html`
with status 404 for any missing URL; Cloudflare Pages serves the nearest one,
so `/fr/nope` gets `dist/fr/404.html`. Either way the page is in the locale of
the URL: `main.ts` hydrates only the page pre-rendered for that URL
(`data-prerendered-path`), else it removes the pre-rendered head tags and
mounts. `vite preview` has no 404 page: it answers an unknown path with
`index.html` and status 200, then the client mounts the localized 404 and its
`noindex`. The 404 pages are not in `sitemap.xml`.

Pitfalls:

- `index.html` must have no `<title>`: it comes from `<svelte:head>`, and the
  pre-render refuses a duplicate.
- A locale switch uses `pushState` so the browser keeps the hash without
  jumping back to its target.
- `ssr.noExternal: ['svelte-intlayer']`: Vite compiles the package's Svelte
  components into the SSR renderer.
- Prefer `$content.field` reads. oxfmt skips `.svelte` files.
- Run the pre-render with Node, not Bun (ICU differences break hydration).
