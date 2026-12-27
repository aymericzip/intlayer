---
createdAt: 2026-09-02
updatedAt: 2026-12-26
priority: 8
title: "Automating translations in CI/CD without shipping bad copy"
description: Three places to automate i18n, pre-push, pull request and runtime. How to gate a build on coverage, auto-fill safely, and avoid the CI loop that commits forever.
keywords:
  - automate translations ci
  - i18n ci cd
  - github actions translations
  - husky pre-push
  - continuous localization
  - translation pipeline
slugs:
  - blog
  - i18n-in-ci-cd-pipelines
author: aymericzip
---

# Automating translations in CI/CD without shipping bad copy

Manual translation cannot keep up with releases. Someone adds a string on Friday, the export happens next sprint, and by then three more locales are behind. Automating it is easy. Doing it without publishing unreviewed machine output to customers takes some thought.

## Table of Contents

<TOC/>

## You do not have to migrate to automate

The pipelines below work with any library, and so does the tooling. If your messages are JSON catalogs for i18next, next-intl, react-intl, vue-i18n or next-translate, [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md) read and write those files in place:

```ts fileName="intlayer.config.ts"
const config = {
  content: [
    {
      content: ({ key, locale }) => `./locales/${locale}/${key}.json`,
      // or "icu" for next-intl / react-intl
      format: "i18next",
    },
  ],
};

export default config;
```

- [Content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md)

Your app keeps its imports. The CI jobs below fill and gate your existing catalogs, and the reviewer sees a change to `locales/fr/checkout.json`, not a migration. [Content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md) also cover gettext workflows, and [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/index.md) keep the runtime API unchanged.

- [Content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md)
- [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/index.md)

## Separate the gate from the fill

People often confuse these two jobs.

A **gate** is a check that fails the build when required locales are missing. It writes nothing.

A **fill** generates the missing translations and commits them. It never fails a build.

With only a fill, nothing blocks and unreviewed machine output reaches production. With only a gate, someone has to unblock the red build every time. Most teams want both: fill on a pull request, gate on merge to the release branch.

## Where automation can live

| Stage          | Trigger   | Good for                                   | Cost                                              |
| :------------- | :-------- | :----------------------------------------- | :------------------------------------------------ |
| Pre-push hook  | Local git | Fast feedback, no CI minutes               | Runs on the developer's machine and their API key |
| Pull request   | CI job    | Review before merge, one place for secrets | CI minutes plus model calls per PR                |
| Release branch | CI job    | Hard gate on coverage                      | Cheap, no model calls                             |
| Runtime        | CMS       | Content changes without a rebuild          | Hosted dependency                                 |

## Pre-push: fastest loop

Husky runs the fill before the push, so translations ship with the strings that need them.

```bash fileName=".husky/pre-push"
npx intlayer build
npx intlayer fill --unpushed --mode complete
```

`--unpushed` limits the work to content not pushed yet, so a push does not take a minute. `--mode complete` fills only what is missing, so a reviewed translation is never replaced.

For a monorepo, scope each app:

```bash fileName=".husky/pre-push"
npx intlayer build --base-dir ./app1
npx intlayer fill --base-dir ./app1 --unpushed --mode complete
npx intlayer build --base-dir ./app2
npx intlayer fill --base-dir ./app2 --unpushed --mode complete
```

The downside: every developer needs an API key, and whoever pushes pays. Most teams move this to CI once they are more than a few developers.

## Pull request: fill where the review is

The same work in GitHub Actions, scoped to the diff:

```yaml fileName=".github/workflows/intlayer-translate.yml"
name: Intlayer Auto-Fill
on:
  pull_request:
    branches: ["main"]

permissions:
  contents: write
  pull-requests: write

concurrency:
  group: "autofill-${{ github.ref }}"
  cancel-in-progress: true

jobs:
  autofill:
    runs-on: ubuntu-latest
    env:
      AI_PROVIDER: openai
      AI_MODEL: gpt-5.6-terra
      AI_API_KEY: ${{ secrets.AI_API_KEY }}
    steps:
      - uses: actions/checkout@v4
        with:
          persist-credentials: true
          fetch-depth: 0
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm install
      - run: npx intlayer build
      - run: npx intlayer fill --git-diff --mode complete --provider $AI_PROVIDER --model $AI_MODEL --api-key $AI_API_KEY
      - name: Commit
        run: |
          if [ -n "$(git status --porcelain)" ]; then
            git config --local user.email "action@github.com"
            git config --local user.name "GitHub Action"
            git add .
            git commit -m "chore: auto-fill missing translations [skip ci]"
            git push origin HEAD:${{ github.head_ref }}
          fi
```

