---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer doc translate: Translate Markdown Docs"
description: Learn how to automatically translate documentation files using AI translation services.
keywords:
  - Translate
  - Document
  - Documentation
  - AI
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - doc-translate
author: aymericzip
---

# Translate Document

The `doc translate` command translates documentation files from a base locale to target locales with AI.

## Key Points:

- Split large markdown files into chunks that fit the AI model's context window.
- Retry a chunk when the output format is wrong.
- Send your application context and the surrounding chunks to improve accuracy.
- Overwrite existing translations. Pass `--skip-if-exists` to keep them.
- Process files, chunks, and locales in parallel with a queue.

```bash packageManager="npm"
npx intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="yarn"
yarn intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="pnpm"
pnpm intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="bun"
bun x intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

`--doc-pattern`, `--base-locale` and `--locales` are required. The examples below omit them to show one option at a time.

## Arguments:

**File list options:**

- **`--doc-pattern [docPattern...]`**: Glob patterns to match documentation files to translate.

  > Example: `npx intlayer doc translate --doc-pattern "docs/**/*.md" "src/**/*.mdx"`

- **`--excluded-glob-pattern [excludedGlobPattern...]`**: Glob patterns to exclude from translation.

  > Example: `npx intlayer doc translate --excluded-glob-pattern "docs/internal/**"`

- **`--skip-if-modified-before [skipIfModifiedBefore]`**: Skip the file if it has been modified before the given time.
  - Absolute time, such as "2025-12-05" (string or Date)
  - Relative time in ms, such as `1 * 60 * 60 * 1000` (1 hour)
  - Reads the translated file's update time with `fs.stat`, so Git or other tools that modify files can affect it.

  > Example: `npx intlayer doc translate --skip-if-modified-before "2025-12-05"`

- **`--skip-if-modified-after [skipIfModifiedAfter]`**: Skip the file if it has been modified within the given time.
  - Absolute time, such as "2025-12-05" (string or Date)
  - Relative time in ms, such as `1 * 60 * 60 * 1000` (1 hour)
  - Reads the translated file's update time with `fs.stat`, so Git or other tools that modify files can affect it.

  > Example: `npx intlayer doc translate --skip-if-modified-after "2025-12-05"`

- **`--skip-if-exists`**: Skip the file if it already exists.

  > Example: `npx intlayer doc translate --skip-if-exists`

**Entry output options:**

- **`--locales [locales...]`**: Target locales to translate documentation to.

  > Example: `npx intlayer doc translate --locales fr es de`

- **`--base-locale [baseLocale]`**: Source locale to translate from.

  > Example: `npx intlayer doc translate --base-locale en`

**File processing options:**

- **`--nb-simultaneous-file-processed [nbSimultaneousFileProcessed]`**: Number of chunks translated simultaneously, across all files and locales. Default: 20.

  > Example: `npx intlayer doc translate --nb-simultaneous-file-processed 5`

**AI options:**

- **`--model [model]`**: The AI model to use for translation (e.g., `gpt-3.5-turbo`).
- **`--provider [provider]`**: The AI provider to use for translation.
- **`--temperature [temperature]`**: Temperature setting for the AI model.
- **`--api-key [apiKey]`**: Provide your own API key for the AI service.
- **`--application-context [applicationContext]`**: Provide additional context for the AI translation.
- **`--data-serialization [dataSerialization]`**: The data serialization format to use for the AI features of Intlayer. Options: `json` (standard, reliable), `toon` (fewer tokens, less consistent).
- **`--custom-prompt [prompt]`**: Customise the base translation prompt. In most cases, prefer `--custom-instructions`.

  > Example: `npx intlayer doc translate --model deepseek-chat --provider deepseek --temperature 0.5 --api-key sk-1234567890 --application-context "My application is a cat store"`

**Environment variables options:**

- **`--env`**: Specify the environment (e.g., `development`, `production`).
- **`--env-file [envFile]`**: Provide a custom environment file to load variables from.
- **`--base-dir`**: Specify the base directory for the project.
- **`--no-cache`**: Disable the cache.

  > Example: `npx intlayer doc translate --base-dir ./docs --env-file .env.production.local`

- **`--ci`**: Run the command in every Intlayer project of the monorepo (or only the current one when run from a project directory). Per-project credentials can be injected via `INTLAYER_PROJECT_CREDENTIALS`, a JSON map of project path to `{ "clientId", "clientSecret" }`.

  > Example: `npx intlayer doc translate --ci`

**Log options:**

- **`--verbose`**: Enable verbose logging for debugging. (default to true using CLI)

  > Example: `npx intlayer doc translate --verbose`

**Custom instructions options:**

- **`--custom-instructions [customInstructions]`**: Instructions added to the prompt, such as formatting or URL translation rules.

  > Example: `npx intlayer doc translate --custom-instructions "Avoid translating urls, and keep the markdown format"`

  > Example: `npx intlayer doc translate --custom-instructions "$(cat ./instructions.md)"`

**Git options:**

- **`--git-diff`**: Only run on files changed between the base (default `origin/main`) and the current branch (default `HEAD`).
- **`--git-diff-base`**: Specify the base reference for git diff (default `origin/main`).
- **`--git-diff-current`**: Specify the current reference for git diff (default: `HEAD`).
- **`--uncommitted`**: Include uncommitted changes.
- **`--unpushed`**: Include unpushed changes.
- **`--untracked`**: Include untracked files.

  > Example: `npx intlayer doc translate --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > Example: `npx intlayer doc translate --uncommitted --unpushed --untracked`

> The output file path is built by replacing these patterns:
>
> - `/{{baseLocale}}/` by `/{{locale}}/` (Unix)
> - `\{{baseLocale}}\` by `\{{locale}}\` (Windows)
> - `_{{baseLocale}}.` by `_{{locale}}.`
> - `{{baseLocale}}_` by `{{locale}}_`
> - `.{{baseLocale}}.` by `.{{locale}}.`
>
> If no pattern matches, `.{{locale}}` is added before the file extension: `./my/file.md` becomes `./my/file.fr.md` for French.
