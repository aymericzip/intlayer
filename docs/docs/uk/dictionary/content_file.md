---
createdAt: 2025-02-07
updatedAt: 2026-12-27
priority: 8
title: "Файли оголошення контенту (.content.ts)"
description: "Оголошуйте багатомовний контент у файлах .content поруч із компонентами: підтримувані формати, розширення файлів і як Intlayer їх знаходить."
keywords:
  - Файл контенту
  - Документація
  - Intlayer
youtubeVideo: https://www.youtube.com/watch?v=21lyBmHzGnE
slugs:
  - doc
  - concept
  - content
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Описано синтаксис `$` для вузлів контенту у файлах JSON і YAML"
  - version: 9.9.0
    date: 2026-11-25
    changes: "Посилання на посібник із валідації схемами"
  - version: 9.1.0
    date: 2026-07-30
    changes: "Представлено контент на основі вибору"
  - version: 8.10.0
    date: 2026-05-19
    changes: "Додано підтримку форматів файлів YAML та Markdown"
  - version: 8.9.0
    date: 2026-05-12
    changes: "Add `plural` content node type"
  - version: 8.0.0
    date: 2026-01-28
    changes: "Додано тип вузла контенту `html`. Rename `live` import mode to `fetch` to better describe the underlying mechanism. Додано опції словника `location` та `schema`"
  - version: 7.5.13
    date: 2026-01-10
    changes: "Додано підтримку форматів файлів JSON5 та JSONC"
  - version: 7.5.0
    date: 2025-12-13
    changes: "Додано підтримку форматів ICU та i18next"
  - version: 7.0.0
    date: 2025-10-23
    changes: "Перейменовано `autoFill` на `fill`"
  - version: 6.0.0
    date: 2025-09-20
    changes: "Додано документацію для полів"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Ініціалізовано історію"
author: aymericzip
---

# Файл контенту

<iframe title="Множина, рід, rich text: приберіть if зі свого UI" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/21lyBmHzGnE?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Що таке файл контенту?

Файл контенту в Intlayer, це файл, який містить визначення словників.
Такі файли оголошують текстовий контент вашого застосунку, переклади та ресурси.
Файли контенту обробляються Intlayer для генерації словників.

Словники будуть кінцевим результатом, який ваш застосунок імпортуватиме з використанням хуку `useIntlayer`.

![Папка Home з компонентом Home.tsx та його файлом контенту home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)

### Ключові поняття

#### Словник

Словник, це структурована колекція контенту, організована за ключами. Кожен словник містить:

- Ключ: Унікальний ідентифікатор словника
- Контент: Фактичні значення контенту (текст, числа, об'єкти тощо)
- Метадані: Додаткова інформація, наприклад title, description, tags тощо

#### Файл контенту

Приклад файлу контенту:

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
  html,
  insert,
  file,
  type Dictionary,
} from "intlayer";

interface Content {
  imbricatedContent: {
    imbricatedContent2: {
      stringContent: string;
      numberContent: number;
      booleanContent: boolean;
      javaScriptContent: string;
    };
  };
  multilingualContent: string;
  quantityContent: string;
  pluralContent: string;
  conditionalContent: string;
  selectContent: string;
  genderContent: string;
  markdownContent: string;
  htmlContent: string;
  externalContent: string;
  insertionContent: string;
  nestedContent: string;
  fileContent: string;
  jsxContent: ReactNode;
}

