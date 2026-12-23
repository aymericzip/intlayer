# Intlayer showcase · Astro

Every Intlayer feature in one [Astro](https://astro.build) page (one card per feature, 19
locales), with `astro-intlayer` for the `.astro` files and React islands on
`react-intlayer`. Guides:
[Intlayer with Astro](https://intlayer.org/doc/environment/astro) and
[Astro with React](https://intlayer.org/doc/environment/astro/react).

## Stack

- Astro 7.5 (static output), `@astrojs/react` 7.1, React 19.3, Node >= 22.23.4
- Islands card: Preact 11, Vue 3.5, Svelte 5, Solid 1.9 (`@astrojs/solid-js` does
  not support Solid 2) and Lit 3, each with its Intlayer package
- Vite (through Astro), Tailwind CSS 4, Shiki 4
- Intlayer: `astro-intlayer`, `react-intlayer`, `@intlayer/db` and
  `@intlayer/analytics`

## Commands

```sh
bun run dev           # Astro dev server on http://localhost:4321
bun run build         # astro check, then the 19 static pages, sitemap.xml and robots.txt
bun run preview       # astro preview of dist on http://localhost:4321
bun run start         # astro preview on 4321 behind `intlayer live` on http://localhost:3001
bun run start:editor  # dev server with the visual editor (http://localhost:8000)
bun run typecheck     # astro check
bun run db:push       # push the Intlayer Database tables
bun run db:seed       # create the demo blog posts
```

## Environment

| Variable                                       | Used for                                                                                                                                                              |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PUBLIC_SITE_URL`                              | `site` of `astro.config.ts`, read at build time: canonical, `hreflang`, Open Graph, `sitemap.xml`, `robots.txt`. Default `http://localhost:4321`. Set it in the shell |
| `INTLAYER_CLIENT_ID`, `INTLAYER_CLIENT_SECRET` | Project access key: visual editor, Live Content, analytics, database. Each card explains what to do without it                                                        |
| `OPENAI_API_KEY`                               | `ai` block of `intlayer.config.ts` (AI commands of the CLI)                                                                                                           |

## How it is built

| Concern             | Where                                                                                                           |
| ------------------- | --------------------------------------------------------------------------------------------------------------- |
| Locale routes       | `src/pages/[...locale]/index.astro`: `getStaticPaths` from `localeMap` and `getPrefix`, `/` for English         |
| Content in `.astro` | `useIntlayer` and `useLocale` of `astro-intlayer`, locale from its middleware (`Astro.locals.intlayer`)         |
| Islands             | Each demo is a React island in `src/components/islands/IntlayerIsland.tsx` with its own `IntlayerProvider`      |
| Localized `<head>`  | `src/components/layout/SeoTags.astro` in the `head` slot of `src/layouts/BaseLayout.astro` (`lang`, `dir`)      |
| Sitemap and robots  | Endpoints `src/pages/sitemap.xml.ts` and `robots.txt.ts`                                                        |
| 404 page            | `src/pages/404.astro`: the message of every locale, an inline script keeps the one of the URL prefix, `noindex` |
| Locale switch       | `ClientRouter` and `transition:persist` keep the islands mounted. The section and hash stay in view.            |

Pitfalls:

- With `editor.enabled`, read `.value` for every text and attribute in an
  `.astro` file: a node turned into a string is the escaped editor wrapper.
- Islands hydrate with `client:visible`; analytics, Live Content and editor
  cards with `client:idle`.
- React, Preact and Solid share `.tsx`: `astro.config.ts` tells them apart by
  folder. Keep `**/solid-intlayer/**` in the Solid `include`, the package ships
  its JSX uncompiled.
- Wrap a Preact island in `Suspense`: after a client-side navigation, the
  dictionary of the new locale is still loading.
- Keep the default `build.format`: `'file'` makes `Astro.url` end in `.html`.
- Astro drops the line break between `{expression}` and the next tag: put
  the space inside the expression.
