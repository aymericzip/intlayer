---
createdAt: 2025-02-07
updatedAt: 2026-12-26
priority: 8
title: "Conditional Content in Intlayer"
description: "Display different content based on a boolean condition with Intlayer's cond() node, declared once and resolved at render time."
keywords:
  - Conditional Content
  - Dynamic Rendering
  - Documentation
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - condition
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON examples use the `$cond` key, which replaces `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Init history"
author: aymericzip
---

# Conditional Content / Condition in Intlayer

## How Condition Works

The `cond()` function maps a condition (usually a boolean) to content. With React Intlayer or Next Intlayer, the value you pass at runtime picks the matching content.

## Setting Up Conditional Content

Declare the conditions in a content file:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { cond, type Dictionary } from "intlayer";

const myConditionalContent = {
  key: "my-key",
  content: {
    myCondition: cond({
      true: "my content when it's true",
      false: "my content when it's false",
      fallback: "my content when the condition fails", // Optional
    }),
  },
} satisfies Dictionary;

export default myConditionalContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myCondition": {
      "$cond": {
        "true": "my content when it's true",
        "false": "my content when it's false",
        "fallback": "my content when the condition fails", // Optional
      },
    },
  },
}
```

> In `.content.json` and `.content.yaml` files, the `$cond` key declares a condition, as `cond()` does in TypeScript. See [Content nodes in JSON and YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/content_file.md#content-nodes-in-json-and-yaml).

> Without `fallback`, the last declared key is used when the condition does not match.

## Using Conditional Content with React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Call the node returned by `useIntlayer` (from `react-intlayer`) with a condition:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const ConditionalComponent: FC = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Output: my content when it's true */
          myCondition(true)
        }
      </p>
      <p>
        {
          /* Output: my content when it's false */
          myCondition(false)
        }
      </p>
      <p>
        {
          /* Output: my content when the condition fails */
          myCondition("")
        }
      </p>
      <p>
        {
          /* Output: my content when the condition fails */
          myCondition(undefined)
        }
      </p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

In a Client Component, read it with `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const ConditionalComponent: FC = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>{myCondition(true)}</p>
      <p>{myCondition(false)}</p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Read it with `useIntlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myCondition } = useIntlayer("my-key");
</script>

<template>
  <div>
    <p>{{ myCondition(true) }}</p>
    <p>{{ myCondition(false) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Read it with `useIntlayer`, and access the store with `$`:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("my-key");
</script>

<div>
  <p>{$content.myCondition(true)}</p>
  <p>{$content.myCondition(false)}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Read it with `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const ConditionalComponent: FC = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>{myCondition(true)}</p>
      <p>{myCondition(false)}</p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Read it with `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const ConditionalComponent: Component = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>{myCondition(true)}</p>
      <p>{myCondition(false)}</p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Read it with `useIntlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-conditional",
  template: `
    <div>
      <p>{{ content().myCondition(true) }}</p>
      <p>{{ content().myCondition(false) }}</p>
    </div>
  `,
})
export class ConditionalComponent {
  content = useIntlayer("my-key");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

With `vanilla-intlayer`, read it with `useIntlayer`:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("my-key").onChange((newContent) => {
  document.getElementById("true-content")!.textContent =
    newContent.myCondition(true);
  document.getElementById("false-content")!.textContent =
    newContent.myCondition(false);
});

// Initial render
document.getElementById("true-content")!.textContent =
  content.myCondition(true);
document.getElementById("false-content")!.textContent =
  content.myCondition(false);
```

  </Tab>
</Tabs>

## Frequently Asked Questions

<FAQ>

<Question title="How do I translate a conditional message, such as logged in or logged out, in React?">

Use `t()` inside each branch of `cond()`, then pass the boolean from your component:

```ts
status: cond({
  true: t({ en: "Signed in", fr: "Connecté" }),
  false: t({ en: "Signed out", fr: "Déconnecté" }),
});
```

`status(isLoggedIn)` returns the matching text in the current locale.

</Question>

<Question title="What is the difference between `cond()`, `enu()` and `select()` in Intlayer?">

The difference is the value you pass. `cond()` takes a boolean, `enu()` takes a number and matches exact values or ranges, and `select()` takes a string such as a status or a role. For male and female variants there is also `gender()`. See [enumeration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/enumeration.md) and [select](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/select.md).

</Question>

<Question title="Can I pass an object or a user variable to `cond()`?">

`cond()` expects a boolean, so convert the value first: `myCondition(Boolean(user))` or `myCondition(items.length > 0)`. This keeps the test in your application code and the two texts in the content file. When there are more than two states, such as loading, empty and ready, `select()` is a better fit than nested conditions.

</Question>

</FAQ>

## Additional Resources

- [Intlayer CLI Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/index.md)
- [React Intlayer Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_create_react_app.md)
- [Next Intlayer Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_nextjs_15.md)