export default {
  key: "page",
  content: {
    imbricatedContent: {
      imbricatedContent2: {
        stringContent: "Привіт, світ",
        numberContent: 123,
        booleanContent: true,
        javaScriptContent: `${process.env.NODE_ENV}`,
      },
    },
    multilingualContent: t({
      uk: "Український контент",
      en: "English content",
      "en-GB": "English content (UK)",
      fr: "French content",
      es: "Spanish content",
    }),
    quantityContent: enu({
      "<-1": "Менше ніж мінус одна машина",
      "-1": "Мінус одна машина",
      "0": "Немає машин",
      "1": "Одна машина",
      ">19": "Багато машин",
      ">5": "Декілька машин",
    }),
    pluralContent: plural({
      one: "One car",
      other: "{{count}} cars",
    }),
    conditionalContent: cond({
      true: "Валідація увімкнена",
      false: "Валідація вимкнена",
    }),
    selectContent: select({
      draft: "Цей допис є чернеткою",
      published: "Цей допис опубліковано",
      fallback: "Невідомий статус",
    }),
    genderContent: gender({
      male: "Він розробник",
      female: "Вона розробниця",
      fallback: "Вони розробники",
    }),
    insertionContent: insert("Привіт {{name}}!"),
    nestedContent: nest(
      "navbar", // Ключ словника для вкладення
      "login.button" // [Необов'язково] Шлях до вмісту для вкладення
    ),
    fileContent: file("./path/to/file.txt"),
    externalContent: () =>
      fetch("https://example.com").then((res) => res.json()),
    markdownContent: md("# Приклад Markdown"),
    htmlContent: html("<p>Hello <strong>World</strong></p>"),

    /*
     * Доступно лише при використанні `react-intlayer` або `next-intlayer`
     */
    jsxContent: <h1>Мій заголовок</h1>,
  },
} satisfies Dictionary<Content>; // [необов'язково] Dictionary, generic тип, який дозволяє уточнити форматування вашого словника
```

```json5 fileName="src/example.content.json"  contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "page",
  "content": {
    "imbricatedContent": {
      "imbricatedContent2": {
        "stringContent": "Привіт, світ",
        "numberContent": 123,
        "booleanContent": true,
      },
      "imbricatedArray": [1, 2, 3],
    },
    "multilingualContent": {
      "$t": {
        "uk": "Український контент",
        "en": "English content",
        "en-GB": "English content (UK)",
        "fr": "French content",
        "es": "Spanish content",
      },
    },
    "quantityContent": {
      "$enu": {
        "0": "Немає автомобілів",
        "1": "Один автомобіль",
        "<-1": "Менше ніж мінус один автомобіль",
        "-1": "Мінус один автомобіль",
        ">19": "Багато автомобілів",
        ">5": "Декілька автомобілів",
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
        "true": "Валідація увімкнена",
        "false": "Валідація вимкнена",
      },
    },
    "selectContent": {
      "$select": {
        "draft": "Цей допис є чернеткою",
        "published": "Цей допис опубліковано",
        "fallback": "Невідомий статус",
      },
    },
    "genderContent": {
      "$gender": {
        "male": "Він розробник",
        "female": "Вона розробниця",
        "fallback": "Вони розробники",
      },
    },
    "insertionContent": {
      "$insert": "Привіт {{name}}!",
    },
    "nestedContent": {
      "$nest": "app",
    },
    "markdownContent": {
      "$md": "# Приклад Markdown",
    },
    "htmlContent": {
      "$html": "<p>Hello <strong>World</strong></p>",
    },
    "fileContent": {
      "$file": "./path/to/file.txt",
    },
    "jsxContent": {
      "type": "h1",
      "key": null,
      "ref": null,
      "props": {
        "children": ["Мій заголовок"],
      },
    },
  },
}
```

#### Вузли контенту

Вузли контенту, це будівельні блоки вмісту словника. Вони можуть бути:

- Примітивні значення: strings, numbers, booleans, null, undefined
- Типізовані вузли: спеціальні типи контенту, такі як translations, conditions, markdown тощо
- Функції: Динамічний контент, що виконується під час збірки [див. Отримання функцій](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/function_fetching.md)
- Вкладений контент: посилання на інші словники

#### Типи контенту

Intlayer підтримує різні типи контенту через типізовані вузли:

- Контент перекладів: багатомовний текст зі значеннями для конкретних локалей [див. Контент перекладів](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/translation.md)
- Умовний контент: Контент, що залежить від булевих виразів [див. Умовний контент](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/condition.md)
- Контент перелічення: Контент, що залежить від числа [див. Контент перелічення](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/enumeration.md)
- Plural Content: Content that varies based on plural rules [Контент множини](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/plurial.md)
- Вставний контент: Рядки з `{{placeholders}}`, які заповнюються під час виконання [див. Вставний контент](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/insertion.md)
- Markdown-контент: Багатий текстовий контент у форматі Markdown [див. Markdown-контент](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/markdown.md)
- HTML-вміст: Багатий HTML-вміст з опційними власними компонентами [див. HTML-вміст](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/html.md)
- Вкладений вміст: Посилання на інші словники [див. Вкладений вміст](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/nesting.md)
- Гендерний вміст: Вміст, що змінюється залежно від статі [див. Гендерний вміст](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/gender.md)
- Контент на основі вибору: Контент, який змінюється залежно від довільного рядкового значення [див. Контент на основі вибору](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/select.md)
- Вміст файлу: Посилання на зовнішні файли [див. Вміст файлу](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/file.md)

## Структура словника

Словник в Intlayer визначається типом `Dictionary` і містить кілька властивостей, які керують його поведінкою:

### Обов'язкові властивості

#### `key` (string)

Ідентифікатор словника. Якщо кілька словників мають однаковий key, Intlayer автоматично їх об'єднає.

> Використовуйте формат іменування kebab-case (наприклад, "about-page-meta").

#### `content` (string | number | boolean | object | array | function)

Властивість `content` містить фактичні дані словника та підтримує:

- Примітивні значення: рядки, числа, булеві значення, null, undefined
- Типізовані вузли: спеціальні типи контенту, що використовують допоміжні функції Intlayer
- Вкладені об'єкти: складні структури даних
- Масиви: колекції контенту
- Функції: Динамічний контент, що виконується під час збірки

### Необов'язкові властивості

#### `title` (string)

Зрозуміла назва, за якою словник легко знайти в редакторах та CMS. Корисно, коли словників багато.

**Приклад:**

```typescript
{
  key: "about-page-meta",
  title: "Метадані сторінки «Про нас»",
  content: { /* ... */ }
}
```

#### `description` (string)

Пояснює призначення словника, правила використання та особливі випадки. ШІ-переклад використовує це як контекст, тож переклади залишаються узгодженими.

**Приклад:**

```typescript
{
  key: "about-page-meta",
  description: [
    "Цей словник керує метаданими сторінки «Про нас»",
    "Розгляньте кращі практики для SEO:",
    "- Заголовок має містити від 50 до 60 символів",
    "- Опис має містити від 150 до 160 символів",
  ].join('\n'),
  content: { /* ... */ }
}
```

#### `tags` (string[])

Рядки для категоризації словників. Вони додають контекст і дають змогу фільтрувати, шукати та впорядковувати словники в редакторах і CMS.

**Приклад:**

```typescript
{
  key: "about-page-meta",
  tags: ["metadata", "about-page", "seo"],
  content: { /* ... */ }
}
```

#### `format` ('intlayer' | 'icu' | 'i18next')

Визначає форматувальник, який використовується для вмісту словника. Це дозволяє застосовувати різні синтаксиси форматування повідомлень.

- `'intlayer'`: Форматувальник Intlayer за замовчуванням.
- `'icu'`: Використовує форматування повідомлень ICU.
- `'i18next'`: Використовує форматування повідомлень i18next.
- `'vue-i18n'`: Використовує форматування повідомлень vue-i18n.
- `'po'`: Використовує формат PO з GNU gettext.

**Приклад:**

```typescript
{
  key: "my-dictionary",
  format: "icu",
  content: {
    message: "Привіт {name}, у вас {count, plural, one {# повідомлення} other {# повідомлень}}"
  }
}
```

#### `locale` (LocalesValues)

Перетворює словник у словник для конкретної локалі, де кожне поле, вказане в `content`, автоматично перетворюється на вузол перекладу. Коли ця властивість встановлена:

- Словник розглядається як словник однієї локалі
- Кожне поле стає вузлом перекладу для тієї конкретної локалі
- Ви НЕ повинні використовувати вузли перекладу (`t()`) у `content` при використанні цієї властивості
- Якщо ця властивість відсутня, словник буде розглядатися як багатомовний словник

- [Оголошення вмісту по локалях в Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/per_locale_file.md)

**Приклад:**

```jsonc
// Словник для конкретної локалі
{
  "key": "about-page",
  "locale": "en",
  "content": {
    "title": "About Us", // Це стає вузлом перекладу для 'en'
    "description": "Learn more about our company",
  },
}
```

#### `schema` (SchemaKeys)

Ім'я схеми, оголошеної в полі `schemas` вашої конфігурації Intlayer. Якщо задано, контент перевіряється за цією схемою для кожної локалі під час збірки та типізується за нею в редакторі. Див. [Валідація словників за допомогою схем](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/schema.md).

**Приклад:**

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

Вказує розташування словника та контролює спосіб його синхронізації з CMS:

- `'local'`: Словник керується лише локально. Він не буде відправлений до віддаленого CMS. Використовуйте це для контенту, який має залишатися у вашій кодовій базі.
- `'remote'`: Словник керується лише віддалено. Після відправки до CMS він буде від'єднаний від локального файлу. Під час завантаження контенту віддалений словник буде отримано з CMS. Файл `.content` з розташуванням `remote` буде проігноровано після початкової відправки.
- `'hybrid'`: Словник керується як локально, так і віддалено. Після відправки до CMS він залишиться синхронізованим, зміни з локального файлу відправляються до CMS, а віддалені зміни можуть бути отримані назад у локальний файл.
- `string` (напр., `'plugin'`): Словник керується плагіном або користувацьким джерелом. Коли ви спробуєте відправити його, система запитає вас, що робити.

**Приклад:**

```typescript
{
  key: "about-page",
  location: "local", // Контент залишається лише у вашій кодовій базі
  content: {
    title: "About Us"
  }
}
```

#### `fill` (Fill)

Автоматично заповнює вміст словника. Задається для окремого словника або глобально через `fill` правила контенту в `intlayer.config.ts`. Підтримувані значення:

- `true`: Заповнювати всі локалі
- `false`: Вимкнути заповнення для всіх локалей
- `string`: Шлях до одного файлу або шаблон зі змінними
- `object`: Шляхи до файлів для кожної локалі

**Приклади:**

```jsonc
// Вимкнути автозаповнення
{
  "fill": false
}
// Один файл
{
  "fill": "./translations/aboutPage.content.json"
}
// Шаблон зі змінними
{
  "fill": "/messages/{{locale}}/{{key}}/{{fileName}}.content.json"
}
// Конфігурація для кожної локалі
{
  "fill": {
    "en": "./translations/en/aboutPage.content.json",
    "fr": "./translations/fr/aboutPage.content.json",
    "es": "./translations/es/aboutPage.content.json"
  }
}
```

**Доступні змінні:**

- `{{locale}}` – код локалі (наприклад `fr`, `es`)
- `{{fileName}}` – назва файлу (наприклад `example`)
- `{{key}}` – ключ словника (наприклад `example`)

- [Налаштування автоматичного заповнення в Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/autoFill.md)

##### `priority` (число)

Якщо словники мають спільний ключ, перемагає словник із найбільшим значенням `priority`. Використовуйте для ієрархій контенту та перевизначень.

**Приклад:**

```typescript
// Базовий словник
{
  key: "welcome-message",
  priority: 1,
  content: { message: "Welcome!" }
}