Four details matter:

- **`fetch-depth: 0`** is required by `--git-diff`. A shallow clone has no base to diff against, and the fill silently covers nothing.
- **`[skip ci]` in the commit message** stops the workflow from retriggering itself. Without it, each commit starts a run that commits again, which can burn a CI budget overnight.
- **`concurrency` with `cancel-in-progress`** stops two pushes from writing the same files at once.
- **`--git-diff`** scopes the fill to what changed in the PR. Omit it and you re-translate the whole catalog on every run.

The translations land as a commit on the PR branch, so the reviewer sees them in the diff. That is why you fill here and not after merge.

## Release branch: the gate

The gate needs no model access and should be fast.

```yaml fileName=".github/workflows/ci.yml"
- run: npm run test:i18n
```

The script runs a test that asserts coverage:

```ts fileName="i18n.test.ts"
import { listMissingTranslations } from "intlayer/cli";

test("has no missing required locales", async () => {
  const result = await listMissingTranslations();
  if (result.missingRequiredLocales.length > 0) {
    console.log(result.missingTranslations);
  }
  expect(result.missingRequiredLocales).toHaveLength(0);
});
```

`npx intlayer content test` prints a report and exits with code 1 when a required locale is missing, so it can gate too. The test keeps the check inside your test suite. More in [finding missing translations](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/detecting_missing_translations.md).

- [finding missing translations](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/detecting_missing_translations.md)

## `requiredLocales` is what makes the gate survivable

A gate that demands all eighteen locales blocks every release until the slowest language is done, and someone disables it within a month.

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    requiredLocales: [Locales.ENGLISH],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

Declare the locales you serve and require only those that should block a release. The others are filled later.

## Taking translations out of the repo entirely

You can also declare one locale in code and manage the rest in the CMS with Live Sync. Content changes then need no rebuild, so copy and deploys move separately.

```ts fileName="intlayer.config.ts"
const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH, Locales.FRENCH],
    requiredLocales: [Locales.ENGLISH],
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveSync: {
    enabled: true,
  },
};

export default config;
```

This suits teams where non-developers own the copy. The trade-off: editors work on their own, but a git checkout no longer shows everything the app renders. Details in the [CMS documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_studio.md).

- [CMS documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_studio.md)

`clientSecret` is a server-side credential. Keep it in CI secrets and your server environment, never in a client bundle.

## The honest limitation

All of this automates _coverage_, not _quality_. After a machine fill the audit goes green because the key has a value, even if nobody read it.

That is fine for an internal tool, a changelog or a beta locale. Have a human review pricing, legal copy, payment errors and anything a customer reads before deciding. Use `--mode complete` everywhere so a later run never overwrites a reviewed string.

Give the model context so its output stays consistent:

```ts
ai: {
  applicationContext: "B2B invoicing app. Formal register. Never translate the product name.",
}
```

## Common mistakes

- **No `[skip ci]` on the auto-commit.** The job retriggers itself in a loop.
- **Shallow clone with `--git-diff`.** No base to diff, so nothing is filled and nothing complains.
- **Filling the whole catalog every run.** Scope with `--git-diff` or `--unpushed` or watch the bill.
- **Expecting the CLI test to fail on optional locales.** It exits 1 only for required ones.
- **Requiring every locale.** Someone removes the gate the first time it blocks a release.
- **A fill job with no gate anywhere.** Nothing ever fails, so machine copy reaches production unreviewed.
- **Model API keys in the repo.** They belong in CI secrets, same as `clientSecret`.

## Going further

- [CI/CD: auto-generating translations with Husky, GitHub Actions and the CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/CI_CD.md)
- [Testing your content and gating a build on coverage](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/testing.md)
- [autoFill: generating per-locale declaration files](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/autoFill.md)
- [Configuration reference: `locales`, `requiredLocales`, `editor`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/configuration.md)
- [Benchmark reports across frameworks](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/benchmark/index.md)
- [Drop-in i18next compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/i18next.md)
- [How to find missing translations](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/detecting_missing_translations.md)
- [How to test translations without brittle tests](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18n_testing_strategies.md)
