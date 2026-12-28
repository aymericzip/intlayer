---
createdAt: 2025-02-07
updatedAt: 2026-12-27
priority: 8
title: "Файлы объявления контента (.content.ts)"
description: "Объявляйте многоязычный контент в файлах .content рядом с компонентами: поддерживаемые форматы, расширения файлов и как Intlayer их находит."
keywords:
  - Файл контента
  - Документация
  - Intlayer
youtubeVideo: https://www.youtube.com/watch?v=21lyBmHzGnE
slugs:
  - doc
  - concept
  - content
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Документация синтаксиса `$` для узлов контента в файлах JSON и YAML"
  - version: 9.9.0
    date: 2026-11-25
    changes: "Ссылка на руководство по валидации схемами"
  - version: 9.1.0
    date: 2026-07-30
    changes: "Представлен контент на основе выбора (Select)"
  - version: 8.10.0
    date: 2026-05-19
    changes: "Добавлена поддержка форматов файлов YAML и Markdown"
  - version: 8.9.0
    date: 2026-05-12
    changes: "Добавить тип узла содержимого `plural`"
  - version: 8.0.0
    date: 2026-01-28
    changes: "Добавлен тип узла содержимого `html`. Rename `live` import mode to `fetch` to better describe the underlying mechanism. Добавлены опции словаря `location` и `schema`"
  - version: 7.5.13
    date: 2026-01-10
    changes: "Добавлена поддержка форматов файлов JSON5 и JSONC"
  - version: 7.5.0
    date: 2025-12-13
    changes: "Добавлена поддержка форматов ICU и i18next"
  - version: 6.0.0
    date: 2025-09-20
    changes: "Добавлена документация по полям"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Инициализация истории"
author: aymericzip
---

# Файл контента

<iframe title="Множественное число, род, rich text: уберите if из вашего UI" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/21lyBmHzGnE?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Что такое файл контента?

Файл контента в Intlayer, это файл, содержащий определения словарей.  
Эти файлы объявляют текстовое содержимое вашего приложения, переводы и ресурсы.  
Файлы контента обрабатываются Intlayer для генерации словарей.

Словари будут конечным результатом, который ваше приложение импортирует с помощью хука `useIntlayer`.

![Папка Home с компонентом Home.tsx и его файлом контента home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)

### Ключевые понятия

#### Словарь

Словарь, это структурированная коллекция контента, организованная по ключам. Каждый словарь содержит:

- Ключ: уникальный идентификатор словаря
- Контент: фактические значения контента (текст, числа, объекты и т.д.)
- Метаданные: дополнительная информация, такая как заголовок, описание, теги и т.д.

#### Файл контента

Пример файла контента:

```tsx fileName="src/example.content.tsx" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { type ReactNode } from "react";
import {
  t,
  enu,
  plural,
  cond,
  select,
  gender,
  nest,
  md,
  insert,
  file,
  html,
  type Dictionary,
} from "intlayer";

interface Content {
  imbricatedContent: {
    imbricatedContent2: {
      stringContent: string; // строковый контент
      numberContent: number; // числовой контент
      booleanContent: boolean; // булевый контент
      javaScriptContent: string; // контент JavaScript
    };
  };
  multilingualContent: string; // мультиязычный контент
  quantityContent: string;
  pluralContent: string; // контент с количеством
  conditionalContent: string; // условный контент
  selectContent: string; // контент выбора
  genderContent: string; // контент по полу
  markdownContent: string; // markdown контент (никогда не используется)
  htmlContent: string; // HTML контент
  externalContent: string; // внешний контент
  insertionContent: string; // контент с вставкой
  nestedContent: string; // вложенный контент
  fileContent: string; // контент из файла
  jsxContent: ReactNode; // JSX контент
}

export default {
  key: "page", // ключ словаря
  content: {
    imbricatedContent: {
      imbricatedContent2: {
        stringContent: "Hello World",
        numberContent: 123,
        booleanContent: true,
        javaScriptContent: `${process.env.NODE_ENV}`,
      },
    },
    multilingualContent: t({
      ru: "Русский контент",
      en: "English content",
      "en-GB": "English content (UK)",
      fr: "French content",
      es: "Spanish content",
    }),
    quantityContent: enu({
      "<-1": "Меньше чем минус одна машина",
      "-1": "Минус одна машина",
      "0": "Нет машин",
      "1": "Одна машина",
      ">19": "Много машин",
      ">5": "Несколько машин",
    }),
    pluralContent: plural({
      one: "One car",
      other: "{{count}} cars",
    }),
    conditionalContent: cond({
      true: "Валидация включена",
      false: "Валидация отключена",
    }),
    selectContent: select({
      draft: "Эта запись является черновиком",
      published: "Эта запись опубликована",
      fallback: "Неизвестный статус",
    }),
    genderContent: gender({
      male: "Он разработчик",
      female: "Она разработчик",
      fallback: "Они разработчики",
    }),
    insertionContent: insert("Привет {{name}}!"),
    nestedContent: nest(
      "navbar", // Ключ словаря для вложения
      "login.button" // [Опционально] Путь к контенту для вложения
    ),
    fileContent: file("./path/to/file.txt"),
    externalContent: () =>
      fetch("https://example.com").then((res) => res.json()),
    markdownContent: md("# Пример Markdown"),
    htmlContent: html("<p>Hello <strong>World</strong></p>"),

    /*
     * Доступно только при использовании `react-intlayer` или `next-intlayer`
     */
    jsxContent: <h1>Мой заголовок</h1>,
  },
} satisfies Dictionary<Content>; // [необязательно] Dictionary является универсальным и позволяет усилить форматирование вашего словаря
```

