# Intlayer showcase · Vite + Lit

Every Intlayer feature in one Vite + Lit page (one card per feature, 19 locales), with
`lit-intlayer` and `vite-intlayer`. Port of `examples/vite-react-app`. Guide:
[Intlayer with Vite and Lit](https://intlayer.org/doc/environment/vite-and-lit).

## Stack

- Lit 3.3, `@lit-labs/ssr` 3.3 (pre-rendering)
- Vite 8, Tailwind CSS 4, Shiki 4
- Intlayer: `lit-intlayer`, `vite-intlayer`, `@intlayer/db` and
  `@intlayer/analytics`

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

| Concern            | Where                                                                                                                        |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| Locale routes      | `src/routing.ts`: the locale comes from the path (`getLocaleFromPath`); a switch is `pushState`, no router                   |
| Setup              | `src/setup.ts`: `installIntlayer`, then the Markdown and HTML renderers with the app's components                            |
| Page               | `src/App.ts` (`<showcase-app>`) and one folder per card in `src/features/` (list in `featureCards.ts`)                       |
| Localized `<head>` | `src/utils/getShowcaseHead.ts`, `renderHead.ts` for the pre-render, `HeadController.ts` after a switch                       |
| Pre-rendering      | `src/entry-server.ts` (`@lit-labs/ssr`, shadow roots turned into light DOM) and `scripts/prerender.ts`                       |
| Sitemap and robots | `src/utils/seoFiles.ts`, written into `dist` by the pre-render                                                               |
| 404 page           | `<showcase-not-found>` (`layout/NotFound.ts`) off a locale URL, `noindex`; `dist/404.html`, `dist/<locale>/404.html` (below) |
| Content reads      | `useIntlayer(key).observe(this)`, `useDate(this).value`, `useFlag(this, key).value`                                          |

404 on a static host: Netlify, Vercel and GitHub Pages serve `dist/404.html`
with status 404 for any missing URL; Cloudflare Pages serves the nearest one,
so `/fr/nope` gets `dist/fr/404.html`. `<showcase-app>` renders again on load,
so the page is always the one of the URL, in its locale. `vite preview` has no
404 page: it answers an unknown path with `index.html` and status 200, then
the client renders the localized 404 and its `noindex`. The 404 pages are not
in `sitemap.xml`.

Pitfalls:

- Elements render in the light DOM (`ShowcaseElement`, hosts in
  `display: contents`) so the page's Tailwind stylesheet applies.
- No hydration: nested pre-rendered elements carry `defer-hydration` and stay
  inert, and `<showcase-app>` renders the same page on top of them.
- Lit SSR renders synchronously: the pre-render renders again until no
  `aria-busy="true"` is left, so `fetch` and `dynamic` content is in the HTML.
- Markdown and HTML go through `unsafeHTML` of the installed renderers.
- Run the pre-render with Node, not Bun: Node's ICU formats dates and lists
  like Chrome, so the HTML matches the first client render.
