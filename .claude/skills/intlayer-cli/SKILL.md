---
name: intlayer-cli
description: Sets up Intlayer and manages its dictionaries and configuration via the Command Line Interface. Use when the user asks to "set up Intlayer", "audit translations", "build dictionaries", "sync content", or run "intlayer" commands.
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

# Intlayer CLI

The `@intlayer/cli` package provides the `intlayer` command to manage Intlayer dictionaries and configuration. It is already installed with the `intlayer` package.

## Installation

```bash
npm install @intlayer/cli
```

## Set Up Intlayer

`npx intlayer init` installs the Intlayer packages and sets up the framework (config file, tsconfig, bundler plugin, middleware/proxy, providers). Every other setup step is opt-in, through its own sub-command:

| Command                                                   | Sets up                                                   |
| --------------------------------------------------------- | --------------------------------------------------------- |
| `npx intlayer init packages`                              | Missing Intlayer packages, and upgrades the outdated ones |
| `npx intlayer init project --routing <routing>`           | The framework only (no install)                           |
| `npx intlayer init github-actions`                        | The `fill` and `test` GitHub Actions workflows            |
| `npx intlayer init vscode-extension`                      | The VS Code extension recommendation                      |
| `npx intlayer init lsp`                                   | The language server settings                              |
| `npx intlayer init eslint`                                | The lint rules, when the project already lints            |
| `npx intlayer init skills --platform <p> --skills <s…>`   | The Intlayer skills for an AI agent                       |
| `npx intlayer init mcp --platform <p> --transport stdio`  | The Intlayer MCP server, inside the project               |
| `npx intlayer init extension --browser chrome`            | Opens the browser extension store page                    |
| `npx intlayer init studio`                                | Studio login through the browser (needs a person)         |
| `npx intlayer init analytics`                             | Installs `@intlayer/analytics` (content tracking, A/B)    |
| `npx intlayer init infra --mode <desktop/docker/compose>` | Desktop app or self-hosted stack                          |

`--routing` accepts `prefix-no-default` (default), `prefix-all`, `no-prefix`, `search-params` or `none`.

### As an AI agent

- Never run `npx intlayer init --interactive`: its checklist needs a terminal. Without one it exits with code 1 and lists the sub-commands above.
- Run `npx intlayer init`, then only the sub-commands the user asked for.
- Pass the values as flags so nothing is prompted. When omitted without a terminal: `--skills` defaults to the project stack, `--platform` to the detected agent (e.g. `Claude` for Claude Code), `--transport` to `stdio`; `init infra` requires `--mode`.
- Leave `init studio` and `init extension` to the user: both finish in their browser.

## Main CLI Commands

| Command                       | Description                                                                                             |
| ----------------------------- | ------------------------------------------------------------------------------------------------------- |
| `npx intlayer build`          | Builds the Intlayer dictionaries.                                                                       |
| `npx intlayer audit`          | Audits the dictionaries for missing translations.                                                       |
| `npx intlayer live-sync`      | Synchronizes dictionaries in real-time.                                                                 |
| `npx intlayer pull`           | Pulls dictionaries from a remote source (e.g., Intlayer Studio).                                        |
| `npx intlayer push`           | Pushes dictionaries to a remote source.                                                                 |
| `npx intlayer test`           | Runs tests on dictionaries.                                                                             |
| `npx intlayer extract`        | Extract content from component to create dictionary.                                                    |
| `npx intlayer@latest upgrade` | Upgrades every Intlayer package of the repo to latest and migrates the configuration files (v9 to v10). |

## References

- [Website](https://intlayer.org)
- [Doc](https://intlayer.org/doc)

### Commands

- [Build Dictionaries](references/concept_cli_build.md)
- [Manage Configuration](references/concept_cli_configuration.md)
- [Review Document](references/concept_cli_doc-review.md)
- [Translate Document](references/concept_cli_doc-translate.md)
- [Editor Commands](references/concept_cli_editor.md)
- [Extract strings](references/concept_cli_extract.md)
- [Fill Dictionaries](references/concept_cli_fill.md)
- [CLI Overview](references/concept_cli.md)
- [Init Infra](references/concept_cli_infra.md)
- [Initialize Intlayer](references/concept_cli_init.md)
- [List Content Declaration Files](references/concept_cli_list.md)
- [List Intlayer Projects](references/concept_cli_list-projects.md)
- [Live Content Commands](references/concept_cli_live.md)
- [Login](references/concept_cli_login.md)
- [Pull Dictionaries](references/concept_cli_pull.md)
- [Push Dictionaries](references/concept_cli_push.md)
- [Scan Website](references/concept_cli_scan.md)
- [CLI SDK](references/concept_cli_sdk.md)
- [Standalone Bundle](references/concept_cli_standalone.md)
- [Test Missing Translations](references/concept_cli_test.md)
- [Upgrade Intlayer Packages](references/concept_cli_upgrade.md)
- [Check CLI Version](references/concept_cli_version.md)
- [Watch Dictionaries](references/concept_cli_watch.md)

### Packages

- [@intlayer/cli Exports](references/packages_@intlayer_cli_exports.md)