```json5 fileName="src/example.content.json"  contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "page",
  "content": {
    "imbricatedContent": {
      "imbricatedContent2": {
        "stringContent": "Привет, мир",
        "numberContent": 123,
        "booleanContent": true,
      },
      "imbricatedArray": [1, 2, 3],
    },
    "multilingualContent": {
      "$t": {
        "en": "English content",
        "en-GB": "English content (UK)",
        "fr": "French content",
        "es": "Spanish content",
      },
    },
    "quantityContent": {
      "$enu": {
        "0": "Нет машин",
        "1": "Одна машина",
        "<-1": "Меньше чем минус одна машина",
        "-1": "Минус одна машина",
        ">19": "Много машин",
        ">5": "Некоторые машины",
      },
    },
    "pluralContent": {
      "$plural": {
        "one": "One car",
        "other": "{{count}} cars",
      },
    },
    "conditionalContent": {
      "$cond": {
        "true": "Валидация включена",
        "false": "Валидация отключена",
      },
    },
    "selectContent": {
      "$select": {
        "draft": "Эта запись является черновиком",
        "published": "Эта запись опубликована",
        "fallback": "Неизвестный статус",
      },
    },
    "genderContent": {
      "$gender": {
        "male": "Он разработчик",
        "female": "Она разработчик",
        "fallback": "Они разработчики",
      },
    },
    "insertionContent": { "$insert": "Привет, {{name}}!" },
    "nestedContent": { "$nest": "app" },
    "markdownContent": { "$md": "# Пример Markdown" },
    "htmlContent": { "$html": "<p>Hello <strong>World</strong></p>" },
    "fileContent": { "$file": "./path/to/file.txt" },
    "jsxContent": {
      "type": "h1",
      "key": null,
      "ref": null,
      "props": {
        "children": ["Мой заголовок"],
      },
    },
  },
}
```

#### Узлы содержимого

Узлы содержимого являются строительными блоками содержимого словаря. Они могут быть:

- Примитивные значения: строки, числа, булевы значения, null, undefined
- Типизированные узлы: специальные типы содержимого, такие как переводы, условия, markdown и т.д.
- Функции: Динамическое содержимое, выполняемое во время сборки [см. Получение функций](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/function_fetching.md)
- Вложенное содержимое: ссылки на другие словари

#### Типы содержимого

Intlayer поддерживает различные типы содержимого через типизированные узлы:

- Содержимое перевода: Многоязычный текст с локализованными значениями [см. Содержимое перевода](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/translation.md)
- Условное содержимое: Содержимое, зависящее от булевых выражений [см. Условное содержимое](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/condition.md)
- Перечисляемое содержимое: Содержимое, зависящее от числа [см. Перечисляемое содержимое](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/enumeration.md)
- Множественное число: Контент, который варьируется в зависимости от правил множественного числа [См. Множественное число](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/plurial.md)
- Вставляемое содержимое: Строки с `{{placeholders}}`, заполняемыми во время выполнения [см. Вставляемое содержимое](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/insertion.md)
- Содержимое Markdown: Форматированный текст в формате Markdown [см. Содержимое Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/markdown.md)
- HTML-содержимое: Богатое HTML-содержимое с необязательными пользовательскими компонентами [см. HTML-содержимое](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/html.md)
- Вложенное содержимое: Ссылки на другие словари [см. Вложенное содержимое](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/nesting.md)
- Содержимое по половому признаку: Содержимое, зависящее от пола [см. Содержимое по половому признаку](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/gender.md)
- Контент на основе выбора: Контент, изменяющийся в зависимости от произвольного строкового значения [см. Контент на основе выбора](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/select.md)
- Содержимое файла: Ссылки на внешние файлы [см. Содержимое файла](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/file.md)