// Словник-перевизначення
{
  key: "welcome-message",
  priority: 10,
  content: { message: "Welcome to our premium service!" }
}
// Це перекриє базовий словник
```

#### `item` (число)

Використовується разом із [Колекціями](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dynamic_dictionaries/collections.md), це поле визначає позицію елемента в колекції. Воно дозволяє створювати впорядковані колекції локалізованих елементів, які можна вибирати за індексом під час виконання. Значення: позиція (починаючи з 1) або рядковий id.

- [Колекції](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dynamic_dictionaries/collections.md)

**Приклад:**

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

- [Колекції](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dynamic_dictionaries/collections.md)

#### `variant` (рядок)

Використовується разом із [Варіантами](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dynamic_dictionaries/variants.md), це поле визначає іменовані альтернативи вмісту. Воно дозволяє перемикатися між різними варіантами одного й того самого ключа словника під час виконання без зміни коду (наприклад, для A/B-тестування, сезонних банерів). Якщо не вказано, вважається варіантом за замовчуванням. Значення: рядок, об'єкт або масив таких значень.

- [Варіанти](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dynamic_dictionaries/variants.md)

**Приклад:**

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

- [Варіанти](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dynamic_dictionaries/variants.md)

### Властивості CMS

#### `version` (string)

Версія віддаленого словника, що використовується зараз. Допомагає відстежувати її у віддаленій системі керування контентом.

#### `importMode` ('static' | 'dynamic' | 'fetch')

Режим імпорту визначає, як ваш словник імпортується у ваш додаток.

- `'static'`: Словник імпортується статично під час збірки. Це режим за замовчуванням.
- `'dynamic'`: Словник імпортується динамічно під час виконання за допомогою API suspense.
- `'fetch'`: Словник імпортується динамічно за допомогою API Live Content.

Якщо встановлено, ця властивість перевизначає глобальний `importMode`, визначений у `dictionary.importMode` (`intlayer.config.ts`).

### Системні властивості (Автоматично згенеровані)

Ці властивості автоматично генеруються Intlayer і не повинні змінюватися вручну:

#### `$schema` (string)

JSON-схема, що використовується для валідації структури словника. Автоматично додається Intlayer для забезпечення цілісності словника.

#### `id` (string)

Для віддалених словників це унікальний ідентифікатор словника на віддаленому сервері. Використовується для отримання та керування віддаленим вмістом.

#### `projectIds` (string[])

Для віддалених словників цей масив містить ID проєктів, які можуть використовувати цей словник. Віддалений словник може бути спільно використаний кількома проєктами.

#### `localId` (LocalDictionaryId)

Унікальний ідентифікатор для локальних словників. Автоматично генерується Intlayer, щоб допомогти ідентифікувати словник і визначити, чи є він локальним або віддаленим, а також його розташування.

#### `localIds` (LocalDictionaryId[])

Для злитих словників цей масив містить ID усіх словників, які були об'єднані. Корисно для відстеження джерела злитого вмісту.

#### `filePath` (string)

Шлях до файлу локального словника, що вказує, з якого файлу `.content` було згенеровано словник. Допомагає з налагодженням та відстеженням джерела.

#### `versions` (string[])

Для віддалених словників цей масив містить усі доступні версії словника. Допомагає відстежувати, які версії доступні для використання.

#### `filled` (true)

Вказує, чи словник був автоматично заповнений з зовнішніх джерел. У разі конфліктів базові словники матимуть пріоритет над автоматично заповненими словниками.

## Типи вузлів контенту

Intlayer надає кілька спеціалізованих типів вузлів вмісту, які розширюють базові примітивні значення:

### Перекладний контент (`t`)

Багатомовний контент, що змінюється залежно від локалі:

```typescript
import { t } from "intlayer";

