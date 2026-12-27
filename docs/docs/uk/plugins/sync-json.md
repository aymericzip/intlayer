---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 6
title: "Плагін Sync JSON: збережіть свої i18n-файли JSON"
description: "Синхронізуйте словники Intlayer з JSON-файлами i18next, next-intl, react-intl чи vue-i18n і керуйте, перекладайте та тестуйте їх через Intlayer."
keywords:
  - Intlayer
  - Sync JSON
  - i18next
  - next-intl
  - react-intl
  - vue-i18n
  - next-translate
  - nuxt-i18n
  - LinguiJS
  - Polyglot.js
  - Solid-i18next
  - svelte-i18n
  - i18n
  - переклади
slugs:
  - doc
  - plugin
  - sync-json
youtubeVideo: https://www.youtube.com/watch?v=MpGMxniDHNg
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "Плагін оголошено застарілим на користь правил контенту"
  - version: 9.0.0
    date: 2026-06-21
    changes: "Додано опцію splitKeys (один словник на ключ простору імен верхнього рівня) для макетів next-intl / react-intl з одним файлом"
  - version: 7.5.0
    date: 2025-12-13
    changes: "Додано підтримку форматів ICU та i18next"
  - version: 6.1.6
    date: 2025-10-05
    changes: "Початкова документація плагіна Sync JSON"
author: aymericzip
---

# Sync JSON (містки i18n) - Синхронізація JSON з підтримкою ICU / i18next

> **Застарів у v10, буде видалений в одній із наступних версій.** Плагіни залишаються способом підключити Intlayer до зовнішньої системи, але файлам повідомлень плагін більше не потрібен. Оголошуйте JSON-файли за допомогою [правила контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md): без додаткового пакета, ті самі файли. `npx intlayer config migrate` перетворює ваші плагіни.
>
> ```ts
> // v9
> plugins: [syncJSON({ format: "i18next", source: ({ locale, key }) => `./locales/${locale}/${key}.json` })],
>
> // v10
> content: { format: "i18next", content: ({ locale, key }) => `/locales/${locale}/${key}.json` },
> ```
>
> `loadJSON` стає правилом з `readOnly: true`, а опція `location` стає `name`.
>
> У v10 плагін і далі працює, як описано нижче, але з попередженням. Поки що залиште його, якщо застосунок сам читає JSON-файли і йому потрібні ключі, оголошені лише у файлах `.content`: правило контенту їх не копіює. Те саме стосується файлів повідомлень JS або TS, які правило прочитати не може.

<iframe title="Як синхронізувати ваші JSON-переклади з Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/MpGMxniDHNg?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Використовуйте Intlayer як додаток до вашого існуючого стеку i18n. Цей плагін синхронізує ваші JSON-повідомлення зі словниками Intlayer, тож ви можете:

- Продовжувати використовувати i18next, next‑intl, react‑intl, vue‑i18n, next‑translate, nuxt‑i18n, Solid‑i18next, svelte‑i18n тощо.
- Керувати та перекладати ваші повідомлення за допомогою Intlayer (CLI, CI, AI-провайдери, Intlayer Studio), без рефакторингу додатка.

## Коли використовувати цей плагін

Лише якщо ваш застосунок сам читає JSON-файли й потребує, щоб ключі, оголошені у файлах `.content`, копіювалися до них. В інших випадках [правила контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md) читає та записує ті самі файли без плагіна. Те саме стосується файлів повідомлень JS або TS, які правило прочитати не може.

## Встановлення

```bash
pnpm add -D @intlayer/sync-json-plugin
# or
npm i -D @intlayer/sync-json-plugin
```

## Плагіни

Цей пакет надає два плагіни:

