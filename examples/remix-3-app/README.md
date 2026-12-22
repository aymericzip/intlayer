# Intlayer showcase · Remix 3

Every Intlayer feature in one [Remix 3](https://remix.run) page (one card per feature, 19
locales), rendered on the server with `remix/component` and
[`remix-intlayer`](https://intlayer.org/doc/environment/remix-3). No React:
the interactive parts are client entries, and the regions the server computes
again (a formatted amount, a database read) are frames.

## Stack

- Remix 3.5 (`remix/router`, `remix/component`, `remix/assets`) on Bun 1.5
- Tailwind CSS 4 (CLI), Shiki 4 (fine-grained: `shiki/core`, JavaScript engine)
- Intlayer: `intlayer`, `remix-intlayer`, `@intlayer/db`

## Commands

```sh
bun run dev         # dictionaries, CSS and server in watch mode on http://localhost:4207
bun run build       # dictionaries, minified CSS, type check
bun run start       # production server on http://localhost:4207 (after build)
bun run start:live  # the same server behind `intlayer live` on http://localhost:3207
bun run typecheck   # bun check
bun run db:push     # push the Intlayer Database tables
bun run db:seed     # create the demo blog posts
```

## Environment

| Variable                                       | Used for                                                                                                       |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `PORT`                                         | Port of the server. Default `4207`                                                                             |
| `SITE_URL`                                     | Absolute URLs: canonical, `hreflang`, Open Graph, `sitemap.xml`, `robots.txt`. Default `http://localhost:4207` |
| `INTLAYER_CLIENT_ID`, `INTLAYER_CLIENT_SECRET` | Project access key: Live Content, database. Each card explains what to do without it                           |
| `OPENAI_API_KEY`                               | `ai` block of `intlayer.config.ts` (AI commands of the CLI)                                                    |

## Deploy

Remix 3 has no static export: the pages are rendered for each request, in the
locale of the request. Deploy the app as a Bun server:

1. `bun install && bun run build` (the server reads `.intlayer` and
   `public/styles.css` at run time, keep both).
2. `NODE_ENV=production SITE_URL=https://your.domain PORT=4207 bun src/server.ts`
   on any host that runs Bun (a VPS, Fly.io, Railway, a Docker image based on
   `oven/bun`), behind your proxy or CDN for TLS.

In production the asset server minifies and fingerprints the browser modules.
Outside this monorepo, remove the `workspace` and `packages` mounts of
`src/assets.ts`.

## How it is built

| Concern            | Where                                                                                                                                                            |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Locale routes      | `intlayer()` in `src/router.tsx`: `/fr/…` is served by the route `/…` in French, `/en/…` redirects to `/…`, an unknown path renders the 404                      |
| Content            | `useIntlayer` and `useLocale` of `remix-intlayer` in server components, locale from the request (AsyncLocalStorage)                                              |
| Interactivity      | Client entries in `public/` folders (`clientEntry`), served by `src/assets.ts`; they receive plain strings as props                                              |
| Server regions     | `<Frame>`s whose `src` carries the state (`/demos/formatting?amount=…`); routes in `routes.demos`, frame requests only (`renderFragment`)                        |
| Localized `<head>` | `src/views/ShowcaseHead.tsx` and `src/views/Document.tsx` (`lang`, `dir`); Remix updates them on client navigation                                               |
| Sitemap and robots | `src/utils/siteFiles.ts`, routes `/sitemap.xml` and `/robots.txt`                                                                                                |
| 404 page           | `src/views/NotFoundPage.tsx`, status 404, `noindex`, in the locale of the prefix                                                                                 |
| Locale switch      | Links with `data-rmx-reset-scroll="manual"`: the page is swapped in place, scroll and hash kept. The link writes the cookie of `serializeLocaleCookies` on click |
| Feature flags      | `intlayer()` gives `getFlag` the visitor of the request (cookie `INTLAYER_VISITOR`, `?intlayer_force`)                                                           |
| Variants           | `setVariant()` in the route of a frame applies a variant to every `useIntlayer` of that request (`routes.demos.toneMessage`)                                     |
| Analytics          | `<IntlayerAnalytics {...getAnalyticsProps()} />` in `src/views/Document.tsx`, goals with `useTracker` (`remix-intlayer/analytics`)                               |
| Code highlighting  | Snippets highlighted on the server; long files of the Code tabs sent as text and highlighted in the browser (`<highlighted-code>`)                               |

Pitfalls:

- Read the HTML of an `md()` or `html()` node from `.value`: the node itself
  displays the source.
- In development the locale cookie is ignored on `/`: the `Accept-Language`
  header of the browser decides. The production server keeps the choice.
- The locale switch writes the cookie in the browser before it navigates
  (`src/components/layout/localeSwitch.ts`). Without JavaScript, a link to
  `/…` from `/fr/…` is redirected back to `/fr/…` by the stored cookie.
- remix-intlayer has no editor client: the visual editor needs wrappers
  around each rendered string and a client re-render on each edit, and the
  pages are rendered on the server. The editor card says so.