// TypeScript/JavaScript
multilingualContent: t({
  uk: "Ласкаво просимо на наш вебсайт",
  en: "Welcome to our website",
  fr: "Bienvenue sur notre site web",
  es: "Bienvenido a nuestro sitio web",
});
```

- [Перекладний контент (`t`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/translation.md)

### Умовний контент (`cond`)

Контент, що змінюється залежно від булевих умов:

```typescript
import { cond } from "intlayer";

conditionalContent: cond({
  true: "Користувач увійшов",
  false: "Будь ласка, увійдіть, щоб продовжити",
});
```

- [Умовний контент (`cond`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/condition.md)

### Plural Content (`plural`)

Content that varies based on plural rules:

```typescript
import { plural } from "intlayer";

pluralContent: plural({
  one: "One car",
  other: "{{count}} cars",
});
```

- [Plural Content Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/plurial.md)

### Контент переліку (`enu`)

Контент, що залежить від числа:

```typescript
import { enu } from "intlayer";

itemCountContent: enu({
  "0": "Немає елементів",
  "1": "Один елемент",
  ">1": "Кілька елементів",
});
```

- [Контент переліку (`enu`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/enumeration.md)

### Вставний вміст (`insert`)

Рядки з `{{placeholders}}`, які заповнюються під час виконання:

```typescript
import { insert } from "intlayer";

