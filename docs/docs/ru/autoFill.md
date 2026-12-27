---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 8
title: "Auto Fill: автоматический перевод недостающего контента"
description: "Используйте auto fill в Intlayer, чтобы сгенерировать недостающие переводы из исходной локали и записать их в нужные файлы контента."
keywords:
  - Автозаполнение
  - Автоматизация контента
  - Динамический контент
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - auto-fill
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`dictionary.fill` заменён на `fill` правил контента. Файлы сообщений (next-intl, i18next…) тоже заполняются"
  - version: 7.0.0
    date: 2025-10-23
    changes: "Переименовать `autoFill` в `fill` и обновить поведение"
  - version: 6.0.0
    date: 2025-09-20
    changes: "Добавлена глобальная конфигурация. Добавлена переменная `{{fileName}}`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Инициализация истории"
author: aymericzip
---

# Автоматическое заполнение файлов объявления контента переводов

Автоматически заполняйте файлы объявления контента в CI, чтобы ускорить разработку.

![Команда npx intlayer fill переводит заголовок на английский, французский и испанский](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

## Понимание поведения

У команды `fill` два режима, они задаются через `--mode`:

- **Complete** (по умолчанию): заполняет только недостающий контент каждой локали, в текущем файле или в указанном вами. Существующие переводы пропускаются.
- **Review**: заполняет **весь** контент каждой локали, в текущем файле или в указанном вами.

Команда `fill` обрабатывает ваши локальные файлы объявления контента, но не удалённый контент Studio, которая управляет своими переводами сама.
Файлы сообщений, которые читаются через [правила контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md) (next-intl, i18next, vue-i18n, react-intl, Lingui…), тоже заполняются, в своём собственном формате.

Файлы, сгенерированные рядом с объявлением контента, содержат `filled` в метаданных словаря. Intlayer не переводит такой файл повторно.

Intlayer читает инструкцию автозаполнения в таком порядке:

- Из вашего `.content.{ts|js|json}` → инструкция `fill`
- Из вашего файла конфигурации `intlayer.config.ts` → `fill` правила контента для этого файла
- По умолчанию будет установлено значение `true`

Для файла декларации контента на одну локаль каждая другая локаль записывается рядом с ним: из `example.en.content.ts` получаются `example.fr.content.json`, `example.es.content.json`…

## Поведение по умолчанию

По умолчанию `fill` равен `true`: `intlayer fill` записывает переводы в сам файл контента, если его правило контента не направляет их в другое место. Это можно изменить:

### Глобальные параметры конфигурации

1. **`fill: true` (по умолчанию)** - Автоматически заполнить все локали и отредактировать текущий файл
2. **`fill: false`** - Отключить автоматическое заполнение для этого файла контента
3. **`fill: "./relative/path/to/file"`** - Записать в этот файл, путь разрешается от текущего файла, который не меняется
4. **`fill: "/absolute/path/to/file"`** - Записать в этот файл, путь разрешается от корня проекта (`baseDir` в `intlayer.config.ts`)
5. **`fill: "C:\\absolute\\path\\to\\file"`** - Записать по этому абсолютному пути вашей операционной системы, внутри проекта
6. **`fill: { [key in Locales]?: string }`** - Создать/обновить указанный файл для каждой локали

### Изменения поведения в v7

В v7 `autoFill` переименован в `fill`, а его поведение изменилось:

- **`fill: true`** - Перезаписывает текущий файл с заполненным содержимым для всех локалей
- **`fill: "path/to/file"`** - Заполняет указанный файл без изменения текущего файла
- **`fill: false`** - Полностью отключает автоматическое заполнение

С путём файлы объявления контента образуют отношение _master-slave_: основной файл (master) является источником истины. После его изменения запустите `intlayer fill`, чтобы перенести изменения в производные (заполненные) файлы.

### Кастомизация по локалям

Вы также можете кастомизировать поведение для каждой локали, используя объект:

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.POLISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH], // Рекомендуется: без этого t() выдаёт ошибку типа "Property 'pl' is missing"
  },
  content: {
    content: "**/*.content.*",
    fill: {
      en: true, // Заполнить и отредактировать текущий файл для английского языка
      fr: "./translations/fr.json", // Создать отдельный файл для французского языка
      pl: false, // Отключить fill для польского
    },
  },
};

export default config;
```

```ts fileName="src/components/example/example.content.ts"
import { Locales, type Dictionary } from "intlayer";

const exampleContent = {
  key: "example",
  locale: Locales.ENGLISH,
  fill: "./example.content.json",
  content: {
    contentExample: "This is an example of content",
  },
} satisfies Dictionary;

