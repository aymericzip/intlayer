---
createdAt: 2024-08-11
updatedAt: 2026-12-26
priority: 8
title: "Перечисления: сообщения в зависимости от количества"
description: "Используйте перечисления Intlayer, чтобы показывать разный контент в зависимости от числа или диапазона, с узлом enu() и условиями вроде '<-1' или '>5'."
keywords:
  - Перечисление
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
  - enumeration
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Примеры JSON используют ключ `$enu`, который заменяет `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Инициализация истории"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2357s
---

# Перечисление / Множественное число

<iframe title="Всё об i18n: полное руководство по интернационализации веба" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2357&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Как работает перечисление

Функция `enu` сопоставляет ключи (числа, диапазоны или собственные идентификаторы) с контентом. Intlayer выбирает запись по переданному значению.

## Настройка перечисления

Объявите варианты в файле контента, здесь для количества машин:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { enu, type Dictionary } from "intlayer";

const carEnumeration = {
  key: "car-count",
  content: {
    numberOfCar: enu({
      "<-1": "Меньше чем минус один автомобиль",
      "-1": "Минус один автомобиль",
      "0": "Нет автомобилей",
      "1": "Один автомобиль",
      ">19": "Много автомобилей",
      ">5": "Несколько автомобилей",
      "fallback": "Запасное значение", // Необязательно
    }),
  },
} satisfies Dictionary;

export default carEnumeration;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "car-count",
  "content": {
    "numberOfCar": {
      "$enu": {
        "<-1": "Меньше чем минус один автомобиль",
        "-1": "Минус один автомобиль",
        "0": "Нет автомобилей",
        "1": "Один автомобиль",
        ">19": "Много автомобилей",
        ">5": "Несколько автомобилей",
        "fallback": "Запасное значение" // Необязательно
      }
    }
  }
}
```

> В файлах `.content.json` и `.content.yaml` ключ `$enu` объявляет перечисление, как `enu()` в TypeScript. См. [Узлы контента в JSON и YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md#узлы-контента-в-json-и-yaml).

> Порядок объявления важен в перечислениях Intlayer. Первое подходящее объявление будет выбрано. Если применяются несколько условий, убедитесь, что они расположены в правильном порядке, чтобы избежать непредвиденного поведения.

> Если запасное значение не объявлено, функция вернёт `undefined`, если ни один ключ не совпадает.

## Использование перечислений с React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Вызовите узел, который возвращает `useIntlayer`, передав число:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const CarComponent: FC = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>
        {
          numberOfCar(0) // Output: No cars
        }
      </p>
      <p>
        {
          numberOfCar(6) // Output: Some cars
        }
      </p>
      <p>
        {
          numberOfCar(20) // Output: Many cars
        }
      </p>
      <p>
        {
          numberOfCar(0.01) // Output: Fallback value
        }
      </p>
    </div>
  );
};
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Вызовите узел, который возвращает `useIntlayer`, передав число:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const CarComponent: FC = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>{numberOfCar(6)}</p>
    </div>
  );
};

export default CarComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Вызовите узел, который возвращает `useIntlayer`, передав число:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { numberOfCar } = useIntlayer("car-count");
</script>

<template>
  <div>
    <p>{{ numberOfCar(6) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Доступ к store осуществляется через `$`. Вызовите узел, который возвращает `useIntlayer`, передав число:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("car-count");
</script>

<div>
  <p>{$content.numberOfCar(6)}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Вызовите узел, который возвращает `useIntlayer`, передав число:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const CarComponent: FC = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>{numberOfCar(6)}</p>
    </div>
  );
};

export default CarComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Вызовите узел, который возвращает `useIntlayer`, передав число:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const CarComponent: Component = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>{numberOfCar(6)}</p>
    </div>
  );
};

