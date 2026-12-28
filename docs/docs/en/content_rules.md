---
createdAt: 2026-12-19
updatedAt: 2026-12-27
priority: 8
title: "Content rules: where Intlayer reads and writes your translations"
description: "Configure where your content lives with content rules: .content files, next-intl, i18next, vue-i18n, react-intl or Lingui message files, extraction targets and AI fill destinations."
keywords:
  - Content rules
  - Configuration
  - Message files
  - next-intl
  - i18next
  - Lingui
  - Compiler
  - Fill
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - content-rules
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Read and write TypeScript and JavaScript message files. The `content` of a rule can change the `.content` extension, such as `.i18n.ts`. Add `exclude` to the rules, replacing `system.excludedPath`; the most precise rule decides what is left out. `code` names code outside the project or in a package, replacing `system.codeDir`. Add content rules, replacing `content.contentDir`, `compiler.output`, `dictionary.fill` and the sync plugins"
author: aymericzip
---

# Content rules

The `content` field of `intlayer.config.ts` tells Intlayer where your content lives. It replaces `content.contentDir`, `compiler.output`, `dictionary.fill` and the `syncJSON` / `syncPO` plugins of v9.

Each rule answers up to three questions:

- **`code`**: which components does it apply to, when the [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compiler.md) or `intlayer extract` pulls their strings out?
- **`content`**: where is the content of those components, or which files should be read?
- **`fill`**: where do the AI translations go?

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  content: [
    {
      code: "src/**/*.tsx",
      content: ({ componentName }) => `./${componentName}.content.ts`,
    },
    {
      code: "src/pages/**/*.tsx",
      format: "i18next",
      content: ({ locale, key }) => `/public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

<iframe title="Your i18n JSON files, checked and filled by AI" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Table of contents

<TOC/>

## You may not need any rule

Without `content`, Intlayer reads every `.content.*` file of the project (`.ts`, `.tsx`, `.js`, `.json`, `.jsonc`, `.json5`, `.md`, `.mdx`, `.yaml`…) and the compiler writes `./{{fileName}}.content.ts` next to each component (`.content.js` in a project without TypeScript).

`.content.*` files are read whatever rules you add, unless one of them [changes their extension](#change-the-extension) or [restricts where they are searched](#recipes). `node_modules`, build outputs (`dist`, `build`, `.next`…) and test files are left out by default.

## Add a design system

To use the components of a design system that lives outside the project, add a rule that names its code. The default behavior stays for the rest of the project.

```ts fileName="intlayer.config.ts"
content: [{ code: "../../packages/design-system/src/**" }],
```

The `.content` files next to the design system components are read too, and the compiler extracts their content next to them. An installed package works the same way: `{ code: "@my-org/design-system/dist/**" }`. The `.content` files compiled into `dist` or `node_modules` are not read, so no dictionary is declared twice.

## Change the extension

Name your content files `.i18n.ts` instead of `.content.ts` with a rule covering the whole project:

```ts fileName="intlayer.config.ts"
content: [
  {
    code: "**/*",
    content: ({ componentName }) => `./${componentName}.i18n.ts`,
  },
],
```

The rule replaces the default behavior: every `.i18n.*` file is read (`.i18n.ts`, `.i18n.json`, `.i18n.md`…), the compiler writes `.i18n.ts` files, and `.content.*` files are no longer read. Rename the existing ones when you add it.

With a narrower `code`, such as `src/shop/**`, the `.i18n.*` files of that folder are read in addition to the `.content.*` files of the project.

A rule whose path ends with `.json` or `.po` describes message files, whatever comes before the extension, except `.content.json`, which stays a content file: `./{{key}}.i18n.json` holds messages only. Write `./{{fileName}}.i18n.{{format}}` to leave the format open.

## Leave files out

`exclude` lists the paths a rule leaves out, for its code and its content. Without it, the default list applies.

```ts fileName="intlayer.config.ts"
content: [
  // The rest of the project
  { exclude: ["**/node_modules/**", "**/*.stories.*"] },
  // The design system keeps the default list
  { code: "../../packages/design-system/src/**" },
],
```

- Setting `exclude` replaces the default list for that rule.
- The rules without `code` set what the rest of the project leaves out.
- As in a `.gitignore`, a name (`generated`) applies at any depth, a path (`src/legacy/**`) from the project root.
- The folder a `code` or `content` glob starts from is read even inside an excluded one (`node_modules/@my-org/ui`). The exclusions apply below it.
- When several rules match a file, the most precise one applies and its `exclude` decides. A broader rule, or the rest of the project, never takes back a file it leaves out.
- To treat a folder apart, give it its own rule: with `{ code: "src/**", exclude: ["src/admin"] }`, adding `{ code: "src/admin/public/**" }` brings that folder back.
- `code` does not accept `!` patterns: list those paths in `exclude`.

## Accepted shapes

| You write                 | Intlayer reads          |
| ------------------------- | ----------------------- |
| nothing                   | the default behavior    |
| `{ format: 'next-intl' }` | one rule                |
| `[{ … }, { … }]`          | several rules           |
| `[]`                      | `.content.*` files only |

A project's `content` replaces the one of its [preset](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/configuration.md). To extend it, import the preset and spread its array.

## Rule fields

| Field       | Description                                                                                                                         | Default                          |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| `code`      | Glob (or list of globs) of the components whose extracted content follows this rule. It can be outside the project or in a package. | none: the rule is only read      |
| `content`   | Path or glob of the content.                                                                                                        | convention of `format`           |
| `fill`      | Where AI translations go. `false` disables fill, for the rule or for one locale.                                                    | `content`, or the same file      |
| `key`       | Dictionary key, such as `` ({ key }) => `shop-${key}` `` or `'common'`.                                                             | named after the component        |
| `format`    | Library the files are written for: `next-intl`, `react-intl`, `i18next`, `vue-i18n`, `lingui`, `icu`, `po`, `intlayer`.             | `intlayer`                       |
| `locale`    | Locale of a file whose path has no `{{locale}}`.                                                                                    | `defaultLocale`                  |
| `readOnly`  | Never rewrite these files. Translations then need a `fill` path.                                                                    | `false`                          |
| `priority`  | Merge order when several sources declare the same key.                                                                              | `0`                              |
| `name`      | Name of the source in logs and in Studio.                                                                                           | `content source 1`: its position |
| `splitKeys` | Whether each first-level key of a file is its own dictionary. `'key-prefix'` splits Lingui ids on their first segment.              | convention of `format`           |
| `exclude`   | Paths left out of the code and the content of the rule. Setting it replaces the default list.                                       | `node_modules`, builds, tests    |

## Paths and variables

A path is a function or a `{{variable}}` template. Both are equivalent. In TypeScript, prefer the function: the variables are typed.

<Tabs>
  <Tab label="Function (TypeScript)">

```ts
content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
```

  </Tab>
  <Tab label="Template (JSON, JavaScript)">

```json
"content": "/locales/{{locale}}/{{key}}.json"
```

  </Tab>
</Tabs>

Values for `src/pages/home/HeroBanner.tsx`:

| Variable             | Value            | In `key` |
| -------------------- | ---------------- | -------- |
| `componentName`      | `HeroBanner`     | yes      |
| `fileName`           | `heroBanner`     | yes      |
| `key`                | `hero-banner`    | yes      |
| `componentDirPath`   | `src/pages/home` | yes      |
| `componentFileName`  | `HeroBanner`     | yes      |
| `componentExtension` | `.tsx`           | yes      |
| `componentFormat`    | `ts`             | yes      |
| `locale`             | `fr`             | no       |
| `extension`          | `.content.ts`    | no       |
| `format`             | `ts`             | no       |

With `format: 'i18next'`, templates also accept `{{lng}}` and `{{ns}}`.

Where a path starts from:

| Path starts with | Rule with `code`       | Rule without `code` |
| ---------------- | ---------------------- | ------------------- |
| `./`, `../`      | the component's folder | the project root    |
| `/` or nothing   | the project root       | the project root    |

A path function of a message file must only interpolate its variables: Intlayer reads the key back from the file path.

## When rules overlap

The order of the rules does not matter: the most precise one applies. Intlayer compares, in this order, the number of literal segments, the number of literal characters, then the fewest `**` and wildcards.

| File                      | Rules                                                 | Applied                   |
| ------------------------- | ----------------------------------------------------- | ------------------------- |
| `src/pages/home/Hero.tsx` | `src/**/*.tsx`, `src/pages/home/**/*.tsx`             | `src/pages/home/**/*.tsx` |
| `src/components/Hero.tsx` | `src/components/**/*.tsx`, `src/components/Hero.tsx`  | `src/components/Hero.tsx` |
| `locales/fr/home.json`    | `…/{{locale}}/{{key}}.json`, `…/{{locale}}/home.json` | `…/{{locale}}/home.json`  |

When two rules are exactly as precise, the last one applies and Intlayer warns you. To see which rule applies to a file and why:

```bash
npx intlayer config explain src/pages/home/Hero.tsx
```

## Formats

`format` picks the message syntax, how files are split into dictionaries, and a default path:

| `format`                   | Syntax         | One dictionary is                                                          | Default `content`                      |
| -------------------------- | -------------- | -------------------------------------------------------------------------- | -------------------------------------- |
| none, `.content.*`         | intlayer       | one file                                                                   | `./{{fileName}}.content.ts`            |
| `next-intl` (and use-intl) | ICU            | a first-level key                                                          | `/messages/{{locale}}.json`            |
| `react-intl`               | ICU            | the first segment of the id                                                | `/src/i18n/{{locale}}.json`            |
| `i18next` (react-, next-)  | i18next        | one file (namespace)                                                       | `/src/locales/{{locale}}/{{key}}.json` |
| `vue-i18n` (and Nuxt)      | vue-i18n       | one file with `{{key}}`, else a first-level key                            | `/locales/{{locale}}/{{key}}.json`     |
| `lingui`                   | ICU or gettext | the whole catalog                                                          | `/src/locales/{{locale}}/{{key}}.po`   |
| `icu`, `po`                | ICU, gettext   | one file with `{{key}}`, else a first-level key (`icu`) or the file (`po`) | none: set `content`                    |

A format named after a library is a contract: the library reads the files Intlayer writes without Intlayer, a missing translation stays missing so the library fallback applies, and no Intlayer metadata is added.

Message files can also be written in TypeScript or JavaScript, as a default export or a single exported object:

```ts
content: {
  format: "next-intl",
  content: ({ locale }) => `/messages/${locale}.ts`,
},
```

Intlayer edits the messages written in the file and keeps the rest of its code: imports, types, `as const`, comments. The path must hold the locale, or the rule must set `locale`. Messages the file imports or computes are read, but changing them is an error: point the rule at the files that hold them, such as `/messages/${locale}/${key}.ts`, where each `index.ts` is left out.

Content the library cannot read is an error, never an approximate write. Intlayer names the dictionary, the field and an alternative. Verified against the libraries themselves:

| Content                               | ICU (next-intl, react-intl) | Lingui                   | vue-i18n | i18next |
| ------------------------------------- | --------------------------- | ------------------------ | -------- | ------- |
| text, `insert()`, `md()`              | yes                         | yes                      | yes      | yes     |
| `html()` with tags                    | yes (rich text)             | yes (raw, for `<Trans>`) | yes      | yes     |
| `html()` with attributes              | no                          | yes                      | yes      | yes     |
| `plural()` on `count`                 | yes                         | yes                      | yes      | yes     |
| `plural()` with a literal `#`         | yes                         | no                       | yes      | yes     |
| `plural()` on another variable        | yes                         | yes                      | yes      | no      |
| `enu()` with exact numbers            | yes                         | yes                      | yes      | no      |
| `enu()` with ranges (`<=3`), `cond()` | no                          | no                       | no       | no      |
| `gender()`, `select()`                | yes                         | yes                      | no       | yes     |
| `nest()` of a field                   | no                          | no                       | no       | yes     |
| text around a `plural()` (array)      | yes                         | yes                      | no       | no      |
| numbers, booleans                     | no                          | no                       | no       | yes     |

Extracted text is escaped for the target syntax (`{`, `}`, `'`, `<` in ICU, `{`, `}`, `@`, `|` in vue-i18n). i18next has no escape for `{{` and `$t(`: extraction stops on them and suggests an `intlayer-ignore-next-line` comment.

## Recipes

<Tabs>
  <Tab label="Existing library">

Keep the message files of your library as they are. The default path of the format applies:

```ts
content: { format: "next-intl" },
```

  </Tab>
  <Tab label="Custom path">

```ts
content: {
  format: "i18next",
  content: ({ locale, key }) => `/public/locales/${locale}/${key}.json`,
},
```

i18next `loadPath` is a URL: `/locales/…` is often the file `/public/locales/…`.

  </Tab>
  <Tab label="Progressive migration">

The existing files stay, new code moves to `.content` files:

```ts
content: [
  { format: "i18next" },
  {
    code: "src/features/**/*.tsx",
    content: ({ fileName }) => `./${fileName}.content.ts`,
  },
],
```

  </Tab>
  <Tab label="Extract into next-intl">

The compiler writes each component as a key of `messages/{{locale}}.json`:

```ts
content: { code: "src/**/*.tsx", format: "next-intl" },
```

  </Tab>
</Tabs>

More cases:

```ts
// One JSON per area, still one dictionary per component in the bundle
content: [
  {
    code: "src/components/**/*.tsx",
    content: ({ locale }) => `/locales/${locale}/common.json`,
  },
  {
    code: "src/pages/home/**/*.tsx",
    content: ({ locale }) => `/locales/${locale}/home.json`,
  },
],

// Lingui with extraction, split on the first segment of the ids
content: { code: "src/**/*.tsx", format: "lingui", splitKeys: "key-prefix" },

// One JSON per locale next to each component
content: {
  code: "src/**/*.tsx",
  content: ({ locale, componentName }) => `./${locale}/${componentName}.json`,
},

// Read-only source, translations written elsewhere
content: {
  content: ({ key }) => `/vendor/en/${key}.json`,
  readOnly: true,
  fill: ({ locale, key }) => `/locales/${locale}/${key}.json`,
},

// Restrict where .content files are searched (v9 `contentDir`)
content: [
  { content: "/src/**/*.content.*" },
  { content: "@my-company/design-system/**/*.content.*" },
],
```

## Where content is written

Every writer (compiler, `intlayer extract`, `intlayer fill`, `intlayer pull`, the visual editor and the VS Code extension) follows the same rules:

- an existing key is written back to the file that declares it;
- a new key extracted from a component goes to the `content` of its most precise rule;
- translations go to the `fill` of the `.content` file, then the `fill` of the rule, then `content` when it depends on `{{locale}}`, else to the same file.

Files keep their key order, flat or nested shape, indentation, `$schema` and comments. In a shared file, only the keys that changed are rewritten.

## Migrating from v9

Upgrade the packages and migrate the configuration, TypeScript, JavaScript or JSON, with one command:

```bash
npx intlayer@latest upgrade
```

If your packages are already on v10, `npx intlayer config migrate` migrates the configuration only. A configuration without `content` needs no rule: every `.content.*` file is read by default.

| v9                               | v10                                                    |
| -------------------------------- | ------------------------------------------------------ |
| `content.contentDir`             | a rule without `code`, with a glob                     |
| `content.fileExtensions`         | removed: every extension is read                       |
| `content.codeDir`                | a rule with `code`, such as `{ code: '../ui/src/**' }` |
| `content.excludedPath`           | `exclude` of the rules                                 |
| `content.watch`, `formatCommand` | `build.watch`, `build.formatCommand`                   |
| `compiler.output`                | `{ code: '**/*', content }`                            |
| `compiler.dictionaryKeyPrefix`   | `` key: ({ key }) => `prefix-${key}` ``                |
| `compiler.noMetadata`            | removed: message files hold no metadata                |
| `dictionary.fill`                | `fill` of a rule                                       |
| `syncJSON({ source, format })`   | `{ content, format }`                                  |
| `syncPO({ source })`             | `{ content }` with a `.po` path                        |
| `loadJSON`, `loadPO`             | `{ content, readOnly: true }`                          |
| `location` of a plugin           | `name`                                                 |

The sync plugins still work in v10, with a warning, and will be removed in a future release. See the [v10 release notes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/releases/v10.md).

## Frequently Asked Questions

<FAQ>

<Question title="Can the Intlayer compiler write extracted strings into next-intl or i18next JSON files?">

Yes. Add a content rule with a `code` glob and the library `format`, such as `content: { code: "src/**/*.tsx", format: "next-intl" }`. The compiler and `intlayer extract` then write the strings of those components into the message files of that library, which can still read them without Intlayer. Without a `code` glob, nothing is extracted into them.

</Question>

<Question title="How do I stop Intlayer from scanning stories or a legacy folder?">

List them in the `exclude` field of a rule. Setting `exclude` replaces the default list, so repeat the defaults you still need, such as `node_modules`, build folders and test files:

```ts
content: [
  { exclude: ["**/node_modules/**", "**/dist/**", "**/*.stories.*", "src/legacy/**"] },
],
```

</Question>

<Question title="Why are my .content.ts files ignored after I added a content rule?">

A rule that covers the whole project and names another extension, such as `./${componentName}.i18n.ts` with `code: "**/*"`, replaces the default behavior, so `.content.*` files are no longer read. Rename them, or narrow the `code` glob to one folder. Also check the `exclude` of your rules, and run `npx intlayer config explain <file>` to see which rule applies.

</Question>

</FAQ>

## Related

- [Configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/configuration.md)
- [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compiler.md)
- [Auto fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/autoFill.md)
- [Compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat)
