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
- **Build**: `build.codeDir`, `build.excludedPath`, `build.watch` and `build.formatCommand` (were under `content` in v9). Run `npx intlayer@latest upgrade` on a v9 project, or `npx intlayer config migrate` for the configuration only.
- **Import Mode**: Choose between **Static** (faster performance), **Dynamic** (lazy loading), or **Fetch** (live updates from a CMS).
- **Auto-Transformation**: Automatically convert Markdown or HTML strings into processed components.

### Editor & System

Settings for the visual workflow and internal plumbing.

## Retrieving configuration into your app

```ts
import { defaultLocale, getConfiguration, locales } from "intlayer";

console.log(locales); // ['en', 'fr', ...]
console.log(defaultLocale); // 'en'

// Other sections: internationalization, routing, editor, content, log
const { routing } = getConfiguration();

console.log(routing.mode); // 'prefix-no-default'
```

## References

- [Website](https://intlayer.org)
- [Doc](https://intlayer.org/doc)

### Concepts

- [Configuration](https://intlayer.org/doc/concept/configuration.md)
- [Content rules](https://intlayer.org/doc/concept/content-rules.md)