- `loadJSON`: Завантажувати JSON‑файли в словники Intlayer.
  - Цей плагін використовується для завантаження JSON-файлів з джерела і поміщає їх у словники Intlayer. Він може просканувати весь codebase і знайти конкретні JSON-файли.
    Цей плагін можна використовувати
    - якщо ви використовуєте i18n-бібліотеку, яка вимагає певного розташування для завантаження ваших JSON (наприклад: `next-intl`, `i18next`, `react-intl`, `vue-i18n` тощо), але ви хочете розміщувати декларації контенту там, де вам зручно у вашому codebase.
    - Також його можна використовувати, якщо ви хочете отримувати повідомлення з віддаленого джерела (наприклад: Intlayer Studio, API тощо) і зберігати ці повідомлення в JSON-файлах.

  > Під капотом цей плагін просканує весь codebase, знайде конкретні JSON-файли і завантажить їх у словники Intlayer.
  > Зауважте, цей плагін не записує результат і переклади назад у JSON-файли.

- `syncJSON`: Синхронізує JSON-файли зі словниками Intlayer.
  - Цей плагін використовується для синхронізації JSON-файлів зі словниками Intlayer. Він може просканувати вказане розташування та завантажити JSON-файли, що відповідають заданому шаблону. Цей плагін корисний, якщо ви хочете отримати переваги Intlayer, використовуючи іншу i18n-бібліотеку.

## Використання обох плагінів

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadJSON, syncJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  // Тримайте ваші поточні JSON-файли синхронізованими зі словниками Intlayer
  plugins: [
    /**
     * Завантажить усі JSON-файли у src, що відповідають шаблону {key}.i18n.json
     */
    loadJSON({
      source: ({ key }) => `./src/**/${key}.i18n.json`,
      locale: Locales.ENGLISH,
      priority: 1, // Ensures these JSON files take precedence over files at `./locales/en/${key}.json`
      format: "intlayer", // Format of the JSON content
    }),
    /**
     * Завантажить та запише результати й переклади назад у JSON-файли в директорії locales
     */
    syncJSON({
      source: ({ key, locale }) => `./locales/${locale}/${key}.json`,
      priority: 0,
      format: "i18next",
    }),
  ],
};

export default config;
```

## Плагін `syncJSON`

### Швидкий старт

Додайте плагін до вашого `intlayer.config.ts` і вкажіть шлях до наявної структури JSON.

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  // Підтримуйте поточні JSON-файли синхронізованими зі словниками Intlayer
  plugins: [
    syncJSON({
      // Розміщення по локалі та namespace (наприклад, next-intl, i18next з namespaces)
      source: ({ key, locale }) => `./locales/${locale}/${key}.json`,
      format: "icu",
    }),
  ],
};

export default config;
```

Альтернатива: один файл на мову (поширено для налаштувань i18next/react-intl):

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  plugins: [
    syncJSON({
      format: "i18next",
      source: ({ locale }) => `./locales/${locale}.json`,
    }),
  ],
};

