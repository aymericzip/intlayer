---
createdAt: 2026-09-02
updatedAt: 2026-12-26
priority: 8
title: "How to find missing translations before your users do"
description: Missing translations fail silently. Why fallback hides them, the four detection layers that actually work, and how to fail a build on an untranslated key.
keywords:
  - find missing translations
  - missing translation keys
  - i18n audit
  - untranslated strings
  - translation coverage
  - i18n lint
slugs:
  - blog
  - detecting-missing-translations
author: aymericzip
---

# How to find missing translations before your users do

A missing translation almost never throws. A Japanese user sees the English string, or a live page prints `checkout.summary.total`. Both pass code review, and a customer finds them before you do.

## Table of Contents

<TOC/>

## This applies whatever library you use

The detection layers below apply to i18next, react-i18next, next-intl, react-intl, vue-i18n, next-translate and Lingui alike: they resolve keys the same way and fail the same way.

The tooling is portable too. If your messages live in JSON catalogs, [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md) point Intlayer at those files. You get the audit, fill and test commands without moving content or changing an import:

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

If you want the runtime API to stay identical as well, the [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/index.md) alias `useTranslation`, `$t` and friends at the bundler level. The commands below are one implementation of the idea, not a requirement.

- [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/index.md)

## Why they are invisible

Every i18n library resolves a key the same way: active locale, then a default, then the key itself. That last step raises no error, no production warning and no failing test, because nothing treats a missing key as abnormal.

Fallback makes it worse. A page rendering in English looks fine to an English-speaking developer and to your automated checks. Only the person who cannot read it sees the bug.

The goal is to make a missing translation impossible to merge, rather than to handle it at runtime.

## The four places you can catch them

Each layer catches something the others cannot, so use more than one.

| Layer           | Catches                                      | Misses                                        |
| :-------------- | :------------------------------------------- | :-------------------------------------------- |
| Types           | Keys that do not exist at all                | A key that exists but is untranslated in `ja` |
| Lint            | Hardcoded strings never sent for translation | Keys missing from a catalog                   |
| Audit           | Locale coverage across every declared key    | Text that was never made translatable         |
| Rendering tests | Keys that resolve but render wrong           | Everything not covered by a test              |

Most teams miss the third row: keys are valid, but nothing checks that all eighteen locales have a value.

## Layer 1: make the key a type, not a string

`t("checkout.summry.total")` is a typo that compiles. With plain string keys, every rename is a runtime risk and every deletion leaves an orphan.

Typed keys make it a build error. `react-i18next` supports it through declaration merging, `next-intl` infers from your message shape, Lingui derives IDs from the source text, and Intlayer generates types from the declaration files. All work, with different amounts of setup.

Types are not enough on their own. They describe your default catalog and say nothing about whether Korean has a value.

## Layer 2: lint the strings that never became keys

Often the missing translation was never externalized. A hardcoded label does not exist for any catalog-based audit.

Intlayer's ESLint plugin covers this with `no-raw-text`, plus `no-unused-content` for the reverse case: content declared and no longer read by anything.

```js fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [
  ...intlayer.configs.recommended,
  {
    rules: {
      "intlayer/no-raw-text": "error",
      "intlayer/no-unused-content": "warn",
    },
  },
];
```

`no-unused-content` keeps catalogs from growing forever. Dead keys are not a correctness bug, but they inflate your translation vendor's invoice. Full rule list in the [ESLint plugin doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/eslint.md).

- [ESLint plugin doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/eslint.md)

## Layer 3: audit locale coverage

This layer answers the real question. Intlayer ships it as a CLI command:

```bash packageManager="npm"
npx intlayer content test
```

It reports which keys miss which locales, and in which file.

**It exits with code `1` when a required locale is missing**, so you can use it directly in CI. Gaps in other locales are reported but do not fail the build.

## Layer 4: assert it in the test suite

`listMissingTranslations()` returns the same audit as data, if you prefer the gate inside your tests.

```ts fileName="i18n.test.ts"
/* @vitest-environment node */
import { listMissingTranslations } from "intlayer/cli";
import { describe, expect, it } from "vitest";

describe("translations", () => {
  it("has no missing required locales", async () => {
    const result = await listMissingTranslations();

    if (result.missingRequiredLocales.length > 0) {
      console.log(result.missingTranslations);
    }

    expect(result.missingRequiredLocales).toHaveLength(0);
  });
});
```

It returns three fields:

- `missingTranslations`: per key, which locales are missing and from which file. This is what you print when the test fails.
- `missingLocales`: the union across every key.
- `missingRequiredLocales`: restricted to `requiredLocales` in your config, or all locales if you have not set it.

## Required locales are the useful knob

Shipping eighteen locales does not mean all must be complete to deploy. Most teams have a release-blocking tier and a best-effort tier.

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.JAPANESE,
      Locales.POLISH,
    ],
    requiredLocales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

Without `requiredLocales`, every declared locale is required and the build stays red until the last language lands. Teams then disable the check, which is worse than never having it.

## Finding the ones already in production

The layers above prevent new gaps. For a shipped app, two things help.

**Pseudolocalization.** Run a locale where every string is transformed, for example `[!!! Ĉĥéçķöũţ !!!]`. Anything still in plain English is hardcoded. Because it tests the rendered page, it finds in ten minutes what a catalog audit cannot see.

**Crawl your own site.** If you serve localized URLs, fetch a sample per locale and grep the HTML for your default-language strings. A page in `/ja/` containing "Add to cart" is either a missing translation or a fallback you did not know about.

```bash
curl -s https://example.com/ja/checkout | grep -c "Add to cart"
```

## Filling the gaps

Once you know what is missing, `intlayer fill` populates the empty entries, and the `autoFill` option can generate per-locale files as content is declared. See [autoFill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/autoFill.md).

- [autoFill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/autoFill.md)

Be aware that machine filling turns a _visible_ gap into an _invisible_ one: the key has a value, the audit goes green, and nobody reviews the wording. Use it to unblock a release, then have a human review anything a customer reads before deciding.

## Common mistakes

- **Treating fallback as a feature.** It is a rendering strategy. Nobody gets told about a silent English page.
- **Expecting CI to fail on any gap.** `intlayer content test` exits `1` only for missing required locales.
- **Requiring every locale.** The check gets disabled the first time a release is blocked by a half-finished language.
- **Auditing catalogs but never the rendered page.** Hardcoded strings are invisible to a catalog audit by definition.
- **Checking only the default locale in tests.** That is the one locale that cannot be missing.
- **Letting machine fill close the loop.** The audit is green and the copy unreviewed.

## Going further

- [Testing your content: CLI audit, programmatic API and UI assertions](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/testing.md)
- [ESLint plugin rules, including `no-raw-text` and `no-unused-content`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/eslint.md)
- [autoFill: generating per-locale declaration files](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/autoFill.md)
- [Configuration reference: `locales`, `requiredLocales`, `defaultLocale`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/configuration.md)
- [Benchmark reports across frameworks](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/benchmark/index.md)
- [Drop-in i18next compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/i18next.md)
- [What internationalization actually covers](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/what_is_internationalization.md)
- [Per-component vs centralized i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/per-component_vs_centralized_i18n.md)
