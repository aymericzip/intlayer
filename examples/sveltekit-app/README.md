# Intlayer showcase · SvelteKit

Every Intlayer feature in one SvelteKit 3 page (one card per feature, 19 locales), with
`svelte-intlayer` and `vite-intlayer`. Port of `examples/vite-svelte-app`.
Guide: [Intlayer with SvelteKit](https://intlayer.org/doc/environment/sveltekit).

- `src/routes/[[locale=locale]]/+page.svelte`: the page. The optional
  `locale` param serves it at `/` (English) and at `/fr`, `/es`… The matcher
  of `src/params.ts` only accepts a declared locale.
- `src/routes/[[locale=locale]]/+page.ts`: `prerender` and `entries`, the 19
  locale pages are pre-rendered at build time.
- `src/routes/+layout.ts` and `+layout.svelte`: the locale of the URL prefix,
  `setupIntlayer`, kept in sync on client navigation.
- `src/hooks.server.ts`: the Intlayer locale proxy (`/en` → `/`, saved locale
  or `Accept-Language` for an unprefixed URL) and `<html lang dir>` through
  `transformPageChunk`.
- `src/lib/components/layout/ShowcaseHead.svelte`: localized `<head>` in
  `<svelte:head>` (canonical, hreflang, Open Graph).
- `src/routes/+error.svelte`: localized 404 and error page, `noindex`.
- `src/routes/sitemap.xml` and `robots.txt`: pre-rendered server routes.
- `src/lib/features/compat/`: the compat adapters card, svelte-i18n's `$_` and
  `$locale` through `@intlayer/svelte-i18n`, which the build detects once
  installed.
- `src/env.ts`: `SITE_URL`, the public origin of the absolute URLs, inlined at
  build time (default `http://localhost:4330`).

```bash
bun run dev           # http://localhost:5173
bun run build         # intlayer build, then vite build (19 pre-rendered pages)
bun run check:svelte  # svelte-kit sync, then svelte-check
bun run preview       # Node server (adapter-node) on http://localhost:4330
bun run start         # behind `intlayer live` on http://localhost:3001
bun run start:editor  # dev server with the visual editor (http://localhost:8000)
bun run db:push       # push the Intlayer Database tables
bun run db:seed       # create the demo blog posts
```

The Node server serves the pre-rendered pages as static files, before
`hooks.server.ts` runs: `/` always answers in English, the locale proxy
applies to the other URLs (`/nope` → `/fr/nope` for a French visitor).

`INTLAYER_CLIENT_ID` and `INTLAYER_CLIENT_SECRET` in `.env` give the visual
editor, Live Content, analytics and the database their project access key.
Each card explains what to do without it.