export default config;
```

#### Як це працює

- Зчитування: плагін знаходить JSON-файли через ваш builder `source` і завантажує їх як словники Intlayer.
- Запис: після збірок і заповнення, він записує локалізований JSON назад за тими самими шляхами (з кінцевим символом нового рядка, щоб уникнути проблем з форматуванням).
- Автозаповнення: Запуск `intlayer fill` за замовчуванням оновлює лише відсутні переклади у ваших JSON-файлах.

API:

```ts
syncJSON({
  source: ({ key, locale }) => string, // обов'язково
  location?: string, // 'local' | 'hybrid' | 'remote' (за замовчуванням: `dictionary.location` з конфігурації) або довільна назва джерела
  priority?: number, // необов'язковий пріоритет для вирішення конфліктів, за замовчуванням: 0
  format?: 'intlayer' | 'icu' | 'i18next' | 'vue-i18n', // необов'язковий форматтер, використовується для сумісності з intlayer runtime
  splitKeys?: boolean | 'key-prefix', // необов'язково, розділяє один файл на один словник для кожного ключа простору імен верхнього рівня (автоматично визначається)
});
```

#### `format` ('intlayer' | 'icu' | 'i18next')

Визначає форматер, який буде використовуватися для вмісту словника під час синхронізації JSON-файлів. Це дозволяє використовувати різні синтакси форматування повідомлень, сумісні з Intlayer runtime.

- `undefined`: Форматер не використовуватиметься, JSON-контент буде використовуватися як є.
- `'intlayer'`: Форматер Intlayer за замовчуванням.
- `'icu'`: Використовує форматування повідомлень ICU (сумісне з бібліотеками на кшталт react-intl, next-intl).
- `'i18next'`: Використовує форматування повідомлень i18next (сумісне з i18next, next-i18next, Solid-i18next).
- `'vue-i18n'`: Синтаксис повідомлень vue-i18n.

> Зверніть увагу, що використання форматера перетворює ваш JSON-контент на вході та на виході. Для складних правил JSON, наприклад ICU plurals, парсинг може не забезпечити відповідності 1:1 між вхідними та вихідними даними.
> Якщо ви не використовуєте Intlayer runtime, можливо, краще не встановлювати форматер.

**Приклад:**

```ts
syncJSON({
  source: ({ key, locale }) => `./locales/${locale}/${key}.json`,
  format: "i18next", // Використовувати форматування i18next для сумісності
}),
```

#### `splitKeys` (boolean)

Контролює, чи повинен один JSON-файл, **ключі першого рівня якого є просторами імен**, стати одним словником на ключ верхнього рівня, замість одного словника, що містить весь файл.

Це відповідає моделі просторів імен таких бібліотек, як `next-intl` та `react-intl`, де один файл `messages/{locale}.json` групує кілька просторів імен за ключами першого рівня, кожен з яких адресується незалежно (наприклад, `useTranslations('Hero')` розв'язується до словника `Hero`).

- `undefined` (за замовчуванням): **автоматично визначається**, файл розділяється, коли шаблон `source` не має сегмента `{key}` (один файл містить кожен простір імен), і залишається як єдиний словник в іншому випадку (один файл на ключ).
- `true`: завжди розділяти кожен ключ верхнього рівня на окремий словник.
- `false`: ніколи не розділяти; весь файл стає єдиним словником.
- `'key-prefix'`: перший сегмент до крапки в кожному id задає назву словника (`footer.github` — це ключ `github` словника `footer`).

Дано один файл `messages/{locale}.json`:

```json fileName="messages/en.json"
{
  "Hero": { "title": "Full-stack developer" },
  "Nav": { "work": "Work", "about": "About" },
  "About": { "lead": "I build apps end to end." }
}
```

```ts fileName="intlayer.config.ts"
syncJSON({
  format: "icu",
  source: ({ locale }) => `./messages/${locale}.json`,
  // splitKeys: true, // мається на увазі, оскільки шаблон не має сегмента `{key}`
}),
```

Це створює три словники (`Hero`, `Nav` та `About`) тому `useTranslations('Hero')` (next-intl) розв'язується коректно. При зворотному записі всі простори імен знову збираються в той самий файл для кожної локалі.

> Коли ви зберігаєте явний сегмент `{key}` у вашому `source` (наприклад, `./locales/${locale}/${key}.json`), кожен файл вже є одним простором імен, тому розділення за замовчуванням вимкнено.

### Кілька джерел JSON та пріоритет

Ви можете додавати кілька плагінів `syncJSON` для синхронізації різних джерел JSON. Це корисно, коли у вашому проєкті використовується декілька i18n бібліотек або різні структури JSON.

#### Система пріоритетів

Коли декілька плагінів орієнтуються на той самий ключ словника, параметр `priority` визначає, який плагін матиме перевагу:

- Вищі значення пріоритету мають перевагу над нижчими
- Пріоритет за замовчуванням для файлів `.content`, `0`
- Пріоритет плагінів за замовчуванням, `0`
- Плагіни з однаковим пріоритетом обробляються в порядку їхнього розміщення в конфігурації

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },

  plugins: [
    // Основне джерело JSON (найвищий пріоритет)
    syncJSON({
      format: "i18next",
      source: ({ key, locale }) => `./locales/${locale}/${key}.json`,
      location: "main-translations",
      priority: 10,
    }),

    // Резервне джерело JSON (нижчий пріоритет)
    syncJSON({
      format: "i18next",
      source: ({ locale }) => `./fallback-locales/${locale}.json`,
      location: "fallback-translations",
      priority: 5,
    }),

    // Спадкове джерело JSON (найнижчий пріоритет)
    syncJSON({
      format: "i18next",
      source: ({ locale }) => `/my/other/app/legacy/${locale}/messages.json`,
      location: "legacy-translations",
      priority: 1,
    }),
  ],
};

export default config;
```