insertionContent: insert("Привіт {{name}}!");
```

- [Вставний вміст (`insert`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/insertion.md)

### Вкладений вміст (`nest`)

Посилання на інші словники:

```typescript
import { nest } from "intlayer";

nestedContent: nest("about-page");
```

- [Вкладений вміст (`nest`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/nesting.md)

### Markdown-вміст (`md`)

Розширений текст у форматі Markdown:

```typescript
import { md, file, t } from "intlayer";

markdownContent: md(
  "# Ласкаво просимо\n\nЦе **жирний** текст з [посиланнями](https://example.com)"
);

localizedMarkdownContent: t({
  en: md(file("./content.en.md")),
  uk: md(file("./content.uk.md")),
});
```

- [Markdown-вміст (`md`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/markdown.md)

### HTML-вміст (`html`)

Багатий HTML-вміст, який може використовувати стандартні теги або власні компоненти:

```typescript
import { html, file, t } from "intlayer";

// Вбудований HTML
htmlContent: html("<p>Hello <strong>World</strong></p>");

// HTML за локаллю з зовнішніх файлів
localizedHtmlContent: t({
  en: html(file("./content.en.html")),
  uk: html(file("./content.uk.html")),
});
```

- [HTML-вміст (`html`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/html.md)

### Гендерний вміст (`gender`)

Вміст, що змінюється залежно від гендеру:

```typescript
import { gender } from "intlayer";

