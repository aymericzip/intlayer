---
createdAt: 2025-12-30
updatedAt: 2026-12-25
priority: 5
title: "intlayer projects list: Find Intlayer Projects"
description: Learn how to list all Intlayer projects in a directory or git repository.
keywords:
  - List
  - Projects
  - CLI
  - Intlayer
  - Git
slugs:
  - doc
  - concept
  - cli
  - list-projects
history:
  - version: 7.5.12
    date: 2026-01-06
    changes: "Add absolute output option to list projects command"
author: aymericzip
---

# List Intlayer Projects

```bash packageManager="npm"
npx intlayer projects list
```

```bash packageManager="yarn"
yarn intlayer projects list
```

```bash packageManager="pnpm"
pnpm intlayer projects list
```

```bash packageManager="bun"
bun x intlayer projects list
```

Lists every directory containing an Intlayer configuration file, across a monorepo, workspace or git repository.

## Aliases:

- `npx intlayer projects-list`
- `npx intlayer pl`

## Arguments:

- **`--base-dir [path]`**: Specify the base directory to search from. Defaults to the current working directory.

  > Example: `npx intlayer projects list --base-dir /path/to/workspace`

- **`--git-root`**: Search from the git root directory rather than the base directory. This is useful for finding all Intlayer projects in a monorepo or git repository.

  > Example: `npx intlayer projects list --git-root`

- **`--json`**: Output the results as JSON instead of formatted text. Useful for scripting and programmatic access.

  > Example: `npx intlayer projects list --json`

- **`--absolute`**: With `--json`, output absolute paths instead of relative ones. Available on `projects-list` / `pl` only.

  > Example: `npx intlayer projects-list --json --absolute`

## How it works:

The command searches for Intlayer configuration files in the specified directory (or the git root if `--git-root` is used). It looks for the following configuration file patterns:

- `intlayer.config.ts`
- `intlayer.config.js`
- `intlayer.config.json`
- `intlayer.config.json5`
- `intlayer.config.jsonc`
- `intlayer.config.cjs`
- `intlayer.config.mjs`
- `.intlayerrc`

Each directory containing one of these files is considered an Intlayer project and will be listed in the output.

## Examples:

### List projects in current directory:

```bash packageManager="npm"
npx intlayer projects list
```

```bash packageManager="yarn"
yarn intlayer projects list
```

```bash packageManager="pnpm"
pnpm intlayer projects list
```

```bash packageManager="bun"
bun x intlayer projects list
```

### List projects in a specific directory:

```bash packageManager="npm"
npx intlayer projects list --base-dir ./packages
```

```bash packageManager="yarn"
yarn intlayer projects list --base-dir ./packages
```

```bash packageManager="pnpm"
pnpm intlayer projects list --base-dir ./packages
```

```bash packageManager="bun"
bun x intlayer projects list --base-dir ./packages
```

### List all projects in the git repository:

```bash packageManager="npm"
npx intlayer projects list --git-root
```

```bash packageManager="yarn"
yarn intlayer projects list --git-root
```

```bash packageManager="pnpm"
pnpm intlayer projects list --git-root
```

```bash packageManager="bun"
bun x intlayer projects list --git-root
```

### Using the shortcut alias:

```bash packageManager="npm"
npx intlayer pl --git-root
```

```bash packageManager="yarn"
yarn intlayer pl --git-root
```

```bash packageManager="pnpm"
pnpm intlayer pl --git-root
```

```bash packageManager="bun"
bun x intlayer pl --git-root
```

### Output as JSON:

```bash packageManager="npm"
npx intlayer projects list --json
```

```bash packageManager="yarn"
yarn intlayer projects list --json
```

```bash packageManager="pnpm"
pnpm intlayer projects list --json
```

```bash packageManager="bun"
bun x intlayer projects list --json
```

## Example output:

### Formatted output:

```bash
$ npx intlayer projects list --git-root

Found 3 Intlayer project(s):

  - /Users/user/workspace/packages/app
  - /Users/user/workspace/packages/admin
  - /Users/user/workspace/packages/shared
```

### JSON output:

```bash
$ npx intlayer projects list --json

["packages/admin","packages/app","packages/shared"]
```

## Use cases:

- **Monorepo management**: Discover all Intlayer projects in a monorepo structure
- **Project discovery**: Find all Intlayer-enabled projects in a workspace
- **CI/CD**: Verify Intlayer projects in automated workflows
- **Documentation**: Generate documentation that lists all projects using Intlayer

The text output shows absolute paths. `--json` returns paths relative to the search directory, unless `--absolute` is set.