## Плагін loadJSON

### Швидкий старт

Додайте плагін у ваш `intlayer.config.ts`, щоб імпортувати наявні JSON-файли як словники Intlayer. Цей плагін лише для читання (без запису на диск):

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  plugins: [
    // Імпортувати JSON-повідомлення, розташовані в будь-якому місці структури вашого проєкту
    loadJSON({
      source: ({ key }) => `./src/**/${key}.i18n.json`,
      // Завантажує одну локаль на екземпляр плагіна (за замовчуванням, config.defaultLocale)
      locale: Locales.ENGLISH,
      priority: 0,
    }),
  ],
};

export default config;
```

Альтернатива: макет по локалях, все ще лише для читання (завантажується тільки обрана локаль):

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  plugins: [
    loadJSON({
      // За цим шаблоном завантажуватимуться лише файли для Locales.FRENCH
      source: ({ key, locale }) => `./locales/${locale}/${key}.json`,
      locale: Locales.FRENCH,
    }),
  ],
};

export default config;
```

### Як це працює

- Виявлення (Discover): будує glob з вашого `source` builder і збирає відповідні JSON-файли.
- Імпорт (Ingest): завантажує кожен JSON-файл як словник Intlayer з вказаною `locale`.
- Тільки для читання (Read‑only): не записує і не форматирує вихідні файли; використовуйте `syncJSON`, якщо вам потрібен двосторонній синхрон.
- Автозаповнення: немає. Файли доступні лише для читання, тому `intlayer fill` повідомляє для них про помилку. Щоб заповнювати їх, використовуйте `syncJSON`.

### API

```ts
loadJSON({
  // Побудувати шляхи до ваших JSON-файлів. `locale` необов'язковий, якщо у вашій структурі немає сегмента локалі
  source: ({ key, locale }) => string,

  // Цільова локаль для словників, завантажених цим екземпляром плагіна
  // За замовчуванням, configuration.internationalization.defaultLocale
  locale?: Locale,

  // Необов'язковий мітка для ідентифікації джерела
  location?: string, // 'local' | 'hybrid' | 'remote' (за замовчуванням: `dictionary.location` з конфігурації) або довільна назва джерела

  // Пріоритет, що використовується для вирішення конфліктів із іншими джерелами
  priority?: number, // за замовчуванням: 0

  // Необов'язковий форматувач для JSON-вмісту
  format?: 'intlayer' | 'icu' | 'i18next' | 'vue-i18n', // за замовчуванням: 'intlayer'

  // Розділяє один файл на один словник для кожного ключа верхнього рівня (автоматично визначається)
  splitKeys?: boolean | 'key-prefix',
});
```

#### `format` ('intlayer' | 'icu' | 'i18next')

Вказує форматувач, який використовується для вмісту словника при завантаженні JSON-файлів. Це дозволяє використовувати різні синтаксиси форматування повідомлень, сумісні з різними i18n-бібліотеками.

- `'intlayer'`: Форматувач Intlayer за замовчуванням.
- `'icu'`: Використовує форматування повідомлень ICU (сумісне з бібліотеками, такими як react-intl, next-intl).
- `'i18next'`: Використовує форматування i18next (сумісне з i18next, next-i18next, Solid-i18next).
- `'vue-i18n'`: Синтаксис повідомлень vue-i18n.

**Приклад:**

```ts
loadJSON({
  source: ({ key }) => `./src/**/${key}.i18n.json`,
  locale: Locales.ENGLISH,
  format: "icu", // Використовувати форматування ICU для сумісності
}),
```

#### `splitKeys` (boolean)

