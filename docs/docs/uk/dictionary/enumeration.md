---
createdAt: 2025-08-23
updatedAt: 2026-12-26
priority: 8
title: "Перелічення: повідомлення залежно від кількості"
description: "Використовуйте перелічення Intlayer, щоб показувати різний контент залежно від числа чи діапазону, з вузлом enu() та умовами на кшталт '<-1' чи '>5'."
keywords:
  - Перелічення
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
  - enumeration
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "У JSON-прикладах використовується ключ `$enu`, який замінює `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Ініціалізація історії"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2357s
---

# Перелічення / Утворення множини

<iframe title="Усе про i18n: повний посібник з інтернаціоналізації вебу" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2357&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Як працює перелічення

Функція `enu` зіставляє ключі (числа, діапазони або власні ідентифікатори) з контентом. Intlayer обирає запис за переданим значенням.

## Налаштування перерахувань

Оголосіть варіанти у файлі контенту, тут для кількості машин:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { enu, type Dictionary } from "intlayer";

const carEnumeration = {
  key: "car-count",
  content: {
    numberOfCar: enu({
      "<-1": "Менше ніж -1 автомобіля",
      "-1": "Мінус один автомобіль",
      "0": "Жодних автомобілів",
      "1": "Один автомобіль",
      ">19": "Багато автомобілів",
      ">5": "Кілька автомобілів",
      "fallback": "Значення за замовчуванням", // Необов'язково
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
        "<-1": "Менше ніж мінус одна машина",
        "-1": "Minus one car",
        "0": "No cars",
        "1": "One car",
        ">19": "Many cars",
        ">5": "Some cars",
        "fallback": "Fallback value" // Optional
      }
    }
  }
}
```

> У файлах `.content.json` і `.content.yaml` ключ `$enu` оголошує перерахування, як це робить `enu()` у TypeScript. Див. [Вузли контенту в JSON і YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md#вузли-контенту-в-json-і-yaml).

> Порядок оголошення має значення в перерахуваннях Intlayer. Перше допустиме оголошення, те, яке буде обрано. Якщо застосовуються кілька умов, упевніться, що вони розташовані в правильному порядку, щоб уникнути непередбачуваної поведінки.

> Якщо не вказано fallback, функція поверне `undefined`, якщо жоден ключ не підходить.

## Використання перерахувань з React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Викличте вузол, який повертає `useIntlayer`, передавши число:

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

Викличте вузол, який повертає `useIntlayer`, передавши число:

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

Викличте вузол, який повертає `useIntlayer`, передавши число:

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

Доступ до store здійснюється через `$`. Викличте вузол, який повертає `useIntlayer`, передавши число:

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

Викличте вузол, який повертає `useIntlayer`, передавши число:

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

Викличте вузол, який повертає `useIntlayer`, передавши число:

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

Викличте вузол, який повертає `useIntlayer`, передавши число:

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

Викличте вузол, який повертає `useIntlayer`, передавши число:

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

## Поєднання перелічення з Insert для порядкових числівників

Поширений випадок — показ порядкових числівників (1st, 2nd, 3rd тощо). Поєднайте `enu` з `insert`, щоб створити динамічний порядковий контент:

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
        "1": { "$insert": "{{count}}st place" },
        "2": { "$insert": "{{count}}nd place" },
        "3": { "$insert": "{{count}}rd place" },
        "fallback": { "$insert": "{{count}}th place" }
      }
    }
  }
}
```

### Використання порядкового перелічення

<Tabs group="framework">
  <Tab label="React" value="react">

Викличте перелік з останньою цифрою, щоб отримати суфікс, потім передайте повне число як значення вставки:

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

Викличте перелік з останньою цифрою, щоб отримати суфікс, потім передайте повне число як значення вставки:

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

Викличте перелік з останньою цифрою, щоб отримати суфікс, потім передайте повне число як значення вставки:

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

Викличте перелік з останньою цифрою, щоб отримати суфікс, потім передайте повне число як значення вставки:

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

Викличте перелік з останньою цифрою, щоб отримати суфікс, потім передайте повне число як значення вставки:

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

Викличте перелік з останньою цифрою, щоб отримати суфікс, потім передайте повне число як значення вставки:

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

Викличте перелік з останньою цифрою, щоб отримати суфікс, потім передайте повне число як значення вставки:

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

Викличте перелік з останньою цифрою, щоб отримати суфікс, потім передайте повне число як значення вставки:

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

## Поширені запитання

<FAQ>

<Question title="Яка різниця між `enu()` та `plural()` в Intlayer?">

`enu()` обирає контент за числами й діапазонами, які ви пишете самі, наприклад `0` або `>5`, і застосовує однакові правила в кожній локалі. `plural()` обирає категорію CLDR (`one`, `few`, `many`, ...) за активною локаллю. Використовуйте `plural()` для граматичних форм, а `enu()` для бізнесових порогів. Див. [множину](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/plurial.md).

</Question>

<Question title="Чому моя enumeration в Intlayer повертає неправильний запис?">

Записи перевіряються в порядку ключів об'єкта, і виграє перший збіг. Ставте вузькі діапазони перед широкими, наприклад `>19` перед `>5`. JavaScript також переносить невід'ємні цілочислові ключі на кшталт `"0"` чи `"2"` перед усіма іншими, хоч би в якому порядку ви їх написали. Тому в `{ "<4": ..., "2": ... }` значення 2 збігається з `"2"`.

</Question>

<Question title="Як показати число всередині повідомлення enumeration?">

Напишіть плейсхолдер `{{count}}` у варіантах, обгорнутих в `insert()`, і викличте вузол з об'єктом:

```ts
// content: enu({ "1": insert("{{count}} car"), ">1": insert("{{count}} cars") })
numberOfCar({ count: 6 }); // "6 cars"
```

Значення `count` і обирає варіант, і заповнює плейсхолдер.

</Question>

<Question title="Як перекласти enumeration кількома мовами?">

Обгорніть по одному `enu()` на мову в `t()`, щоб кожна локаль могла визначати власні діапазони та формулювання:

```ts
numberOfCar: t({
  en: enu({ "0": "No cars", ">0": "Some cars" }),
  fr: enu({ "0": "Aucune voiture", ">0": "Des voitures" }),
});
```

Компонент і далі викликає `numberOfCar(count)`, а Intlayer повертає текст для поточної локалі.

</Question>

</FAQ>

## Додаткові ресурси

- [Intlayer CLI Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md)
- [React Intlayer Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_create_react_app.md)
- [Next Intlayer Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nextjs_15.md)
