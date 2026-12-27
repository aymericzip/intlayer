---
createdAt: 2026-05-04
updatedAt: 2026-12-26
priority: 8
title: "Множественное число: правила CLDR"
description: "Объявляйте формы множественного числа для каждой локали в Intlayer с категориями CLDR (zero, one, two, few, many, other), вычисляемыми по числу."
keywords:
  - Множественное число
  - Плюрализация
  - CLDR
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
  - plural
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Примеры JSON используют ключ `$plural`, который заменяет `nodeType`"
  - version: 8.8.0
    date: 2026-05-04
    changes: "Init history"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2357s
---

# Контент во множественном числе / Множественное число в Intlayer

<iframe title="Всё об i18n: полное руководство по интернационализации веба" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2357&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Как работает множественное число

Функция `plural` сопоставляет категории CLDR (`zero`, `one`, `two`, `few`, `many`, `other`) с контентом. Intlayer выбирает категорию по активной локали и числу с помощью [`Intl.PluralRules`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules).

В отличие от [`enu`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/enumeration.md), который выбирает контент на основе заданных вами числовых диапазонов, `plural` делегирует выбор правилам CLDR. Именно это позволяет масштабировать его на языки со сложными правилами множественного числа, такие как русский, польский, арабский или валлийский, без необходимости вручную писать логику с остатком от деления.

- [`enu`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/enumeration.md)

## Когда использовать `plural` вместо `enu`

| Вариант использования                                                         | Хелпер   |
| ----------------------------------------------------------------------------- | -------- |
| Грамматические формы множественного числа для языка (яблоко / яблока / яблок) | `plural` |
| Пользовательские числовые диапазоны (`<5`, `>=10`) или категории вне CLDR     | `enu`    |

Если вы ориентируетесь только на английский (где есть только `one` / `other`), подойдут оба варианта. Для языков с формами `few` / `many` / `two` выбирайте `plural`.

## Настройка контента во множественном числе

Объявите категории через `plural`. `other` обязательна: она используется вместо любой пропущенной категории.

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { plural, t, type Dictionary } from "intlayer";

const openingsContent = {
  key: "total-openings",
  content: {
    totalOpenings: t({
      en: plural({
        one: "{{count}} opening",
        other: "{{count}} openings",
      }),
      ru: plural({
        one: "{{count}} вакансия",
        few: "{{count}} вакансии",
        many: "{{count}} вакансий",
        other: "{{count}} вакансий",
      }),
    }),
  },
} satisfies Dictionary;

export default openingsContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "total-openings",
  "content": {
    "totalOpenings": {
      "$t": {
        "en": {
          "$plural": {
            "one": "{{count}} opening",
            "other": "{{count}} openings"
          }
        },
        "ru": {
          "$plural": {
            "one": "{{count}} вакансия",
            "few": "{{count}} вакансии",
            "many": "{{count}} вакансий",
            "other": "{{count}} вакансий"
          }
        }
      }
    }
  }
}
```

> В файлах `.content.json` и `.content.yaml` ключ `$plural` объявляет узел множественного числа, как `plural()` в TypeScript. См. [Узлы контента в JSON и YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md#узлы-контента-в-json-и-yaml).

> Поддерживаемые категории: `zero`, `one`, `two`, `few`, `many`, `other`. Вам нужно объявить только те категории, которые использует ваш целевой язык, Intlayer возвращается к `other`, когда ни одна конкретная категория не подходит.
>
> Заполнитель `{{count}}` автоматически заменяется счетчиком, который вы передаете во время выполнения. Вы также можете включить другие заполнители (см. [Пользовательские заполнители](#custom-placeholders) ниже).

## Использование контента во множественном числе с React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Вызовите узел, который возвращает `useIntlayer`, передав число:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Вызовите узел, который возвращает `useIntlayer`, передав число:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Вызовите узел, который возвращает `useIntlayer`, передав число:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

defineProps<{ count: number }>();

const { totalOpenings } = useIntlayer("total-openings");
</script>

<template>
  <div>
    <p>{{ totalOpenings(count) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Доступ к store осуществляется через `$`. Вызовите узел, который возвращает `useIntlayer`, передав число:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

export let count: number;

const content = useIntlayer("total-openings");
</script>

<div>
  <p>{$content.totalOpenings(count)}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Вызовите узел, который возвращает `useIntlayer`, передав число:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      {/* На английском:                               */}
      {/*  count=0  → "0 openings"   (other)           */}
      {/*  count=1  → "1 opening"    (one)             */}
      {/*  count=2  → "2 openings"   (other)           */}
      {/*  count=21 → "21 openings"  (other)           */}
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Вызовите узел, который возвращает `useIntlayer`, передав число:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const OpeningsComponent: Component<{ count: number }> = (props) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(props.count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Вызовите узел, который возвращает `useIntlayer`, передав число:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component, Input } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-openings",
  template: `
    <div>
      <p>{{ content().totalOpenings(count) }}</p>
    </div>
  `,
})
export class OpeningsComponent {
  @Input() count!: number;

  content = useIntlayer("total-openings");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Вызовите узел, который возвращает `useIntlayer`, передав число:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("total-openings").onChange((newContent) => {
  document.getElementById("openings")!.textContent =
    newContent.totalOpenings(5);
});

// Initial render
document.getElementById("openings")!.textContent = content.totalOpenings(5);
```

