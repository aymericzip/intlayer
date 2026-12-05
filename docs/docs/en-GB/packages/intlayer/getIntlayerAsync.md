---
createdAt: 2026-08-23
updatedAt: 2026-12-05
priority: 5
title: getIntlayerAsync Function Documentation | intlayer
description: "Use getIntlayerAsync to load and read a dictionary's content for a single locale, without bundling the other languages."
keywords:
  - getIntlayerAsync
  - dictionary
  - dynamic import
  - metadata
  - bundle optimization
  - Intlayer
  - intlayer
  - Internationalization
  - Documentation
  - JavaScript
  - TypeScript
slugs:
  - doc
  - packages
  - intlayer
  - getIntlayerAsync
history:
  - version: 9.11.0
    date: 2026-12-05
    changes: "Deprecated: await getIntlayer instead"
  - version: 9.5.12
    date: 2026-09-28
    changes: "Omitted locale awaits the request locale (Next.js headers and cookies)"
  - version: 9.4.0
    date: 2026-08-23
    changes: "Initial documentation"
author: aymericzip
---

# Documentation: `getIntlayerAsync` Function in `intlayer`

> **Deprecated since v9.11.** [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/packages/intlayer/getIntlayer.md#awaiting-the-content) can now be awaited and loads a single locale the same way. Replace `await getIntlayerAsync("app", locale)` with `await getIntlayer("app", locale)`. `getIntlayerAsync` keeps working.

## Description

The `getIntlayerAsync` function picks one dictionary by its key and resolves its content for a given locale, **loading that locale alone**.

It is the asynchronous counterpart of [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/packages/intlayer/getIntlayer.md), meant for the places a dictionary is read outside of rendering, route `head` / metadata builders, loaders, server functions.

- [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/packages/intlayer/getIntlayer.md)

Where `getIntlayer` pulls in the merged dictionary holding every locale, the [build plugins](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/bundle_optimization.md) (`@intlayer/babel`, `@intlayer/swc`) rewrite this call into `getDictionaryAsync(loaderMap, key, locale)`, pointing it at the per-locale chunks in `.intlayer/dynamic_dictionaries/`. The bundle therefore only ever carries the locale actually requested.

- [build plugins](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/bundle_optimization.md)

Without those plugins, an unoptimised build, the call resolves through the synchronous dictionary registry instead: the same content, without the per-locale split.

**Key Features:**

- Same typed keys, selectors and returned content as `getIntlayer`
- Loads only the requested locale chunk in optimised builds
- Concurrent calls for the same chunk share a single load
- Safe to use in `async` metadata builders, loaders and server functions

## Function Signature

```typescript
getIntlayerAsync(
  key: DictionaryKeys,                        // Required
  localeOrSelector?: LocalesValues | DictionarySelector, // Optional
  plugins?: Plugins[]                         // Optional
): Promise<DeepTransformContent<...>>
```

## Parameters

- `key: DictionaryKeys`
  - **Description**: The key of the dictionary to read, as declared in your content files.
  - **Type**: `DictionaryKeys`, a union of every declared dictionary key.
  - **Required**: Yes

- `localeOrSelector: LocalesValues | DictionarySelector`
  - **Description**: The locale to interpret the content with, or a selector object for [dynamic dictionaries](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dynamic_dictionaries/index.md).
    - `'fr'`: a locale
    - `{ item: 2 }`: a [collection](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dynamic_dictionaries/collections.md) item (omit `item` to get every item as an array)
    - `{ variant: 'black-friday' }`: a named [variant](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dynamic_dictionaries/variants.md) (omit for the `default` one)
    - `{ variant: { id: 'prod_abc', userId: '123' } }`: a structured variant
    - Any selector can carry a locale: `{ item: 2, locale: 'fr' }`
  - **Type**: `LocalesValues | DictionarySelector`
  - **Required**: No (Optional). When omitted, it resolves like [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/packages/intlayer/getIntlayer.md#without-a-locale) (request locale, then stored locale, then `defaultLocale`). Being asynchronous, it can also await the request locale where it is only readable asynchronously: in Next.js Server Components, `generateMetadata` and route handlers, it reads the `headers()` and `cookies()` of the request, like `getLocale()` from `next-intlayer/server`. That read opts the route into dynamic rendering, so it only happens when `IntlayerProvider` has not already provided the locale.

- `plugins: Plugins[]`
  - **Description**: Custom node transformers replacing the base interpreter plugins. Advanced use only.
  - **Type**: `Plugins[]`
  - **Required**: No (Optional)

### Returns

- **Type**: `Promise<Content>`, a promise resolving to the interpreted content of the dictionary, typed from your declaration.

## Example Usage

### Basic Usage

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getIntlayerAsync } from "intlayer";

const { title } = await getIntlayerAsync("app", "fr"); // "Bonjour"
```

## `getIntlayer` vs `getIntlayerAsync`

|                    | [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/packages/intlayer/getIntlayer.md) | `getIntlayerAsync`                               |
| ------------------ | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------ |
| Returns            | The content                                                                                                        | A promise of the content                         |
| Dictionary loaded  | The merged dictionary (all locales)                                                                                | The chunk of the requested locale only           |
| Best suited for    | Rendering, synchronous code paths                                                                                  | Metadata, loaders, server functions              |
| Requires a plugin? | No                                                                                                                 | No, the per-locale split needs the build plugins |

Both accept the same arguments and return the same content: switching from one to the other only changes **when** and **how much** is loaded.

## Related Functions

- [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/packages/intlayer/getIntlayer.md)
- [`getDictionaryAsync`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/packages/intlayer/getDictionaryAsync.md)
- [`getLocale`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/packages/intlayer/getLocale.md)

## TypeScript

```typescript
function getIntlayerAsync<
  const T extends DictionaryKeys,
  const A extends LocalesValues | DictionarySelector = DeclaredLocales,
>(
  key: T,
  localeOrSelector?: A,
  plugins?: Plugins[]
): Promise<
  DeepTransformContent<
    DictionaryRegistryResult<T, A>,
    IInterpreterPluginState,
    ExtractSelectorLocale<A>
  >
>;
```