## Структура словаря

Словарь в Intlayer определяется типом `Dictionary` и содержит несколько свойств, которые управляют его поведением:

### Обязательные свойства

#### `key` (строка)

Идентификатор словаря. Если несколько словарей имеют одинаковый ключ, Intlayer автоматически объединит их.

> Используйте соглашение об именовании в стиле kebab-case (например, `"about-page-meta"`).

#### Content (строка | число | булево | объект | массив | функция)

Свойство `content` содержит фактические данные словаря и поддерживает:

- Примитивные значения: строки, числа, булевы значения, null, undefined
- Типизированные узлы: специальные типы содержимого с использованием вспомогательных функций Intlayer
- Вложенные объекты: сложные структуры данных
- Массивы: коллекции содержимого
- Функции: Динамическое содержимое, выполняемое во время сборки

### Необязательные свойства

#### `title` (string)

Понятное название, по которому словарь можно найти в редакторах и CMS. Полезно, когда словарей много.

**Пример:**

```typescript
{
  key: "about-page-meta",
  title: "Метаданные страницы «О нас»",
  content: { /* ... */ }
}
```

#### `description` (string)

Описывает назначение словаря, правила использования и особые случаи. ИИ-перевод использует это как контекст, благодаря чему переводы остаются согласованными.

**Пример:**

```typescript
{
  key: "about-page-meta",
  description: [
    "Этот словарь управляет метаданными страницы «О нас»",
    "Рассмотрите лучшие практики для SEO:",
    "- Заголовок должен содержать от 50 до 60 символов",
    "- Описание должно содержать от 150 до 160 символов",
  ].join('\n'),
  content: { /* ... */ }
}
```

#### `tags` (string[])

Строки для категоризации словарей. Они дают контекст и позволяют фильтровать, искать и упорядочивать словари в редакторах и CMS.

**Пример:**

```typescript
{
  key: "about-page-meta",
  tags: ["metadata", "about-page", "seo"],
  content: { /* ... */ }
}
```

#### `format` ('intlayer' | 'icu' | 'i18next')

Указывает форматтер для использования содержимого словаря. Это позволяет использовать различные синтаксисы форматирования сообщений.

- `'intlayer'`: Форматтер Intlayer по умолчанию.
- `'icu'`: Использует форматирование сообщений ICU.
- `'i18next'`: Использует форматирование сообщений i18next.
- `'vue-i18n'`: Использует форматирование сообщений vue-i18n.
- `'po'`: Использует формат PO из GNU gettext.

**Пример:**

```typescript
{
  key: "my-dictionary",
  format: "icu",
  content: {
    message: "Hello {name}, you have {count, plural, one {# message} other {# messages}}"
  }
}
```

#### `locale` (LocalesValues)

Преобразует словарь в словарь для каждого локаля, где каждое поле, объявленное в содержимом, автоматически преобразуется в узел перевода. Когда это свойство установлено:

- Словарь рассматривается как словарь для одного языка (локали)
- Каждое поле становится узлом перевода для этой конкретной локали
- НЕ следует использовать узлы перевода (`t()`) в содержимом при использовании этого свойства
- Если свойство отсутствует, словарь будет рассматриваться как многоязычный

- [Объявление контента по локалям в Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/per_locale_file.md)

**Пример:**

```jsonc
// Словарь для одной локали
{
  "key": "about-page",
  "locale": "en",
  "content": {
    "title": "About Us", // Это становится узлом перевода для 'en'
    "description": "Learn more about our company",
  },
}
```

#### `schema` (SchemaKeys)

Имя схемы, объявленной в поле `schemas` вашей конфигурации Intlayer. Если задано, контент проверяется по этой схеме для каждой локали при сборке и типизируется по ней в редакторе. См. [Валидация словарей с помощью схем](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/schema.md).

**Пример:**

```typescript fileName="intlayer.config.ts"
import { z } from "zod";

export default {
  schemas: {
    "seo-metadata": z.object({
      title: z.string().min(50).max(60),
      description: z.string().min(150).max(160),
    }),
  },
};
```

```typescript fileName="src/example.content.ts"
import { type Dictionary } from "intlayer";

const aboutPageMetaContent = {
  key: "about-page-meta",
  schema: "seo-metadata",
  content: {
    title: "About Our Company - Learn More About Us",
    description: "Discover our company's mission, values, and team.",
  },
} satisfies Dictionary;

export default aboutPageMetaContent;
```

#### `location` ('remote' | 'local' | 'hybrid' | 'plugin')

Указывает расположение словаря и управляет тем, как он синхронизируется с CMS:

- `'local'`: Словарь управляется только локально. Он не будет отправлен в удалённый CMS. Используйте это для контента, который должен оставаться в вашей кодовой базе.
- `'remote'`: Словарь управляется только удалённо. После отправки в CMS он будет отсоединён от локального файла. Во время загрузки контента удалённый словарь будет получен из CMS. Файл `.content` с расположением `remote` будет проигнорирован после первоначальной отправки.
- `'hybrid'`: Словарь управляется как локально, так и удалённо. После отправки в CMS он останется синхронизированным, изменения из локального файла отправляются в CMS, а удалённые изменения могут быть получены обратно в локальный файл.
- `string` (например, `'plugin'`): Словарь управляется плагином или пользовательским источником. Когда вы попытаетесь отправить его, система спросит вас, что делать.

**Пример:**

```typescript
{
  key: "about-page",
  location: "local", // Контент остаётся только в вашей кодовой базе
  content: {
    title: "About Us"
  }
}
```

#### `fill` (Fill)

Автоматически заполняет содержимое словаря. Задаётся для отдельного словаря или глобально через `fill` правила контента в `intlayer.config.ts`. Поддерживаемые значения:

- `true`: Заполнять все локали
- `false`: Отключить заполнение для всех локалей
- `string`: Путь к одному файлу или шаблон с переменными
- `object`: Пути к файлам для каждой локали

**Примеры:**

```jsonc
// Отключить заполнение
{
  "fill": false
}
// Один файл
{
  "fill": "./translations/aboutPage.content.json"
}
// Шаблон с переменными
{
  "fill": "/messages/{{locale}}/{{key}}/{{fileName}}.content.json"
}
// Настройка для каждой локали
{
  "fill": {
    "en": "./translations/en/aboutPage.content.json",
    "fr": "./translations/fr/aboutPage.content.json",
    "es": "./translations/es/aboutPage.content.json"
  }
}
```

**Доступные переменные:**

- `{{locale}}` – Код локали (например, `fr`, `es`)
- `{{fileName}}` – Имя файла (например, `example`)
- `{{key}}` – Ключ словаря (например, `example`)

- [Конфигурация автозаполнения в Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/autoFill.md)

##### `priority` (число)

Если у словарей общий ключ, побеждает словарь с наибольшим значением `priority`. Используйте для иерархий контента и переопределений.

**Пример:**

```typescript
// Базовый словарь
{
  key: "welcome-message",
  priority: 1,
  content: { message: "Welcome!" }
}

// Словарь-переопределение
{
  key: "welcome-message",
  priority: 10,
  content: { message: "Добро пожаловать в наш премиум-сервис!" }
}
// Это переопределит базовый словарь
```

#### `item` (число)

Используемое в сочетании с [Коллекциями](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dynamic_dictionaries/collections.md), это поле определяет положение элемента в коллекции. Оно позволяет создавать упорядоченные коллекции локализованных элементов, которые можно выбирать по индексу во время выполнения. Значение: позиция (начиная с 1) или строковый id.

- [Коллекции](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dynamic_dictionaries/collections.md)

**Пример:**

```typescript
{
  key: "faq",
  item: 1,
  content: {
    question: "What is Intlayer?",
    answer: "An i18n toolkit."
  }
}
```

- [Коллекции](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dynamic_dictionaries/collections.md)

#### `variant` (строка)

Используемое в сочетании с [Вариантами](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dynamic_dictionaries/variants.md), это поле определяет именованные альтернативы контента. Оно позволяет переключаться между различными вариантами одного и того же ключа словаря во время выполнения без изменения кода (например, для A/B-тестирования, сезонных баннеров). Если значение не указано, оно считается вариантом по умолчанию. Значение: строка, объект или массив таких значений.

- [Варианты](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dynamic_dictionaries/variants.md)

**Пример:**

```typescript
{
  key: "hero-banner",
  variant: "black_friday",
  content: {
    headline: "50 % off, today only",
    cta: "Shop now"
  }
}
```

- [Варианты](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dynamic_dictionaries/variants.md)

### Свойства CMS

#### `version` (строка)

Используемая сейчас версия удалённого словаря. Помогает отслеживать её в удалённой системе управления контентом.

#### `importMode` ('static' | 'dynamic' | 'fetch')

Режим импорта определяет, как ваш словарь импортируется в ваше приложение.

- `'static'`: Словарь импортируется статически во время сборки (build time). Это режим по умолчанию.
- `'dynamic'`: Словарь импортируется динамически во время выполнения с использованием API suspense.
- `'fetch'`: Словарь импортируется динамически с использованием API Live Content.

Если установлено, это свойство переопределяет глобальный `importMode`, определённый в `dictionary.importMode` (`intlayer.config.ts`).