genderContent: gender({
  male: "Він розробник",
  female: "Вона розробниця",
  fallback: "Вони розробники",
});
```

- [Гендерний вміст (`gender`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/gender.md)

### Контент на основі вибору (`select`)

Контент, який змінюється залежно від довільного рядкового значення, еквівалент ICU `select`:

```typescript
import { select } from "intlayer";

selectContent: select({
  draft: "This post is a draft",
  published: "This post is live",
  scheduled: "This post is scheduled",
  fallback: "Unknown status",
});
```

Використовуйте `select`, коли дискримінантом не є ні кількість (`enu`), ні логічне значення (`cond`), ні стать (`gender`). Краще використовувати його, аніж індексувати звичайний об'єкт значенням під час виконання: компілятор Intlayer не може статично вирішити динамічно обчислюваний доступ.

- [Контент на основі вибору (`select`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/select.md)

### Вміст файлу (`file`)

Посилання на зовнішні файли:

```typescript
import { file } from "intlayer";

fileContent: file("./path/to/content.txt");
```

- [Вміст файлу (`file`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/file.md)

## Створення файлів контенту

### Базова структура файлу контенту

Файл контенту експортує об'єкт за замовчуванням, який відповідає типу `Dictionary`:

```typescript fileName="приклад.content.ts"
import { t, cond, nest, md, insert, file } from "intlayer";

