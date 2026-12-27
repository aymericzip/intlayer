---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 8
title: "Auto Fill: Translate Missing Content Automatically"
description: "Use Intlayer auto fill to generate missing translations from your source locale and write them to the right content files."
keywords:
  - Auto Fill
  - Content Automation
  - Dynamic Content
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - auto-fill
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Replace `dictionary.fill` with the `fill` of content rules. Message files (next-intl, i18next…) are filled too"
  - version: 7.0.0
    date: 2025-10-23
    changes: "Rename `autoFill` to `fill` and update behaviour"
  - version: 6.0.0
    date: 2025-09-20
    changes: "Add global configuration. Add `{{fileName}}` variable"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Initialise history"
author: aymericzip
---

# Fill Content Declaration File Translations

Autofill your content declaration files in your CI to speed up development.

![The npx intlayer fill command translating a title into English, French and Spanish](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

## Understanding the behaviour

The `fill` command has two modes, set with `--mode`:

- **Complete** (default): fills only the missing content of each locale, in the current file or the one you specify. Existing translations are skipped.
- **Review**: fills **all** the content of each locale, in the current file or the one you specify.

The `fill` command processes your local content declaration files, not the remote content of Studio, which manages its own translations.
Message files read through [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md) (next-intl, i18next, vue-i18n, react-intl, Lingui…) are filled too, in their own format.

Files generated next to a content declaration carry `filled` in their dictionary metadata. Intlayer does not translate such a file again.

Intlayer reads the autofill instruction in this order:

- From your `.content.{ts|js|json}` → `fill` instruction
- From your configuration file `intlayer.config.ts` → `fill` of the content rule of the file
- Will be set to `true` by default otherwise

For a per-locale content declaration file, each other locale is written next to it: `example.en.content.ts` gets `example.fr.content.json`, `example.es.content.json`…

## Default Behavior

`fill` is `true` by default: `intlayer fill` writes the translations into the content file itself, unless its content rule sends them elsewhere. You can change this:

### Global Configuration Options

1. **`fill: true` (default)** - Automatically fill all locales and edit the current file
2. **`fill: false`** - Disable auto-fill for this content file
3. **`fill: "./relative/path/to/file"`** - Write to this file, resolved from the current file, which stays untouched
4. **`fill: "/absolute/path/to/file"`** - Write to this file, resolved from the project root (`baseDir` in `intlayer.config.ts`)
5. **`fill: "C:\\absolute\\path\\to\\file"`** - Write to this absolute path of your operating system, inside the project
6. **`fill: { [key in Locales]?: string }`** - Create/update the specified file for each locale

### v7 Behaviour Changes

In v7, `autoFill` was renamed to `fill` and its behaviour changed:

- **`fill: true`** - Rewrites the current file with filled content for all locales
- **`fill: "path/to/file"`** - Fills the specified file without modifying the current file
- **`fill: false`** - Disables auto-fill completely

With a path, content declaration files form a _master-slave_ relationship: the main (master) file is the source of truth. After you update it, run `intlayer fill` to apply the changes to the derived (filled) files.

### Per-Locale Customisation

You can also customise the behaviour for each locale by using an object:

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.POLISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH], // Recommended: avoids "Property 'pl' is missing" type errors on t()
  },
  content: {
    content: "**/*.content.*",
    fill: {
      en: true, // Fill and edit the current file for English
      fr: "./translations/fr.json", // Create separate file for French
      pl: false, // Disable fill for Polish
    },
  },
};

export default config;
```

```ts fileName="src/components/example/example.content.ts"
import { Locales, type Dictionary } from "intlayer";

const exampleContent = {
  key: "example",
  locale: Locales.ENGLISH,
  fill: "./example.content.json",
  content: {
    contentExample: "This is an example of content",
  },
} satisfies Dictionary;

