---
name: intlayer-config
description: Configures Intlayer project settings and environment variables. Use when the user asks to "setup intlayer.config", "configure locales", or "customize Intlayer settings".
metadata:
  author: Intlayer
  url: https://intlayer.org
  license: Apache-2.0
  mcp-server: "@intlayer/mcp"
  category: productivity
  tags: [i18n]
  documentation: https://intlayer.org/doc
  support: contact@intlayer.org
---

# Intlayer Configuration

Configure Intlayer project settings and environment variables. Check these files to identify which locales are declared for the application, which helps in defining the appropriate content.

Supported configuration files:

- `intlayer.config.{ts|js|cjs|mjs|json|json5|jsonc}`
- `.intlayerrc`

It acts as the central brain for your application's internationalization strategy. It is divided into several specialized sections that control everything from language support to AI-powered translations.

### Internationalization

This section defines your language footprint.

- **Locales**: Define which languages you support (e.g., English, French, Spanish).
- **Default Locale**: Set the fallback language if a user's preference isn't found.

### Routing & middleware

Controls how users navigate between different languages.

### AI & Automation

Intlayer integrates with major AI providers (OpenAI, Anthropic, Gemini, etc.) to automate your workflow.

### Content & Dictionaries

Manages how and where your translation files are handled.

- **Content rules**: `content` lists where content lives, as rules `{ code, content, fill, key, format }`. Without it, every `.content.*` file is read and the compiler writes `./{{fileName}}.content.ts`. `content: { format: 'next-intl' }` reads the message files of a library (also `react-intl`, `i18next`, `vue-i18n`, `lingui`). The most precise rule wins; `npx intlayer config explain <file>` shows which one applies. See [Content rules](https://intlayer.org/doc/concept/content-rules.md).
- **Code outside the project and exclusions**: `content: [{ code: '../../packages/design-system/src/**' }]` adds a design system (or `@my-org/ui/dist/**` for a package) and keeps the default behavior. `exclude` on a rule leaves paths out of its code and content and replaces the default list (`node_modules`, builds, tests); the rules without `code` set it for the rest of the project. When rules overlap, the most precise one decides and a broader rule never takes back what it leaves out: give a folder its own rule to treat it apart. `code` does not accept `!`.
- **Moved in v10**: `codeDir` and `excludedPath` are replaced by the `code` and `exclude` of the rules, `build.outputFormat` is `system.outputFormat`, `content.watch` and `content.formatCommand` are `build.watch` and `build.formatCommand`, `editor.liveSync` is `liveContent.enabled`. Run `npx intlayer@latest upgrade` on a v9 project, or `npx intlayer config migrate` for the configuration only.
- **Import Mode**: Choose between **Static** (faster performance), **Dynamic** (lazy loading), or **Fetch** (content served by Live Content).
- **Auto-Transformation**: Automatically convert Markdown or HTML strings into processed components.

### Studio, Live Content, flags, experiments and database

- **`studio`**: connection to Intlayer Studio (`url`, `dictionaryPriorityStrategy`); `auth` holds the credentials (`clientId`, `clientSecret`) and the `backendURL` that issued them.
- **`liveContent`**: updates the content of a running application, in production too, without rebuilding or redeploying.
- **`flags`** and **`experiments`**: feature flags read with `useFlag`, and the A/B tests that set them.
- **`database`**: turns `schemas` into Intlayer Database tables.

### Editor & System

Settings for the visual editor and internal plumbing. `system` also holds `outputFormat`.

## Retrieving configuration into your app

```ts
import { defaultLocale, locales } from "intlayer";
import { routing } from "@intlayer/config/built";

console.log(locales); // ['en', 'fr', ...]
console.log(defaultLocale); // 'en'
console.log(routing.mode); // 'prefix-no-default'
```

`intlayer` exports only the locales (`locales`, `defaultLocale`, `requiredLocales`). Read any other section from `@intlayer/config/built` (add `@intlayer/config` to the dependencies).

## References

- [Website](https://intlayer.org)
- [Doc](https://intlayer.org/doc)

### Concepts

- [Configuration](https://intlayer.org/doc/concept/configuration.md)
- [Content rules](https://intlayer.org/doc/concept/content-rules.md)
