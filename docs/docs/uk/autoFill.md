---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 8
title: "Auto Fill: автоматичний переклад відсутнього контенту"
description: "Використовуйте auto fill в Intlayer, щоб згенерувати відсутні переклади з вихідної локалі та записати їх у потрібні файли контенту."
keywords:
  - Автозаповнення
  - Автоматизація контенту
  - Динамічний контент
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
    changes: "`dictionary.fill` замінено на `fill` правил контенту. Файли повідомлень (next-intl, i18next…) теж заповнюються"
  - version: 7.0.0
    date: 2025-10-23
    changes: "Перейменовано `autoFill` на `fill` та оновлено поведінку"
  - version: 6.0.0
    date: 2025-09-20
    changes: "Додано глобальну конфігурацію. Додано змінну `{{fileName}}`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Ініціалізовано історію"
author: aymericzip
---

# Заповнення файлів декларації контенту

Автоматично заповнюйте файли декларації контенту у CI, щоб пришвидшити розробку.

![Команда npx intlayer fill перекладає заголовок англійською, французькою та іспанською](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

## Розуміння поведінки

Команда `fill` має два режими, які задаються через `--mode`:

- **Complete** (за замовчуванням): заповнює лише відсутній контент кожної локалі, у поточному файлі або вказаному вами. Наявні переклади пропускаються.
- **Review**: заповнює **весь** контент кожної локалі, у поточному файлі або вказаному вами.

Команда `fill` обробляє ваші локальні файли декларації контенту, а не віддалений контент Studio, яка керує своїми перекладами сама.
Файли повідомлень, які читаються через [правила контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md) (next-intl, i18next, vue-i18n, react-intl, Lingui…), теж заповнюються, у власному форматі.

Файли, згенеровані поруч із декларацією контенту, мають `filled` у метаданих словника. Intlayer не перекладає такий файл повторно.

Intlayer читає інструкцію автозаповнення в такому порядку:

- Із вашого файлу `.content.{ts|js|json}` → інструкція `fill`
- З вашого файлу конфігурації `intlayer.config.ts` → `fill` правила контенту для цього файлу
- Якщо ніде не вказано, за замовчуванням буде встановлено `true`

Для файлу декларації контенту на одну локаль кожна інша локаль записується поруч із ним: з `example.en.content.ts` утворюються `example.fr.content.json`, `example.es.content.json`…

## Поведінка за замовчуванням

За замовчуванням `fill` дорівнює `true`: `intlayer fill` записує переклади в сам файл контенту, якщо його правило контенту не спрямовує їх деінде. Це можна змінити:

### Глобальні параметри конфігурації

1. **`fill: true` (default)** - Автоматично заповнювати всі локалі та редагувати поточний файл
2. **`fill: false`** - Вимкнути автоматичне заповнення для цього файлу вмісту
3. **`fill: "./relative/path/to/file"`** - Записати в цей файл, шлях резольвується від поточного файлу, який не змінюється
4. **`fill: "/absolute/path/to/file"`** - Записати в цей файл, шлях резольвується від кореня проєкту (`baseDir` в `intlayer.config.ts`)
5. **`fill: "C:\\absolute\\path\\to\\file"`** - Записати за цим абсолютним шляхом вашої операційної системи, всередині проєкту
6. **`fill: { [key in Locales]?: string }`** - Створює/оновлює вказаний файл для кожної локалі

### Зміни поведінки у v7

У v7 `autoFill` перейменовано на `fill`, а його поведінка змінилася:

- **`fill: true`** - Перезаписує поточний файл із заповненим вмістом для всіх локалей
- **`fill: "path/to/file"`** - Заповнює вказаний файл, не змінюючи поточний файл
- **`fill: false`** - Повністю відключає автоматичне заповнення

Зі шляхом файли декларації контенту утворюють зв'язок _master-slave_: основний (master) файл є джерелом істини. Після його зміни запустіть `intlayer fill`, щоб застосувати зміни до похідних (filled) файлів.

### Налаштування для кожної локалі

Ви також можете налаштувати поведінку для кожної локалі, використовуючи об'єкт:

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.POLISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH], // Рекомендовано: запобігає помилці типу "Property 'pl' is missing" у t()
  },
  content: {
    content: "**/*.content.*",
    fill: {
      en: true, // Заповнює та редагує поточний файл для англійської
      fr: "./translations/fr.json", // Створює окремий файл для французької
      pl: false, // Вимкнути fill для польської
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
    contentExample: "Це приклад вмісту",
  },
} satisfies Dictionary;

