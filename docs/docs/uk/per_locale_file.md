---
createdAt: 2025-04-18
updatedAt: 2026-12-26
priority: 8
title: "Файли оголошення контенту за локалями"
description: Дізнайтеся, як оголошувати вміст за локалями в Intlayer. Ознайомтеся з документацією, щоб зрозуміти різні формати та сценарії використання.
keywords:
  - Інтернаціоналізація
  - Документація
  - Intlayer
  - Per-Locale
  - TypeScript
  - JavaScript
slugs:
  - doc
  - concept
  - per-locale-file
history:
  - version: 7.3.1
    date: 2025-11-29
    changes: "Додано глобальну конфігурацію для файлів per-locale"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Ініціалізація історії"
author: aymericzip
---

# Оголошення декларації вмісту `Per-Locale` в Intlayer

Intlayer підтримує два способи оголошення багатомовного вмісту:

- Один файл з усіма перекладами
- Окремий файл для кожної локалі (формат per-locale)

Це дає змогу:

- Легку міграцію з інших i18n-інструментів
- Підтримку автоматизованих робочих процесів перекладу
- Чітку організацію перекладів у окремі файли, специфічні для кожної локалі

## Формат Per-Locale

Використовуйте цей формат, коли:

- Ви хочете версіїувати або незалежно перевизначати переклади.
- Ви інтегруєте робочі процеси машинного або людського перекладу.

Задайте поле `locale`, щоб писати по файлу на мову:

```tsx fileName="hello-world.en.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.ENGLISH, // Важливо
  content: { multilingualContent: "Title of my component" },
} satisfies Dictionary;

export default helloWorldContent;
```

```tsx fileName="hello-world.es.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.SPANISH, // Важливо
  content: { multilingualContent: "Заголовок мого компонента" },
} satisfies Dictionary;

export default helloWorldContent;
```

```json5 fileName="hello-world.en.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "locale": "en", // Важливо
  "content": {
    "multilingualContent": "Заголовок мого компонента",
  },
}
```

```json5 fileName="hello-world.es.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "locale": "es", // Важливо
  "content": {
    "multilingualContent": "Título de mi componente",
  },
}
```

> Важливо: поле `locale` повідомляє Intlayer, яку мову представляє файл.

> Примітка: в обох форматах назва файлу має відповідати `*.content.{ts,tsx,js,jsx,mjs,cjs,json}`. Суфікс `.[locale]` це лише необов'язкова домовленість.

### Глобальна конфігурація для файлів за локалями

Задайте локаль за замовчуванням для файлів по мовах у `intlayer.config.ts`:

```ts
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    locale: Locales.ENGLISH,
  },
};

export default config;
```

Тоді такі файли за замовчуванням англійські, включно з `.content`, створеними командою `extract` і компілятором. (Див. [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md), [Extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md).)

- [Компілятор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md)

## Один файл з кількома перекладами

Підходить для:

- Швидкої ітерації в коді.
- Безшовної інтеграції з Studio.

Рекомендовано в більшості випадків: усі переклади в одному місці.

```tsx fileName="hello-world.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { t, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  content: {
    multilingualContent: t({
      uk: "Заголовок мого компонента",
      en: "Title of my component",
      es: "Título de mi componente",
    }),
  },
} satisfies Dictionary;

export default helloWorldContent;
```

```js fileName="hello-world.content.cjs" contentDeclarationFormat="commonjs"
const { t } = require("intlayer");

/** @type {import('intlayer').Dictionary} */
const helloWorldContent = {
  key: "hello-world",
  content: {
    multilingualContent: t({
      uk: "Заголовок мого компонента",
      en: "Title of my component",
      es: "Título de mi componente",
    }),
  },
};

module.exports = helloWorldContent;
```

```json fileName="hello-world.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "content": {
    "multilingualContent": {
      "$t": {
        "uk": "Заголовок мого компонента",
        "en": "Title of my component",
        "es": "Título de mi componente"
      }
    }
  }
}
```

> Найкраще з візуальним редактором Intlayer або коли переклади ведуться в коді.

## Змішування форматів

Обидва формати можна поєднувати для одного ключа контенту. Наприклад:

- Оголосіть базовий вміст статично у файлі, наприклад index.content.ts.
- Додайте або перевизначте конкретні переклади в окремих файлах, таких як index.fr.content.ts або index.content.json.

Корисно, коли:

- Ви хочете визначити початкову структуру вмісту в коді.
- Ви плануєте збагачувати або доповнювати переклади пізніше за допомогою Studio або автоматизованих інструментів.

```bash codeFormat="typescript"
.
└── Components
    └── MyComponent
        ├── index.content.ts
        ├── index.content.json
        └── index.ts
```

### Приклад

Файл однієї мови та багатомовний файл зі спільним ключем:

```tsx fileName="Components/MyComponent/index.content.ts"
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.ENGLISH,
  content: {
    multilingualContent: "Заголовок мого компонента",
    projectName: "Мій проєкт",
  },
} satisfies Dictionary;

export default helloWorldContent;
```

```json fileName="Components/MyComponent/index.content.json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "content": {
    "multilingualContent": {
      "$t": {
        "uk": "Заголовок мого компонента",
        "fr": "Titre de mon composant",
        "es": "Título de mi componente"
      }
    }
  }
}
```

Intlayer автоматично об'єднує багатомовні файли та файли для окремих локалей.

```tsx fileName="Components/MyComponent/index.ts"
import { getIntlayer, Locales } from "intlayer";

const intlayer = getIntlayer("hello-world"); // Локаль за замовчуванням. ENGLISH, тому буде повернено контент англійською

console.log(JSON.stringify(intlayer, null, 2));
// Результат:
// {
//  "multilingualContent": "Title of my component",
//  "projectName": "My project"
// }

const spanishContent = getIntlayer("hello-world", Locales.SPANISH);

console.log(JSON.stringify(spanishContent, null, 2));
// Результат:
// {
//  "multilingualContent": "Título de mi componente",
//  "projectName": "My project"
// }

const frenchContent = getIntlayer("hello-world", Locales.FRENCH);

console.log(JSON.stringify(frenchContent, null, 2));
// Результат:
// {
//  "multilingualContent": "Titre de mon composant",
//  "projectName": "My project"
// }
```

### Автоматична генерація перекладів

Заповніть відсутні переклади через [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md) за допомогою обраного сервісу.

- [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md)

## Поширені запитання

<FAQ>

<Question title="Що буде, якщо в одному з мовних файлів Intlayer бракує перекладу?">

Відсутнє поле читається з вашого `defaultLocale`. Для регіональної локалі, як-от `fr-CA`, Intlayer спершу пробує `fr`. Щоб згенерувати відсутні значення замість fallback, виконайте `npx intlayer fill`. Див. [команду fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/fill.md).

</Question>

<Question title="Який файл перемагає, коли два файли контенту оголошують той самий ключ і поле?">

Intlayer об'єднує всі словники зі спільним ключем, тож різні поля поєднуються. Для того самого поля перемагає словник із вищим `priority`, а написані вручну словники перекривають автоматично заповнені. За замовчуванням локальні файли також перекривають віддалений контент. Див. [об'єднання словників](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md).

</Question>

</FAQ>
