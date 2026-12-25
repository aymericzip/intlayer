---
createdAt: 2026-11-25
updatedAt: 2026-12-25
priority: 8
title: "Валідація словників за допомогою схем (Zod)"
description: "Оголосіть схеми Zod в intlayer.config.ts і прив'яжіть їх до словників, щоб перевіряти кожну локаль під час збірки та типізувати контент у редакторі."
keywords:
  - Схема
  - Zod
  - Валідація
  - Словник
  - Оголошення контенту
  - Типобезпека
  - Intlayer
slugs:
  - doc
  - concept
  - content
  - schema
history:
  - version: 9.9.0
    date: 2026-11-25
    changes: "Ініціалізація документації"
author: aymericzip
---

# Валідація словників за допомогою схем

Схема описує очікувану форму контенту словника. Ви оголошуєте її один раз у `intlayer.config.ts`, даєте їй ім'я, а потім прив'язуєте це ім'я до будь-якого словника через поле `schema`.

Після цього Intlayer:

- **Валідує** словник для кожної локалі під час збірки словників і повідомляє про кожну помилку із зазначенням локалі та шляху до поля.
- **Типізує** контент словника в редакторі, тому відсутнє поле або поле з неправильним типом виявляється ще до збірки.

Використовуйте схему, коли кілька словників мають спільну структуру (SEO-метадані, картки товарів, записи в стилі Studio), або щоб задати обмеження, які TypeScript не виразить, наприклад максимальну довжину кожного перекладу.

<AccordionGroup>
<Accordion header="Метадані Markdown">

Перевіряйте поля frontmatter, такі як `title`, `description`, `date` і `tags`, до рендерингу Markdown. Про некоректні метадані повідомляється під час збірки з локаллю та шляхом до поля.

</Accordion>
<Accordion header="SEO-метадані сторінки">

Перевіряйте заголовки сторінок, описи, canonical URL, зображення для соцмереж і директиви індексації. Наприклад, вимагайте заголовок від 1 до 60 символів, обмежте описи 160 і перевіряйте URL. Некоректний контент локалі відхиляється раніше, ніж зламає рендеринг.

</Accordion>
<Accordion header="Спільний структурований вміст">

Прив'яжіть одну схему до записів товарів, пунктів навігації або шаблонів листів. Відсутнє поле чи неправильний тип роблять словник недійсним під час збірки, і неузгоджений контент не потрапляє в застосунок.

</Accordion>
</AccordionGroup>

<Steps>
<Step number={1} title="Оголосіть схеми в конфігурації">

Встановіть [Zod](https://zod.dev):

```bash packageManager="npm"
npm install zod --save-dev
```

```bash packageManager="pnpm"
pnpm add zod --save-dev
```

```bash packageManager="yarn"
yarn add zod --dev
```

```bash packageManager="bun"
bun add zod --dev
```

Потім оголосіть схеми в ключі `schemas`. Кожен ключ є ім'ям, на яке ви посилатиметеся зі словників.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";
import { z } from "zod";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  schemas: {
    "seo-metadata": z.object({
      title: z.string().min(10).max(60),
      description: z.string().min(50).max(160),
    }),
    "product-card": z.object({
      name: z.string(),
      price: z.number().positive(),
      tags: z.array(z.string()),
    }),
  },
};

export default config;
```

</Step>
<Step number={2} title="Прив'яжіть схему до словника">

Вкажіть у полі `schema` словника одне з імен, оголошених у конфігурації.

```typescript fileName="src/about/aboutMetadata.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const aboutMetadataContent = {
  key: "about-metadata",
  schema: "seo-metadata",
  content: {
    title: t({
      en: "About us | Our story",
      fr: "À propos | Notre histoire",
      es: "Sobre nosotros | Nuestra historia",
    }),
    description: t({
      en: "Discover the team, the mission and the values behind our product.",
      fr: "Découvrez l'équipe, la mission et les valeurs derrière notre produit.",
      es: "Descubre el equipo, la misión y los valores detrás de nuestro producto.",
    }),
  },
} satisfies Dictionary<undefined, "seo-metadata">;