### Системные свойства (Автоматически сгенерированные)

Эти свойства автоматически генерируются Intlayer и не должны изменяться вручную:

#### `$schema` (string)

JSON-схема, используемая для валидации структуры словаря. Автоматически добавляется Intlayer для обеспечения целостности словаря.

#### `id` (string)

Для удалённых словарей это уникальный идентификатор словаря на удалённом сервере. Используется для получения и управления удалённым контентом.

#### `projectIds` (string[])

Для удалённых словарей этот массив содержит идентификаторы проектов, которые могут использовать этот словарь. Удалённый словарь может быть общим для нескольких проектов.

#### `localId` (LocalDictionaryId)

Уникальный идентификатор для локальных словарей. Автоматически генерируется Intlayer для помощи в идентификации словаря и определения, является ли он локальным или удалённым, а также его расположения.

#### `localIds` (LocalDictionaryId[])

Для объединённых словарей этот массив содержит идентификаторы всех словарей, которые были объединены вместе. Полезно для отслеживания источника объединённого содержимого.

#### `filePath` (string)

Путь к файлу локального словаря, указывающий, из какого файла `.content` был сгенерирован словарь. Помогает при отладке и отслеживании источника.

#### `versions` (string[])

Для удалённых словарей этот массив содержит все доступные версии словаря. Помогает отслеживать, какие версии доступны для использования.

#### `filled` (true)

Указывает, был ли словарь автоматически заполнен из внешних источников. В случае конфликтов базовые словари имеют приоритет над автоматически заполненными.

## Типы узлов контента

Intlayer предоставляет несколько специализированных типов узлов контента, которые расширяют базовые примитивные значения:

### Переводимый контент (`t`)

Многоязычный контент, который варьируется в зависимости от локали:

```typescript
import { t } from "intlayer";

// TypeScript/JavaScript
multilingualContent: t({
  en: "Welcome to our website",
  fr: "Bienvenue sur notre site web",
  es: "Bienvenido a nuestro sitio web",
});
```

- [Переводимый контент (`t`) Документация](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/translation.md)

### Условный контент (`cond`)

Контент, который меняется в зависимости от булевых условий:

```typescript
import { cond } from "intlayer";

conditionalContent: cond({
  true: "User is logged in",
  false: "Please log in to continue",
});
```

- [Условный контент (`cond`) Документация](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/condition.md)

### Множественное число (`plural`)

Контент, который варьируется в зависимости от правил множественного числа:

```typescript
import { plural } from "intlayer";

pluralContent: plural({
  one: "One car",
  other: "{{count}} cars",
});
```

- [Множественное число документацию](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/plurial.md)

### Перечисляемый контент (`enu`)

Содержимое, зависящее от числа:

```typescript
import { enu } from "intlayer";

itemCountContent: enu({
  "0": "Нет элементов",
  "1": "Один элемент",
  ">1": "Несколько элементов",
});
```

- [Перечисляемый контент (`enu`) Документация](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/enumeration.md)

### Вставляемый контент (`insert`)

Строки с `{{placeholders}}`, заполняемыми во время выполнения:

```typescript
import { insert } from "intlayer";

insertionContent: insert("Привет {{name}}!");
```

- [Вставляемый контент (`insert`) Документация](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/insertion.md)

### Вложенный контент (`nest`)

Ссылки на другие словари:

```typescript
import { nest } from "intlayer";

nestedContent: nest("about-page");
```

- [Вложенный контент (`nest`) Документация](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/nesting.md)

### Контент в формате Markdown (`md`)

Форматированный текст в формате Markdown:

```typescript
import { md, file, t } from "intlayer";

markdownContent: md(
  "# Добро пожаловать\n\nЭто **жирный** текст с [ссылками](https://example.com)"
);

localizedMarkdownContent: t({
  en: md(file("./content.en.md")),
  ru: md(file("./content.ru.md")),
});
```

- [Контент в формате Markdown (`md`) Документация](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/markdown.md)

### HTML-контент (`html`)

Богатый HTML-контент, который может использовать стандартные теги или пользовательские компоненты:

```typescript
import { html, file, t } from "intlayer";

// Встроенный HTML
htmlContent: html("<p>Hello <strong>World</strong></p>");

// По-локальный HTML из внешних файлов
localizedHtmlContent: t({
  en: html(file("./content.en.html")),
  ru: html(file("./content.ru.html")),
});
```

- [HTML-контент (`html`) Документация](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/html.md)

### Контент по половому признаку (`gender`)

Контент, который меняется в зависимости от пола:

```typescript
import { gender } from "intlayer";

genderContent: gender({
  male: "Он разработчик",
  female: "Она разработчик",
  fallback: "Они разработчики",
});
```

