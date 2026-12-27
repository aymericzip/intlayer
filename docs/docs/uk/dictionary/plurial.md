---
createdAt: 2026-05-04
updatedAt: 2026-12-26
priority: 8
title: "Множина: правила CLDR"
description: "Оголошуйте форми множини для кожної локалі в Intlayer з категоріями CLDR (zero, one, two, few, many, other), що обчислюються за числом."
keywords:
  - Множина
  - Плюралізація
  - CLDR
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
  - plural
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "У JSON-прикладах використовується ключ `$plural`, який замінює `nodeType`"
  - version: 8.8.0
    date: 2026-05-04
    changes: "Init history"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2357s
---

# Контент у множині / Множина в Intlayer

<iframe title="Усе про i18n: повний посібник з інтернаціоналізації вебу" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2357&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Як працює множина

Функція `plural` зіставляє категорії CLDR (`zero`, `one`, `two`, `few`, `many`, `other`) з контентом. Intlayer обирає категорію за активною локаллю та числом за допомогою [`Intl.PluralRules`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules).

На відміну від [`enu`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/enumeration.md), який вибирає контент на основі числових діапазонів, визначених вами самостійно, `plural` делегує вибір правилам CLDR. Це робить його масштабованим для мов зі складними правилами множини, таких як українська, польська, арабська або валлійська, без необхідності вручну писати логіку по модулю.

- [`enu`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/enumeration.md)

## Коли використовувати `plural` замість `enu`

| Варіант використання                                                               | Хелпер   |
| ---------------------------------------------------------------------------------- | -------- |
| Граматичні форми множини з урахуванням локалі (одне яблуко / два яблука / 5 яблук) | `plural` |
| Власні числові діапазони (`<5`, `>=10`) або категорії поза CLDR                    | `enu`    |

Якщо ви орієнтуєтеся лише на англійську (де є лише `one` / `other`), працює будь-який варіант. Для будь-якої мови з розрізненням `few` / `many` / `two` віддавайте перевагу `plural`.

## Налаштування контенту у множині

Оголосіть категорії через `plural`. `other` обов’язкова: вона замінює будь-яку пропущену категорію.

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
      uk: plural({
        one: "{{count}} вакансія",
        few: "{{count}} вакансії",
        many: "{{count}} вакансій",
        other: "{{count}} вакансій",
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
        "uk": {
          "$plural": {
            "one": "{{count}} вакансія",
            "few": "{{count}} вакансії",
            "many": "{{count}} вакансій",
            "other": "{{count}} вакансій"
          }
        }
      }
    }
  }
}
```

> У файлах `.content.json` і `.content.yaml` ключ `$plural` оголошує вузол множини, як це робить `plural()` у TypeScript. Див. [Вузли контенту в JSON і YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md#вузли-контенту-в-json-і-yaml).

> Підтримувані категорії: `zero`, `one`, `two`, `few`, `many`, `other`. Вам потрібно оголосити лише ті категорії, які використовує ваша цільова мова, Intlayer повертається до `other`, коли жодна конкретна категорія не підходить.
>
> Заповнювач `{{count}}` автоматично замінюється лічильником, який ви передаєте під час виконання. Ви також можете включити інші заповнювачі (див. [Спеціальні заповнювачі](#custom-placeholders) нижче).

## Використання контенту у множині з React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Викличте вузол, який повертає `useIntlayer`, передавши число:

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

Викличте вузол, який повертає `useIntlayer`, передавши число:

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

Викличте вузол, який повертає `useIntlayer`, передавши число:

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

Доступ до store здійснюється через `$`. Викличте вузол, який повертає `useIntlayer`, передавши число:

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

Викличте вузол, який повертає `useIntlayer`, передавши число:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      {/* Англійською:                                  */}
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

Викличте вузол, який повертає `useIntlayer`, передавши число:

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

Викличте вузол, який повертає `useIntlayer`, передавши число:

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

Викличте вузол, який повертає `useIntlayer`, передавши число:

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

Ви можете викликати повернуту функцію двома еквівалентними способами:

```tsx
totalOpenings(21); // скорочення: лише лічильник
totalOpenings({ count: 21 }); // явна форма
```

  </Tab>
</Tabs>

## Спеціальні заповнювачі

Рядки у множині можуть включати заповнювачі, відмінні від `{{count}}`. Передайте їх у формі об'єкта разом із `count`:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { plural, type Dictionary } from "intlayer";

const inboxContent = {
  key: "inbox-summary",
  content: {
    summary: plural({
      one: "{{name}}, у вас {{count}} нове повідомлення",
      few: "{{name}}, у вас {{count}} нові повідомлення",
      many: "{{name}}, у вас {{count}} нових повідомлень",
      other: "{{name}}, у вас {{count}} нових повідомлень",
    }),
  },
} satisfies Dictionary;

export default inboxContent;
```

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
const { summary } = useIntlayer("inbox-summary");