export default aboutMetadataContent;
```

```json5 fileName="src/about/aboutMetadata.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "about-metadata",
  "schema": "seo-metadata",
  "content": {
    "title": {
      "$t": {
        "en": "About us | Our story",
        "fr": "À propos | Notre histoire",
        "es": "Sobre nosotros | Nuestra historia",
      },
    },
    "description": {
      "$t": {
        "en": "Discover the team, the mission and the values behind our product.",
        "fr": "Découvrez l'équipe, la mission et les valeurs derrière notre produit.",
        "es": "Descubre el equipo, la misión y los valores detrás de nuestro producto.",
      },
    },
  },
}
```

Одну й ту саму схему можна прив'язати до будь-якої кількості словників.

</Step>
<Step number={3} title="Запустіть збірку та прочитайте звіт">

Перевірка виконується під час кожної збірки словників: командою `npx intlayer build` або плагіном бандлера в режимах dev та build. Переклад, що порушує схему, логується з локаллю, шляхом до поля та повідомленням Zod:

```bash
[intlayer] Local dictionary about-metadata has invalid content according to schema seo-metadata for locale French (fr) - src/about/aboutMetadata.content.ts
[intlayer] ✗ Error: about-metadata - French (fr) - title: Too big: expected string to have <=60 characters
```

Одноразовий запуск `intlayer build` завершується помилкою, якщо схема невідома або перевірка не пройшла. У режимі спостереження Intlayer пропускає недійсний словник, доки його вміст не буде виправлено.

</Step>
</Steps>

## Типізація контенту за схемою

Generic-параметри `Dictionary` визначають, наскільки суворо TypeScript перевіряє словник:

| Оголошення                                              | Поле `schema`                                   | Поле `content`                      |
| ------------------------------------------------------- | ----------------------------------------------- | ----------------------------------- |
| `satisfies Dictionary`                                  | Автодоповнення, невідоме ім'я спричиняє помилку | Не перевіряється TypeScript         |
| `satisfies Dictionary<undefined, "seo-metadata">`       | Має бути `"seo-metadata"`                       | Типізовано за схемою                |
| `satisfies Dictionary<{ cta: string }, "seo-metadata">` | Має бути `"seo-metadata"`                       | Типізовано за схемою та вашим типом |

З типізованою схемою кожне поле приймає або просте значення, або вузол контенту, який повертає це значення, тому `t()` і надалі дозволений:

```typescript fileName="src/product/productCard.content.ts"
import { t, type Dictionary } from "intlayer";

const productCardContent = {
  key: "product-card",
  schema: "product-card",
  content: {
    name: t({ en: "Running shoes", fr: "Chaussures de course" }),
    price: "89", // ❌ Type 'string' is not assignable to type 'number'
    tags: ["sport", "outdoor"],
  },
} satisfies Dictionary<undefined, "product-card">;

export default productCardContent;
```

> Intlayer генерує ці типи з ваших схем Zod у `.intlayer/types` під час кожної збірки словників. Типізується лише форма: обмеження на кшталт `.min()`, `.max()` або `.regex()` перевіряються під час збірки.

## Що валідується

Intlayer розв'язує контент для кожної локалі з `internationalization.locales`, а потім перевіряє його. Тому схема описує кінцеве значення поля (`title: string`), а не вузол `t()`.

- **Відсутні переклади**: зі стандартним `strictMode` відсутній переклад перед валідацією замінюється значенням із локалі за замовчуванням. Зі `strictMode: "strict"` відсутній переклад спричиняє помилку обов'язкового поля.
- **Інші вузли контенту**: `enu()`, `plural()`, `cond()`, `gender()`, `select()` та `insert()` розв'язуються у функції, а `md()` або `html()` у вузли. Оголошуйте такі поля через `z.any()`, а обмеження залишайте на полях, що розв'язуються у прості значення.
- **Не валідується**: контент, який повертає функція або Promise ([function fetching](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/function_fetching.md)), і словники, завантажені з [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md).

## Використання іншої бібліотеки валідації

Підійде будь-який об'єкт із Zod-сумісним методом `safeParse(data)`, якщо він повертає `{ success: true }` або `{ success: false, error: { issues } }`, де кожна помилка має масив `path` і `message`. Типи генеруються лише з Zod: з іншою бібліотекою контент має тип `any`.

## Часті запитання

<FAQ>

<Question title="Чи зупиняє помилка схеми мою збірку?">

Разовий `intlayer build` завершується помилкою. У режимі watch Intlayer логує проблеми й виключає словник, доки ви не виправите та не збережете його.

</Question>
<Question title="Чи можуть кілька словників використовувати одну схему?">

Так. На схеми посилаються за назвою, тож одна може задати однакову структуру для всіх метаданих сторінок, записів товарів чи шаблонів листів.

</Question>
<Question title="Що станеться, якщо імені схеми не існує?">

TypeScript повідомить про помилку, щойно оголошено хоча б одну схему, бо поле `schema` приймає лише оголошені імена. Для JSON-файлів Intlayer повідомляє про невідому назву схеми під час збирання та відхиляє словник.

</Question>
<Question title="Валідуються всі локалі чи лише локаль за замовчуванням?">

Кожна локаль із `internationalization.locales`. У звіті названо помилкову, тож переклад, задовгий лише німецькою, легко помітити.

</Question>

</FAQ>

## Дивіться також

- [Файли оголошення контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md)
- [Конфігурація](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md)
- [Переклад](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/translation.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md)
