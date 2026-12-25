---
createdAt: 2026-09-23
updatedAt: 2026-12-25
priority: 5
title: CLI - Upgrade Intlayer packages
description: Learn how to use the Intlayer CLI upgrade command to upgrade every Intlayer package of your project or monorepo, and migrate its configuration and content files.
keywords:
  - CLI
  - Upgrade
  - Update
  - Packages
  - Monorepo
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - upgrade
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "Remove the deprecated Intlayer packages. Convert the content declaration files to the `$` syntax. Migrate the configuration files to v10. Remove the sync plugins converted to content rules. Refresh the installed Intlayer skills"
  - version: 9.8.1
    date: 2026-11-13
    changes: "Install and register the lint / Prettier plugins, refresh the MCP server entries"
  - version: 9.5.8
    date: 2026-09-23
    changes: "Add upgrade command"
author: aymericzip
---

# Upgrade Intlayer Packages

```bash packageManager="npm"
npx intlayer upgrade
```

```bash packageManager="yarn"
yarn intlayer upgrade
```

```bash packageManager="pnpm"
pnpm intlayer upgrade
```

```bash packageManager="bun"
bun x intlayer upgrade
```

The `upgrade` command lists the Intlayer packages declared in every `package.json` of your project, including monorepo workspaces, and upgrades them to the latest published version: framework integrations, `eslint-plugin-intlayer`, `prettier-plugin-intlayer`, `intlayer-editor`, `@intlayer/mcp` and every other `@intlayer/*` package. It then migrates your configuration and content declaration files, and brings the tooling around them up to date.