summary({ count: 1, name: "Alice" });
// → "Alice, у вас 1 нове повідомлення"

summary({ count: 7, name: "Alice" });
// → "Alice, у вас 7 нових повідомлень"
```

## Категорії CLDR з першого погляду

Різні мови використовують різні підмножини категорій CLDR. Кілька поширених випадків:

| Мова                 | Використовувані категорії                    |
| -------------------- | -------------------------------------------- |
| Англійська (`en`)    | `one`, `other`                               |
| Французька (`fr`)    | `one`, `many`, `other`                       |
| Російська (`ru`)     | `one`, `few`, `many`, `other`                |
| Українська (`uk`)    | `one`, `few`, `many`, `other`                |
| Польська (`pl`)      | `one`, `few`, `many`, `other`                |
| Арабська (`ar`)      | `zero`, `one`, `two`, `few`, `many`, `other` |
| Японська / Китайська | лише `other`                                 |

Вам не потрібно це запам'ятовувати, оголошуйте категорії, для яких у вас є переклади, і Intlayer за потреби повернеться до `other`.

## Обмеження

`plural` поки не може обгортати інші вузли: ставте `t()` навколо `plural()`, а не всередині.

Дійсно:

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

Недійсно:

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

## Поширені запитання

<FAQ>

<Question title="Як показати повідомлення 'No items', коли кількість дорівнює нулю, з `plural()`?">

Додайте ключ точної кількості `'=0'`. Intlayer перевіряє точні значення перед категорією CLDR, тому це працює в будь-якій мові:

```ts
plural({
  "=0": "No items",
  one: "{{count}} item",
  other: "{{count}} items",
});
```

Категорія `zero` інша: вона застосовується лише в мовах, чиї правила CLDR її визначають, наприклад в арабській. В англійській 0 потрапляє в `other`.

</Question>

<Question title="Чи обробляє `plural()` в Intlayer порядкові числівники, як-от 1st, 2nd і 3rd?">

Ні. `plural()` використовує кількісні правила, які відповідають на питання «скільки». Для порядкових отримайте категорію з JavaScript через `new Intl.PluralRules(locale, { type: "ordinal" })` і передайте її у [вузол `select()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/select.md) з варіантами `one`, `two`, `few` та `other`. В англійській це також правильно обробляє 11th, 12th і 13th.

</Question>

<Question title="Чи потрібно оголошувати всі категорії множини CLDR для кожної мови?">

Ні. Тип `plural()` вимагає лише `other`. Додайте категорії, які використовує граматика кожної локалі, наприклад `one` та `other` в англійській або `one`, `few`, `many` та `other` в польській. Відсутня категорія переходить на `other`, тому перевірте мови з кількома формами: там fallback-текст може бути граматично неправильним.

</Question>

</FAQ>

## Додаткові ресурси

- [Документація по перерахуванню (Enumeration)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/enumeration.md)
- [Документація по вставці (Insertion)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/insertion.md)
- [Документація по Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md)
- [Документація React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_create_react_app.md)
- [Документація Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nextjs_15.md)
