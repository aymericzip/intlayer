---
createdAt: 2025-02-07
updatedAt: 2026-12-26
priority: 8
title: "Умовний контент в Intlayer"
description: "Показуйте різний контент залежно від булевої умови за допомогою вузла cond() в Intlayer: оголошується один раз і обчислюється під час рендерингу."
keywords:
  - Умовний вміст
  - Динамічне відображення
  - Документація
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
    changes: "У JSON-прикладах використовується ключ `$cond`, який замінює `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Ініціалізація історії"
author: aymericzip
---

# Умовний вміст / Умова в Intlayer

## Як працює умова

Функція `cond()` зіставляє умову (зазвичай boolean) з контентом. У React Intlayer та Next Intlayer значення, передане під час виконання, обирає відповідний контент.

## Налаштування умовного контенту

Оголосіть умови у файлі контенту:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { cond, type Dictionary } from "intlayer";

const myConditionalContent = {
  key: "my-key",
  content: {
    myCondition: cond({
      true: "мій контент, коли це true",
      false: "мій контент, коли це false",
      fallback: "мій контент, коли перевірка умови не спрацювала", // Необов'язково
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
        "true": "мій контент, коли це true",
        "false": "мій контент, коли це false",
        "fallback": "мій контент, коли умова не виконується", // Необов'язково
      },
    },
  },
}
```

> У файлах `.content.json` і `.content.yaml` ключ `$cond` оголошує умову, як це робить `cond()` у TypeScript. Див. [Вузли контенту в JSON і YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md#вузли-контенту-в-json-і-yaml).

> Без `fallback`, якщо умова не збігається, використовується останній оголошений ключ.

## Використання умовного контенту в React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Викличте вузол, повернений `useIntlayer` (з `react-intlayer`), передавши умову:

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

У Client Component отримайте його через `useIntlayer`:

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

Отримайте його через `useIntlayer`:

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

Отримайте його через `useIntlayer`, а до store звертайтеся через `$`:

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

Отримайте його через `useIntlayer`:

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

Отримайте його через `useIntlayer`:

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

Отримайте його через `useIntlayer`:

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

У `vanilla-intlayer` отримайте його через `useIntlayer`:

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

## Поширені запитання

<FAQ>

<Question title="Як перекласти умовне повідомлення, наприклад увійшов чи вийшов, у React?">

Використайте `t()` всередині кожної гілки `cond()`, а потім передайте boolean зі свого компонента:

```ts
status: cond({
  true: t({ en: "Signed in", fr: "Connecté" }),
  false: t({ en: "Signed out", fr: "Déconnecté" }),
});
```

`status(isLoggedIn)` повертає відповідний текст поточною локаллю.

</Question>

<Question title="Яка різниця між `cond()`, `enu()` та `select()` в Intlayer?">

Різниця в значенні, яке ви передаєте. `cond()` приймає boolean, `enu()` приймає число і зіставляє точні значення або діапазони, а `select()` приймає string, наприклад статус чи роль. Для чоловічих і жіночих варіантів є також `gender()`. Див. [enumeration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/enumeration.md) та [select](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/select.md).

</Question>

<Question title="Чи можна передати в `cond()` об'єкт або користувацьку змінну?">

`cond()` очікує boolean, тому спершу перетворіть значення: `myCondition(Boolean(user))` або `myCondition(items.length > 0)`. Так перевірка залишається в коді застосунку, а обидва тексти у файлі контенту. Коли станів більше двох, наприклад завантаження, порожньо й готово, `select()` підходить краще за вкладені умови.

</Question>

</FAQ>

## Додаткові ресурси

- [Документація Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md)
- [Документація React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_create_react_app.md)
- [Документація Intlayer для Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nextjs_15.md)
