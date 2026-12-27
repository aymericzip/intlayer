---
createdAt: 2025-05-20
updatedAt: 2026-12-27
priority: 8
title: "Intlayer CI/CD Integration for Translations"
description: Learn how to integrate Intlayer into your CI/CD pipeline for automated content management and deployment.
keywords:
  - CI/CD
  - Continuous Integration
  - Continuous Deployment
  - Automation
  - GitHub Actions
  - GitLab CI
  - Bitbucket Pipelines
  - Internationalization
  - Documentation
  - Intlayer
slugs:
  - doc
  - concept
  - ci-cd
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Init history"
author: aymericzip
---

# Auto-Generate Translations in a CI/CD Pipeline

Intlayer allows the automatic generation of translations for your content declaration files. There are multiple ways to achieve this depending on your workflow.

## Table of Contents

<TOC/>

## Using Studio

With Intlayer, you can adopt a workflow where only a single locale is declared locally, while all translations are managed remotely through Studio. This allows content and translations to be completely detached from the codebase, offering more flexibility for content editors and enabling Live Content (no need to rebuild the application to apply changes).

<StudioView page="translate" />

### Example Configuration

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH, Locales.FRENCH],
    requiredLocales: [Locales.ENGLISH], // Optional locales will be managed remotely
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    // Studio credentials if you use Studio
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
  ai: {
    applicationContext: "This is a test application", // Helps ensure consistent translation generation
  },
};

export default config;
```

To learn more about Studio, refer to the [official documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_studio.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_studio.md)

## Using Husky

You can integrate translation generation into your local Git workflow using [Husky](https://typicode.github.io/husky/).

### Example Configuration

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH, Locales.FRENCH],
    requiredLocales: [Locales.ENGLISH], // Optional locales are handled remotely
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  ai: {
    provider: "openai",
    apiKey: process.env.OPENAI_API_KEY, // Use your own API key

    applicationContext: "This is a test application", // Helps ensure consistent translation generation
  },
};

export default config;
```

```bash fileName=".husky/pre-push"
npx intlayer build                          # To ensure dictionaries are up to date
npx intlayer fill --unpushed --mode complete    # Only fill missing content, does not update existing ones
```

> For more information about Intlayer CLI commands and their usage, refer to the [CLI documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/index.md).

- [CLI documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/index.md)

> If you have multiple apps in your repo using separate intlayer instances, you can use the `--base-dir` argument like this:

```bash fileName=".husky/pre-push"
# App 1
npx intlayer build --base-dir ./app1
npx intlayer fill --base-dir ./app1 --unpushed --mode complete

# App 2
npx intlayer build --base-dir ./app2
npx intlayer fill --base-dir ./app2 --unpushed --mode complete
```

## In your CI pipeline

`intlayer init ci` writes two jobs, run on every pull or merge request:

- **fill** translates the missing content of the pull request with AI, then commits it to the branch.
- **test** fails when required locales are missing translations.

```bash packageManager="npm"
npx intlayer init ci
```

```bash packageManager="pnpm"
pnpm intlayer init ci
```

```bash packageManager="yarn"
yarn intlayer init ci
```

```bash packageManager="bun"
bunx intlayer init ci
```

On GitHub, the [Intlayer GitHub App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/github_app.md) can propose these files in a pull request instead.

- [Intlayer GitHub App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/github_app.md)

The provider comes from your `origin` remote. Set it with `--provider <github|gitlab|bitbucket|codeberg>`.

| Provider                        | Files                                                                          |
| ------------------------------- | ------------------------------------------------------------------------------ |
| GitHub Actions                  | `.github/workflows/intlayer-fill.yml`, `.github/workflows/intlayer-test.yml`   |
| GitLab CI, self-hosted included | `.gitlab/intlayer.gitlab-ci.yml`, included from `.gitlab-ci.yml`               |
| Bitbucket Pipelines             | `bitbucket-pipelines.yml`                                                      |
| Codeberg (Forgejo Actions)      | `.forgejo/workflows/intlayer-fill.yml`, `.forgejo/workflows/intlayer-test.yml` |

An existing `.gitlab-ci.yml` or `bitbucket-pipelines.yml` is never changed: the command prints the lines to add.

### Give the pipeline access to AI

Add one of these to the secrets or variables of your repository:

- `AI_API_KEY`: your own AI provider key. `AI_PROVIDER` and `AI_MODEL` select the model.
- `INTLAYER_CLIENT_ID` and `INTLAYER_CLIENT_SECRET`: your [Studio access key](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/studio/access_keys.md). On GitHub and Codeberg, also uncomment these lines in the workflow.

Where to add them:

- **GitHub**: Settings → Secrets and variables → Actions
- **GitLab**: Settings → CI/CD → Variables. Leave "Protect variable" unchecked.
- **Bitbucket**: Repository settings → Repository variables
- **Codeberg**: Settings → Actions → Secrets

### Let GitLab push the translations

The GitLab job needs the right to push. Either allow Git push requests in Settings → CI/CD → Job token permissions, or add an `INTLAYER_GIT_TOKEN` variable holding a project access token with the `write_repository` scope.

### Component code as context

The job runs in a checkout of your code, so `intlayer fill` sends the source of the components extracted by the [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compiler.md) to the AI, as it does locally. Editing a component is enough to select its dictionary. Add `--no-component-context` to the command to turn it off.

> In a monorepo, `--ci` runs each command in every Intlayer project of the repository.

> `--git-diff` only selects the content changed since the target branch, set with `--git-diff-base` (default `origin/main`).

- [CLI documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/index.md)

## Frequently Asked Questions

<FAQ>

<Question title="Why is the Intlayer test check still red after the fill job committed translations?">

On GitHub Actions, the fill and test workflows start together on the pull request, so the test job checks the commit that existed before the translations. The bot commit message contains `[skip ci]`, which means no new run starts. Re-run the test job once fill has pushed, or push another commit to the branch.

</Question>

<Question title="Why does the Intlayer fill workflow not run on pull requests from forks?">

The generated GitHub workflow skips forks on purpose: a pull request from a fork has no access to your repository secrets and cannot receive a push from the job. The test workflow needs no AI key. To translate the contributor's content, run `intlayer fill` yourself on a branch of the main repository.

</Question>

<Question title="Does the CI job translate the whole project on every pull request?">

No. The generated command is `intlayer fill --git-diff --mode complete`, compared against the target branch. It selects the content changed by the pull request and fills the missing translations without rewriting existing ones. See the [fill command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/fill.md) for the other filters.

</Question>

</FAQ>
