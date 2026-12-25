---
createdAt: 2025-03-17
updatedAt: 2026-12-25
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

![Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vs_code_extension_demo.webp?raw=true)

Extension link: [https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension)

## Features

![Extract content](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_extract_content.webp?raw=true)

- **Extract Content** – Extract content from your React / Vue / Svelte / Angular components, all at once or one text at a time with the `Extract · Ignore` hints at the end of each line

![Fill dictionaries](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_fill_active_dictionary.webp?raw=true)

- **Instant Navigation** – Quickly jump to the correct content file when clicking on a `useIntlayer` key.
- **Fill Dictionaries** – Fill dictionaries with content from your project.

![List commands](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_list_commands.webp?raw=true)

- **Easy access to Intlayer Commands** – Build, push, pull, fill, test content dictionaries with ease.

![Create content file](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_create_content_file.webp?raw=true)

- **Content Declaration Generator** – Create dictionary content files in various formats (`.ts`, `.esm`, `.cjs`, `.json`).

![Test dictionaties](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_test_missing_dictionary.webp?raw=true)

- **Test Dictionaries** – Test dictionaries for missing translations.

![Rebuild dictionary](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_rebuild_dictionary.webp?raw=true)

- **Keep your dictionaries up to date** – Keep your dictionaries up to date with the latest content from your project.

![Intlayer Tab (Activity Bar)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_search_dictionary.webp?raw=true)

- **Intlayer Tab (Activity Bar)** – See which dictionaries miss translations, fill them, and search your content by key or by text from a dedicated side tab.

## Usage

### Quick Navigation

1. Open a project using **react-intlayer**.
2. Locate a call to `useIntlayer()`, such as:

   ```tsx
   const content = useIntlayer("app");
   ```

3. **Command-click** (`⌘+Click` on macOS) or **Ctrl+Click** (on Windows/Linux) on the key (e.g., `"app"`).
4. VS Code will automatically open the corresponding dictionary file, e.g., `src/app.content.ts`.

### Intlayer Tab (Activity Bar)

Use the side tab to browse and manage dictionaries:

- Open the Intlayer icon in the Activity Bar. Its badge counts the dictionaries with missing translations.
- **Actions** starts with your Studio account: click it to log in, open Studio or log out. Below, it runs every Intlayer command: content (Fill, Review, Test, Build, Extract), Studio (Pull, Push), tools, and setup (AI provider, MCP server, agent skills, language server, lint rules, CI…).
- **Active File** lists the dictionaries used or declared by the open file, with the text of each field. Click a field to open its declaration. When the file holds hard-coded texts, extract them from there.
- **Missing Translations** lists the incomplete dictionaries and the locales they lack. A missing locale is a warning, or an error when it is one of your `requiredLocales`.
- **All Dictionaries** lists every dictionary with its state. Hover a row to preview its translations, and click it to open the content file. The content file open in the editor is selected.
- **Not Extracted** lists the components whose texts are still hard-coded. Unfold it to scan the project, then extract a component from its row.
- **Unused Content** lists the dictionaries your code never uses. Unfold it to scan the project.
- Use the magnifying glass of **All Dictionaries** (**Intlayer: Search Dictionaries**) to find a dictionary by key, or a field by the text your app displays.
- Use the wand of a row to fill its missing translations. Right-click a row to pull or push it.

### Accessing the commands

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

- **Run intlayer upgrade** – Runs the [`upgrade` command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/upgrade.md) of the new version in a terminal. It upgrades the packages, then migrates the configuration and content files.
- **Migration guide** – Opens the release notes of each major version to migrate through.

The command migrates files from the previous major version only. From an older version, such as v6, follow the migration guides in order. The extension also points to them when the upgrade does not complete.

### Loading Environment Variables

Intlayer recommand to store your AI API keys, as well as Intlayer client ID and secret in environment variables.

The extension can load environment variables from your workspace to run Intlayer commands with the correct context.

- **Load order (by priority)**: `.env.<env>.local` → `.env.<env>` → `.env.local` → `.env`
- **Non-destructive**: existing `process.env` values are not overridden.
- **Scope**: files are resolved from the configured base directory (defaults to the workspace root).

#### Selecting the active environment

- **Command Palette**: open the palette and run `Intlayer: Select Environment`, then choose the environment (e.g., `development`, `staging`, `production`). The extension will attempt to load the first available file in the priority list above and show a notification like “Loaded env from `.env.<env>.local`”.
- **Settings**: go to `Settings → Extensions → Intlayer`, and set:
  - **Environment**: the environment name used to resolve `.env.<env>*` files.
  - (Optional) **Env File**: an explicit path to a `.env` file. When provided, it takes precedence over the inferred list.

#### Monorepos and custom directories

If your `.env` files live outside the workspace root, set the **Base Directory** in `Settings → Extensions → Intlayer`. The loader will look for `.env` files relative to that directory.