export default CarComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Вызовите узел, который возвращает `useIntlayer`, передав число:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-car",
  template: `
    <div>
      <p>{{ content().numberOfCar(6) }}</p>
    </div>
  `,
})
export class CarComponent {
  content = useIntlayer("car-count");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Вызовите узел, который возвращает `useIntlayer`, передав число:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("car-count").onChange((newContent) => {
  document.getElementById("cars")!.textContent = newContent.numberOfCar(6);
});

// Initial render
document.getElementById("cars")!.textContent = content.numberOfCar(6);
```

  </Tab>
</Tabs>

## Сочетание перечисления со вставкой (Insert) для порядковых числительных

Распространенный сценарий использования, отображение порядковых числительных (1-й, 2-й, 3-й и т. д.). Вы можете объединить `enu` с `insert`, чтобы создать динамический контент с порядковыми номерами:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { enu, insert, type Dictionary } from "intlayer";

const rankingContent = {
  key: "ranking-component",
  content: {
    ordinal: enu({
      1: insert("{{count}}st place"),
      2: insert("{{count}}nd place"),
      3: insert("{{count}}rd place"),
      fallback: insert("{{count}}th place"),
    }),
  },
} satisfies Dictionary;

export default rankingContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "ranking-component",
  "content": {
    "ordinal": {
      "$enu": {
        "1": {
          "$insert": "{{count}}st place"
        },
        "2": {
          "$insert": "{{count}}nd place"
        },
        "3": {
          "$insert": "{{count}}rd place"
        },
        "fallback": {
          "$insert": "{{count}}th place"
        }
      }
    }
  }
}
```

### Использование порядковых перечислений

<Tabs group="framework">
  <Tab label="React" value="react">

Вызовите перечисление с последней цифрой, чтобы получить суффикс, затем передайте полное число как значение вставки:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const RankingComponent: FC<{ count: number }> = ({ count }) => {
  const { ordinal } = useIntlayer("ranking-component");

  // Get the last digit to determine the correct suffix
  const lastDigit = Math.abs(count) % 10;

  return (
    <div>
      <p>
        {
          ordinal(lastDigit)({ count }) // e.g., "5th place" for count=5
        }
      </p>
    </div>
  );
};
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Вызовите перечисление с последней цифрой, чтобы получить суффикс, затем передайте полное число как значение вставки:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const RankingComponent: FC<{ count: number }> = ({ count }) => {
  const { ordinal } = useIntlayer("ranking-component");
  const lastDigit = Math.abs(count) % 10;

  return (
    <div>
      <p>{ordinal(lastDigit)({ count })}</p>
    </div>
  );
};

export default RankingComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Вызовите перечисление с последней цифрой, чтобы получить суффикс, затем передайте полное число как значение вставки:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

defineProps<{ count: number }>();

const { ordinal } = useIntlayer("ranking-component");
</script>

<template>
  <div>
    <p>{{ ordinal(Math.abs(count) % 10)({ count }) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Вызовите перечисление с последней цифрой, чтобы получить суффикс, затем передайте полное число как значение вставки:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

export let count: number;

const content = useIntlayer("ranking-component");
$: lastDigit = Math.abs(count) % 10;
</script>

<div>
  <p>{$content.ordinal(lastDigit)({ count })}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Вызовите перечисление с последней цифрой, чтобы получить суффикс, затем передайте полное число как значение вставки:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const RankingComponent: FC<{ count: number }> = ({ count }) => {
  const { ordinal } = useIntlayer("ranking-component");
  const lastDigit = Math.abs(count) % 10;

  return (
    <div>
      <p>{ordinal(lastDigit)({ count })}</p>
    </div>
  );
};

export default RankingComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Вызовите перечисление с последней цифрой, чтобы получить суффикс, затем передайте полное число как значение вставки:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const RankingComponent: Component<{ count: number }> = (props) => {
  const { ordinal } = useIntlayer("ranking-component");

  return (
    <div>
      <p>{ordinal(Math.abs(props.count) % 10)({ count: props.count })}</p>
    </div>
  );
};

export default RankingComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Вызовите перечисление с последней цифрой, чтобы получить суффикс, затем передайте полное число как значение вставки:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component, Input } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-ranking",
  template: `
    <div>
      <p>{{ content().ordinal(lastDigit())({ count }) }}</p>
    </div>
  `,
})
export class RankingComponent {
  @Input() count!: number;

  content = useIntlayer("ranking-component");

  lastDigit() {
    return Math.abs(this.count) % 10;
  }
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Вызовите перечисление с последней цифрой, чтобы получить суффикс, затем передайте полное число как значение вставки:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("ranking-component");
const lastDigit = Math.abs(5) % 10;

document.getElementById("ranking")!.textContent = content.ordinal(lastDigit)({
  count: 5,
});
```

  </Tab>
</Tabs>

## Часто задаваемые вопросы

<FAQ>

<Question title="Чем `enu()` отличается от `plural()` в Intlayer?">

`enu()` выбирает контент по числам и диапазонам, которые вы задаёте сами, например `0` или `>5`, и применяет одни и те же правила во всех локалях. `plural()` выбирает категорию CLDR (`one`, `few`, `many`, ...) по активной локали. Используйте `plural()` для грамматических форм, а `enu()` для бизнес-порогов. См. [множественные формы](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/plurial.md).

</Question>

<Question title="Почему перечисление Intlayer возвращает не ту запись?">

Записи проверяются в порядке ключей объекта, и побеждает первое совпадение. Ставьте узкие диапазоны перед широкими, например `>19` перед `>5`. Кроме того, JavaScript перемещает неотрицательные целочисленные ключи вроде `"0"` или `"2"` перед всеми остальными, в каком бы порядке вы их ни написали. Поэтому в `{ "<4": ..., "2": ... }` значение 2 совпадёт с `"2"`.

</Question>

<Question title="Как вывести число внутри сообщения перечисления?">

Напишите в вариантах плейсхолдер `{{count}}`, обёрнутый в `insert()`, и вызывайте узел с объектом:

```ts
// content: enu({ "1": insert("{{count}} car"), ">1": insert("{{count}} cars") })
numberOfCar({ count: 6 }); // "6 cars"
```

Значение `count` и выбирает вариант, и заполняет плейсхолдер.

</Question>

<Question title="Как перевести перечисление на несколько языков?">

Оберните по одному `enu()` на язык в `t()`, чтобы у каждой локали были свои диапазоны и формулировки:

```ts
numberOfCar: t({
  en: enu({ "0": "No cars", ">0": "Some cars" }),
  fr: enu({ "0": "Aucune voiture", ">0": "Des voitures" }),
});
```

Компонент по-прежнему вызывает `numberOfCar(count)`, а Intlayer возвращает текст для текущей локали.

</Question>

</FAQ>

## Дополнительные ресурсы

- [Intlayer CLI Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md)
- [React Intlayer Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_create_react_app.md)
- [Next Intlayer Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nextjs_15.md)