export default exampleContent;
```

Файл выше является [файлом объявления контента для одной локали](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/per_locale_file.md) с инструкцией `fill`.

- [файл объявления содержимого для каждой локали](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/per_locale_file.md)

Запустите:

```bash packageManager="npm"
npx intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="yarn"
yarn intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="pnpm"
pnpm intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="bun"
bun x intlayer fill --file 'src/components/example/example.content.ts'
```

Intlayer автоматически создаст производный файл объявления в `src/components/example/example.content.json`, заполняя все локали, которые еще не объявлены в основном файле.

```json5 fileName="src/components/example/example.content.json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "example",
  "content": {
    "contentExample": {
      "$t": {
        "fr": "Ceci est un exemple de contenu",
        "es": "Este es un ejemplo de contenido",
      },
    },
  },
  "filled": true,
}
```

После этого оба файла объявления будут объединены в один словарь, доступный с помощью стандартного хука `useIntlayer("example")` (react) / композабла (vue).

## Глобальная конфигурация

Куда попадают переводы, задаётся полем `fill` [правил контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md) в `intlayer.config.ts`. `fill: true` используется по умолчанию, `fill: false` отключает fill.

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH, Locales.FRENCH],
  },
  content: [
    {
      // Все файлы .content: переводы записываются в другой файл
      content: "**/*.content.*",
      fill: ({ fileName }) => `./${fileName}Filled.content.ts`,
    },
    {
      // Файлы сообщений библиотеки: один файл на локаль
      format: "i18next",
      content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
    },
    {
      // Источник только для чтения, переводы в другой папке
      content: ({ key }) => `/vendor/en/${key}.json`,
      readOnly: true,
      fill: {
        fr: ({ key }) => `/locales/fr/${key}.json`,
        es: false, // Без испанского
      },
    },
  ],
};

export default config;
```

Переводы попадают, в таком порядке, в `fill` файла контента, `fill` его правила, `content` правила, если он зависит от `{{locale}}`, иначе в тот же файл.

## Формат автозаполненного файла

Рекомендуемый формат для автоматически заполняемых файлов деклараций, **JSON**, который помогает избежать ограничений форматирования. Однако Intlayer также поддерживает форматы `.ts`, `.js`, `.mjs`, `.cjs` и другие.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: "./example.filled.content.ts",
  content: {
    // Ваше содержимое
  },
};
```

Это сгенерирует файл по адресу:

```
src/components/example/example.filled.content.ts
```

> Генерация файлов `.js`, `.ts` и подобных работает следующим образом:
>
> - Если файл уже существует, Intlayer будет парсить его с помощью AST (Абстрактного синтаксического дерева), чтобы найти каждое поле и вставить отсутствующие переводы.
> - Если файл не существует, Intlayer сгенерирует его, используя шаблон файла декларации содержимого по умолчанию.

## Абсолютные пути

Поле `fill` также поддерживает абсолютные пути, они разрешаются от корня проекта (`baseDir`).

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: "/messages/example.content.json",
  content: {
    // Ваше содержимое
  },
};
```

Это сгенерирует файл по адресу:

```
/messages/example.content.json
```

## Автоматическая генерация файлов деклараций содержимого для каждого локаля

Поле `fill` также поддерживает генерацию файлов деклараций содержимого **для каждого локаля**.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: {
    fr: "./example.fr.content.json",
    es: "./example.es.content.json",
  },
  content: {
    // Ваше содержимое
  },
};
```

Это сгенерирует два отдельных файла:

- `src/components/example/example.fr.content.json`
- `src/components/example/example.es.content.json`

> В этом случае, если объект не содержит все локали, Intlayer пропускает генерацию оставшихся локалей.

## Фильтрация автозаполнения для конкретной локали

Использование объекта в поле `fill` позволяет применять фильтры и генерировать файлы только для определённых локалей.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: {
    fr: "./example.fr.content.json",
  },
  content: {
    // Ваше содержимое
  },
};
```

Это сгенерирует только файл перевода на французский язык.

## Переменные пути

Вы можете использовать переменные внутри пути `fill` для динамического определения целевых путей для сгенерированных файлов.

**Доступные переменные:**

- `{{locale}}` – Код локали (например, `fr`, `es`)
- `{{fileName}}` – Имя файла (например, `index`)
- `{{key}}` – Ключ словаря (например, `example`)

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  fill: "/messages/{{locale}}/{{key}}.content.json",
  content: {
    // Ваше содержимое
  },
};
```

Это сгенерирует:

- `/messages/fr/example.content.json`
- `/messages/es/example.content.json`

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  fill: "./{{fileName}}.{{locale}}.content.json",
  content: {
    // Ваше содержимое
  },
};
```

Это сгенерирует:

- `./index.fr.content.json`
- `./index.es.content.json`

## Часто задаваемые вопросы

<FAQ>

<Question title="Может ли Intlayer автоматически переводить JSON-файлы next-intl или i18next с помощью ИИ?">

Да. Объявите файлы через [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md), затем выполните `npx intlayer fill`. Команда записывает недостающие переводы в формате библиотеки и сохраняет существующие.

```ts fileName="intlayer.config.ts"
content: {
  format: "i18next",
  content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
},
```

</Question>

<Question title="Перезаписывает ли intlayer fill мои существующие переводы?">

По умолчанию нет. Режим `complete` заполняет только то, чего не хватает в каждой локали, и пропускает существующие переводы. Передайте `--mode review`, если хотите, чтобы ИИ заново прошёл весь контент каждой локали. Чтобы полностью защитить один файл, задайте `fill: false` в его объявлении контента или в content rule, которое покрывает этот файл.

</Question>

<Question title="Почему intlayer fill пропускает один из моих файлов контента?">

Проверьте три вещи. Для файла или его content rule может быть задано `fill: false`. Файл, сгенерированный предыдущим запуском, содержит в метаданных `filled: true`, и Intlayer не переводит его повторно, поэтому редактируйте исходный файл. Наконец, команда читает только локальные файлы объявлений: для контента, управляемого в Studio, есть отдельный процесс перевода.

</Question>

</FAQ>
