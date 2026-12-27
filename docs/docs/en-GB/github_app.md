---
createdAt: 2026-12-27
updatedAt: 2026-12-27
priority: 6
title: "Intlayer GitHub App: Automate Translations in Pull Requests"
description: "Install the Intlayer GitHub App to translate missing content in your pull requests, check required locales and commit Intlayer Studio edits to your repository."
keywords:
  - GitHub App
  - GitHub Actions
  - Pull Request
  - Automated Translation
  - CI/CD
  - Intlayer
  - Localization
  - Development Tools
slugs:
  - doc
  - github-app
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Init history"
author: aymericzip
---

# GitHub App: Automate Translations in Your Pull Requests

The [Intlayer GitHub App](https://github.com/apps/intlayer-i18n) connects your repository to Intlayer. Once installed, it:

- opens a pull request with the workflows that translate and check your content,
- lets [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md) commit to the repositories you chose, without depending on the GitHub account of a team member.

Your code is built in your own GitHub Actions, not on the Intlayer servers.

## Set up the app

<Steps>

<Step number={1} title="Prepare your repository">

Your default branch needs an `intlayer.config` file. If you do not have one yet, run:

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

You can also install the app first: it opens its pull request once the file reaches the default branch.

</Step>

<Step number={2} title="Install the app">

The app is installed from its page on GitHub. This page is not the source code repository of Intlayer, and nothing is added to your computer or your dependencies.

1. Open the [Intlayer app page](https://github.com/apps/intlayer-i18n) and click **Install**.
2. Choose your account or organization.
3. Select **Only select repositories**, then the ones that use Intlayer.
4. Click **Install**.

GitHub gives the app access to these repositories only. The app then opens a pull request in each one that has an `intlayer.config` file.

In an organization, an owner may have to approve the installation.

</Step>

<Step number={3} title="Add an AI key">

The translation workflow needs access to an AI. In your repository, open **Settings → Secrets and variables → Actions** and add one of these:

- `AI_API_KEY`: the key of your AI provider. OpenAI is the default. To use another one, change `AI_PROVIDER` and `AI_MODEL` in `intlayer-fill.yml`.
- `INTLAYER_CLIENT_ID` and `INTLAYER_CLIENT_SECRET`: your [Studio access key](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/studio/access_keys.md). Also uncomment the matching lines in `intlayer-fill.yml`.

Without a key, the translation step is skipped and the workflow stays green.

</Step>

<Step number={4} title="Merge the pull request">

The app opens a pull request named **ci: add Intlayer workflows**. Review it, then merge it. It adds:

| File                                  | On each pull request                                                                                                                      |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `.github/workflows/intlayer-fill.yml` | Translates the missing content and commits it to the branch                                                                               |
| `.github/workflows/intlayer-test.yml` | Fails when a [required locale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/configuration.md) is missing translations |

The commands match your package manager and your monorepo, if you have one. Files that already exist are not changed.

</Step>

<Step number={5} title="Connect the repository to Studio" isOptional={true}>

Do this step to let Studio commit its edits to your repository, or run your pipeline when content changes.

1. Open [/projects#repository](https://studio.intlayer.org/projects#repository) and click **GitHub**.
2. Select the repository. Your GitHub account needs write access to it.
3. Turn on the options you want, such as **Commit Studio edits to the repository**.

<StudioView page="projects#repository" highlight="provider" />

If the repository was connected before you installed the app, disconnect it and connect it again. Studio then uses the app instead of your GitHub account.

</Step>

</Steps>

## Check that it works

Open a pull request that adds a text in your default language only. **Intlayer Fill** commits the missing translations to the branch.

## Permissions

| Permission        | Access         | Used to                                                                              |
| ----------------- | -------------- | ------------------------------------------------------------------------------------ |
| **Contents**      | Read and write | Find your configuration and commit the content                                       |
| **Pull requests** | Read and write | Open the setup pull request, and propose the Studio edits when a branch is protected |
| **Workflows**     | Read and write | Add the workflow files                                                               |
| **Metadata**      | Read-only      | Required by GitHub for every app                                                     |

To change the selected repositories or uninstall the app, open **Settings → Applications → Installed GitHub Apps** on GitHub. For an organization, open **Settings → GitHub Apps** in the organization.

## Frequently Asked Questions

<FAQ>

<Question title="Why did the app not open a pull request?">

The app does nothing when:

- the default branch has no `intlayer.config` file,
- both workflow files already exist,
- it already opened this pull request before, even if you closed it.

In the last case, add the workflows yourself with `npx intlayer init ci`.

</Question>

<Question title="Do I need the app to use Intlayer in GitHub Actions?">

No. `npx intlayer init ci` writes the same workflows. See [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/CI_CD.md).

</Question>

<Question title="Does it work with GitLab, Bitbucket or Codeberg?">

The app is for GitHub only. For the other providers, use `npx intlayer init ci --provider <gitlab|bitbucket|codeberg>`.

</Question>

<Question title="Why is my pull request waiting for its checks after the translations?">

The commit of **Intlayer Fill** does not start your workflows again. If your branch requires checks, push another commit to the pull request to run them.

</Question>

</FAQ>

## Related docs

- [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/CI_CD.md)
- [Studio projects](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/studio/projects.md)
- [Fill translations with the CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/fill.md)
