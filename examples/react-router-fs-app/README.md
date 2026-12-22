# Intlayer showcase · React Router v7 (file-system routes)

Every Intlayer feature in one React Router v7 page (framework mode, one card
per feature, 19 locales), with `react-intlayer` and `vite-intlayer`. Same app as
`examples/react-router-app`: only the routing differs, with
`@react-router/fs-routes`. Guide:
[Intlayer with React Router v7](https://intlayer.org/doc/environment/vite-and-react/react-router-v7).

## Stack

- React Router 7.18 (framework mode, `@react-router/dev`,
  `@react-router/fs-routes`), React 19.3
- Production server: Express 5.3, `@react-router/express`, `compression`
- Vite 8, Tailwind CSS 4, Shiki 4, Node >= 22.18
- Intlayer: `react-intlayer`, `vite-intlayer`, `@intlayer/db` and
  `@intlayer/analytics`

## Commands

```sh
bun run dev             # react-router dev on http://localhost:5173
bun run build           # react-router build (19 pre-rendered pages, sitemap, robots), then typecheck
bun run start           # NODE_ENV=production node server.ts on http://localhost:4173 (PORT)
bun run start:live      # the same server behind `intlayer live` on http://localhost:3001
bun run start:editor    # dev server with the visual editor (http://localhost:8000)
bun run typecheck       # react-router typegen, then bun check
bun run intlayer:build  # intlayer build
bun run db:push         # push the Intlayer Database tables
bun run db:seed         # create the demo blog posts
```

## Environment

| Variable                                       | Used for                                                                                                                           |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `VITE_SITE_URL`                                | Public origin, read at build time: canonical, `hreflang`, Open Graph, `sitemap.xml`, `robots.txt`. Default `http://localhost:4173` |
| `PORT`                                         | Port of `server.ts`. Default `4173`                                                                                                |
| `INTLAYER_CLIENT_ID`, `INTLAYER_CLIENT_SECRET` | Project access key: visual editor, Live Content, analytics, database. Each card explains what to do without it                     |
| `OPENAI_API_KEY`                               | `ai` block of `intlayer.config.ts` (AI commands of the CLI)                                                                        |

## How it is built

| Concern            | Where                                                                                                         |
| ------------------ | ------------------------------------------------------------------------------------------------------------- |
| Routes             | `app/routes.ts`: `flatRoutes({ ignoredRouteFiles: ['**/*.content.*'] })`                                      |
| Locale routes      | `app/routes/($locale)._index.tsx`; `app/utils/getRouteLocale.ts` answers 404 to a non-locale, 301 `/en` → `/` |
| Page               | `app/pages/ShowcasePage.tsx` and one folder per card in `app/features/`                                       |
| Localized `<head>` | `meta` export with `app/utils/getPageMeta.ts`: title, canonical, `hreflang` (`tagName: 'link'`), Open Graph   |
| `lang` and `dir`   | `Layout` of `app/root.tsx`, from the URL, with `IntlayerProvider` and `MarkdownProvider`                      |
| Pre-rendering      | `prerender` in `react-router.config.ts`: the 19 locale URLs, `/sitemap.xml`, `/robots.txt`; `ssr: true`       |
| Sitemap and robots | `app/routes/sitemap[.]xml.ts` and `robots[.]txt.ts` (`[.]` keeps the dot in the URL)                          |
| 404 page           | Splat route `app/routes/$.tsx` throws 404; the root `ErrorBoundary` renders it in the URL's locale            |
| Server rendering   | `($locale).server-content.tsx`, rendered on request: its loader reads the `Accept-Language` header            |
| Compat adapters    | `app/features/compat/`, loaded with `lazy()`; the build detects the installed adapters                        |

Pitfalls:

- Route types come from `./+types/<route file>`, such as
  `./+types/($locale)._index`.
- `links` knows neither the locale nor the loader data: canonical and
  `hreflang` links go through `meta`.
- Build with Node. Serve with `server.ts`: `react-router-serve` redirects
  `/fr` to `/fr/`, the folder of the pre-rendered page.
- No Intlayer proxy in production: `/` does no locale detection.
