---
createdAt: 2024-08-11
updatedAt: 2026-12-26
priority: 8
title: "Translation Content: The t() Function"
description: "Declare translations per locale with Intlayer's t() function, with type checking that flags missing locales at build time."
keywords:
  - Translation
  - Internationalisation
  - Documentation
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - translation
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON examples use the `$t` key, which replaces `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Init history"
author: aymericzip
---

# Translation

## Defining Translations

`t` declares content in several languages. TypeScript raises an error if a translation is missing.

Example:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

interface Content {
  welcomeMessage: string;
}

export default {
  key: "multi-lang",
  content: {
    welcomeMessage: t({
      en: "Welcome to our application",
      fr: "Bienvenue dans notre application",
      es: "Bienvenido a nuestra aplicación",
    }),
  },
} satisfies Dictionary<Content>;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "multi-lang",
  "content": {
    "welcomeMessage": {
      "$t": {
        "en": "Welcome to our application",
        "fr": "Bienvenue dans notre application",
        "es": "Bienvenido a nuestra aplicación"
      }
    }
  }
}
```

> In `.content.json` and `.content.yaml` files, the `$t` key declares a translation, as `t()` does in TypeScript. See [Content nodes in JSON and YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/content_file.md#content-nodes-in-json-and-yaml).

## Configuration for Locales

Set the supported languages in `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

## Using Translations in React Components

<Tabs group="framework">
  <Tab label="React" value="react">

In React components, with `react-intlayer`:

```jsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const MyComponent: FC = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

The component renders the translation of the current locale.

  </Tab>
  <Tab label="Next.js" value="nextjs">

With `next-intlayer`, in React Server Components or Client Components. Client Component example:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const MyComponent: FC = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

In Vue components, with `vue-intlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const content = useIntlayer("multi-lang");
</script>

<template>
  <div>
    <p>{{ content.welcomeMessage }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

The hook returns a Svelte store. In Svelte components, with `svelte-intlayer`:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("multi-lang");
</script>

<div>
  <p>{$content.welcomeMessage}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

In Preact components, with `preact-intlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const MyComponent: FC = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

In SolidJS components, with `solid-intlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const MyComponent: Component = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

In Angular components, with `angular-intlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-my-component",
  template: `
    <div>
      <p>{{ content().welcomeMessage }}</p>
    </div>
  `,
})
export class MyComponent {
  content = useIntlayer("multi-lang");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

With `vanilla-intlayer`, subscribe to content changes:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("multi-lang").onChange((newContent) => {
  document.getElementById("welcome-message")!.textContent = String(
    newContent.welcomeMessage
  );
});

// Initial render
document.getElementById("welcome-message")!.textContent = String(
  content.welcomeMessage
);
```

  </Tab>
</Tabs>

## Frequently Asked Questions

<FAQ>

<Question title="What happens if a translation is missing for a locale in Intlayer?">

TypeScript reports an error for any missing required locale. By default, every locale in `locales` is required, and you can narrow the list with `requiredLocales` or relax the check with `strictMode`. At runtime, Intlayer falls back to the default locale, so the user still sees content. See the [configuration reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/configuration.md).

</Question>

<Question title="Can Intlayer's `t()` function translate objects and arrays, not only strings?">

Yes. Each locale of a `t()` node can hold a string, an object, an array or another content node such as `plural()` or `gender()`. Keep the same shape in every locale so the value you read in your component stays typed. For partially translated objects, Intlayer fills the missing keys from the fallback locale.

</Question>

<Question title="How do I handle regional variants such as `en-GB` or `fr-CA` in Intlayer?">

Declare the regional locale in `locales`, then add its key to `t()`. Intlayer looks for the exact locale first (`en-GB`), then the base language (`en`), then the default locale. With object content, a regional entry can list only the keys that differ, and the others come from `en`. If the variant is a required locale, TypeScript still expects its key.

</Question>

</FAQ>
