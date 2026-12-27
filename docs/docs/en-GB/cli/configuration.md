---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer configuration: Get and Push Config"
description: "Use the Intlayer CLI to print your resolved configuration and push it to Intlayer Studio, so the dashboard and your project stay in sync."
keywords:
  - Configuration
  - Config
  - CLI
  - Intlayer
  - Studio
slugs:
  - doc
  - concept
  - cli
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "Document `system.dir`, which replaces the `system` folders. Convert `codeDir` and `excludedPath` to the `code` and `exclude` of the content rules in `configuration migrate`. Convert `content`, `compiler`, `dictionary.fill` and the sync plugins to content rules in `configuration migrate`, and add `configuration explain`. Add the `configuration migrate` command"
author: aymericzip
---

# Manage Configuration

## Get Configuration

The `configuration get` command prints your resolved Intlayer configuration, including the locale settings. Use it to verify your setup.

```bash packageManager="npm"
npx intlayer configuration get
```

```bash packageManager="yarn"
yarn intlayer configuration get
```

```bash packageManager="pnpm"
pnpm intlayer configuration get
```

```bash packageManager="bun"
bun x intlayer configuration get
```

## Aliases:

- `npx intlayer config get`
- `npx intlayer conf get`

## Arguments:

- **`--env`**: Specify the environment (e.g., `development`, `production`).
- **`--env-file`**: Provide a custom environment file to load variables from.
- **`--base-dir`**: Specify the base directory for the project.
- **`--verbose`**: Enable verbose logging for debugging. (true by default with the CLI)
- **`--no-cache`**: Disable the cache.
- **`--ci`**: Run the command in every Intlayer project of the monorepo (or only the current one when run from a project directory). Per-project credentials can be injected via `INTLAYER_PROJECT_CREDENTIALS`, a JSON map of project path to `{ "clientId", "clientSecret" }`.

## Push Configuration

The `configuration push` command uploads your configuration to Intlayer Studio and the editor, along with your feature flags and database tables, if any. It is required to use remote dictionaries in the Intlayer Visual Editor.

```bash packageManager="npm"
npx intlayer configuration push
```

```bash packageManager="yarn"
yarn intlayer configuration push
```

```bash packageManager="pnpm"
pnpm intlayer configuration push
```

```bash packageManager="bun"
bun x intlayer configuration push
```

## Aliases:

- `npx intlayer config push`
- `npx intlayer conf push`

## Arguments:

- **`--env`**: Specify the environment (e.g., `development`, `production`). With `--env staging`, the configuration is saved on the `staging` [environment](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/studio/projects.md#use-environments) only. By default, the project itself is updated.
- **`--env-file`**: Provide a custom environment file to load variables from.
- **`--base-dir`**: Specify the base directory for the project.
- **`--verbose`**: Enable verbose logging for debugging. (true by default with the CLI)
- **`--no-cache`**: Disable the cache.
- **`--ci`**: Run the command in every Intlayer project of the monorepo (or only the current one when run from a project directory). Per-project credentials can be injected via `INTLAYER_PROJECT_CREDENTIALS`, a JSON map of project path to `{ "clientId", "clientSecret" }`.
- **`--dry-run`**: Report the database table changes without applying them. The configuration and feature flags are not pushed.
- **`--force`**: Apply incompatible database table changes. Records that fail the new schema are marked invalid.

Once pushed, your project is connected to Intlayer Studio, so your teams can manage its dictionaries.

## Migrate Configuration

The `configuration migrate` command moves the v9 keys of your configuration file to their v10 place. It edits the file in place and keeps each value as written, `process.env` references and comments included. It reads TypeScript, JavaScript and JSON files (`.json`, `.jsonc`, `.json5`, `.intlayerrc`), and migrates those of the workspaces below the project too.

From v9, run `npx intlayer@latest upgrade` instead: it upgrades the packages, then runs this migration.

- The migration renames `cms` to `studio` and `liveSync` to `liveContent`. If both sections exist, it leaves them in place for you to merge.
- `build.outputFormat` moves to `system`. `codeDir` and `excludedPath`, in `content`, `build` or `system`, become the `code` and `exclude` of the content rules: only the code directories outside the project become rules, the others are dropped since the project is always read.
- The `system` folders (`dictionariesDir`, `mainDir`, `cacheDir`…) become `system.dir` when they share a parent, and are dropped when left at their default.
- `editor` keys move to `auth`, `studio` and `liveContent`.
- `content.contentDir`, `compiler.output`, `compiler.dictionaryKeyPrefix` and `dictionary.fill` become [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md). `watch` and `formatCommand` move to `build`.
- `syncJSON`, `syncPO`, `loadJSON` and `loadPO` plugins become content rules, their imports are removed and the packages to uninstall are listed. `format: 'icu'` becomes `next-intl`, `react-intl` or `lingui` when only one of them is installed.
- What cannot be converted, such as a `contentDir` computed at runtime, is left in place and reported with the reason.

A configuration without `content` gets none: every `.content.*` file is read by default. Running the command again changes nothing.

```bash packageManager="npm"
npx intlayer configuration migrate
```

```bash packageManager="yarn"
yarn intlayer configuration migrate
```

```bash packageManager="pnpm"
pnpm intlayer configuration migrate
```

```bash packageManager="bun"
bun x intlayer configuration migrate
```

## Aliases:

- `npx intlayer config migrate`
- `npx intlayer conf migrate`

## Arguments:

- **`--file`**: Configuration file to migrate, relative to the base directory, such as a preset (default: the configuration file of the project and of its workspaces).
- **`--dry-run`**: List the changes without writing the file.
- **`--base-dir`**: Specify the base directory for the project.

## Explain a File

The `configuration explain` command shows which [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md) applies to a component or a content file, the rules set aside and why, and where its content goes. Rules are chosen by precision, not by order: use it when two rules overlap.

```bash packageManager="npm"
npx intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="yarn"
yarn intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="pnpm"
pnpm intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="bun"
bun x intlayer configuration explain src/pages/home/Hero.tsx
```

```text
src/pages/home/Hero.tsx (component)
Rules:
  ✓ content[1]: src/pages/home/**/*.tsx
  - content[0]: src/**/*.tsx (less precise)
  - fallback rule: **/* (the fallback rule applies last)
Dictionary key: hero
Content written to:
  locales/en/home.json (en)
  locales/fr/home.json (fr)
```

For a message file, it prints its rule, its message syntax and whether each first-level key is a dictionary.

## Arguments:

- **`<file>`**: Component or content file, relative to the base directory.
- **`--base-dir`**: Specify the base directory for the project.
