# react-i18next → Intlayer (compat example)

A Vite app written with the **react-i18next** API (`useTranslation`, `<Trans>`, plurals,
`returnObjects`), running on Intlayer through
[`@intlayer/react-i18next`](../../compat/react-i18next).

## How it works

- `vite.config.ts` registers `reactI18nextVitePlugin()`, which aliases `react-i18next` and
  `i18next`
  and adds the Intlayer Vite plugins.
- The message files stay in `src/locales/{locale}/{namespace}.json`. One
  [content rule](../../docs/docs/en/content_rules.md) in `intlayer.config.ts`
  reads them: each namespace is
  a dictionary.
- `src/i18n.ts` keeps the usual `init()` call, without `resources` nor backend.

## Content goes both ways

`src/components/Newsletter.tsx` holds hardcoded text on purpose. With
`compiler.enabled`, the build:

1. extracts it to the default-locale message file, in the syntax of the library;
2. reads it back from there, through the `useIntlayer` call it inserts in the
   bundle. The component itself is left as it is.

Then `bun run fill` translates what is missing to the files of the other locales
(needs `OPENAI_API_KEY`). To see which rule applies to a file:

```sh
bunx intlayer config explain src/components/Newsletter.tsx
```

## Scripts

```sh
bun run dev      # vite dev server
bun run build    # production build (optimize, minify, purge)
bun run preview  # serve the build
bun run check    # tsc
bun run fill     # translate the missing messages
```
