---
createdAt: 2026-01-21
updatedAt: 2026-12-19
priority: 5
title: intlayer Vite Plugin Documentation | vite-intlayer
description: Complete guide to the intlayer() Vite plugin – dictionary preparation, aliases, dev watcher, locale-routing proxy, and compiler.
keywords:
  - intlayer
  - vite
  - plugin
  - proxy
  - compiler
  - internationalization
  - i18n
  - routing
slugs:
  - doc
  - packages
  - vite-intlayer
  - intlayer
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "The compiler no longer needs `compiler.output`"
  - version: 9.12.0
    date: 2026-12-11
    changes: "Added the `navigation` option"
  - version: 9.0.0
    date: 2026-06-25
    changes: "Proxy and compiler bundled into intlayer(); added proxy option, compatCallers, routing.enableProxy"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Init doc"
author: aymericzip
---

# intlayer Vite Plugin

The `intlayer` plugin is the single entry-point for integrating Intlayer into a Vite application. Register it once and everything works out of the box: dictionary compilation, module aliases, dev-server watching, locale-routing middleware, and production build optimisations.

## Usage

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [intlayer()],
});
```

## Options

```ts
import type { IntlayerPluginOptions } from "vite-intlayer";
```

`IntlayerPluginOptions` extends `GetConfigurationOptions` (see `@intlayer/config`) with the following additional fields:

| Option          | Type                            | Default     | Description                                                                                                                                                                                                                                                                                               |
| --------------- | ------------------------------- | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `compatCallers` | `CompatCallerConfig[]`          | `[]`        | Extra caller patterns for compat-adapter packages (e.g. `@intlayer/react-i18next`). Passed to the field-usage analyser at build time.                                                                                                                                                                     |
| `proxy`         | `{ ignore?: (req) => boolean }` | `undefined` | Options forwarded to the bundled locale-routing proxy. Use `ignore` to exclude specific paths (e.g. API routes) from locale routing.                                                                                                                                                                      |
| `navigation`    | `NavigationAlias[]`             | `undefined` | Localizes your router's links and navigation functions without changing imports. Presets: `tanstackRouterNavigation()`, `reactRouterNavigation()`, `vueRouterNavigation()`, `solidRouterNavigation()`, `svelteKitNavigation()`, `preactIsoNavigation()`, `nextNavigation()` (`vite-intlayer/navigation`). |

All other options (`override`, `configFile`, …) are forwarded directly to `getConfiguration()`.

### Examples

#### Ignore API routes from locale routing

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
  ],
});
```

#### With a custom config file path

```ts
export default defineConfig({
  plugins: [
    intlayer({
      configFile: "./config/intlayer.config.ts",
    }),
  ],
});
```

#### With compat-adapter callers

```ts
import { intlayer } from "vite-intlayer";
import { reactI18nextCallerConfig } from "@intlayer/react-i18next/plugin";

export default defineConfig({
  plugins: [
    intlayer({
      compatCallers: [reactI18nextCallerConfig],
    }),
  ],
});
```

## What the plugin does

### 1. Dictionary preparation

Before the build starts (and once per hour in dev), `intlayer` calls `prepareIntlayer` to compile all `.content.ts` files into optimised JSON dictionaries stored in `.intlayer/`.

### 2. Module aliases

The plugin adds Vite resolve aliases so that `import { myDict } from 'intlayer/dictionaries/my-dict'` resolves to the compiled JSON file on disk. SSR builds use `ssr.noExternal` to ensure all `@intlayer/*` packages are bundled with aliases applied.

### 3. Dev-server watcher

In development mode a `chokidar` watcher is started. When a `.content.ts` file changes the dictionaries are recompiled and Vite's HMR propagates the update to the browser.

### 4. Bundled locale-routing proxy (v9+)

Since Intlayer v9 the `intlayerProxy` middleware is registered automatically inside `intlayer()`. It handles:

- Locale detection from URL prefix, cookies, and `Accept-Language` header.
- 301 redirects when the detected locale does not match the current URL.
- Internal URL rewrites so the framework sees the correct `[locale]` route parameter.

The proxy is controlled by `routing.enableProxy` (default `true`) in your Intlayer config. To disable it completely:

```ts fileName="intlayer.config.ts"
import { defineConfig } from "intlayer";

export default defineConfig({
  routing: { enableProxy: false },
});
```

To customise proxy behaviour without a separate `intlayerProxy()` call, pass `proxy` options to the main plugin:

```ts
intlayer({ proxy: { ignore: (req) => req.url?.startsWith("/api") } });
```

See the [intlayerProxy documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/packages/vite-intlayer/intlayerProxy.md) for the full routing behaviour reference.

- [intlayerProxy documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/packages/vite-intlayer/intlayerProxy.md)

### 5. Bundled compiler (v9+)

When `compiler.enabled` is `true` in your Intlayer config, `intlayer()` registers `intlayerCompiler` automatically. The compiler extracts inline content declarations written directly inside component files and writes them where the [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md) say, `./{{fileName}}.content.ts` by default. See [intlayerCompiler documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/packages/vite-intlayer/intlayerCompiler.md).

- [intlayerCompiler documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/packages/vite-intlayer/intlayerCompiler.md)

### 6. Build optimisations

During a production build the plugin adds:

- **intlayerOptimize** – Babel transform that rewrites `useIntlayer('key')` → `useDictionary(hash)` and injects direct JSON imports.
- **intlayerPrune** – removes unused content fields from dictionary JSON.
- **intlayerMinify** – compacts dictionary JSON and optionally mangles field names.

These are inactive in development mode.

## Deprecated aliases

| Deprecated export | Replacement |
| ----------------- | ----------- |
| `intlayerPlugin`  | `intlayer`  |
| `intLayerPlugin`  | `intlayer`  |
