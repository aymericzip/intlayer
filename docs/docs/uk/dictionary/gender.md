---
createdAt: 2025-07-27
updatedAt: 2026-12-26
priority: 8
title: "Контент залежно від статі в Intlayer"
description: "Адаптуйте повідомлення до статі читача за допомогою вузла gender() в Intlayer: чоловічий, жіночий і типовий варіанти в одному місці."
keywords:
  - Гендерно-орієнтований контент
  - Динамічний рендеринг
  - Документація
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - gender
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "У JSON-прикладах використовується ключ `$gender`, який замінює `nodeType`"
  - version: 5.7.2
    date: 2025-07-27
    changes: "Додано підтримку гендерно-залежного контенту"
author: aymericzip
---

# Гендерно-орієнтований контент / Гендер в Intlayer

## Як працює гендерна логіка

Функція `gender()` зіставляє значення статі (`male`, `female`) з контентом. У React Intlayer та Next Intlayer стать, передана під час виконання, обирає відповідний контент.

## Налаштування контенту, залежного від гендера

Оголосіть варіанти за статтю у файлі контенту:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { gender, type Dictionary } from "intlayer";

const myGenderContent = {
  key: "my-key",
  content: {
    myGender: gender({
      male: "мій контент для чоловіків",
      female: "мій контент для жінок",
      fallback: "мій контент, коли стать не вказана", // Необов'язково
    }),
  },
} satisfies Dictionary;

export default myGenderContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myGender": {
      "$gender": {
        "male": "мій контент для чоловіків",
        "female": "мій контент для жінок",
        "fallback": "мій контент, коли стать не вказана", // Необов'язково
      },
    },
  },
}
```

> У файлах `.content.json` і `.content.yaml` ключ `$gender` оголошує гендерний вузол, як це робить `gender()` у TypeScript. Див. [Вузли контенту в JSON і YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md#вузли-контенту-в-json-і-yaml).

> Без `fallback`, якщо стать відсутня або невідома, використовується останній оголошений ключ.

## Використання контенту за гендером у React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Викличте вузол, повернений `useIntlayer` (з `react-intlayer`), передавши стать:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Output: my content for male users */
          myGender("male")
        }
      </p>
      <p>
        {
          /* Output: my content for female users */
          myGender("female")
        }
      </p>
      <p>
        {
          /* Output: my content for male users */
          myGender("m")
        }
      </p>
      <p>
        {
          /* Output: my content for female users */
          myGender("f")
        }
      </p>
      <p>
        {
          /* Output: my content when gender is not specified */
          myGender("")
        }
      </p>
      <p>
        {
          /* Output: my content when gender is not specified */
          myGender(undefined)
        }
      </p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

У Client Component отримайте його через `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Отримайте його через `useIntlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myGender } = useIntlayer("my-key");
</script>

<template>
  <div>
    <p>{{ myGender("male") }}</p>
    <p>{{ myGender("female") }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Отримайте його через `useIntlayer`, а до store звертайтеся через `$`:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("my-key");
</script>

<div>
  <p>{$content.myGender("male")}</p>
  <p>{$content.myGender("female")}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Отримайте його через `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Отримайте його через `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const GenderComponent: Component = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Отримайте його через `useIntlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-gender",
  template: `
    <div>
      <p>{{ content().myGender("male") }}</p>
      <p>{{ content().myGender("female") }}</p>
    </div>
  `,
})
export class GenderComponent {
  content = useIntlayer("my-key");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

У `vanilla-intlayer` отримайте його через `useIntlayer`:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("my-key").onChange((newContent) => {
  document.getElementById("gender-male")!.textContent =
    newContent.myGender("male");
  document.getElementById("gender-female")!.textContent =
    newContent.myGender("female");
});

// Initial render
document.getElementById("gender-male")!.textContent = content.myGender("male");
document.getElementById("gender-female")!.textContent =
  content.myGender("female");
```

  </Tab>
</Tabs>

## Поширені запитання

<FAQ>

<Question title="Як обробити небінарну або невідому стать в Intlayer?">

Вузол `gender()` знає `male`, `female` та `fallback`. Напишіть у `fallback` гендерно нейтральне речення, і воно використовуватиметься, коли стать відсутня або невідома. Якщо ваш продукт зберігає більше значень і кожне потребує власного тексту, використовуйте [вузол `select()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/select.md), який приймає будь-який string як варіант.

</Question>

<Question title="Як перекладати повідомлення з урахуванням роду французькою, іспанською та іншими мовами?">

Помістіть `t()` всередину кожного гендерного варіанта. Мови, у яких речення не змінюється за родом, повторюють той самий текст:

```ts
welcome: gender({
  male: t({ en: "Welcome", fr: "Bienvenu" }),
  female: t({ en: "Welcome", fr: "Bienvenue" }),
  fallback: t({ en: "Welcome", fr: "Bienvenue à vous" }),
});
```

</Question>

<Question title="Чи можна поєднати стать і змінну, наприклад ім'я користувача?">

Так. Оголосіть кожен варіант через [`insert()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/insertion.md), наприклад `female: insert("{{name}} updated her profile")`. У компоненті спершу оберіть стать, а потім передайте значення: `profileUpdate("female")({ name: "Alice" })`. Можна також обгорнути `t()` в `insert()`, щоб перекласти кожен варіант.

</Question>

</FAQ>

## Додаткові ресурси

- [Документація Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md)
- [Документація React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_create_react_app.md)
- [Документація Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nextjs_15.md)
