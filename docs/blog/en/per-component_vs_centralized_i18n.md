---
createdAt: 2025-09-10
updatedAt: 2026-12-26
priority: 8
title: "Per-Component vs Centralized i18n in React"
description: Internationalization strategies in React compared, centralized, per-key and per-component, and how Intlayer handles them.
keywords:
  - i18n
  - React
  - Internationalization
  - Intlayer
  - Optimization
  - Bundle Size
slugs:
  - blog
  - per-component-vs-centralized-i18n
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=69s
---

# Per-Component vs. Centralized i18n

<iframe title="All About i18n: The Complete Guide to Web Internationalization" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=69&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Per-component i18n is not new. In Vue, `vue-i18n` supports [Single File Component (SFC) i18n](https://github.com/intlify/vue-i18n). Nuxt also offers [per-component translations](https://github.com/nuxt-modules/i18n), and Angular has a similar pattern with [Feature Modules](https://v17.angular.io/guide/feature-modules).

Flutter apps often do it too:

```bash
lib/
└── features/
    └── login/
        ├── login_screen.dart
        └── login_screen.i18n.dart  # <- Translations live here
```

```dart fileName='lib/features/login/login_screen.i18n.dart'
import 'package:i18n_extension/i18n_extension.dart';

extension Localization on String {
  static var _t = Translations.byText("en") +
      {
        "Hello": {
          "en": "Hello",
          "fr": "Bonjour",
        },
      };

  String get i18n => localize(this, _t);
}
```

In React, you mostly see other approaches, which I group in two categories:

<Columns>
  <Column>

**Centralized approach** (i18next, next-intl, react-intl, lingui)

- (without namespaces) reads content from a single source. By default, the app loads the content of all pages at startup.

  </Column>
  <Column>

**Granular approach** (intlayer, inlang)

- retrieve content per key or per component.

  </Column>

</Columns>

> I leave out compiler-based solutions, already covered here: [Compiler vs Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/compiler_vs_declarative_i18n.md).
> Compiler-based i18n (e.g. Lingui) automates the extraction and loading of content, and often shares the limitations of the other approaches.

- [Compiler vs Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/compiler_vs_declarative_i18n.md)

> The finer you retrieve content, the more state and logic you risk adding to your components.

Granular approaches are more flexible than centralized ones, often with a tradeoff. Even when those libraries advertise "tree shaking", you often end up loading a page in every language.

Broadly, the decision is:

- **More pages than languages** → Favor a granular approach
- **More languages than pages** → Lean toward a centralized approach

Library authors know these limits and offer workarounds: namespaces, dynamic JSON loading (`await import()`) or purging content at build time.

Cost of each choice on a theoretical app of 1 to 10 pages and 1 to 10 locales, at about 30 KB of text per page. Dynamic import cuts the locale axis, scoping cuts the page axis, and only both together stay flat.

![Theoretical content leakage by architecture](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

Dynamic loading also adds requests to your server. Each extra `useState` or hook means an extra server request.

> To limit this, group several content definitions under the same key and Intlayer merges them.

Of all these solutions, the centralized approach is clearly the most popular.

## So why is the Centralized approach so popular?

- i18next was the first solution to become widely used. It follows PHP and Java architectures (MVC), with a strict separation of concerns (content apart from code). It arrived in 2011 and set its standards before the shift to component-based architectures like React.
- Once a library is widely adopted, moving the ecosystem to other patterns is hard.
- Centralized files are easier to use with Translation Management Systems such as Crowdin, Phrase or Localized.
- Per-component logic is more complex and takes longer to build, especially to solve problems like locating the content.

> For where these libraries come from:

- [The history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/history_of_i18n.md)

## Ok, but why not just stick to a Centralized approach?

It can hurt your app:

- **Unused Data:**
  A page often loads the content of all other pages (90% unused in a 10-page app). Lazy load a modal? The i18n library still loads its strings first.
- **Performance:**
  On each re-render, every component is hydrated with a massive JSON payload, which hurts reactivity as the app grows.
- **Maintenance:**
  Large JSON files are painful. You jump across files to add a translation and check that none is missing and no **orphan keys** remain.
- **Design-system:**
  It clashes with design systems (e.g. a `LoginForm` component) and makes it harder to copy components across apps.

**"But we invented Namespaces!"**

Sure, and that is a big step forward. Compare the main bundle size of a Vite + React + React Router v7 + Intlayer setup on a simulated 20-page app.

The first example has no per-locale lazy loading and no namespace splitting. The second uses content purging and dynamic loading.

| Bundle not optimized                                                                                                      | Optimized bundle                                                                                       |
| ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| ![no optimized bundle](https://github.com/aymericzip/intlayer/blob/main/docs/assets/bundle_no_optimization.webp?raw=true) | ![optimized bundle](https://github.com/aymericzip/intlayer/blob/main/docs/assets/bundle.webp?raw=true) |

With namespaces, we moved from this structure:

```bash
locale/
├── en.json
├── fr.json
└── es.json
```

To this one:

```bash
locale/
├── en/
│   ├── common.json
│   ├── navbar.json
│   ├── footer.json
│   ├── home.json
│   └── about.json
├── fr/
│   └── ...
└── es/
    └── ...

```

Is it enough? Not really. You now have to manage precisely which content loads where.
Most projects skip this because of the complexity (see [next-i18next guide](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18n_using_next-i18next.md) for how much work just following good practices takes).
Those projects end up with the massive JSON loading described above.

- [next-i18next guide](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18n_using_next-i18next.md)

> This applies to all the centralized approaches above, not only i18next.

Not all granular approaches solve this either. `vue-i18n` SFC and `inlang`, for instance, do not lazy load translations per locale by themselves, so you trade one bundle size problem for another.

And without proper separation of concerns, it is much harder to extract translations and send them to translators for review.

## How Intlayer's per-component approach solves this

Intlayer works in steps:

1. **Declaration:** declare content anywhere in your codebase in `*.content.{ts|jsx|cjs|json|json5|...}` files. Concerns stay separated and content stays colocated. A content file can be per-locale or multilingual.
2. **Processing:** a build step runs the JS logic, handles missing translation fallbacks, generates TypeScript types, manages duplicated content, fetches content from your CMS, and more.
3. **Purging:** at app build, Intlayer purges unused content (a bit like Tailwind with classes) by replacing it as follows:

**Declaration:**

```tsx fileName="src/MyComponent.tsx"
export const MyComponent = () => {
  const content = useIntlayer("my-key");
  return <h1>{content.title}</h1>;
};
```

```tsx fileName="src/myComponent.content.ts"
export const {
  key: "my-key",
  content: t({
    en: { title: "My title" },
    fr: { title: "Mon titre" }
  })
}

```

**Processing:** Intlayer builds the dictionary from the `.content` file:

```json5 fileName=".intlayer/dynamic_dictionary/en/my-key.json"
{
  "key": "my-key",
  "content": { "title": "My title" },
}
```

**Replacement:** Intlayer transforms your component during the app build.

**- Static Import Mode:**

```tsx
// Representation of the component in JSX-like syntax
export const MyComponent = () => {
  const content = useDictionary({
    key: "my-key",
    content: {
      $t: {
        en: { title: "My title" },
        fr: { title: "Mon titre" },
      },
    },
  });

  return <h1>{content.title}</h1>;
};
```

**- Dynamic Import Mode:**

```tsx
// Representation of the component in JSX-like syntax
export const MyComponent = () => {
  const content = useDictionaryAsync({
    en: () =>
      import(".intlayer/dynamic_dictionary/en/my-key.json", {
        with: { type: "json" },
      }).then((mod) => mod.default),
    // Same for other languages
  });

  return <h1>{content.title}</h1>;
};
```

> `useDictionaryAsync` loads the localized JSON only when needed, with a Suspense-like mechanism.

**Key benefits of this per-component approach:**

- Content next to its component is easier to maintain: move a component to another app or design system, or delete its folder and the content goes too, as with your `.test` and `.stories` files.

- AI agents do not have to jump across many files. All translations of a component are in one place, which simplifies the task and saves tokens.

## Limitations

This approach has trade-offs:

- It is harder to connect to other l10n systems and tools.
- You get locked in (already true of any i18n solution, given its specific syntax).

That is why Intlayer tries to provide a full i18n toolset (100% free and OSS), including AI translation with your own AI provider and API keys. It can also synchronize your JSON files, mapping content to the ICU, vue-i18n or i18next message formats.
