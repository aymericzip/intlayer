---
name: intlayer-feature-flags
description: Declares typed feature flags in `intlayer.config.ts` and reads them with `useFlag` / `getFlag`, switched from Intlayer Studio without a rebuild. Use when the user asks to "add a feature flag", "toggle a feature", "add a kill switch", "pick a variant from Studio", or uses `flags`, `useFlag`, `useFlags`, `getFlag` or `.intlayer/flag/flags.json`.
metadata:
  author: Intlayer
  url: https://intlayer.org
  license: Apache-2.0
  category: productivity
  tags: [feature-flags, feature-toggles, kill-switch, live-sync, cms]
  documentation: https://intlayer.org/doc/concept/feature-flags
  support: contact@intlayer.org
---

# Intlayer Feature Flags

Typed flags declared in `intlayer.config.ts`, read with `useFlag`, switched from Studio without a rebuild. For Studio setup, Live Content and deployment, read the Feature flags and Live Sync docs.

## Declare

```ts fileName="intlayer.config.ts"
flags: {
  "new-checkout": { type: "boolean", default: false },
  "pricing-layout": {
    type: "string",
    values: ["grid", "list"], // required for a string flag; no free text
    default: "grid", // defaults to false, or the first of `values`
    description: "Layout of the pricing page", // shown in Studio
  },
},
```

Types are generated: `useFlag("pricing-layout")` is `"grid" | "list"`. Restart the dev server or run `npx intlayer build` after changing `flags`.

## Read in components

```tsx
import { useFlag } from "react-intlayer/flags";

const Checkout = () => {
  const value = useFlag("new-checkout");
  return value ? <NewCheckout /> : <LegacyCheckout />;
};
```

`useFlags()` returns every flag by key. Components re-render when a value changes.

## Read outside components

Server components, loaders, middleware, API routes, Astro pages, scripts:

```ts
import { getFlag, getFlags, subscribeFlags } from "intlayer/flags";

const layout = getFlag("pricing-layout");
const unsubscribe = subscribeFlags((flags) =>
  console.log(flags["pricing-layout"])
);
```

Every framework package re-exports `getFlag`, `getFlags` and `subscribeFlags`.

## Override locally

Edit `.intlayer/flag/flags.json`; remove a key to go back to its default. Studio values take priority while `intlayer live` runs.

```json fileName=".intlayer/flag/flags.json"
{ "pricing-layout": "list" }
```

## Documentation

- [Feature flags](https://intlayer.org/doc/concept/feature-flags.md)
- [Live Content](https://intlayer.org/doc/concept/live-sync.md)