- [Контент по половому признаку (`gender`) Документация](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/gender.md)

### Контент на основе выбора (`select`)

Контент, который изменяется в зависимости от произвольного строкового значения, эквивалент ICU `select`:

```typescript
import { select } from "intlayer";

selectContent: select({
  draft: "This post is a draft",
  published: "This post is live",
  scheduled: "This post is scheduled",
  fallback: "Unknown status",
});
```

Используйте `select`, когда дискриминантом не является ни количество (`enu`), ни логическое значение (`cond`), ни пол (`gender`). Предпочтительнее использовать его, а не индексировать обычный объект значением во время выполнения: компилятор Intlayer не может статически разрешить динамически вычисляемый доступ.

- [Контент на основе выбора (`select`) Документация](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/select.md)

### Контент из файла (`file`)

Ссылки на внешние файлы:

```typescript
import { file } from "intlayer";

fileContent: file("./path/to/content.txt");
```

- [Контент из файла (`file`) Документация](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/file.md)

## Создание файлов контента

### Основная структура файла контента

Файл контента экспортирует объект по умолчанию, который соответствует типу `Dictionary`:

```typescript fileName="example.content.ts"
import { t, cond, nest, md, insert, file } from "intlayer";

export default {
  key: "welcome-page",
  title: "Содержание страницы приветствия",
  description:
    "Контент для главной страницы приветствия, включая секцию героя и функции",
  tags: ["страница", "приветствие", "главная"],
  content: {
    hero: {
      title: t({
        en: "Welcome to Our Platform",
        fr: "Bienvenue sur Notre Plateforme",
        es: "Bienvenido a Nuestra Plataforma",
      }),
      subtitle: t({
        en: "Build amazing applications with ease",
        fr: "Construisez des applications incroyables avec facilité",
        es: "Construye aplicaciones increíbles con facilidad",
      }),
      cta: cond({
        true: t({
          en: "Get Started",
          fr: "Commencer",
          es: "Comenzar",
        }),
        false: t({
          en: "Sign Up",
          fr: "S'inscrire",
          es: "Registrarse",
        }),
      }),
    },
    features: [
      {
        title: t({
          ru: "Простота использования",
          en: "Easy to Use",
          fr: "Facile à Utiliser",
          es: "Fácil de Usar",
        }),
        description: t({
          ru: "Интуитивно понятный интерфейс для всех уровней навыков",
          en: "Intuitive interface for all skill levels",
          fr: "Interface intuitive pour tous les niveaux",
          es: "Interfaz intuitiva para todos los niveles",
        }),
      },
    ],
    documentation: nest("documentation"),
    readme: file("./README.md"),
  },
} satisfies Dictionary;
```

### Файл содержимого JSON

You can also create content files in JSON format:

```json
{
  "key": "welcome-page",
  "title": "Содержание главной страницы приветствия",
  "description": "Содержимое главной страницы приветствия",
  "tags": ["page", "welcome"],
  "content": {
    "hero": {
      "title": {
        "$t": {
          "en": "Добро пожаловать на нашу платформу",
          "fr": "Bienvenue sur Notre Plateforme"
        }
      },
      "subtitle": {
        "$t": {
          "en": "Создавайте удивительные приложения с легкостью",
          "fr": "Construisez des applications incroyables avec facilité"
        }
      }
    }
  }
}
```

### Узлы контента в JSON и YAML

В файлах `.content.json` и `.content.yaml` узел контента представляет собой объект с одним ключом `$`, названным по функции, которую вы вызываете в TypeScript:

| TypeScript             | JSON / YAML                            |
| ---------------------- | -------------------------------------- |
| `t({ en, fr })`        | `{ "$t": { "en": "…", "fr": "…" } }`   |
| `enu({ … })`           | `{ "$enu": { … } }`                    |
| `cond({ … })`          | `{ "$cond": { … } }`                   |
| `plural({ … })`        | `{ "$plural": { … } }`                 |
| `select({ … })`        | `{ "$select": { … } }`                 |
| `gender({ … })`        | `{ "$gender": { … } }`                 |
| `insert("…")`          | `{ "$insert": "…" }`                   |
| `md("…")`              | `{ "$md": "…" }`                       |
| `html("…")`            | `{ "$html": "…" }`                     |
| `file("./file.txt")`   | `{ "$file": "./file.txt" }`            |
| `nest("app", "title")` | `{ "$nest": "app", "$path": "title" }` |

```yaml fileName="src/welcome.content.yaml"
key: welcome-page
content:
  title:
    $t:
      en: Welcome to our platform
      fr: Bienvenue sur notre plateforme
  items:
    $plural:
      one: "{{count}} item"
      other: "{{count}} items"
    $variable: count
```