> **Upgrading from v9 to v10?** Run `npx intlayer@latest upgrade`. Without `@latest`, your installed v9 CLI runs, and it migrates neither the configuration nor the content files. See the [v10 migration notes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/releases/v10.md#migrate-with-one-command).

## Arguments:

- `--project-root [projectRoot]` - Optional. The project root directory. By default, the command starts from the nearest `package.json` above the current working directory.
- `--dry-run` - Optional. Lists the packages with their target version, the configuration keys and the content files to migrate, and the outdated Intlayer skills, without modifying any file.
- `--tag <tag>` - Optional. The npm dist-tag to upgrade to (for example `canary`). Defaults to `latest`.
- `--no-eslint` - Optional. Do not install or register the Intlayer lint rules.
- `--no-prettier` - Optional. Do not install or register the Intlayer Prettier plugin.

## What it does:

1. **Lists the Intlayer packages** - Scans every `package.json` of the project (skipping `node_modules` and build outputs) for `intlayer`, `@intlayer/*`, `*-intlayer` and `intlayer-*` dependencies and dev dependencies.
2. **Fetches the target version** - Reads the version of the selected dist-tag (`latest` by default) of each package from the npm registry.
3. **Rewrites the ranges** - Updates each outdated range in place, keeping its operator (`^`, `~` or none) and the file indentation. A dist-tag (`latest`, `canary`) is replaced with a caret range: npm keeps any version already installed or cached for a tag, so the previous packages could stay in place on your CI. Packages that are no longer part of Intlayer, such as `@intlayer/dictionaries-entry`, `@intlayer/chokidar` or `intlayer-cli`, are removed from `package.json`: `intlayer` already ships what they provided.
4. **Installs once** - Runs a single install from the workspace root (the nearest directory with a lock file), using the package manager that owns the lock file:

| Lock file                      | Command        |
| ------------------------------ | -------------- |
| `bun.lock` / `bun.lockb`       | `bun install`  |
| `pnpm-lock.yaml`               | `pnpm install` |
| `yarn.lock`                    | `yarn install` |
| `package-lock.json` or no lock | `npm install`  |

If there is no lock file, the `packageManager` field of `package.json` (for example `"bun@1.2.0"`) is used before falling back to npm.

Ranges that do not point to the registry, such as `workspace:*`, `file:`, `link:`, `catalog:` or git URLs, are never modified.

5. **Configuration files** - Migrates the `intlayer.config.*` or `.intlayerrc` file of the project and of each workspace to the current keys, as [`intlayer config migrate`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/configuration.md#migrate-configuration) does. When it converts every `syncJSON`, `loadJSON`, `syncPO` or `loadPO` plugin to content rules, `@intlayer/sync-json-plugin` or `@intlayer/sync-po-plugin` is removed from `package.json` and the install runs again. The package stays if another file of the project still mentions it.
6. **Content declarations** - Converts the content nodes of every `.json`, `.jsonc`, `.json5`, `.yaml` and `.yml` file of the project (`.content.*` declarations and content rule sources alike), from the v9 `nodeType` form to the [`$` syntax](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/releases/v10.md#content-nodes-use-the-dollar-syntax): `{ "nodeType": "translation", "translation": { … } }` becomes `{ "$t": { … } }`. Comments and key order are kept. A file where they cannot be is printed again, with a warning. Objects written by hand with `nodeType` in a `.content.ts` or `.content.js` file are listed with their file and line, not rewritten: replace them with the matching function (`t()`, `enu()`…). Files already in the `$` syntax are left unchanged.
7. **Lint and Prettier plugins** - When the project lints with ESLint / oxlint or formats with Prettier, installs `eslint-plugin-intlayer` / `prettier-plugin-intlayer` if missing and registers them: `...intlayer.configs.recommended` in the ESLint flat config, the rules in `.oxlintrc.json`, and the plugin in the Prettier config (JSON, YAML, JavaScript or TypeScript). A config whose shape cannot be edited safely gets the snippet to paste instead.
8. **MCP server** - Points the stdio Intlayer MCP entries of the project (`.mcp.json`, `.cursor/mcp.json`, `.vscode/mcp.json`…) at `@intlayer/mcp@<tag>`, so `npx` starts the upgraded server instead of a cached copy.
9. **Skills** - Looks for the Intlayer skills (`intlayer-usage`, `intlayer-react`…) installed by [`intlayer init skills`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/init.md) in the folder of each AI tool (`.claude/skills`, `.cursor/skills`, `.agents/skills`…), workspaces included. The files that differ from the current version, documentation references included, are rewritten, so changes you made to them are replaced. No new skill is added, and your other skills are left unchanged.

## Examples:

### List the available upgrades without applying them:

```bash packageManager="npm"
npx intlayer upgrade --dry-run
```

```bash packageManager="yarn"
yarn intlayer upgrade --dry-run
```

```bash packageManager="pnpm"
pnpm intlayer upgrade --dry-run
```

```bash packageManager="bun"
bun x intlayer upgrade --dry-run
```

### Upgrade to the canary release:

```bash packageManager="npm"
npx intlayer upgrade --tag canary
```

```bash packageManager="yarn"
yarn intlayer upgrade --tag canary
```

```bash packageManager="pnpm"
pnpm intlayer upgrade --tag canary
```

```bash packageManager="bun"
bun x intlayer upgrade --tag canary
```

## Example output:

```bash
npx intlayer upgrade
Intlayer packages:
  package.json
    intlayer ^9.0.0 → ^9.5.7
  apps/web/package.json
    next-intlayer ^9.5.7 (latest)
    vite-intlayer ~9.2.0 → ~9.5.7
Running bun install...
✓ Upgraded 2 Intlayer dependencies to latest
```

## Notes:

- Run the command from the root of your repository to upgrade every workspace. Run it from a workspace to upgrade that workspace only.
- If your own code imports a deprecated package directly, update that import: the package is removed without checking your source files.
- Packages whose version cannot be fetched (private or unpublished package) are listed and left unchanged. If none can be fetched (offline, proxy, unknown dist-tag), the command stops before writing any file.
- The skills come from the version of the CLI you run. Use `npx intlayer@latest upgrade` to get the latest ones.
- If the install fails, the upgraded ranges are kept in `package.json`. Run your package manager's install command manually.
