---
createdAt: 2025-02-07
updatedAt: 2026-12-26
priority: 8
title: "Условный контент в Intlayer"
description: "Показывайте разный контент в зависимости от булева условия с узлом cond() в Intlayer: объявляется один раз и вычисляется при рендеринге."
keywords:
  - Условный контент
  - Динамическое отображение
  - Документация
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
    changes: "Примеры JSON используют ключ `$cond`, который заменяет `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Инициализация истории"
author: aymericzip
---

# Условный Контент / Условие в Intlayer

## Как Работает Условие

Функция `cond()` сопоставляет условие (обычно boolean) с контентом. В React Intlayer и Next Intlayer значение, переданное во время выполнения, выбирает нужный контент.

## Настройка Условного Контента

Объявите условия в файле контента:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { cond, type Dictionary } from "intlayer";

const myConditionalContent = {
  key: "my-key",
  content: {
    myCondition: cond({
      true: "мой контент, когда условие истинно",
      false: "мой контент, когда условие ложно",
      fallback: "мой контент, когда условие не выполнено", // Необязательно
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
        "true": "мой контент, когда условие истинно",
        "false": "мой контент, когда условие ложно",
        "fallback": "мой контент, когда условие не выполнено", // Необязательно
      },
    },
  },
}
```

> В файлах `.content.json` и `.content.yaml` ключ `$cond` объявляет условие, как `cond()` в TypeScript. См. [Узлы контента в JSON и YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md#узлы-контента-в-json-и-yaml).

> Без `fallback` при несовпадении условия используется последний объявленный ключ.

## Использование Условного Контента

<Tabs group="framework">
  <Tab label="React" value="react">

Вызовите узел, возвращённый `useIntlayer` (из `react-intlayer`), передав условие:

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

В Client Component получите его через `useIntlayer`:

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

Получите его через `useIntlayer`:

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

Получите его через `useIntlayer`, а к store обращайтесь через `$`:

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

Получите его через `useIntlayer`:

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

Получите его через `useIntlayer`:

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

Получите его через `useIntlayer`:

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

В `vanilla-intlayer` получите его через `useIntlayer`:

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

## Часто задаваемые вопросы

<FAQ>

<Question title="Как перевести условное сообщение, например «вход выполнен» или «выход», в React?">

Используйте `t()` внутри каждой ветки `cond()`, а затем передайте boolean из компонента:

```ts
status: cond({
  true: t({ en: "Signed in", fr: "Connecté" }),
  false: t({ en: "Signed out", fr: "Déconnecté" }),
});
```

`status(isLoggedIn)` возвращает соответствующий текст на текущей локали.

</Question>

<Question title="Чем отличаются `cond()`, `enu()` и `select()` в Intlayer?">

Разница в передаваемом значении. `cond()` принимает boolean, `enu()` принимает число и сопоставляет точные значения или диапазоны, а `select()` принимает строку, например статус или роль. Для мужских и женских вариантов есть ещё `gender()`. См. [перечисления](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/enumeration.md) и [select](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/select.md).

</Question>

<Question title="Можно ли передать в `cond()` объект или пользовательскую переменную?">

`cond()` ожидает boolean, поэтому сначала преобразуйте значение: `myCondition(Boolean(user))` или `myCondition(items.length > 0)`. Так проверка остаётся в коде приложения, а два текста - в файле контента. Когда состояний больше двух, например загрузка, пусто и готово, `select()` подходит лучше, чем вложенные условия.

</Question>

</FAQ>

## Дополнительные Ресурсы

- [Документация Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md)
- [Документация React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_create_react_app.md)
- [Документация Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nextjs_15.md)