Така ж поведінка, як і в [`syncJSON`](#splitkeys-boolean): коли один JSON-файл групує кілька просторів імен за ключами першого рівня, кожен ключ верхнього рівня стає окремим словником.

- `undefined` (за замовчуванням): **автоматично визначається** (розділяється, коли шаблон `source` не має сегмента `{key}`, інакше) єдиний словник.
- `true` / `false`: примусово ввімкнути або вимкнути розділення.

```ts
loadJSON({
  source: ({ locale }) => `./messages/${locale}.json`,
  format: "icu",
  // splitKeys auto-enabled: `Hero`, `Nav`, `About`, … each become a dictionary
}),
```

### Поведінка та конвенції

- Якщо ваша маска `source` містить плейсхолдер локалі, імпортуються лише файли для обраної `locale`.
- Якщо в масці немає сегмента `{key}`, кожен ключ верхнього рівня файлу за замовчуванням стає окремим словником (див. [`splitKeys`](#splitkeys-boolean)). Встановіть `splitKeys: false`, щоб замість цього завантажити весь файл як єдиний словник `index`.
- Ключі виводяться зі шляхів файлів шляхом підстановки плейсхолдера `{key}` у вашому source builder.
- Плагін використовує лише виявлені файли і не створює відсутні локалі чи ключі.
- Плагін не задає шляху `fill`: `intlayer fill` не записує ці файли.

## Вирішення конфліктів

Коли один і той самий ключ перекладу існує в кількох JSON-джерелах:

1. Плагін з найвищим пріоритетом визначає остаточне значення
2. Джерела з нижчим пріоритетом використовуються як резервні джерела для відсутніх ключів
3. Це дозволяє зберігати наявні (legacy) переклади під час поступової міграції до нових структур

## Інтерфейс командного рядка (CLI)

Синхронізовані JSON-файли розглядатимуться як інші `.content` файли. Це означає, що всі команди intlayer будуть доступні для синхронізованих JSON-файлів. Включно з:

- `intlayer content test`, щоб перевірити, чи є відсутні переклади
- `intlayer content list`, перелічити синхронізовані JSON-файли
- `intlayer fill`, заповнити відсутні переклади
- `intlayer push`, відправити (push) синхронізовані JSON-файли
- `intlayer pull`, отримати (pull) синхронізовані JSON-файли

Дивіться [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md) для детальнішої інформації.

- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md)

## Поточні обмеження

- Вставки та множинні форми потрапляють у сторонню бібліотеку лише через `format`. Вміст, який її синтаксис не може виразити, відхиляється.
- Візуальний редактор поки недоступний для рантаймів, що не є Intlayer.
- Записується лише JSON: файли повідомлень JS і TS читаються, але не змінюються.

## Чому це важливо

- Ми можемо рекомендувати усталені i18n-рішення й позиціонувати Intlayer як доповнення.
- Ми використовуємо їхнє SEO та ключові слова через навчальні матеріали, які наприкінці пропонують використовувати Intlayer для керування JSON.
- Розширює цільову аудиторію з «нових проєктів» до «будь-якої команди, що вже використовує i18n».

## Поширені запитання

<FAQ>

<Question title="Чи потрібен ще плагін Intlayer sync JSON у v10?">

У більшості проєктів ні. [Правило контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md) читає й записує ті самі JSON-файли без додаткового пакета, а `npx intlayer config migrate` конвертує ваші виклики `syncJSON` та `loadJSON`. Залиште плагін, якщо ваш застосунок сам читає JSON-файли і потребує, щоб у них копіювалися ключі, оголошені лише у файлах `.content`, або якщо ваші повідомлення лежать у файлах JS чи TS.

</Question>

<Question title="Чому мої повідомлення ICU або i18next змінилися після синхронізації JSON-файлів?">

Коли задано `format`, плагін конвертує повідомлення на вході та на виході. Для складного синтаксису, як-от ICU-множина, такий цикл може не повернути точно вихідний string. Якщо ваш застосунок не використовує runtime Intlayer для читання цих повідомлень, не задавайте `format` у `syncJSON`, щоб до ваших strings не застосовувалася конвертація ICU чи i18next.

</Question>

</FAQ>
