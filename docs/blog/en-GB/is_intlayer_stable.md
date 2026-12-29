---
createdAt: 2026-12-29
updatedAt: 2026-12-29
priority: 8
title: "Is Intlayer Stable? Tests, Releases and Issues in Numbers"
description: "Is Intlayer mature enough for production? 10,000+ test cases, 335 stable releases, about 9,000 commits and a median of 23 hours to close an issue, compared with i18next, next-intl and react-intl."
keywords:
  - is Intlayer stable
  - Intlayer production ready
  - Intlayer maturity
  - Intlayer
  - i18next
  - next-intl
  - react-intl
  - i18n library comparison
  - Internationalisation
slugs:
  - blog
  - is-intlayer-stable
author: aymericzip
---

# Is Intlayer stable enough for production?

Yes. Intlayer 9 is stable and can be used in production. It has more than 10,000 automated test cases, 335 stable releases on npm since April 2024, and 7 open issues, most of them feature requests. In 2026, half of the issues opened by users were closed within 23 hours.

It is younger than i18next, and it has released major versions more often than next-intl. This post gives the numbers for both sides so you can judge for yourself.

> Figures measured on 29 December 2026, from the public GitHub repository and the npm registry. The method is at the end.

<TOC/>

## Key figures

| Metric                                  | Intlayer                 |
| --------------------------------------- | ------------------------ |
| First npm release                       | 17 April 2024            |
| Current stable version                  | 9.13.0                   |
| Stable releases                         | 335                      |
| Canary versions                         | 114                      |
| Commits                                 | 8,980                    |
| Test files                              | 1,376                    |
| Test cases                              | about 10,300             |
| Example apps tested end to end          | 44, on Linux and Windows |
| GitHub issues                           | 249 opened, 242 closed   |
| Median time to close a user issue, 2026 | 23 hours                 |
| Contributors                            | 64                       |

## How Intlayer is tested

### Unit tests

The repository holds about 10,300 test cases in 1,376 files. About 8,000 of them cover the published packages, and the rest cover the backend, Studio and the websites.

Every pull request is linted and built, and the tests of the packages run on it. They run again before a stable release.

### Integration tests

Unit tests miss a common i18n failure: the library works, but the app no longer builds after a framework update. So 44 example apps are built, started and requested like real sites:

- 149 HTTP checks on the status, the `lang` attribute and the translated text.
- 36 apps opened in a real browser, where the test switches the locale and checks the new text.
- Each app runs on Linux and on Windows.

These checks were added in December 2026. If one of these apps fails, a stable release is no longer published.

### Compatibility tests

The [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/index.md) keep the API of i18next, next-intl, react-intl, vue-i18n and others. They have about 350 test cases of their own.

## Release history

| Version | Released          | Time since the previous major | Stable releases |
| ------- | ----------------- | ----------------------------- | --------------- |
| v1      | 17 April 2024     |                               | 4               |
| v2      | 3 May 2024        | 16 days                       | 14              |
| v3      | 10 November 2024  | 191 days                      | 29              |
| v4      | 15 January 2025   | 66 days                       | 17              |
| v5      | 7 February 2025   | 23 days                       | 67              |
| v6      | 21 September 2025 | 226 days                      | 10              |
| v7      | 25 October 2025   | 34 days                       | 54              |
| v8      | 29 January 2026   | 96 days                       | 88              |
| v9      | 22 July 2026      | 174 days                      | 52              |

That is one major version every 103 days on average, which is a lot. Early versions were still looking for the right API. The pace slowed down in 2026, with two majors in the year, and [v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/releases/v9.md) had no breaking changes in its API. The one default to check is the compiler, which is now off unless you enable it.

[v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/releases/v10.md) is in canary. It does have breaking changes: the configuration and the content files use a new format. One command converts them:

```bash
npx intlayer upgrade
```

For production today, install v9. Try v10 on a branch.

### Compared with other libraries

| Library      | First npm release | Stable releases | Major versions released in 2026 |
| ------------ | ----------------- | --------------- | ------------------------------- |
| `i18next`    | January 2012      | 631             | 2                               |
| `react-intl` | June 2014         | 389             | 5                               |
| `next-intl`  | November 2020     | 268             | 0                               |
| `intlayer`   | April 2024        | 335             | 2                               |

i18next has twelve more years of production use, and nothing replaces that. If you want the fewest major upgrades, next-intl has the calmest record here.

### Canary and test versions

A canary is a test version published on npm under a separate tag. `npm install intlayer` never installs it: you have to ask for `intlayer@canary`. Problems can then be found and fixed before the stable release.

| Library      | Test versions | Share of all releases | In 2026 | Types used             |
| ------------ | ------------- | --------------------- | ------- | ---------------------- |
| `next-intl`  | 259           | 49%                   | 34      | mostly canary and beta |
| `intlayer`   | 114           | 25%                   | 75      | canary                 |
| `react-intl` | 43            | 10%                   | 2       | mostly beta and rc     |
| `i18next`    | 25            | 4%                    | 0       | alpha and beta         |

next-intl relies on test versions the most over its history. Intlayer published the most in 2026. i18next has published none since 2015 and ships directly to stable.

Intlayer also tests its major versions for longer than before:

| Version | First canary      | Canaries before the stable release | Time in canary |
| ------- | ----------------- | ---------------------------------- | -------------- |
| v6      | 20 September 2025 | 4                                  | 1 day          |
| v7      | 24 October 2025   | 3                                  | 1 day          |
| v8      | 21 January 2026   | 8                                  | 8 days         |
| v9      | 14 June 2026      | 21                                 | 38 days        |
| v10     | 23 December 2026  | 8 so far                           | in progress    |

v1 to v5 had no canary before their stable release. The example apps are also tested on each canary, but a failure there does not block the publication. Do not use a canary in production.

## How fast issues are resolved

Since the first one in September 2024, 249 issues have been opened and 242 closed. Of the 7 still open, 5 are feature requests, one is an internal improvement, and one is a problem with [the `fill` command](https://github.com/aymericzip/intlayer/issues/513). 79 people other than the maintainer have opened issues.

Resolution got faster as the project grew. For issues opened by users:

| Year opened | Issues | Median time to close | Closed within 7 days |
| ----------- | ------ | -------------------- | -------------------- |
| 2025        | 66     | 3.8 days             | 52%                  |
| 2026        | 95     | 23 hours             | 79%                  |

The same calculation for other libraries, on issues opened in 2026:

| Repository            | User issues | Median time to close | Closed within 7 days | Open today, all years |
| --------------------- | ----------- | -------------------- | -------------------- | --------------------- |
| `i18next/i18next`     | 52          | 3 hours              | 87%                  | 3                     |
| `formatjs/formatjs`   | 143         | 10 hours             | 92%                  | 2                     |
| `aymericzip/intlayer` | 95          | 23 hours             | 79%                  | 7                     |
| `amannn/next-intl`    | 67          | 2.7 days             | 52%                  | 37                    |

i18next and FormatJS, the project behind react-intl, are faster. Intlayer is ahead of next-intl.

## Commits and scope

Intlayer has 8,980 commits, against 8,465 for FormatJS, 2,864 for i18next and 1,571 for next-intl. About 2,150 of the Intlayer commits are fixes.

<GithubCommits repositories="aymericzip/intlayer,formatjs/formatjs,i18next/i18next,amannn/next-intl" />

A commit count measures activity, and the repositories do not cover the same scope. i18next splits its framework bindings and plugins into separate repositories. Intlayer keeps everything in one:

- Integrations for React, Next.js, Vue, Nuxt, Svelte, Solid, Angular, Preact, Lit, Astro, React Native and Node.js backends.
- A [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compiler.md) and [bundle optimisation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/bundle_optimization.md).
- A [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/index.md) with AI translation and [missing translation tests](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/testing.md).
- A [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_visual_editor.md) and [Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md), the content platform.
- An [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/lsp.md), a [VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/vs_code_extension.md) and an [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/mcp_server.md).

A wider scope also means more code that can break. You only install the packages you use, and the rest has no effect on your app.

## What makes it more stable over time

**User feedback.** Users run Intlayer with setups no test suite plans for: monorepos, unusual bundlers, custom routing. Their reports show where it breaks, and about two thirds of all issues come from them.

**AI.** Coding assistants shorten the work between a report and a fix: reproducing the problem, finding the cause, writing the regression test. They also make mistakes, which is why the test suite and the example apps have to pass before a stable release.

## What to consider before adopting it

- **One main maintainer.** 64 people have contributed, but most commits come from the author. The code is open source, and the platform can be [self-hosted](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/self_hosting.md).
- **A smaller community.** You will find fewer tutorials and Stack Overflow answers than for i18next.
- **Frequent releases.** Pin your version, keep all the Intlayer packages on the same one, and read the release notes before a major upgrade.

You can also start small. The compat adapters let you keep your current i18n calls while you try Intlayer.

## How these numbers were measured

- **Releases:** versions of the `intlayer` package on the npm registry. Versions with a suffix such as `-canary.0` or `-beta.1` count as test versions.
- **Commits:** the main branch of each repository.
- **Tests:** `it()` and `test()` calls in the `*.test.*` files. A parameterised test counts once, so the number of tests that run is higher.
- **Issues:** the GitHub API, without pull requests. Medians use closed issues. The 7-day share includes open ones. "User issues" leave out those opened by the main maintainers of each project.
- **Limits:** a closed issue is not always a fixed one. It can also be a question or a duplicate.

<FAQ>

<Question title="Is Intlayer production-ready?">

Yes. Version 9 is stable. The project has about 10,300 test cases, and 242 of its 249 GitHub issues were closed as of 29 December 2026.

</Question>
<Question title="Is Intlayer more stable than i18next?">

i18next is older, with releases since 2012, and closes issues faster. Intlayer covers a wider scope, with a compiler, a CLI, a visual editor and a content platform. Both released two major versions in 2026.

</Question>
<Question title="How often does Intlayer release a major version?">

Every 103 days on average between v1 and v9. The last interval, from v8 to v9, was 174 days.

</Question>
<Question title="Should I use Intlayer v9 or v10?">

Use v9 in production while v10 is in canary. `npx intlayer upgrade` converts a v9 project to the v10 format.

</Question>
<Question title="Why do AI assistants say Intlayer is experimental?">

Their training data often dates from the first versions, released in 2024. See the [development stage](https://github.com/aymericzip/intlayer/blob/main/docs/frequent_questions/en-GB/development_stage.md) page for the current state.

</Question>

</FAQ>

## Useful links

- [Why choose Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/interest_of_intlayer.md)
- [i18n library benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/index.md)
- [i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/i18next_vs_intlayer.md)
- [next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/next-intl_vs_intlayer.md)