export default {
  key: "welcome-page",
  title: "Вміст сторінки привітання",
  description:
    "Контент для головної вітальної сторінки, включно з секцією героя та функціями",
  tags: ["page", "welcome", "homepage"],
  content: {
    hero: {
      title: t({
        uk: "Ласкаво просимо на нашу платформу",
        en: "Welcome to Our Platform",
        fr: "Bienvenue sur Notre Plateforme",
        es: "Bienvenido a Nuestra Plataforma",
      }),
      subtitle: t({
        uk: "Створюйте дивовижні додатки з легкістю",
        en: "Build amazing applications with ease",
        fr: "Construisez des applications incroyables avec facilité",
        es: "Construye aplicaciones increíbles con facilidad",
      }),
      cta: cond({
        true: t({
          uk: "Почати",
          en: "Get Started",
          fr: "Commencer",
          es: "Comenzar",
        }),
        false: t({
          uk: "Зареєструватися",
          en: "Sign Up",
          fr: "S'inscrire",
          es: "Registrarse",
        }),
      }),
    },
    features: [
      {
        title: t({
          uk: "Простий у використанні",
          en: "Easy to Use",
          fr: "Facile à Utiliser",
          es: "Fácil de Usar",
        }),
        description: t({
          uk: "Інтуїтивний інтерфейс для користувачів з будь-яким рівнем навичок",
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

### Файл вмісту в форматі JSON

Ви також можете створювати файли вмісту у форматі JSON:

```json
{
  "key": "welcome-page",
  "title": "Вміст сторінки привітання",
  "description": "Зміст для головної вітальної сторінки",
  "tags": ["сторінка", "привітання"],
  "content": {
    "hero": {
      "title": {
        "$t": {
          "uk": "Ласкаво просимо на нашу платформу",
          "en": "Welcome to Our Platform",
          "fr": "Bienvenue sur Notre Plateforme"
        }
      },
      "subtitle": {
        "$t": {
          "uk": "Створюйте дивовижні застосунки з легкістю",
          "en": "Build amazing applications with ease",
          "fr": "Construisez des applications incroyables avec facilité"
        }
      }
    }
  }
}
```

### Вузли контенту в JSON і YAML

У файлах `.content.json` і `.content.yaml` вузол контенту є об'єктом з одним ключем `$`, назва якого відповідає функції, яку ви викликаєте в TypeScript:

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

- **Один ключ вузла на об'єкт.** Опції вузла задаються атрибутами `$` поруч із ним: `$variable` для `$plural` і `$select`, `$path` для `$nest`.
- **Вузли можна вкладати.** `{ "$t": { "en": { "$insert": "Hi {{name}}" } } }` є перекладеною вставкою.
- **Кожен ключ `$` усередині `content` належить до синтаксису.** Невідомий ключ `$`, ключ вузла поруч зі звичайним полем, два ключі вузлів в одному об'єкті або атрибут на неправильному вузлі спричиняють помилку, яка вказує файл і шлях у контенті (`content.title.$t.en`).
- **Екрануйте поля, що починаються з `$`.** Пишіть `"$$price"`, щоб оголосити поле `$price`. `$schema` у корені файлу це не стосується.
- **Вставка залишається явною.** Рядок, що містить `{{name}}`, залишається рядком, якщо ви не обгорнете його в `$insert` або не ввімкнете `contentAutoTransformation`.

> Файли у форматі v9, `{ "nodeType": "translation", "translation": { … } }`, перетворює команда `npx intlayer upgrade`. Див. [нотатки з міграції на v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/releases/v10.md#вузли-контенту-використовують-доларовии-синтаксис).

### Файл вмісту в форматі Markdown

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

# Welcome to Our Platform

## Build amazing applications with ease
```

### Файл вмісту в форматі YAML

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

### Файли вмісту для кожної локалі

Для словників по локалях вкажіть властивість `locale`:

```typescript fileName="welcome-page.en.content.ts"
export default {
  key: "welcome-page",
  locale: "en",
  content: {
    hero: {
      title: "Ласкаво просимо на нашу платформу",
      subtitle: "Створюйте дивовижні застосунки з легкістю",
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
      title: "Ласкаво просимо на нашу платформу",
      subtitle: "Створюйте дивовижні додатки з легкістю",
    },
  },
} satisfies Dictionary;
```

## Розширення файлів контенту

Розширення файлів контенту можна змінити, наприклад щоб уникнути конфліктів з іншими модулями.

### Розширення за замовчуванням

За замовчуванням Intlayer відстежує всі файли з наведеними нижче розширеннями як файли декларацій контенту:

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

Розширення за замовчуванням підходять більшості проєктів. Щоб використати інше, як-от `.i18n.ts`, оголосіть [правило контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md) в полі `content` конфігурації Intlayer.

> У великих проєктах обмежуйте те, що читає Intlayer, через `exclude` правила: це пришвидшує збірку.

## Розширені концепції

### Злиття словників

Словники з однаковим ключем об'єднуються автоматично. Конфлікти вирішуються в такому порядку:

- Автозаповнення проти Бази: базові словники мають перевагу над автоматично заповненими словниками
- Priority: Словники з більшими значеннями `priority` перекривають ті, що мають менші значення
- Розташування: за замовчуванням локальні словники мають перевагу над віддаленими (див. `studio.dictionaryPriorityStrategy`)

### Безпека типів

Intlayer забезпечує повну підтримку TypeScript для файлів контенту:

```typescript
import { type Dictionary } from "intlayer";

// Визначте тип вашого контенту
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

// Використайте це у вашому словнику
export default {
  key: "welcome-page",
  content: {
    // TypeScript надасть автозаповнення та перевірку типів
    hero: {
      title: "Welcome",
      subtitle: "Build amazing apps",
      cta: "Get Started",
    },
    features: [],
  },
} satisfies Dictionary<WelcomePageContent>;
```

### Вкладення вузлів

Ви можете без проблем вкладати функції одна в одну.

```tsx fileName="src/example.content.tsx" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, enu, cond, nest, md, type Dictionary } from "intlayer";

const getName = async () => "John Doe";

export default {
  key: "page",
  content: {
    // `getIntlayer('page','en').hiMessage` повертає `['Hi', ' ', 'John Doe']`
    hiMessage: [
      t({
        uk: "Привіт",
        en: "Hi",
        fr: "Salut",
        es: "Hola",
      }),
      " ",
      getName(),
    ],
    // Композитний контент, що вкладає умову, перелік (enumeration) та багатомовний контент
    // `getIntlayer('page','en').advancedContent(true)(10)` повертає 'Multiple items found'
    advancedContent: cond({
      true: enu({
        "0": t({
          uk: "Не знайдено жодного елемента",
          en: "No items found",
... (rest of file continues)
          "0": t({
          uk: "Жодних елементів не знайдено",
          en: "No items found",
          fr: "Aucun article trouvé",
          es: "No se encontraron artículos",
        }),
        "1": t({
          uk: "Знайдено один елемент",
          en: "One item found",
          fr: "Un article trouvé",
          es: "Se encontró un artículo",
        }),
        ">1": t({
          uk: "Знайдено кілька елементів",
          en: "Multiple items found",
          fr: "Plusieurs articles trouvés",
          es: "Se encontraron múltiples artículos",
        }),
      }),
      false: t({
        uk: "Немає дійсних даних",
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
          "uk": "Привіт",
          "en": "Hi",
          "fr": "Salut",
          "es": "Hola",
        },
      },
      " ",
      "John Doe",
    ],
    "advancedContent": {
      "$cond": {
        "true": {
          "$enu": {
            "0": {
              "$t": {
                "uk": "Жодних елементів не знайдено",
                "en": "No items found",
                "fr": "Aucun article trouvé",
                "es": "No se encontraron artículos",
              },
            },
            "1": {
              "$t": {
                "uk": "Знайдено один елемент",
                "en": "One item found",
                "fr": "Un article trouvé",
                "es": "Se encontró un artículo",
              },
            },
            ">1": {
              "$t": {
                "uk": "Знайдено кілька елементів",
                "en": "Multiple items found",
                "fr": "Plusieurs articles trouvés",
                "es": "Se encontraron múltiples artículos",
              },
            },
          },
        },
        "false": {
          "$t": {
            "uk": "Немає дійсних даних",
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

### Найкращі практики

1. Конвенції найменувань:
   - Використовуйте kebab-case для ключів словника (`"about-page-meta"`)
   - Групуйте пов'язаний контент під одним префіксом ключа

2. Організація контенту:
   - Зберігайте пов'язаний контент разом у тому ж словнику
   - Використовуйте вкладені об'єкти для організації складних структур контенту
   - Використовуйте теги для категоризації
   - Використовуйте `fill`, щоб автоматично заповнювати відсутні переклади

3. Продуктивність:
   - Налаштуйте конфігурацію контенту, щоб обмежити область відстежуваних файлів
   - Використовуйте live dictionaries лише коли потрібні оновлення в реальному часі (наприклад, A/B тестування тощо)
   - Переконайтеся, що плагін трансформації збірки (`@intlayer/swc`, or `@intlayer/babel`) увімкнений, щоб оптимізувати словник під час збірки

## Поширені запитання

<FAQ>

<Question title="Де розміщувати файли `.content` у проєкті?">

Будь-де у вихідному коді. За замовчуванням Intlayer сканує проєкт на перелічені вище розширення і пропускає теки на кшталт `node_modules`, `dist` та `.next`, тому більшість команд кладуть `home.content.ts` поруч із `Home.tsx`. Щоб читати іншу теку чи розширення, оголосіть [правило контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md) у конфігурації.

</Question>

<Question title="Що використовувати для перекладів: `.content.ts` чи `.content.json`?">

Використовуйте TypeScript, коли потрібні імпорти, функції, перевірка типів за інтерфейсом `Dictionary<Content>` або JSX. Використовуйте JSON чи YAML, коли файли записує інструмент перекладу або процес без участі розробників, адже це звичайні дані. Обидва формати дають однакові словники, де `$t`, `$plural` та інші ключі з `$` замінюють TypeScript-функції, і їх можна поєднувати в одному проєкті.

</Question>

<Question title="Чи можна мати окремий файл перекладу для кожної мови замість усіх мов в одному файлі?">

Так. Задайте властивість `locale` у словнику та пишіть звичайні значення без `t()`. Потім оголосіть по одному файлу на мову з тим самим `key`, наприклад `welcome-page.en.content.ts` і `welcome-page.fr.content.ts`, а Intlayer об'єднає їх в один багатомовний словник. Обидві структури порівняно в [оголошенні контенту за локалями](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/per_locale_file.md).

</Question>

</FAQ>
