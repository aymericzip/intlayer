---
createdAt: 2024-03-07
updatedAt: 2026-12-26
priority: 8
title: "Make a React or Next.js Component Multilingual"
description: Learn how to declare and retrieve localised content to build a multilingual React or Next.js component with Intlayer.
keywords:
  - i18n
  - component
  - react
  - multilingual
  - next.js
  - intlayer
slugs:
  - doc
  - component
  - i18n
applicationTemplate: https://github.com/aymericzip/intlayer-vite-react-template
youtubeVideo: https://www.youtube.com/watch?v=dS9L7uJeak4
author: aymericzip
---

# How to make a component multilingual (i18n) with Intlayer

This guide shows the minimal steps to make a UI component multilingual in two common setups:

- React (Vite/SPA)
- Next.js (App Router)

## 1) Declare your content (shared for React and Next.js)

Create a content declaration file near your component. This keeps translations close to where they are used and enables type safety.

```ts fileName="component.content.ts"
import { t, type Dictionary } from "intlayer";

const componentContent = {
  key: "component-example",
  content: {
    title: t({
      en: "Hello",
      fr: "Bonjour",
      es: "Hola",
    }),
    description: t({
      en: "A multilingual React component",
      fr: "Un composant React multilingue",
      es: "Un componente React multilingüe",
    }),
  },
} satisfies Dictionary;

export default componentContent;
```

JSON is also supported if you prefer configuration files.

```json fileName="component.content.json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "component-example",
  "content": {
    "title": {
      "$t": { "en": "Hello", "fr": "Bonjour", "es": "Hola" }
    },
    "description": {
      "$t": {
        "en": "A multilingual React component",
        "fr": "Un composant React multilingue",
        "es": "Un componente React multilingüe"
      }
    }
  }
}
```

## 2) Retrieve your content

### Case A. React app (Vite/SPA)

Default approach: use `useIntlayer` to retrieve by key.

```tsx fileName="ComponentExample.tsx"
import { useIntlayer } from "react-intlayer";

export function ComponentExample() {
  const content = useIntlayer("component-example");
  return (
    <div>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </div>
  );
}
```

Server-side rendering or outside provider: use `react-intlayer/server` and pass an explicit `locale` when required.

```tsx fileName="ServerRenderedExample.tsx"
import { useIntlayer } from "react-intlayer/server";

export function ServerRenderedExample({ locale }: { locale: string }) {
  const content = useIntlayer("component-example", locale);
  return (
    <>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </>
  );
}
```

Alternative: `useDictionary` can read an entire declared object if you prefer collocating structure at the call site.

```tsx fileName="ComponentWithDictionary.tsx"
import { useDictionary } from "react-intlayer";
import componentContent from "./component.content";

export function ComponentWithDictionary() {
  const { title, description } = useDictionary(componentContent);
  return (
    <div>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );
}
```

### Case B. Next.js (App Router)

Prefer server components for data safety and performance. Use `useIntlayer` from `next-intlayer/server` in server files, and `useIntlayer` from `next-intlayer` in client components.

```tsx fileName="app/[locale]/example/ServerComponent.tsx"
import { useIntlayer } from "next-intlayer/server";

export default function ServerComponent() {
  const content = useIntlayer("component-example");
  return (
    <>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </>
  );
}
```

```tsx fileName="app/[locale]/example/ClientComponent.tsx"
"use client";

import { useIntlayer } from "next-intlayer";

export function ClientComponent() {
  const content = useIntlayer("component-example");
  return (
    <div>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </div>
  );
}
```

Tip: For page metadata and SEO, you can also fetch content using `getIntlayer` and generate multilingual URLs via `getMultilingualUrls`.

## Why Intlayer’s component approach is best

- **Collocation**: Content declarations live near components, reducing drift and improving reuse across design systems.
- **Type safety**: Keys and structures are strongly typed; missing translations surface at build-time rather than at runtime.
- **Server-first**: Works natively in server components for better security and performance.
- **Tree-shaking**: Only content used by the component is bundled, keeping payloads small in large applications.
- **DX & tooling**: Built-in middleware, SEO helpers, and optional Visual Editor/AI translations streamline everyday work.

See the comparisons and patterns in the Next.js-focused roundup: https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/next-i18next_vs_next-intl_vs_intlayer.md

## Frequently Asked Questions

<FAQ>

<Question title="How do I translate alt, placeholder or aria-label attributes in React?">

Read the `.value` of the content field, which is the plain string that HTML attributes expect:

```tsx
const content = useIntlayer("component-example");

return (
  <input
    placeholder={content.title.value}
    aria-label={content.description.value}
  />
);
```

Use the field without `.value` when you render it as a child, so the visual editor can still target it.

</Question>

<Question title="How do I add a variable to a translated string in React?">

Write a `{{name}}` placeholder in each translation and wrap them with `insert`, for example `insert(t({ en: "Hello {{name}}", fr: "Bonjour {{name}}" }))`. The field then becomes a function: call `content.greeting({ name: "Alice" })` in your component. Each language can place the variable where its grammar needs it. See [insertion](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/insertion.md).

</Question>

<Question title="How do I handle plurals in a multilingual React or Next.js component?">

Declare a `plural` node inside each language of `t`, with the categories that language uses (`one`, `few`, `many`, `other`). In the component, call the field with a count, such as `content.openings({ count: 3 })`. Intlayer picks the category with the rules of the current locale and replaces `{{count}}`. See [plurals](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/plurial.md).

</Question>

</FAQ>

## Related guides and references

- React setup (Vite): https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_vite+react.md
- React Router v7: https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_react_router_v7.md
- TanStack Start: https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_tanstack.md
- Next.js setup: https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_nextjs_16.md
- Why Intlayer vs. next-intl vs. next-i18next - https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/next-i18next_vs_next-intl_vs_intlayer.md

These pages include end-to-end setup, providers, routing, and SEO helpers.
