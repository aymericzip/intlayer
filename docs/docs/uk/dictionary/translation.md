---
createdAt: 2025-08-23
updatedAt: 2026-12-26
priority: 8
title: "Переклади: функція t()"
description: "Оголошуйте переклади за локалями функцією t() в Intlayer: перевірка типів повідомить про відсутні локалі під час збирання."
keywords:
  - Переклад
  - Інтернаціоналізація
  - Документація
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
    changes: "У JSON-прикладах використовується ключ `$t`, який замінює `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Ініціалізація історії"
author: aymericzip
---

# Переклад

## Визначення перекладів

`t` оголошує контент кількома мовами. Якщо перекладу бракує, TypeScript видає помилку.

Приклад:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

interface Content {
  welcomeMessage: string;
}

export default {
  key: "multi-lang",
  content: {
    welcomeMessage: t({
      uk: "Ласкаво просимо до нашого застосунку",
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
        "uk": "Ласкаво просимо до нашого застосунку",
        "en": "Welcome to our application",
        "fr": "Bienvenue dans notre application",
        "es": "Bienvenido a nuestra aplicación"
      }
    }
  }
}
```

> У файлах `.content.json` і `.content.yaml` ключ `$t` оголошує переклад, як це робить `t()` у TypeScript. Див. [Вузли контенту в JSON і YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md#вузли-контенту-в-json-і-yaml).

## Налаштування локалей

Задайте підтримувані мови в `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

## Використання перекладів у React-компонентах

<Tabs group="framework">
  <Tab label="React" value="react">

У компонентах React, з `react-intlayer`:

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

Компонент відображає переклад для поточної локалі.

  </Tab>
  <Tab label="Next.js" value="nextjs">

З `next-intlayer`, у React Server Components або Client Components. Приклад Client Component:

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

У компонентах Vue, з `vue-intlayer`:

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

Хук повертає Svelte store. У компонентах Svelte, з `svelte-intlayer`:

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

У компонентах Preact, з `preact-intlayer`:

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

У компонентах SolidJS, з `solid-intlayer`:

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

У компонентах Angular, з `angular-intlayer`:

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

З `vanilla-intlayer` підпишіться на зміни контенту:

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

## Поширені запитання

<FAQ>

<Question title="Що відбувається, якщо для локалі в Intlayer бракує перекладу?">

TypeScript повідомляє про помилку для кожної відсутньої обов'язкової локалі. За замовчуванням усі локалі з `locales` обов'язкові, і список можна звузити через `requiredLocales` або послабити перевірку через `strictMode`. Під час виконання Intlayer переходить на локаль за замовчуванням, тож користувач усе одно бачить контент. Див. [довідник із конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md).

</Question>

<Question title="Чи може функція Intlayer `t()` перекладати об'єкти та масиви, а не лише strings?">

Так. Кожна локаль вузла `t()` може містити string, об'єкт, масив або інший вузол контенту, як-от `plural()` чи `gender()`. Зберігайте однакову структуру в кожній локалі, щоб значення, яке ви читаєте в компоненті, залишалося типізованим. Для частково перекладених об'єктів Intlayer заповнює відсутні ключі з fallback-локалі.

</Question>

<Question title="Як працювати з регіональними варіантами, як-от `en-GB` чи `fr-CA`, в Intlayer?">

Оголосіть регіональну локаль у `locales`, а потім додайте її ключ у `t()`. Intlayer спершу шукає точну локаль (`en-GB`), потім базову мову (`en`), потім локаль за замовчуванням. Для об'єктного контенту регіональний запис може містити лише ключі, що відрізняються, а решта береться з `en`. Якщо варіант є обов'язковою локаллю, TypeScript усе одно очікує її ключ.

</Question>

</FAQ>
