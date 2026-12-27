---
createdAt: 2026-09-02
updatedAt: 2026-12-26
priority: 8
title: "How to test translations without writing brittle tests"
description: What is worth testing in an i18n app and what is not. Provider-based rendering tests, pseudolocalization, RTL and plural coverage, and the snapshot trap.
keywords:
  - test translations
  - i18n testing
  - testing library i18n
  - pseudolocalization
  - locale provider test
  - snapshot test i18n
slugs:
  - blog
  - i18n-testing-strategies
author: aymericzip
---

# How to test translations without writing brittle tests

Most i18n test suites fail in one of two ways, and both end with a suite nobody trusts. Some assert on literal copy, so every wording change breaks fifty tests and the team deletes them. Others render only the default locale and prove nothing about the other seventeen.

## Table of Contents

<TOC/>

## The patterns are library-agnostic

Every pattern below works on any i18n stack. Swap the provider for `I18nextProvider`, `NextIntlClientProvider` or `IntlProvider` and the tests stay the same, because they assert on rendered output, not on a library API.

The coverage tooling ports too. With [Content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md) pointed at your catalogs, or a [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/index.md) aliasing your current imports, the coverage assertion runs against the JSON you already have.

- [Content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md)
- [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/index.md)

## Decide what you are actually testing

You cannot test translation quality. No assertion tells you whether the German is idiomatic, and trying gives you a suite full of hardcoded strings.

Test the mechanical parts:

| Worth testing                              | Not worth testing               |
| :----------------------------------------- | :------------------------------ |
| Every required locale has a value          | Whether the wording is good     |
| The right locale reaches the component     | Exact copy of every label       |
| Plurals resolve for each category          | That a translator did their job |
| RTL locales set direction and mirror       | Every string in every locale    |
| Formatted dates and numbers use the locale | Third-party `Intl` correctness  |

Put coverage in one data-driven test, outside your component tests. See [finding missing translations](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/detecting_missing_translations.md). This post covers the rest.

- [finding missing translations](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/detecting_missing_translations.md)

## Render under a provider, assert on role

Mount the component inside a locale provider and query by role or test id, not by copy.

```tsx fileName="CartSummary.test.tsx"
import { render, screen } from "@testing-library/react";
import { IntlayerProvider } from "react-intlayer";
import { CartSummary } from "./CartSummary";

test("renders the summary heading in French", () => {
  render(
    <IntlayerProvider locale="fr-FR">
      <CartSummary />
    </IntlayerProvider>
  );

  expect(screen.getByRole("heading")).toBeInTheDocument();
});
```

`getByRole("heading")` survives a copy change, `getByText("Récapitulatif")` does not. Use the literal only when the string itself is under test, which is rare.

Attributes such as `aria-label` need the raw string, not a renderable node. In React, `useIntlayer` entries expose a `.value` field for that.

## Parameterize across locales

One test body run over every locale beats one test per locale.

```tsx fileName="direction.test.tsx"
import { getHTMLTextDir } from "intlayer";
import { render } from "@testing-library/react";
import { IntlayerProvider } from "react-intlayer";

describe.each(["en", "fr", "ja", "ar"])("locale %s", (locale) => {
  it("renders without falling back to the key", () => {
    const { container } = render(
      <IntlayerProvider locale={locale}>
        <CartSummary />
      </IntlayerProvider>
    );

    // A rendered key means the lookup failed.
    expect(container.textContent).not.toMatch(/^[a-z]+(\.[a-z]+)+$/);
  });

  it("sets the correct text direction", () => {
    expect(getHTMLTextDir(locale)).toBe(locale === "ar" ? "rtl" : "ltr");
  });
});
```

The first assertion is cheap and generic: if a lookup fails and your library renders the key, the DOM contains something shaped like `cart.summary.title`. It catches those bugs without naming a string.

## Pseudolocalization finds what catalogs cannot

Add a fake locale that transforms every string (`Checkout` becomes `[!!! Çĥéçķöũţ !!!]`), then render a page in it.

Anything still in plain English is hardcoded. Catalog-based checks cannot see it, since for them the string does not exist. The brackets also expand the text by roughly 30 percent, so layouts break before German breaks them.

Run it as a visual or end-to-end pass, since you have to look at the failure.

## Plurals need a test per category, not per language

Plural bugs hide because English has two forms and most developers only test those. Polish has four, Arabic six.

```ts fileName="plural.test.ts"
// Arabic exercises zero, one, two, few, many, other.
describe.each([0, 1, 2, 3, 11, 100])("count %i", (count) => {
  it("produces a non-empty string in Arabic", () => {
    expect(formatItems(count, "ar")).not.toBe("");
  });
});
```

Pick counts that hit each CLDR category of your worst-case language, not 1 and 2 everywhere. `Intl.PluralRules` gives the category of a number, so you can derive the sample set. More on the categories in [the ICU message format post](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/icu_message_format.md).

- [the ICU message format post](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/icu_message_format.md)

## The snapshot trap

A snapshot of a localized component encodes every string in it, so a translator fixing a typo in Portuguese turns the suite red, in a file no reviewer can evaluate. By the third time, someone runs `-u` without reading the diff, and the snapshots stop meaning anything.

If you want snapshots, take them in one locale only, as a structural check. Put everything locale-specific in explicit assertions.

## Test the negotiation, not just the rendering

The most common production i18n bug is the wrong locale being selected, more than a missing string: the URL says `/fr/`, the client reads `navigator.language`, and they disagree.

Test the resolution order as a pure function, apart from any component:

```ts fileName="locale-resolution.test.ts"
it("prefers the URL over the stored preference", () => {
  expect(resolveLocale({ url: "/fr/about", stored: "de", header: "ja" })).toBe(
    "fr"
  );
});

it("falls back to the header when the URL has no prefix", () => {
  expect(resolveLocale({ url: "/about", stored: null, header: "ja" })).toBe(
    "ja"
  );
});
```

Most codebases lack this test, the most valuable i18n test they could add, and it needs no DOM.

## What to run where

- **Unit**: locale negotiation, formatters, plural categories. Fast, no DOM.
- **Component**: one provider-based render per locale, asserting on roles and on the absence of raw keys.
- **Coverage**: one data-driven test asserting no missing required locales.
- **Visual or end-to-end**: pseudolocale pass and one RTL page, because those failures are visual.

Run the first three on every commit. The last is cheap nightly and expensive on every push.

## Common mistakes

- **Asserting on literal copy everywhere.** The suite gets deleted within a quarter.
- **Snapshotting localized components.** Translators break your build, reviewers rubber-stamp the update.
- **Testing only the default locale.** It is the one that cannot be missing.
- **Testing 1 and 2 for plurals.** Misses every category English does not have.
- **Mocking the i18n library away.** You then test that your mock returns strings.
- **Never testing negotiation.** The most common real-world failure, and the easiest to test.

## Going further

- [Testing your content: CLI audit, programmatic API and UI assertions](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/testing.md)
- [ESLint plugin: catching hardcoded strings and dead content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/eslint.md)
- [Formatters and locale utilities, including `getHTMLTextDir`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/formatters.md)
- [Benchmark reports across frameworks](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/benchmark/index.md)
- [Drop-in react-i18next compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/react-i18next.md)
- [How to find missing translations](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/detecting_missing_translations.md)
- [ICU message format: plurals, select and skeletons](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/icu_message_format.md)
