---
createdAt: 2025-03-17
updatedAt: 2026-12-31
priority: 6
title: Official VS Code Extension
description: Learn how to use the Intlayer extension in VS Code to enhance your development workflow. Quickly navigate between localized content and manage your dictionaries efficiently.
keywords:
  - VS Code Extension
  - Intlayer
  - Localization
  - Development Tools
  - React
  - Next.js
  - JavaScript
  - TypeScript
slugs:
  - doc
  - vs-code-extension
history:
  - version: 10.0.0
    date: 2026-12-31
    changes: "Add the Recently Edited section to the Intlayer tab"
  - version: 10.0.0
    date: 2026-12-25
    changes: "Add the compatible i18n libraries and the rename command"
  - version: 10.0.0
    date: 2026-12-25
    changes: "Show missing translations in the Intlayer tab, and search by text"
  - version: 10.0.0
    date: 2026-12-23
    changes: "Warn when the installed Intlayer version is not compatible with the extension"
  - version: 7.3.0
    date: 2025-11-25
    changes: "Add extract content command"
  - version: 6.1.5
    date: 2025-09-30
    changes: "Add demo gif"
  - version: 6.1.0
    date: 2025-09-24
    changes: "Added environment selection section"
  - version: 6.0.0
    date: 2025-09-22
    changes: "Intlayer Tab / Fill & Test commands"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Init history"
author: aymericzip
---

# Official VS Code Extension

## Overview

[**Intlayer**](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension) is the official Visual Studio Code extension for **Intlayer**, designed to improve the developer experience when working with localized content in your projects.

- [Extension link](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension)

![Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vs_code_extension_demo.webp?raw=true)

## Features

### Extract Content

Extract content from your React / Vue / Svelte / Angular components, all at once or one text at a time with the `Extract · Ignore` hints at the end of each line.

![Extract content](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_extract_content.webp?raw=true)

### Fill Dictionaries

Translate the missing locales of a content file with AI.

![Fill dictionaries](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_fill_active_dictionary.webp?raw=true)

### Instant Navigation

Hover a key to read its translations, and click it to jump to its content file.

![Navigate between a component and its content file](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_navigation.webp?raw=true)

### Rename Keys

Press `F2` on a dictionary key to rename it in its content files and in every component using it.

![Rename a dictionary key](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_rename_key.webp?raw=true)

### Content Declaration Generator

Create dictionary content files in various formats (TypeScript, ESM, CommonJS, JSON, JSONC, JSON5, Markdown, YAML).

![Create content file](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_create_content_file.webp?raw=true)

### Test Dictionaries

Test dictionaries for missing translations.

![Test dictionaries](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_test_missing_dictionary.webp?raw=true)

### Keep your dictionaries up to date

Keep your dictionaries up to date with the latest content from your project.

![Rebuild dictionary](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_rebuild_dictionary.webp?raw=true)

### Project Scan

List the components whose texts are still hard-coded, and the dictionaries your code never uses.

![Components not extracted and unused content](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_not_extracted.webp?raw=true)

## Compatible i18n libraries

You do not have to rewrite your code to use the extension. Intlayer has an adapter for each library below: your imports and translation calls stay the same, and Intlayer serves the content.

![Hover and go to definition on a react-i18next key](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_compat.webp?raw=true)

On these calls, you get inline texts, hover previews, go to definition, the **Active File** list and the detection of unused content.

| Library                                                                                                     | Adapter                   | Calls the extension understands                                                                       |
| ----------------------------------------------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------- |
| [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/i18next.md)                  | `@intlayer/i18next`       | `i18next.t('key')`, `i18next.getFixedT(lng, 'ns')`                                                    |
| [react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/react-i18next.md)      | `@intlayer/react-i18next` | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/next-i18next.md)        | `@intlayer/next-i18next`  | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/next-intl.md)              | `@intlayer/next-intl`     | `useTranslations('ns')`, `await getTranslations('ns')`, `t('key')`                                    |
| [use-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/next-intl.md)               | `@intlayer/use-intl`      | `useTranslations('ns')`, `createTranslator({ namespace })`, `t('key')`                                |
| [react-intl (FormatJS)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/react-intl.md) | `@intlayer/react-intl`    | `intl.formatMessage({ id })`, `<FormattedMessage id="key" />`                                         |
| [vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/vue-i18n.md)                | `@intlayer/vue-i18n`      | `useI18n()`, `t('key')`, `$t('key')`, also in templates                                               |
| [@nuxtjs/i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/nuxtjs-i18n.md)         | `@intlayer/nuxtjs-i18n`   | `useI18n()`, `t('key')`                                                                               |
| [svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/svelte-i18n.md)          | `@intlayer/svelte-i18n`   | `$_('key')`, `$t('key')`, `$_({ id: 'key' })`                                                         |
| [ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/ngx-translate.md)      | `@intlayer/ngx-translate` | `translate.instant('key')`, `translate.get('key')`, `{{ 'key' \| translate }}`, `[translate]="'key'"` |
| [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/lingui.md)                    | `@intlayer/lingui`        | `useLingui()`, `` t`…` ``, `i18n._('id')`, `<Trans id="key" />`                                       |

