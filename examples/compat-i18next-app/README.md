# i18next → Intlayer (compat example)

A Vite app written with the **i18next** API (`t`, `changeLanguage`, plurals, `returnObjects`), running on Intlayer through
[`@intlayer/i18next`](../../compat/i18next).

## How it works

- `vite.config.ts` registers `i18nextVitePlugin()`, which aliases `i18next`
  and adds the Intlayer Vite plugins.
- The message files stay in `src/locales/{locale}/{namespace}.json`. One
  [content rule](../../docs/docs/en/content_rules.md) in `intlayer.config.ts`
  reads them: `t('home:title')` reads
  the `title` field of the `home` dictionary.
- `src/i18n.ts` keeps the usual `init()` call, without `resources` nor backend.

## Scripts

```sh
bun run dev      # vite dev server
bun run build    # production build (optimize, minify, purge)
bun run preview  # serve the build
bun run check    # tsc
bun run fill     # translate the missing messages
```
