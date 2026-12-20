---
createdAt: 2024-08-11
updatedAt: 2026-12-19
priority: 5
title: "intlayer extract: Extract Strings from Components"
description: Learn how to extract strings from your components into a .content file adjacent to the component.
keywords:
  - Extract
  - Components
  - Migration
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - extract
author: aymericzip
---

# Extract strings

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

This command analyses your code files to extract strings from components into a .content file adjacent to the component. It supports interactive file selection or targeting specific files.

## Aliases:

- `npx intlayer ext`

## Arguments:

**File selection options:**

/// **`-f, --file [files...]`**: List of specific files to extract. If not provided, the CLI will scan for matching files (`**/*.{tsx,jsx,vue,svelte,ts,js}`) and prompt you to select which to extract.

> Example: `npx intlayer extract -f src/components/MyComponent.tsx`

- **`--code-only`**: Only extract the component code (do not write content declarations).

  > Example: `npx intlayer extract --code-only`

- **`--declaration-only`**: Only generate content declarations (do not rewrite the component).

  > Example: `npx intlayer extract --declaration-only`

- **`--check`**: Write nothing, and exit with code 1 when a text is missing from its dictionary, or left in a component with `compiler.saveComponents`. Meant for CI.

  > Example: `npx intlayer extract --check`

**Configuration options:**

- **`--base-dir`**: Specify the base directory for the project.
- **`--env`**: Specify the environment.
- **`--env-file`**: Provide a custom environment file.
- **`--verbose`**: Enable verbose logging.
- **`--ci`**: Run the command in every Intlayer project of the monorepo (or only the current one when run from a project directory). Per-project credentials can be injected via `INTLAYER_PROJECT_CREDENTIALS`, a JSON map of project path to `{ "clientId", "clientSecret" }`.
