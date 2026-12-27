---
name: intlayer-compat
description: Migrates an existing i18n library (i18next, react-i18next, next-intl, next-i18next, react-intl, vue-i18n, Lingui…) to Intlayer through compat adapters that keep the original API. Use when the user asks to "migrate from i18next / next-intl / vue-i18n", "keep useTranslation working", or adopt Intlayer without rewriting translation calls.
metadata:
  author: Intlayer
  url: https://intlayer.org
  license: Apache-2.0
  mcp-server: "@intlayer/mcp"
  category: productivity
  tags: [i18n, migration, i18next, next-intl, react-intl, vue-i18n, lingui]
  documentation: https://intlayer.org/doc
  support: contact@intlayer.org
---

# Intlayer Compat Adapters

Compat adapters expose the **exact same public API** as an existing i18n library, but serve translations from Intlayer dictionaries. Application code keeps calling `useTranslation`, `useTranslations`, `useIntl`, `$t`… with keys typed against the Intlayer dictionaries.

## How it works

1. Run `npx intlayer init`: it creates `intlayer.config.ts`, installs the adapter and can keep existing JSON catalogs as the source of truth via a sync plugin.
2. Register the adapter's bundler plugin (`<adapter>/plugin`). It aliases the original imports to the adapter at build time, so no import is rewritten by hand.

## Adapters

| Existing library                | Adapter                   | Bundler plugin (`<adapter>/plugin`) |
| ------------------------------- | ------------------------- | ----------------------------------- |
| `i18next`                       | `@intlayer/i18next`       | `i18next()`                         |
| `react-i18next`                 | `@intlayer/react-i18next` | `reactI18next()`                    |
| `next-i18next`                  | `@intlayer/next-i18next`  | `createNextI18n`                    |
| `next-intl`                     | `@intlayer/next-intl`     | `createNextIntl`                    |
| `use-intl`                      | `@intlayer/use-intl`      | `useIntl()`                         |
| `react-intl`                    | `@intlayer/react-intl`    | `reactIntl()`                       |
| `vue-i18n`                      | `@intlayer/vue-i18n`      | `vueI18n()`                         |
| `@lingui/core`, `@lingui/react` | `@intlayer/lingui`        | `lingui()`                          |

> Astro: use the integration of the same name from `astro-intlayer/compat` (e.g. `integrations: [i18next()]`). It replaces `intlayer()` and the Vite plugin.

> Lingui: keep the Lingui macro plugin (`@lingui/babel-plugin-lingui-macro` / `@lingui/swc-plugin`) running before the Intlayer compiler.

> Features outside translation stay with the original library, e.g. `next-intl/navigation` (`Link`, `redirect`, `usePathname`). ICU messages (plural, select, `#`, formatted arguments) and rich formatting (`t.rich`, `<Trans>`) are resolved by Intlayer.

Migration guides also exist for Nuxt I18n, NGX Translate, Transloco, Svelte I18n, Next Translate, Polyglot.js and i18n-js.

## Keep Existing Catalogs: Content Rules

To keep the current library **and** its message files, declare them with a content rule in `intlayer.config.ts`, alongside the adapter. Intlayer then manages the catalogs (AI fill, CI tests, Studio) without changing the rendering runtime. No extra package is needed.

```ts
content: { format: 'next-intl' }, // default path: /messages/{{locale}}.json
// or a custom path
content: { format: 'i18next', content: ({ locale, key }) => `/public/locales/${locale}/${key}.json` },
```

- `format`: `next-intl`, `react-intl`, `i18next`, `vue-i18n`, `lingui`, or `icu` / `po`. It sets the message syntax, how a file splits into dictionaries, and a default path.
- Files are read **and written back** in the library format. Add `readOnly: true` to only read them, and `fill` to write translations elsewhere.
- Content the library cannot read (a `cond()` in an ICU file…) is an error, not an approximate write.
- `syncJSON` / `syncPO` / `loadJSON` / `loadPO` plugins are deprecated in v10: `npx intlayer config migrate` converts them.
- See [Content rules](https://intlayer.org/doc/concept/content-rules.md).

## After migrating

Once the app runs on Intlayer, components can be moved progressively to the native API (`useIntlayer` + `.content` files) and the adapter removed.

## References

- [Website](https://intlayer.org)
- [Doc](https://intlayer.org/doc)

### Plugins

- [Sync JSON](https://intlayer.org/doc/plugin/sync-json.md)
- [Sync PO](https://intlayer.org/doc/plugin/sync-po.md)

### Migration Guides

- [Compat Adapters Overview](https://intlayer.org/doc/compatibility.md)
- [i18next](https://intlayer.org/doc/compatibility/i18next.md)
- [react-i18next](https://intlayer.org/doc/compatibility/react-i18next.md)
- [next-i18next](https://intlayer.org/doc/compatibility/next-i18next.md)
- [next-intl](https://intlayer.org/doc/compatibility/next-intl.md)
- [React Intl](https://intlayer.org/doc/compatibility/react-intl.md)
- [Vue I18n](https://intlayer.org/doc/compatibility/vue-i18n.md)
- [Lingui](https://intlayer.org/doc/compatibility/lingui.md)
- [NuxtJS I18n](https://intlayer.org/doc/compatibility/nuxtjs-i18n.md)
- [NGX Translate](https://intlayer.org/doc/compatibility/ngx-translate.md)
- [Svelte I18n](https://intlayer.org/doc/compatibility/svelte-i18n.md)