Вы можете вызвать возвращаемую функцию двумя эквивалентными способами:

```tsx
totalOpenings(21); // сокращение: только счетчик
totalOpenings({ count: 21 }); // явная форма
```

  </Tab>
</Tabs>

## Пользовательские заполнители

Строки во множественном числе могут включать заполнители, отличные от `{{count}}`. Передайте их в форме объекта вместе с `count`:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { plural, type Dictionary } from "intlayer";

const inboxContent = {
  key: "inbox-summary",
  content: {
    summary: plural({
      one: "{{name}}, у вас {{count}} новое сообщение",
      other: "{{name}}, у вас {{count}} новых сообщений",
    }),
  },
} satisfies Dictionary;

export default inboxContent;
```

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
const { summary } = useIntlayer("inbox-summary");

summary({ count: 1, name: "Alice" });
// → "Alice, у вас 1 новое сообщение"

summary({ count: 7, name: "Alice" });
// → "Alice, у вас 7 новых сообщений"
```

## Категории CLDR с первого взгляда

Разные языки используют разные подмножества категорий CLDR. Несколько распространенных случаев:

| Язык                 | Используемые категории                       |
| -------------------- | -------------------------------------------- |
| Английский (`en`)    | `one`, `other`                               |
| Французский (`fr`)   | `one`, `many`, `other`                       |
| Русский (`ru`)       | `one`, `few`, `many`, `other`                |
| Польский (`pl`)      | `one`, `few`, `many`, `other`                |
| Арабский (`ar`)      | `zero`, `one`, `two`, `few`, `many`, `other` |
| Японский / Китайский | только `other`                               |

Вам не нужно это запоминать, объявляйте категории, для которых у вас есть переводы, и Intlayer при необходимости вернется к `other`.

## Ограничение

`plural` пока не может оборачивать другие узлы: ставьте `t()` вокруг `plural()`, а не внутри.

Действительно:

```ts
    totalOpenings: t({
      en: plural({
        one: "{{count}} opening",
        other: "{{count}} openings",
      }),
      fr: plural({
        one: "{{count}} offre",
        other: "{{count}} offres",
      }),
    }),
```

Недействительно:

```ts
totalOpenings: plural({
  one: t({
    en: "{{count}} opening",
    fr: "{{count}} offre",
  }),
  other: t({
    en: "{{count}} openings",
    fr: "{{count}} offres",
  }),
}),
```

## Часто задаваемые вопросы

<FAQ>

<Question title="Как показать сообщение «Нет элементов», когда count равен нулю, с `plural()`?">

Добавьте ключ точного значения `'=0'`. Intlayer проверяет точные значения раньше категории CLDR, поэтому это работает во всех языках:

```ts
plural({
  "=0": "No items",
  one: "{{count}} item",
  other: "{{count}} items",
});
```

Категория `zero` - это другое: она применяется только в языках, где её определяют правила CLDR, например в арабском. В английском 0 попадает в `other`.

</Question>

<Question title="Поддерживает ли `plural()` в Intlayer порядковые числительные вроде 1st, 2nd и 3rd?">

Нет. `plural()` использует правила для количественных числительных, отвечающие на вопрос «сколько». Для порядковых получите категорию через `new Intl.PluralRules(locale, { type: "ordinal" })` в JavaScript и передайте её в [узел `select()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/select.md) с вариантами `one`, `two`, `few` и `other`. В английском это корректно обрабатывает и 11th, 12th, 13th.

</Question>

<Question title="Нужно ли объявлять все категории множественного числа CLDR для каждого языка?">

Нет. Тип `plural()` требует только `other`. Добавьте категории, которые использует грамматика каждой локали, например `one` и `other` в английском или `one`, `few`, `many` и `other` в польском. Отсутствующая категория заменяется на `other`, поэтому проверьте языки с несколькими формами: там fallback-текст может быть грамматически неверным.

</Question>

</FAQ>

## Дополнительные ресурсы

- [Документация по перечислению (Enumeration)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/enumeration.md)
- [Документация по вставке (Insertion)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/insertion.md)
- [Документация по Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md)
- [Документация React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_create_react_app.md)
- [Документация Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nextjs_15.md)