export default exampleContent;
```

The file above is a [per-locale content declaration file](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/per_locale_file.md) using the `fill` instruction.

- [per-locale content declaration file](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/per_locale_file.md)

Run:

```bash packageManager="npm"
npx intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="yarn"
yarn intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="pnpm"
pnpm intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="bun"
bun x intlayer fill --file 'src/components/example/example.content.ts'
```

Intlayer will automatically generate the derived declaration file at `src/components/example/example.content.json`, filling in all locales not already declared in the main file.

```json5 fileName="src/components/example/example.content.json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "example",
  "content": {
    "contentExample": {
      "$t": {
        "fr": "Ceci est un exemple de contenu",
        "es": "Este es un ejemplo de contenido",
      },
    },
  },
  "filled": true,
}
```

Afterwards, both declaration files will be merged into a single dictionary, accessible using the standard `useIntlayer("example")` hook (react) / composable (vue).

## Global Configuration

Set where translations go with the `fill` field of the [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md) in `intlayer.config.ts`. `fill: true` is the default, `fill: false` disables fill.

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH, Locales.FRENCH],
  },
  content: [
    {
      // Every .content file: translations written to another file
      content: "**/*.content.*",
      fill: ({ fileName }) => `./${fileName}Filled.content.ts`,
    },
    {
      // Message files of a library: one file per locale
      format: "i18next",
      content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
    },
    {
      // A read-only source, its translations in another folder
      content: ({ key }) => `/vendor/en/${key}.json`,
      readOnly: true,
      fill: {
        fr: ({ key }) => `/locales/fr/${key}.json`,
        es: false, // No Spanish
      },
    },
  ],
};

export default config;
```

Translations go, in this order, to the `fill` of the content file, the `fill` of its rule, the `content` of the rule when it depends on `{{locale}}`, else to the same file.

## Autofilled File Format

The recommended format for autofilled declaration files is **JSON**, which helps to avoid formatting constraints. However, Intlayer also supports `.ts`, `.js`, `.mjs`, `.cjs`, and other formats.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: "./example.filled.content.ts",
  content: {
    // Your content
  },
};
```

This will generate the file at:

```
src/components/example/example.filled.content.ts
```

> The generation of `.js`, `.ts`, and similar files works as follows:
>
> - If the file already exists, Intlayer will parse it using the AST (Abstract Syntax Tree) to locate each field and insert any missing translations.
> - If the file does not exist, Intlayer will generate it using the default content declaration file template.

## Absolute Paths

The `fill` field also supports absolute paths, resolved from the project root (`baseDir`).

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: "/messages/example.content.json",
  content: {
    // Your content
  },
};
```

This will generate the file at:

```
/messages/example.content.json
```

## Autogenerate Per-Locale Content Declaration Files

The `fill` field also supports the generation of **per-locale** content declaration files.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: {
    fr: "./example.fr.content.json",
    es: "./example.es.content.json",
  },
  content: {
    // Your content
  },
};
```

This will generate two separate files:

- `src/components/example/example.fr.content.json`
- `src/components/example/example.es.content.json`

> If the object does not list every locale, Intlayer skips the others.

## Filter Specific Locale Autofill

Using an object for the `fill` field allows you to apply filters and generate only specific locale files.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: {
    fr: "./example.fr.content.json",
  },
  content: {
    // Your content
  },
};
```

This will only generate the French translation file.

## Path Variables

You can use variables inside the `fill` path to dynamically resolve the target paths for the generated files.

**Available variables:**

- `{{locale}}` – Locale code (e.g. `fr`, `es`)
- `{{fileName}}` – File name (e.g. `index`)
- `{{key}}` – Dictionary key (e.g. `example`)

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  fill: "/messages/{{locale}}/{{key}}.content.json",
  content: {
    // Your content
  },
};
```

This will generate:

- `/messages/fr/example.content.json`
- `/messages/es/example.content.json`

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  fill: "./{{fileName}}.{{locale}}.content.json",
  content: {
    // Your content
  },
};
```

This will generate:

- `./index.fr.content.json`
- `./index.es.content.json`

## Frequently Asked Questions

<FAQ>

<Question title="Can Intlayer auto translate next-intl or i18next JSON files with AI?">

Yes. Declare the files with a [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md), then run `npx intlayer fill`. The command writes the missing translations in the format of the library and keeps existing ones.

```ts fileName="intlayer.config.ts"
content: {
  format: "i18next",
  content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
},
```

</Question>

<Question title="Does intlayer fill overwrite my existing translations?">

Not by default. The `complete` mode only fills what is missing in each locale and skips existing translations. Pass `--mode review` when you want the AI to go through all the content of each locale again. To protect one file entirely, set `fill: false` in its content declaration, or set it on the content rule that covers the file.

</Question>

<Question title="Why does intlayer fill skip one of my content files?">

Check three things. The file, or its content rule, may set `fill: false`. A file generated by a previous run carries `filled: true` in its metadata, and Intlayer does not translate it again, so edit the source file instead. Finally, the command reads local declaration files only: content managed in Studio has its own translation workflow.

</Question>

</FAQ>
