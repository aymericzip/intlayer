# Lingui → Intlayer (compat example)

A Vite app written with the **Lingui** API (macros, `useLingui`, `<Trans>`, `<Plural>`), running on Intlayer through
[`@intlayer/lingui`](../../compat/lingui).

## How it works

- `vite.config.ts` registers `linguiVitePlugin()`, which aliases `@lingui/core` and
  `@lingui/react`
  and adds the Intlayer Vite plugins.
- The message files stay in `src/locales/{locale}/messages.po`. One
  [content rule](../../docs/docs/en/content_rules.md) in `intlayer.config.ts`
  reads them: the first segment
  of an id (`home.title`) is the dictionary.
- The macros are compiled by `@lingui/babel-plugin-lingui-macro`, as usual.
- No `i18n.load()` nor `lingui compile` is needed.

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
