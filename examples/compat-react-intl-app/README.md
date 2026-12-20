# react-intl → Intlayer (compat example)

A Vite app written with the **react-intl** API (`useIntl`, `<FormattedMessage>`,
`<FormattedDate>`, `<FormattedNumber>`), running on Intlayer through
[`@intlayer/react-intl`](../../compat/react-intl).

## How it works

- `vite.config.ts` registers `reactIntlVitePlugin()`, which aliases `react-intl`
  and adds the Intlayer Vite plugins.
- The message files stay in `src/i18n/{locale}.json`. One
  [content rule](../../docs/docs/en/content_rules.md) in `intlayer.config.ts`
  reads them: the first segment of
  an id (`home.title`) is the dictionary.
- `IntlProvider` no longer receives `messages`.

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