export default exampleContent;
```

Файл вище є [файлом декларації контенту на рівні локалі](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/per_locale_file.md), який використовує інструкцію `fill`.

- [файл декларації вмісту на рівні локалі](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/per_locale_file.md)

Виконайте:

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

Intlayer автоматично згенерує похідний файл декларації за адресою `src/components/example/example.content.json`, заповнивши всі локалі, які ще не оголошені в основному файлі.

```json5 fileName="src/components/example/example.content.json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "example",
  "content": {
    "contentExample": {
      "$t": {
        "uk": "Це приклад вмісту",
        "fr": "Ceci est un exemple de contenu",
        "es": "Este es un ejemplo de contenido",
      },
    },
  },
  "filled": true,
}
```

Після цього обидва файли декларацій будуть об'єднані в один словник, доступний за допомогою стандартного хука `useIntlayer("example")` (React) / composable (Vue).

## Глобальна конфігурація

Куди потрапляють переклади, задається полем `fill` [правил контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md) в `intlayer.config.ts`. `fill: true` використовується за замовчуванням, `fill: false` вимикає fill.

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
      // Усі файли .content: переклади записуються в інший файл
      content: "**/*.content.*",
      fill: ({ fileName }) => `./${fileName}Filled.content.ts`,
    },
    {
      // Файли повідомлень бібліотеки: один файл на локаль
      format: "i18next",
      content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
    },
    {
      // Джерело лише для читання, переклади в іншій папці
      content: ({ key }) => `/vendor/en/${key}.json`,
      readOnly: true,
      fill: {
        fr: ({ key }) => `/locales/fr/${key}.json`,
        es: false, // Без іспанської
      },
    },
  ],
};

export default config;
```

Переклади потрапляють, у такому порядку, у `fill` файлу контенту, `fill` його правила, `content` правила, якщо він залежить від `{{locale}}`, інакше в той самий файл.

## Формат автозаповнених файлів

Рекомендований формат для автозаповнених файлів декларацій, **JSON**, оскільки це допомагає уникнути обмежень форматування. Однак Intlayer також підтримує `.ts`, `.js`, `.mjs`, `.cjs` та інші формати.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: "./example.filled.content.ts",
  content: {
    // Ваш контент
  },
};
```

Це згенерує файл за шляхом:

```
src/components/example/example.filled.content.ts
```

> Генерація `.js`, `.ts` та схожих файлів працює таким чином:
>
> - Якщо файл вже існує, Intlayer розпарсить його, використовуючи AST (Abstract Syntax Tree), щоб знайти кожне поле та вставити будь-які відсутні переклади.
> - Якщо файл не існує, Intlayer згенерує його, використовуючи шаблон файлу декларації контенту за замовчуванням.

## Абсолютні шляхи

Поле `fill` також підтримує абсолютні шляхи, які резольвуються від кореня проєкту (`baseDir`).

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: "/messages/example.content.json",
  content: {
    // Ваш контент
  },
};
```

Це згенерує файл за шляхом:

```
/messages/example.content.json
```

## Автогенерація файлів декларацій контенту для кожної локалі

Поле `fill` також підтримує генерацію **файлів декларацій контенту для кожної локалі**.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: {
    fr: "./example.fr.content.json",
    es: "./example.es.content.json",
  },
  content: {
    // Ваш контент
  },
};
```

Це згенерує два окремі файли:

- `src/components/example/example.fr.content.json`
- `src/components/example/example.es.content.json`

> У цьому випадку, якщо об'єкт не містить усіх локалей, Intlayer пропустить генерацію решти локалей.

## Фільтрація автозаповнення для певної локалі

Використання об'єкта у полі `fill` дозволяє застосовувати фільтри та генерувати лише файли для певних локалей.

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: {
    fr: "./example.fr.content.json",
  },
  content: {
    // Ваш контент
  },
};
```

Це згенерує лише файл перекладу французькою.

## Змінні шляху

Ви можете використовувати змінні всередині шляху `fill`, щоб динамічно формувати цільові шляхи для згенерованих файлів.

**Доступні змінні:**

- `{{locale}}` – код локалі (наприклад `fr`, `es`)
- `{{fileName}}` – ім'я файлу (наприклад `index`)
- `{{key}}` – ключ словника (наприклад `example`)

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  fill: "/messages/{{locale}}/{{key}}.content.json",
  content: {
    // Ваш контент
  },
};
```

Це згенерує:

- `/messages/fr/example.content.json`
- `/messages/es/example.content.json`

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  fill: "./{{fileName}}.{{locale}}.content.json",
  content: {
    // Ваш контент
  },
};
```

Це згенерує:

- `./index.fr.content.json`
- `./index.es.content.json`

## Поширені запитання

<FAQ>

<Question title="Чи може Intlayer автоматично перекладати JSON-файли next-intl або i18next за допомогою AI?">

Так. Оголосіть файли через [правило контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md), а потім виконайте `npx intlayer fill`. Команда записує відсутні переклади у форматі бібліотеки та зберігає наявні.

```ts fileName="intlayer.config.ts"
content: {
  format: "i18next",
  content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
},
```

</Question>

<Question title="Чи перезаписує intlayer fill мої наявні переклади?">

За замовчуванням ні. Режим `complete` заповнює лише те, чого бракує в кожній локалі, і пропускає наявні переклади. Передайте `--mode review`, якщо хочете, щоб AI ще раз пройшовся по всьому контенту кожної локалі. Щоб повністю захистити один файл, задайте `fill: false` у його оголошенні контенту або в правилі контенту, яке охоплює цей файл.

</Question>

<Question title="Чому intlayer fill пропускає один із моїх файлів контенту?">

Перевірте три речі. Файл або його правило контенту може мати `fill: false`. Файл, згенерований попереднім запуском, містить у метаданих `filled: true`, і Intlayer не перекладає його повторно, тому редагуйте вихідний файл. Нарешті, команда читає лише локальні файли оголошень: для контенту, яким керують у Studio, є власний процес перекладу.

</Question>

</FAQ>