When you open a project that uses one of these libraries without Intlayer, the extension offers to set up the adapter. Choose **Set up Intlayer** to run `intlayer init`.

## Usage

### Quick Navigation

1. Open a project using Intlayer or a [compatible i18n library](#compatible-i18n-libraries).
2. Locate a call to `useIntlayer()`, such as:

   ```tsx
   const content = useIntlayer("app");
   ```

3. **Command-click** (`⌘+Click` on macOS) or **Ctrl+Click** (on Windows/Linux) on the key (e.g., `"app"`).
4. VS Code will automatically open the corresponding dictionary file, e.g., `src/app.content.ts`.

### Intlayer Tab (Activity Bar)

See which dictionaries miss translations, fill them, and search your content by key or by text from a dedicated side tab.

![Intlayer Tab (Activity Bar)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_search_dictionary.webp?raw=true)

Use the side tab to browse and manage dictionaries:

- Open the Intlayer icon in the Activity Bar.
- **Projects** lists the Intlayer projects of a monorepo. It shows while the open file belongs to no project, for example at the root. Click a project to open its configuration: the other sections then follow it.
- **Actions** starts with your Studio account: click it to log in, open Studio or log out. Below, it runs every Intlayer command: content (Fill, Review, Test, Build, Extract), Studio (Pull, Push), tools, and setup (AI provider, MCP server, agent skills, language server, lint rules, CI…).
- **Active File** lists the dictionaries used or declared by the open file, with the text of each field. Click a field to open its declaration. When the file holds hard-coded texts, extract them from there.
- **Recently Edited** lists the 20 dictionaries whose content files changed last, with the time of the change. Changes made outside of VS Code count too.
- **Missing Translations** lists the incomplete dictionaries and the locales they lack. A missing locale is a warning, or an error when it is one of your `requiredLocales`.
- **All Dictionaries** lists every dictionary with its state. Hover a row to preview its translations, and click it to open the content file. The content file open in the editor is selected.
- **Not Extracted** lists the components whose texts are still hard-coded. Unfold it to scan the project, then extract a component from its row.
- **Unused Content** lists the dictionaries your code never uses. Unfold it to scan the project.
- In a monorepo, the sections list only the content files covered by the `content` rules of the project of the open file. At the root, they list every project.
- Use the magnifying glass of **All Dictionaries** (**Intlayer: Search Dictionaries**) to find a dictionary by key, or a field by the text your app displays.
- Use the wand of a row to fill its missing translations. Right-click a row to pull or push it.

### Accessing the commands

Build, push, pull, fill, test content dictionaries with ease.

![List commands](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_list_commands.webp?raw=true)

You can access the commands from the **Command Palette**.

```sh
Cmd + Shift + P (macOS) / Ctrl + Shift + P (Windows/Linux)
```

- **Build Dictionaries**
- **Push Dictionaries**
- **Pull Dictionaries**
- **Fill Dictionaries**
- **Test Dictionaries**
- **Create Dictionary File**

### Version compatibility

The extension follows the major version of Intlayer. When your project uses an older major version (for example Intlayer v9 with the v10 extension), the content file format, the configuration and the language server differ, so the extension shows a warning with two actions:

- **Run intlayer upgrade**: Runs the [`upgrade` command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/upgrade.md) of the new version in a terminal. It upgrades the packages, then migrates the configuration and content files.
- **Migration guide**: Opens the release notes of each major version to migrate through.

The command migrates files from the previous major version only. From an older version, such as v6, follow the migration guides in order. The extension also points to them when the upgrade does not complete.

### Loading Environment Variables

Store your AI API keys and your Intlayer client ID and secret in environment variables.

When `intlayer.config` reads `process.env`, the extension loads the first env file found in your project to run the Intlayer commands.

- **Load order (by priority)**: `.env.<env>.local` → `.env.<env>` → `.env.local` → `.env`
- **Non-destructive**: existing `process.env` values are not overridden.
- **Scope**: files are read from the directory of the Intlayer project. In a monorepo, each project uses its own files.

#### Selecting the active environment

Open the Command Palette and run `Intlayer: Select Environment`, then choose the environment (e.g., `development`, `staging`, `production`). The default is `development`.

## Frequently Asked Questions

<FAQ>

<Question title="How do I find missing translations in VS Code?">

Open the Intlayer icon in the Activity Bar. **Missing Translations** lists each incomplete dictionary with the locales it lacks. Locales listed in `requiredLocales` show as errors, the others as warnings. The wand on a row fills the gaps with AI.

</Question>

<Question title="How do I extract hardcoded strings into translation files in VS Code?">

Open a React, Vue, Svelte or Angular component and use the `Extract · Ignore` hint at the end of a line to handle one text, or run the extract action to move all of them into a content file at once. To find the components still to do, unfold **Not Extracted** in the Intlayer tab.

</Question>

<Question title="Do I need to install the Intlayer LSP separately from the VS Code extension?">

No. The [language server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/lsp.md) is bundled with the extension and starts on its own, so go to definition, hover previews and key completion work without extra configuration. Install `@intlayer/lsp` yourself only for other editors or agents, such as Neovim, Helix or Claude Code.

</Question>

</FAQ>
