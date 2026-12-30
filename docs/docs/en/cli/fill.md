---
createdAt: 2024-08-11
updatedAt: 2026-12-30
priority: 5
title: "intlayer fill: Translate Dictionaries with AI"
description: "Fill missing translations, audit existing ones and translate your Intlayer dictionaries with AI from the CLI, locally or in CI."
keywords:
  - Fill
  - Audit
  - Translate
  - Dictionaries
  - CLI
  - Intlayer
  - AI
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - cli
  - fill
author: aymericzip
---

# Fill / audit / translate dictionaries

```bash packageManager="npm"
npx intlayer fill
```

```bash packageManager="yarn"
yarn intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer fill
```

```bash packageManager="bun"
bun x intlayer fill
```

`intlayer fill` checks your content declaration files for missing translations, structural inconsistencies and type mismatches, then writes the updates that keep your dictionaries consistent and complete.

<iframe title="Your i18n JSON files, checked and filled by AI" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Key Points:

- Splits large JSON files into chunks to stay within the AI model's context window limits.
- Retries translation if the output format is incorrect.
- Incorporates application and file-specific context for improved translation accuracy.
- For content extracted by the compiler, sends the source component along with the strings, so each one is translated knowing where it is displayed (button, heading, placeholder…).
- In `complete` mode, only translates the missing texts and [those whose source changed](#texts-whose-source-changed).
- Reuses the translations your project already has. See [Translation memory](#translation-memory).
- Follows the [glossary](#glossary) of your project.
- Processes files, chunks, and locales in parallel using a queue system to increase speed.

## Texts whose source changed

`fill` keeps the state of your translations in `intlayer.journal.json`, at the root of your project. When you edit a source text, the next `fill` translates it again in the other languages.

- Commit the file, so that your team and your CI share it.
- The first run only creates it: your existing translations are trusted.
- If you edited the source **and** its translation, your translation is kept.
- The journal is not used with a `--source-locale` other than your default locale.

To turn it off, pass `--no-journal`, or set [`dictionary.fillJournal`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/configuration.md#dictionary-configuration) to `false`.

## Translation memory

In `complete` mode, a text already translated elsewhere in your project takes the same translation, without calling the AI. The texts must be identical.

The AI still translates a text when your project translates it in several ways (_Open_ can be a verb or a status), or when the known translation does not follow the glossary of your configuration.

At the end, the command shows how many texts were translated, translated again and reused. Pass `--no-memory` to send every text to the AI.

## Glossary

Declare in [`ai.glossary`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/configuration.md#ai-configuration) the terms the AI must always translate the same way.

Your translators can add terms on the [Glossary page of Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/studio/content.md#set-the-glossary). These terms only apply when `fill` runs through your Intlayer account, not with `@intlayer/ai` and your own key.

## Aliases:

- `fill` has no alias: `intlayer dictionary` (`dictionaries`, `dic`) only groups `build`, `watch`, `pull` and `push`.

## Examples of output:

```bash
npx intlayer fill

Preparing Intlayer (v7.5.14)
Done 76ms
@intlayer/ai found - Run process locally
Provider: (default) - Model: (default) - API Key: ✓
Affected dictionary keys for processing: app, comp-test, hello-world, lang-switcher
 - [comp-test]      No locales to fill, Skipping comp-test.content.json
 - [app]            Processing app.content.tsx
 - [app]            Filling missing metadata for app.content.tsx
 - [hello-world]    Processing test.content.ts
 - [hello-world]   [French (fr)]      Preparing test.content.ts
 - [hello-world]   [Spanish (es)]     Preparing test.content.ts
 - [lang-switcher]  Processing langSwitcher.content.ts
 - [lang-switcher]  Filling missing metadata for langSwitcher.content.ts
 - [hello-world]    Translation completed successfully for test.content.ts
 - [lang-switcher] [Spanish (es)]     Preparing langSwitcher.content.ts
 - [app]           [French (fr)]      Preparing app.content.tsx
 - [app]           [Spanish (es)]     Preparing app.content.tsx
 - [hello-world]    Content declaration written to test.content.ts
 - [app]            Translation completed successfully for app.content.tsx
 - [app]            Content declaration written to app.content.tsx
 - [lang-switcher]  Translation completed successfully for langSwitcher.content.ts
 - [lang-switcher]  Content declaration written to langSwitcher.content.ts
```

## Arguments:

**Files list options:**

- **`-f, --file [files...]`**: A list of specific content declaration files to audit. If not provided, all discovered `*.content.{ts,js,mjs,cjs,tsx,jsx,json,json5,jsonc,md,mdx,yaml,yml}` based on your configuration file setup will be audited.

  > Example: `npx intlayer fill -f src/home/app.content.ts`

- **`-k, --keys [keys...]`**: Filter dictionaries based on keys. If not provided, all dictionaries will be audited.

  > Example: `npx intlayer fill -k key1 key2`

- **`--key [keys...]`**: Filter dictionaries based on keys (alias for --keys).

  > Example: `npx intlayer fill --key key1 key2`

- **`--excluded-keys [excludedKeys...]`**: Filter out dictionaries based on keys. If not provided, all dictionaries will be audited.

  > Example: `npx intlayer fill --excluded-keys key1 key2`

- **`--excluded-key [excludedKeys...]`**: Filter out dictionaries based on keys (alias for --excluded-keys).

  > Example: `npx intlayer fill --excluded-key key1 key2`

- **`--path-filter [pathFilters...]`**: Filter dictionaries by file path. Paths are matched exactly, relative to the base directory: glob patterns are not expanded.

  > Example: `npx intlayer fill --path-filter "src/home/app.content.ts"`

**Entry output options:**

- **`--source-locale [sourceLocale]`**: The source locale to translate from. If not specified, the default locale from your configuration will be used.

- **`--output-locales [outputLocales...]`**: Target locales to translate to. If not specified, all locales from your configuration will be used except the source locale.

- **`--mode [mode]`**: Translation mode: `complete`, `review`. Default is `complete`. `complete` will fill all missing content, `review` will fill missing content and review existing keys.

**Git options:**

- **`--git-diff`**: Only run on dictionaries that include changes from base (default `origin/main`) to current branch (default: `HEAD`).
- **`--git-diff-base`**: Specify the base reference for git diff (default `origin/main`).
- **`--git-diff-current`**: Specify the current reference for git diff (default: `HEAD`).
- **`--uncommitted`**: Include uncommitted changes.
- **`--unpushed`**: Include unpushed changes.
- **`--untracked`**: Include untracked files.

  > Example: `npx intlayer fill --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > Example: `npx intlayer fill --uncommitted --unpushed --untracked`

**AI options:**

- **`--model [model]`**: The AI model to use for the translation (default: `claude-haiku-5-5`). Applied only with your own API key, or with `ollama` / `lmstudio`.
- **`--provider [provider]`**: The AI provider to use for the translation. Defaults to `ai.provider` from your configuration, else `anthropic`.
- **`--temperature [temperature]`**: Temperature setting for the AI model.
- **`--api-key [apiKey]`**: Provide your own API key for the AI service.
- **`--custom-prompt [prompt]`**: Provide a custom prompt for your translation instructions.
- **`--application-context [applicationContext]`**: Provide additional context for the AI translation.
- **`--data-serialization [dataSerialization]`**: The data serialization format to use for the AI features of Intlayer. Options: `json` (standard, reliable), `toon` (fewer tokens, less consistent).

  > Example: `npx intlayer fill --model gpt-3.5-turbo --provider openai --temperature 0.5 --api-key sk-1234567890 --application-context "My application is a cat store"`

**Environment variables options:**

- **`-e, --env`**: Specify the environment (e.g., `development`, `production`).
- **`--env-file [envFile]`**: Provide a custom environment file to load variables from.

  > Example: `npx intlayer fill --env-file .env.production.local`

  > Example: `npx intlayer fill --env production`

**Configuration options:**

- **`--base-dir`**: Specify the base directory for the project.

  > Example: `npx intlayer fill --base-dir ./src`

- **`--no-cache`**: Disable the cache.

  > Example: `npx intlayer fill --no-cache`

- **`--ci`**: Run the command in every Intlayer project of the monorepo (or only the current one when run from a project directory). Per-project credentials can be injected via `INTLAYER_PROJECT_CREDENTIALS`, a JSON map of project path to `{ "clientId", "clientSecret" }`.

  > Example: `npx intlayer fill --ci`

**Preparation options:**

- **`--build`**: Forces a dictionary build before filling, `--build false` skips it. Without the flag, the build cache is used.

- **`--skip-metadata`**: Skip filling missing metadata (description, title, tags) for dictionaries.

- **`--no-component-context`**: Do not send the source component of compiler-extracted dictionaries to the AI. By default, the component code (truncated to 30,000 characters) is attached to the translation request as context. Studio does the same for its own translations when a Git repository is [connected to the project](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/studio/projects.md).

- **`--no-memory`**: Send every text to the AI, instead of reusing the [translations your project already has](#translation-memory).

- **`--no-journal`**: Do not translate again the [texts whose source changed](#texts-whose-source-changed), and leave the journal file as it is.

**Log options:**

- **`--verbose`**: Enable verbose logging for debugging. (defaults to `true` in the CLI)

## Translate with Claude Code, Codex or OpenCode

If you are already signed in to a coding agent, `intlayer fill` can translate with it. No API key is needed:

```bash
# claude-code | codex | opencode
npx intlayer fill --provider claude-code
```

To make it the default, set the provider in your configuration:

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

export default {
  ai: {
    provider: "claude-code",
  },
} satisfies IntlayerConfig;
```

- Install the agent CLI and sign in to it, then install `@intlayer/ai` in your project.
- Intlayer starts the CLI on your machine and never reads its credentials. The usage counts towards your own account and its limits.
- `claude-code` uses the `haiku` model by default, `codex` and `opencode` pick their own. Change it with `--model`.
- If `ANTHROPIC_API_KEY` is set in your environment, Claude Code uses that key instead of your subscription.
- These providers only work in the CLI, not in Studio. `--temperature` has no effect on them.

## Example:

```bash packageManager="npm"
npx intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="yarn"
yarn intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="pnpm"
pnpm intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="bun"
bun x intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

This command will translate content from English to French and Spanish for all content declaration files in the `src/home/` directory using the Claude Haiku 5.5 model.

## Frequently Asked Questions

<FAQ>

<Question title="Do I need an Intlayer account to translate with intlayer fill?">

No. With your own AI provider key (`--api-key` or `ai.apiKey` in the configuration) and the `@intlayer/ai` package installed, the translation runs on your machine and you pay your provider. Ollama needs no key. Without a local key, the command goes through the Intlayer backend, which requires Studio credentials (`npx intlayer login`).

</Question>

<Question title="Which AI providers does intlayer fill support?">

Anthropic is the default. You can also set `ai.provider` or `--provider` to OpenAI, Mistral, DeepSeek, Gemini, OpenRouter, Groq, Amazon Bedrock, Google Vertex, Together AI or a local model with Ollama, among others. The [configuration reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/configuration.md) lists every accepted value. Pick the model with `ai.model` or `--model`.

</Question>

<Question title="How do I translate only the content changed in a pull request?">

Run `fill` with `--git-diff`. It limits the run to dictionaries with changes between a base reference and the current one, `origin/main` and `HEAD` by default:

```bash
npx intlayer fill --git-diff --git-diff-base origin/main
```

In CI, fetch enough git history for the base branch to be available.

</Question>

</FAQ>
