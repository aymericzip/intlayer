---
createdAt: 2025-04-18
updatedAt: 2026-12-26
priority: 8
title: "Файлы объявления контента по локалям"
description: Узнайте, как объявлять контент по локалям в Intlayer. Следуйте документации, чтобы понять различные форматы и варианты использования.
keywords:
  - Интернационализация
  - Документация
  - Intlayer
  - Per-Locale
  - TypeScript
  - JavaScript
slugs:
  - doc
  - concept
  - per-locale-file
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Инициализация истории"
author: aymericzip
---

# Объявление контента `Per-Locale` в Intlayer

Intlayer поддерживает два способа объявления многоязычного контента:

- Один файл со всеми переводами
- Один файл на каждую локаль (формат per-locale)

Это позволяет:

- Легкая миграция с других инструментов интернационализации (i18n)
- Поддержка автоматизированных рабочих процессов перевода
- Четкая организация переводов в отдельные файлы, специфичные для каждой локали

## Один файл с несколькими переводами

Используйте этот формат, когда:

- Быстрой итерации в коде.
- Бесшовной интеграции с Studio.

Задайте поле `locale`, чтобы писать по файлу на язык:

```tsx fileName="hello-world.ru.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.RUSSIAN, // Важно
  content: { multilingualContent: "Название моего компонента" },
} satisfies Dictionary;

export default helloWorldContent;
```

```tsx fileName="hello-world.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { t, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  content: {
    multilingualContent: t({
      en: "Title of my component", // Заголовок моего компонента
      es: "Título de mi componente", // Заголовок моего компонента на испанском
    }),
  },
} satisfies Dictionary;

export default helloWorldContent;
```

```js fileName="hello-world.content.cjs" contentDeclarationFormat="commonjs"
const { t } = require("intlayer");

/** @type {import('intlayer').Dictionary} */
// Определение словаря с переводами для компонента "hello-world"
const helloWorldContent = {
  key: "hello-world",
  content: {
    multilingualContent: t({
      en: "Title of my component", // Заголовок моего компонента
      es: "Título de mi componente", // Заголовок моего компонента на испанском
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
        "en": "Title of my component",
        "es": "Título de mi componente"
      }
    }
  }
}
```

> Важно: поле `locale` сообщает Intlayer, какой язык представляет файл.

> Примечание: в обоих форматах имя файла должно соответствовать `*.content.{ts,tsx,js,jsx,mjs,cjs,json}`. Суффикс `.[locale]` это лишь необязательное соглашение.

### Глобальная конфигурация для per-locale файлов

Задайте локаль по умолчанию для файлов по языкам в `intlayer.config.ts`:

```ts
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    locale: Locales.ENGLISH,
  },
};

export default config;
```

Тогда такие файлы по умолчанию английские, включая `.content`, созданные командой `extract` и компилятором. (См. [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compiler.md), [Extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/extract.md).)

- [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compiler.md)

## Формат по локалям

Подходит для:

- Вы хотите версионировать или переопределять переводы независимо.
- Вы интегрируете машинные или человеческие рабочие процессы перевода.

Рекомендуется в большинстве случаев: все переводы в одном месте.

```tsx fileName="hello-world.en.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.ENGLISH, // Важно
  content: { multilingualContent: "Title of my component" },
} satisfies Dictionary;

export default helloWorldContent;
```

```tsx fileName="hello-world.es.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.SPANISH, // Важно
  content: { multilingualContent: "Título de mi componente" },
} satisfies Dictionary;

export default helloWorldContent;
```

```json5 fileName="hello-world.en.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "locale": "en", // Важно
  "content": {
    "multilingualContent": "Название моего компонента",
  },
}
```

> Лучше всего с визуальным редактором Intlayer или при управлении переводами в коде.

## Смешивание форматов

Оба формата можно сочетать для одного ключа контента. Например:

- Объявите базовый контент статически в файле, таком как index.content.ts.
- Добавьте или переопределите конкретные переводы в отдельных файлах, таких как index.fr.content.ts или index.content.json.

Полезно, когда:

- Вы хотите определить начальную структуру контента в коде.
- Планируете позже дополнить или завершить переводы с помощью Studio или автоматизированных инструментов.

```bash codeFormat="typescript"
.
└── Components
    └── MyComponent
        ├── index.content.ts
        ├── index.content.json
        └── index.ts
```

### Пример

Файл одного языка и многоязычный файл с общим ключом:

```tsx fileName="Components/MyComponent/index.content.ts"
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.ENGLISH,
  content: {
    multilingualContent: "Заголовок моего компонента",
    projectName: "Мой проект",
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
        "fr": "Titre de mon composant",
        "es": "Título de mi componente"
      }
    }
  }
}
```

Intlayer автоматически объединяет мультиязычные и локализованные файлы.

```tsx fileName="Components/MyComponent/index.ts"
import { getIntlayer, Locales } from "intlayer";

const intlayer = getIntlayer("hello-world"); // Локаль по умолчанию - ENGLISH, поэтому будет возвращено содержимое на английском

console.log(JSON.stringify(intlayer, null, 2));
// Результат:
// {
//  "multilingualContent": "Заголовок моего компонента",
//  "projectName": "Мой проект"
// }

const spanishContent = getIntlayer("hello-world", Locales.SPANISH);

console.log(JSON.stringify(spanishContent, null, 2));
// Результат:
// {
//  "multilingualContent": "Título de mi componente",
//  "projectName": "Мой проект"
// }

const frenchContent = getIntlayer("hello-world", Locales.FRENCH);

console.log(JSON.stringify(frenchContent, null, 2));
// Результат:
// {
//  "multilingualContent": "Titre de mon composant",
//  "projectName": "Мой проект"
// }
```

### Автоматическая генерация переводов

Заполните недостающие переводы через [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md) с помощью выбранного сервиса.

- [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md)

## Часто задаваемые вопросы

<FAQ>

<Question title="Что будет в Intlayer, если в одном из языковых файлов нет перевода?">

Отсутствующее поле читается из `defaultLocale`. Для региональной локали вроде `fr-CA` Intlayer сначала пробует `fr`. Чтобы сгенерировать недостающие значения вместо fallback, выполните `npx intlayer fill`. См. [команду fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/fill.md).

</Question>

<Question title="Какой файл победит, если два файла контента объявляют один ключ и поле?">

Intlayer объединяет все словари с общим ключом, поэтому разные поля складываются. Для одного и того же поля побеждает словарь с большим `priority`, а написанные вручную словари имеют приоритет над автозаполненными. По умолчанию локальные файлы также перекрывают удалённый контент. См. [объединение словарей](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md).

</Question>

</FAQ>
