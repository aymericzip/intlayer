---
createdAt: 2025-07-27
updatedAt: 2026-12-26
priority: 8
title: "Контент в зависимости от пола в Intlayer"
description: "Адаптируйте сообщения к полу читателя с узлом gender() в Intlayer: мужской, женский и вариант по умолчанию в одном месте."
keywords:
  - Контент на основе пола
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
  - gender
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Примеры JSON используют ключ `$gender`, который заменяет `nodeType`"
  - version: 5.7.2
    date: 2025-07-27
    changes: "Введение контента, основанного на поле"
author: aymericzip
---

# Контент на основе пола / Пол в Intlayer

## Как работает пол

Функция `gender()` сопоставляет значения пола (`male`, `female`) с контентом. В React Intlayer и Next Intlayer пол, переданный во время выполнения, выбирает нужный контент.

## Настройка контента на основе пола

Объявите варианты по полу в файле контента:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { gender, type Dictionary } from "intlayer";

const myGenderContent = {
  key: "my-key",
  content: {
    myGender: gender({
      male: "мой контент для мужчин",
      female: "мой контент для женщин",
      fallback: "мой контент, когда пол не указан", // Необязательно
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
        "male": "мой контент для мужчин",
        "female": "мой контент для женщин",
        "fallback": "мой контент, когда пол не указан", // Необязательно
      },
    },
  },
}
```

> В файлах `.content.json` и `.content.yaml` ключ `$gender` объявляет узел пола, как `gender()` в TypeScript. См. [Узлы контента в JSON и YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md#узлы-контента-в-json-и-yaml).

> Без `fallback` при отсутствующем или неизвестном поле используется последний объявленный ключ.

## Использование контента на основе пола с React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Вызовите узел, возвращённый `useIntlayer` (из `react-intlayer`), передав пол:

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

В Client Component получите его через `useIntlayer`:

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

Получите его через `useIntlayer`:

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

Получите его через `useIntlayer`, а к store обращайтесь через `$`:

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

Получите его через `useIntlayer`:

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

Получите его через `useIntlayer`:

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

Получите его через `useIntlayer`:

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

В `vanilla-intlayer` получите его через `useIntlayer`:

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

## Часто задаваемые вопросы

<FAQ>

<Question title="Как обработать небинарный или неизвестный гендер в Intlayer?">

Узел `gender()` знает `male`, `female` и `fallback`. Напишите в `fallback` гендерно-нейтральное предложение: оно используется, когда гендер отсутствует или неизвестен. Если продукт хранит больше значений и каждому нужен свой текст, используйте [узел `select()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/select.md), который принимает любой строковый вариант.

</Question>

<Question title="Как переводить сообщения с учётом рода на французский, испанский и другие языки?">

Поместите `t()` в каждый вариант гендера. Языки, в которых предложение не изменяется по роду, повторяют один и тот же текст:

```ts
welcome: gender({
  male: t({ en: "Welcome", fr: "Bienvenu" }),
  female: t({ en: "Welcome", fr: "Bienvenue" }),
  fallback: t({ en: "Welcome", fr: "Bienvenue à vous" }),
});
```

</Question>

<Question title="Можно ли совместить гендер с переменной, например именем пользователя?">

Да. Объявите каждый вариант с [`insert()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/insertion.md), например `female: insert("{{name}} updated her profile")`. В компоненте сначала выберите гендер, затем передайте значения: `profileUpdate("female")({ name: "Alice" })`. Можно также обернуть `t()` в `insert()`, чтобы перевести каждый вариант.

</Question>

</FAQ>

## Дополнительные ресурсы

- [Документация Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md)
- [Документация React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_create_react_app.md)
- [Документация Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nextjs_15.md)
