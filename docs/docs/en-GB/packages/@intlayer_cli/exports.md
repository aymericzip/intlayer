---
createdAt: 2026-01-21
updatedAt: 2026-12-16
priority: 5
title: "@intlayer/cli Package Documentation"
description: CLI tool for Intlayer, providing commands for building and auditing dictionaries.
keywords:
  - "@intlayer/cli"
  - cli
  - tools
  - internationalization
  - i18n
slugs:
  - doc
  - packages
  - "@intlayer/cli"
  - exports
history:
  - version: 10.0.0
    date: 2026-12-16
    changes: "`intlayer-cli` removed, the CLI ships in `@intlayer/cli`"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Unified documentation for all exports"
author: aymericzip
---

# @intlayer/cli Package

The `@intlayer/cli` package provides a set of commands to manage Intlayer dictionaries and configuration.

## Installation

```bash packageManager="npm"
npm install @intlayer/cli
```

```bash packageManager="yarn"
yarn add @intlayer/cli
```

```bash packageManager="pnpm"
pnpm add @intlayer/cli
```

```bash packageManager="bun"
bun add @intlayer/cli
```

> If the `intlayer` package is already installed, the CLI is automatically installed. You can skip this step.

## Exports

### CLI Commands (Functions)

The package exports functions that power the CLI commands, allowing you to invoke Intlayer operations programmatically.

Import:

```tsx
import { build } from "@intlayer/cli";
```

| Function                  | Description                                            |
| ------------------------- | ------------------------------------------------------ |
| `build`                   | Builds the Intlayer dictionaries.                      |
| `liveContent`             | Synchronises dictionaries in real time.                |
| `pull`                    | Pulls dictionaries from a remote source.               |
| `push`                    | Pushes dictionaries to a remote source.                |
| `testMissingTranslations` | Runs tests on dictionaries.                            |
| `fill`                    | Fills dictionaries with missing translations using AI. |
| `reviewDoc`               | Reviews documentation for internationalisation.        |
| `translateDoc`            | Translates documentation using AI.                     |
