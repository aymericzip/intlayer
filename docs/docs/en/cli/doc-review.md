---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer doc review: Review Translated Docs"
description: Learn how to review documentation files for quality, consistency, and completeness across different locales.
keywords:
  - Review
  - Document
  - Documentation
  - AI
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - doc-review
history:
  - version: 9.5.2
    date: 2026-09-12
    changes: "Add `--ci` flag"
  - version: 9.0.0
    date: 2026-08-06
    changes: "Replace --log by --mode and log a synthesis at the end of the run. Add --log option"
author: aymericzip
---

# Review Document

The `doc review` command analyzes documentation files for quality, consistency, and completeness across different locales.

## Key Points:

- Split large markdown files into chunks that fit the AI model's context window.
- Skip the chunks that are already translated and unchanged.
- Process files and locales in parallel with a queue.

```bash packageManager="npm"
npx intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="yarn"
yarn intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="pnpm"
pnpm intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="bun"
bun x intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

`--doc-pattern`, `--base-locale` and `--locales` are required. The examples below omit them to show one option at a time.

Use it to check that already translated files are correct. In most cases:

- Use `doc translate` when the translated file does not exist yet.
- Use `doc review` when it already exists.

> Reviewing a whole file uses more input tokens than translating it, but `doc review` skips the unchanged parts.

## Arguments:

**File list options:**

- **`--doc-pattern [docPattern...]`**: Glob patterns of the files to review.

  > Example: `npx intlayer doc review --doc-pattern "docs/**/*.md" "src/**/*.mdx"`

- **`--excluded-glob-pattern [excludedGlobPattern...]`**: Glob patterns of the files to exclude.

  > Example: `npx intlayer doc review --excluded-glob-pattern "docs/internal/**"`

- **`--skip-if-modified-before [skipIfModifiedBefore]`**: Skip the file if it has been modified before the given time.
  - Absolute time, such as "2025-12-05" (string or Date)
  - Relative time in ms, such as `1 * 60 * 60 * 1000` (1 hour)
  - Reads the file update time with `fs.stat`, so Git or other tools that modify files can affect it.

  > Example: `npx intlayer doc review --skip-if-modified-before "2025-12-05"`

- **`--skip-if-modified-after [skipIfModifiedAfter]`**: Skip the file if it has been modified within the given time.
  - Absolute time, such as "2025-12-05" (string or Date)
  - Relative time in ms, such as `1 * 60 * 60 * 1000` (1 hour)
  - Reads the file update time with `fs.stat`, so Git or other tools that modify files can affect it.

  > Example: `npx intlayer doc review --skip-if-modified-after "2025-12-05"`

- **`--skip-if-exists`**: Skip the file if it already exists.

  > Example: `npx intlayer doc review --skip-if-exists`

**Review mode options:**

- **`--mode [mode]`**: How the review runs. Defaults to `apply`.

  - `apply`: translate the diverging blocks with AI and write the files.
  - `report`: no AI call. Log the blocks that need attention (line numbers and content, base and target locales), so another agent can write the translations.
  - `synthesis`: no AI call and no per-block output. Only log the final recap.

  > Example: `npx intlayer doc review --mode report`

  > Example: `npx intlayer doc review --mode synthesis`

Every mode ends with a synthesis: the documents aligned with their base document, and those with blocks left to edit.

**Entry output options:**

- **`--locales [locales...]`**: Target locales to review.

  > Example: `npx intlayer doc review --locales fr es de`

- **`--base-locale [baseLocale]`**: Source locale (base document) to compare with.

  > Example: `npx intlayer doc review --base-locale en`

**File processing options:**

- **`--nb-simultaneous-file-processed [nbSimultaneousFileProcessed]`**: Number of reviews (one file in one locale) run simultaneously. Default: 3, max: 10.

  > Example: `npx intlayer doc review --nb-simultaneous-file-processed 5`

**AI options:**

- **`--model [model]`**: AI model (e.g., `gpt-3.5-turbo`).
- **`--provider [provider]`**: AI provider.
- **`--temperature [temperature]`**: Temperature of the AI model.
- **`--api-key [apiKey]`**: Your own API key for the AI service.
- **`--application-context [applicationContext]`**: Additional context for the AI.
- **`--data-serialization [dataSerialization]`**: Data format of the AI features: `json` (standard, reliable), `toon` (fewer tokens, less consistent).
- **`--custom-prompt [prompt]`**: Customize the base review prompt. In most cases, prefer `--custom-instructions`.

  > Example: `npx intlayer doc review --model deepseek-chat --provider deepseek --temperature 0.5 --api-key sk-1234567890 --application-context "My application is a cat store"`

**Environment variables options:**

- **`--env`**: Specify the environment (e.g., `development`, `production`).
- **`--env-file [envFile]`**: Provide a custom environment file to load variables from.
- **`--base-dir`**: Specify the base directory for the project.
- **`--no-cache`**: Disable the cache.

  > Example: `npx intlayer doc review --base-dir ./docs --env-file .env.production.local`

- **`--ci`**: Run the command in every Intlayer project of the monorepo (or only the current one when run from a project directory). Per-project credentials can be injected via `INTLAYER_PROJECT_CREDENTIALS`, a JSON map of project path to `{ "clientId", "clientSecret" }`.

  > Example: `npx intlayer doc review --ci`

**Log options:**

- **`--verbose`**: Enable verbose logging for debugging. (default to true using CLI)

  > Example: `npx intlayer doc review --verbose`

**Custom instructions options:**

- **`--custom-instructions [customInstructions]`**: Instructions added to the prompt, such as formatting or URL translation rules.

  > Example: `npx intlayer doc review --custom-instructions "Avoid translating urls, and keep the markdown format"`

  > Example: `npx intlayer doc review --custom-instructions "$(cat ./instructions.md)"`

**Git options:**

- **`--git-diff`**: Only run on files changed between the base (default `origin/main`) and the current branch (default `HEAD`).
- **`--git-diff-base`**: Specify the base reference for git diff (default `origin/main`).
- **`--git-diff-current`**: Specify the current reference for git diff (default: `HEAD`).
- **`--uncommitted`**: Include uncommitted changes.
- **`--unpushed`**: Include unpushed changes.
- **`--untracked`**: Include untracked files.

  > Example: `npx intlayer doc review --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > Example: `npx intlayer doc review --uncommitted --unpushed --untracked`

> The output file path is built by replacing these patterns:
>
> - `/{{baseLocale}}/` by `/{{locale}}/` (Unix)
> - `\{{baseLocale}}\` by `\{{locale}}\` (Windows)
> - `_{{baseLocale}}.` by `_{{locale}}.`
> - `{{baseLocale}}_` by `{{locale}}_`
> - `.{{baseLocale}}.` by `.{{locale}}.`
>
> If no pattern matches, `.{{locale}}` is added before the file extension: `./my/file.md` becomes `./my/file.fr.md` for French.