- **Один ключ узла на объект.** Опции узла задаются атрибутами `$` рядом с ним: `$variable` у `$plural` и `$select`, `$path` у `$nest`.
- **Узлы вкладываются друг в друга.** `{ "$t": { "en": { "$insert": "Hi {{name}}" } } }` задаёт переведённую вставку.
- **Каждый ключ `$` внутри `content` относится к синтаксису.** Неизвестный ключ `$`, ключ узла рядом с обычным полем, два ключа узла в одном объекте или атрибут не у того узла вызывает ошибку, в которой указаны файл и путь в контенте (`content.title.$t.en`).
- **Экранируйте поля, начинающиеся с `$`.** Пишите `"$$price"`, чтобы объявить поле `$price`. Это не касается `$schema` в корне файла.
- **Вставка остаётся явной.** Строка с `{{name}}` остаётся строкой, если вы не обернёте её в `$insert` или не включите `contentAutoTransformation`.

> Файлы в форме v9, `{ "nodeType": "translation", "translation": { … } }`, конвертируются командой `npx intlayer upgrade`. См. [заметки о миграции на v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/releases/v10.md#узлы-контента-используют-долларовыи-синтаксис).

### Файл содержимого Markdown

```markdown
---
key: welcome-page
locale: en
title: Welcome Page Content
description: Content for the main welcome page
tags:
  - page
  - welcome
---

# Добро пожаловать на нашу платформу

## Создавайте потрясающие приложения с легкостью
```

### Файл содержимого YAML

```yaml
key: welcome-page
title: Welcome Page Content
description: Content for the main welcome page
locale: "en"
tags:
  - page
  - welcome
content:
  hero:
    title: Welcome to Our Platform
    subtitle: Build amazing applications with ease
```

### Файлы контента для каждого локаля

Для словарей, специфичных для локали, укажите свойство `locale`:

```typescript fileName="welcome-page.en.content.ts"
export default {
  key: "welcome-page",
  locale: "en",
  content: {
    hero: {
      title: "Добро пожаловать на нашу платформу",
      subtitle: "Создавайте удивительные приложения с легкостью",
    },
  },
} satisfies Dictionary;
```

```typescript fileName="welcome-page.fr.content.ts"
export default {
  key: "welcome-page",
  locale: "fr",
  content: {
    hero: {
      title: "Bienvenue sur Notre Plateforme",
      subtitle: "Construisez des applications incroyables avec facilité",
    },
  },
} satisfies Dictionary;
```

## Расширения файлов контента

Расширение файлов контента можно изменить, например чтобы избежать конфликтов с другими модулями.

### Расширения по умолчанию

По умолчанию Intlayer отслеживает все файлы с следующими расширениями для деклараций контента:

- `.content.json`
- `.content.json5`
- `.content.jsonc`
- `.content.ts`
- `.content.tsx`
- `.content.js`
- `.content.jsx`
- `.content.mjs`
- `.content.cjs`
- `.content.md`
- `.content.mdx`
- `.content.yaml`
- `.content.yml`

Расширения по умолчанию подходят большинству проектов. Чтобы использовать другое, например `.i18n.ts`, объявите [правило контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md) в поле `content` конфигурации Intlayer.

> В крупных проектах ограничивайте то, что читает Intlayer, с помощью `exclude` правила: это ускоряет сборку.

## Расширенные концепции

### Объединение словарей

Словари с одинаковым ключом объединяются автоматически. Конфликты разрешаются в таком порядке:

- Автозаполнение против базового: базовые словари имеют приоритет над автозаполненными словарями
- Приоритет: словари с более высоким значением `priority` переопределяют словари с более низким значением
- Расположение: по умолчанию локальные словари имеют приоритет над удалёнными (см. `studio.dictionaryPriorityStrategy`)

### Типобезопасность

Intlayer предоставляет полную поддержку TypeScript для файлов контента:

```typescript
import { type Dictionary } from "intlayer";

// Определите тип вашего контента
interface WelcomePageContent {
  hero: {
    title: string;
    subtitle: string;
    cta: string;
  };
  features: Array<{
    title: string;
    description: string;
  }>;
}

// Используйте его в вашем словаре
export default {
  key: "welcome-page",
  content: {
    // TypeScript обеспечит автозаполнение и проверку типов
    hero: {
      title: "Welcome",
      subtitle: "Build amazing apps",
      cta: "Get Started",
    },
    features: [],
  },
} satisfies Dictionary<WelcomePageContent>;
```

### Вложенность узлов

Вы можете без проблем вкладывать функции друг в друга.

```tsx fileName="src/example.content.tsx" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, enu, cond, nest, md, type Dictionary } from "intlayer";

const getName = async () => "John Doe";

export default {
  key: "page",
  content: {
    // `getIntlayer('page','en').hiMessage` возвращает `['Hi', ' ', 'John Doe']`
    hiMessage: [
      t({
        en: "Hi",
        fr: "Salut",
        es: "Hola",
      }),
      " ",
      getName(),
    ],
    // Композитный контент, вкладывающий условие, перечисление и многоязычный контент
    // `getIntlayer('page','en').advancedContent(true)(10)` возвращает 'Multiple items found'
    advancedContent: cond({
      true: enu({
        "0": t({
          en: "No items found",
          fr: "Aucun article trouvé",
          es: "No se encontraron artículos",
        }),
        "1": t({
          en: "One item found",
          fr: "Un article trouvé",
          es: "Se encontró un artículo",
        }),
        ">1": t({
          en: "Multiple items found",
          fr: "Plusieurs articles trouvés",
          es: "Se encontraron múltiples artículos",
        }),
      }),
      false: t({
        en: "No valid data available",
        fr: "Aucune donnée valide disponible",
        es: "No hay datos válidos disponibles",
      }),
    }),
  },
} satisfies Dictionary;
```

```json5 fileName="src/example.content.json"  contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "page",
  "content": {
    "hiMessage": [
      {
        "$t": {
          en: "Привет", // Приветствие
          fr: "Salut",
          es: "Hola",
        },
      },
      " ",
      "John Doe",
    ],
    "advancedContent": {
      "$cond": {
        true: {
          "$enu": {
            "0": {
              "$t": {
                "en": "No items found",
                "fr": "Aucun article trouvé",
                "es": "No se encontraron artículos",
                "ru": "Элементы не найдены",
              },
            },
            "1": {
              "$t": {
                "en": "One item found",
                "fr": "Un article trouvé",
                "es": "Se encontró un artículo",
                "ru": "Найден один элемент",
              },
            },
            ">1": {
              "$t": {
                "en": "Multiple items found",
                "fr": "Plusieurs articles trouvés",
                "es": "Se encontraron múltiples artículos",
                "ru": "Найдено несколько элементов",
              },
            },
          },
        },
        "false": {
          "$t": {
            "en": "No valid data available",
            "fr": "Aucune donnée valide disponible",
            "es": "No hay datos válidos disponibles",
          },
        },
      },
    },
  },
}
```

### Лучшие практики

1. Соглашения об именах:
   - Используйте kebab-case для ключей словаря (`"about-page-meta"`)
   - Группируйте связанный контент под одним префиксом ключа

2. Организация контента:
   - Держите связанный контент вместе в одном словаре
   - Используйте вложенные объекты для организации сложных структур контента
   - Используйте теги для категоризации
   - Используйте `fill` для автоматического заполнения отсутствующих переводов

3. Производительность:
   - Настройте конфигурацию контента, чтобы ограничить область отслеживаемых файлов
   - Используйте живые словари только тогда, когда необходимы обновления в реальном времени (например, A/B тестирование и т.д.)
   - Убедитесь, что плагин трансформации сборки (`@intlayer/swc` или `@intlayer/babel`) включен для оптимизации словаря во время сборки (build time)

## Часто задаваемые вопросы

<FAQ>

<Question title="Куда класть файлы `.content` в проекте?">

В любое место среди исходников. По умолчанию Intlayer ищет в проекте перечисленные выше расширения и пропускает папки вроде `node_modules`, `dist` и `.next`, поэтому большинство команд кладут `home.content.ts` рядом с `Home.tsx`. Чтобы читать другую папку или расширение, объявите в конфигурации [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md).

</Question>

<Question title="Что использовать для переводов: `.content.ts` или `.content.json`?">

Используйте TypeScript, когда нужны импорты, функции, проверка типов по интерфейсу `Dictionary<Content>` или JSX. JSON или YAML подходят, когда файлы записывает инструмент перевода или процесс без участия разработчика, поскольку это обычные данные. Оба формата дают одинаковые словари, где `$t`, `$plural` и другие ключи с `$` заменяют функции TypeScript, и их можно сочетать в одном проекте.

</Question>

<Question title="Можно ли держать отдельный файл переводов для каждого языка вместо всех языков в одном?">

Да. Задайте в словаре свойство `locale` и пишите обычные значения без `t()`. Затем объявите по файлу на язык с одним и тем же `key`, например `welcome-page.en.content.ts` и `welcome-page.fr.content.ts`, и Intlayer объединит их в один многоязычный словарь. Сравнить обе схемы можно в разделе [объявление контента по локалям](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/per_locale_file.md).

</Question>

</FAQ>
