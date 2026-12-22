# Intlayer showcase · Angular 22

Every Intlayer feature in one Angular 22 page (one card per feature, 19
locales), with `angular-intlayer`. Guide:
[Intlayer with Angular](https://intlayer.org/doc/environment/angular).

## Stack

- Angular 22.3 (`@angular/build` and `@angular/ssr` 22.3, standalone
  components, signals), RxJS 7.8, TypeScript 6.0
- Angular CLI 22.3: Node `^22.22.3`, `^24.15.0` or `>=26`
- Tailwind CSS 4 (PostCSS), Shiki 4
- Intlayer: `angular-intlayer`, `@intlayer/db` and `@intlayer/analytics`
- Compat adapters card: `@intlayer/ngx-translate` (the API of
  `@ngx-translate/core`)

## Commands

```sh
bun run dev           # ng serve on http://localhost:4200
bun run build         # ng build (19 pre-rendered pages), then sitemap.xml and robots.txt
bun run preview       # node scripts/serve.ts: the build on http://localhost:4200
bun run start         # the same server on 4009 behind `intlayer live` on http://localhost:3009
bun run start:editor  # ng serve with the visual editor (http://localhost:8000)
bun run watch         # ng build --watch, development configuration
bun run db:push       # push the Intlayer Database tables
bun run db:seed       # create the demo blog posts
```

## Environment

| Variable                                       | Used for                                                                                                                                                                      |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NG_APP_SITE_URL`                              | Public origin, read at build time by `esbuild.plugins.ts` and `scripts/writeSeoFiles.ts`: canonical, `hreflang`, Open Graph, sitemap, robots. Default `http://localhost:4200` |
| `INTLAYER_CLIENT_ID`, `INTLAYER_CLIENT_SECRET` | Project access key: visual editor, Live Content, analytics, database. Each card explains what to do without it                                                                |
| `OPENAI_API_KEY`                               | `ai` block of `intlayer.config.ts` (AI commands of the CLI)                                                                                                                   |

## Intlayer setup

- `angular.json`: the `build` and `serve` targets use the
  `angular-intlayer:application` and `angular-intlayer:dev-server` builders.
  They run the Angular builders with the Intlayer plugin: content
  declarations are built with the app and rebuilt while `ng serve` runs.
  Other esbuild plugins go in the `plugins` option of the `build` target
  (here `esbuild.plugins.ts` and `@intlayer/ngx-translate/esbuild`, which
  takes the place of the builders' own Intlayer plugin).
- `src/app/app.config.ts`: `provideIntlayer()` next to `provideRouter`.
- `useIntlayer('showcase')` returns a `Signal`: read `content().title` in
  templates.
- `tsconfig.json` includes `.intlayer/types/*.ts`, the generated types, and
  `.gitignore` ignores `.intlayer`.

## How it is built

| Concern            | Where                                                                                                                                                                |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Locale routes      | `src/app/app.routes.ts`: one route per locale from `localeMap`, its locale in `data`; `**` is the 404 page                                                           |
| Page               | `src/app/page.ts` follows the route's locale, kept mounted across locales by `ShowcaseRouteReuseStrategy`, then one `@defer` block per card from `src/app/features/` |
| Localized `<head>` | `src/app/utils/injectShowcaseHead.ts`: `Title`, `Meta` and `<html lang dir>` in an `effect`                                                                          |
| Pre-rendering      | `outputMode: 'static'`, `src/main.server.ts`, `app.routes.server.ts` (`RenderMode.Prerender`)                                                                        |
| Hydration          | `withIncrementalHydration()`: each demo is `@defer (on viewport; hydrate on viewport)`                                                                               |
| Sitemap and robots | `scripts/writeSeoFiles.ts`, after `ng build`, in `dist/angular-22-app/browser`                                                                                       |
| 404 page           | `components/layout/notFound.ts` on `**`, `noindex` (`utils/injectNotFoundHead.ts`); `404.html`, `<locale>/404.html`, status 404 (below)                              |
| Code tabs          | `?raw` imports, through the raw-source plugin of `esbuild.plugins.ts`                                                                                                |
| Compat adapters    | `src/app/features/compat/`: the `translate` pipe, `TranslateService.instant()` and `translateSlots` of `@intlayer/ngx-translate`                                     |

404: `outputMode: "static"` cannot pre-render `**`, so `/404`, `/fr/404`… are
routes too; `scripts/writeSeoFiles.ts` moves them to `404.html` and
`<locale>/404.html`. `scripts/serve.ts` answers a missing URL with the nearest
one and status 404 (`/fr/nope` → `fr/404.html`), as Cloudflare Pages does;
Netlify, Vercel and GitHub Pages serve the root `404.html`, whose page the
client then shows in the locale of the URL. The 404 pages are not in
`sitemap.xml`.

Pitfalls:

- Markdown and HTML nodes render through `[innerHTML]`: the sanitizer drops
  custom tags (`<Callout>`, `<Badge>`) and keeps their text, so these cards
  have no provider mode.
- `useIntlayer(key, selector)` reads its selector once: one call per variant,
  or `runInInjectionContext` in a `computed`.
- A component input named `id` lands on the host element too: the card
  takes `cardId`.
- `Meta.updateTag` keeps one tag per `property`: the 18
  `og:locale:alternate` tags are updated by position.
- A locale switch uses `navigateByUrl(url, { scroll: 'manual' })`
  (`components/layout/localeSwitch.ts`) to keep the scroll position.
