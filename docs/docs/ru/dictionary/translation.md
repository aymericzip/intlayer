---
createdAt: 2024-08-11
updatedAt: 2026-12-26
priority: 8
title: "Переводы: функция t()"
description: "Объявляйте переводы по локалям с функцией t() в Intlayer: проверка типов сообщит о недостающих локалях при сборке."
keywords:
  - Перевод
  - Интернационализация
  - Документация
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
    changes: "Примеры JSON используют ключ `$t`, который заменяет `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Инициализация истории"
author: aymericzip
---

# Перевод

## Определение переводов

`t` объявляет контент на нескольких языках. Если перевода не хватает, TypeScript выдаёт ошибку.

Пример:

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

> В файлах `.content.json` и `.content.yaml` ключ `$t` объявляет перевод, как `t()` в TypeScript. См. [Узлы контента в JSON и YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md#узлы-контента-в-json-и-yaml).

## Конфигурация локалей

Задайте поддерживаемые языки в `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

## Использование переводов в React-компонентах

<Tabs group="framework">
  <Tab label="React" value="react">

В компонентах React, с `react-intlayer`:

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

Компонент отображает перевод для текущей локали.

  </Tab>
  <Tab label="Next.js" value="nextjs">

С `next-intlayer`, в React Server Components или Client Components. Пример Client Component:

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

В компонентах Vue, с `vue-intlayer`:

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

Хук возвращает Svelte store. В компонентах Svelte, с `svelte-intlayer`:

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

В компонентах Preact, с `preact-intlayer`:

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

В компонентах SolidJS, с `solid-intlayer`:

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

В компонентах Angular, с `angular-intlayer`:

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

С `vanilla-intlayer` подпишитесь на изменения контента:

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

## Часто задаваемые вопросы

<FAQ>

<Question title="Что будет, если в Intlayer для локали нет перевода?">

TypeScript сообщает об ошибке для любой отсутствующей обязательной локали. По умолчанию обязательны все локали из `locales`, а список можно сузить через `requiredLocales` или ослабить проверку через `strictMode`. В runtime Intlayer откатывается к локали по умолчанию, так что пользователь всё равно видит контент. См. [справочник по конфигурации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md).

</Question>

<Question title="Может ли функция `t()` в Intlayer переводить объекты и массивы, а не только строки?">

Да. Каждая локаль узла `t()` может содержать строку, объект, массив или другой узел контента, например `plural()` или `gender()`. Сохраняйте одну и ту же структуру во всех локалях, чтобы читаемое в компоненте значение оставалось типизированным. Для частично переведённых объектов Intlayer дополняет недостающие ключи из fallback-локали.

</Question>

<Question title="Как поддерживать региональные варианты вроде `en-GB` или `fr-CA` в Intlayer?">

Объявите региональную локаль в `locales` и добавьте её ключ в `t()`. Intlayer ищет сначала точную локаль (`en-GB`), затем базовый язык (`en`), затем локаль по умолчанию. Для объектного контента в региональной записи можно указать только отличающиеся ключи, а остальные берутся из `en`. Если вариант является обязательной локалью, TypeScript всё равно ожидает его ключ.

</Question>

</FAQ>
