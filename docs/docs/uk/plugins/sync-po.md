---
createdAt: 2026-05-10
updatedAt: 2026-12-26
priority: 6
title: "Плагін Sync PO: файли Gettext в Intlayer"
description: Синхронізуйте словники Intlayer з файлами Gettext PO. Зберігайте існуючу i18n, використовуючи Intlayer для керування, перекладу та тестування ваших повідомлень.
keywords:
  - Intlayer
  - Sync PO
  - Gettext
  - i18n
  - переклади
slugs:
  - doc
  - plugin
  - sync-po
youtubeVideo: https://www.youtube.com/watch?v=MpGMxniDHNg
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "Плагін оголошено застарілим на користь правил контенту"
  - version: 8.9.4
    date: 2026-05-10
    changes: "Початкова документація плагіна Sync PO"
author: aymericzip
---

# Sync PO (i18n мости) - Синхронізація файлів Gettext PO з Intlayer

> **Застарів у v10, буде видалений в одній із наступних версій.** Плагіни залишаються способом підключити Intlayer до зовнішньої системи, але файлам повідомлень плагін більше не потрібен. Оголошуйте PO-файли за допомогою [правила контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md): без додаткового пакета, ті самі файли. `npx intlayer config migrate` перетворює ваші плагіни.
>
> ```ts
> // v9
> plugins: [syncPO({ source: ({ locale }) => `./locales/${locale}.po` })],
>
> // v10
> content: { content: ({ locale }) => `/locales/${locale}.po` }, // format: "lingui" для проєкту на Lingui
> ```
>
> `loadPO` стає правилом з `readOnly: true`, а опція `location` стає `name`.
>
> У v10 плагін і далі працює, як описано нижче, але з попередженням. Поки що залиште його, якщо застосунок сам читає PO-файли і йому потрібні ключі, оголошені лише у файлах `.content`: правило контенту їх не копіює.

Використовуйте Intlayer як доповнення до вашого існуючого стека i18n. Цей плагін синхронізує ваші повідомлення Gettext PO зі словниками Intlayer, щоб ви могли:

- Зберігати існуючий робочий процес перекладу на основі PO.
- Керувати та перекладати ваші повідомлення за допомогою Intlayer (CLI, CI, AI-провайдери, Intlayer Studio), без рефакторингу додатка.

## Коли використовувати цей плагін

Лише якщо ваш застосунок сам читає PO-файли й потребує, щоб ключі, оголошені у файлах `.content`, копіювалися до них. В інших випадках [правила контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md) читає та записує ті самі файли без плагіна.

## Встановлення

```bash
pnpm add -D @intlayer/sync-po-plugin
# або
npm i -D @intlayer/sync-po-plugin
```

## Плагіни

Цей пакет надає два плагіни:

- `loadPO`: Завантаження PO-файлів у словники Intlayer.
  - Цей плагін використовується для завантаження PO-файлів з джерела, і вони будуть додані до словників Intlayer. Він може сканувати всю кодову базу та шукати певні PO-файли.
    Цей плагін можна використовувати:
    - якщо ви використовуєте бібліотеку i18n, яка нав'язує певне місце розташування для завантаження ваших PO-файлів, але ви хочете розмістити оголошення контенту там, де вам зручно у вашій кодовій базі.
    - Його також можна використовувати, якщо ви хочете отримувати свої повідомлення з віддаленого джерела (наприклад: Intlayer Studio, API тощо) і зберігати свої повідомлення в PO-файлах.

  > Під капотом цей плагін сканує всю кодову базу, шукає певні PO-файли та завантажує їх у словники Intlayer.
  > Зверніть увагу, що цей плагін не записує вивід та переклади назад у PO-файли.

- `syncPO`: Синхронізація PO-файлів зі словниками Intlayer.
  - Цей плагін використовується для синхронізації PO-файлів зі словниками Intlayer. Він може сканувати задане місце розташування та завантажувати PO, що відповідають шаблону для певних PO-файлів. Цей плагін корисний, якщо ви хочете отримати переваги Intlayer, використовуючи іншу бібліотеку i18n.

## Використання обох плагінів

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadPO, syncPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  // Синхронізація поточних PO-файлів зі словниками Intlayer
  plugins: [
    /**
     * Завантажить усі PO-файли в src, що відповідають шаблону {key}.i18n.po
     */
    loadPO({
      source: ({ key }) => `./src/**/${key}.i18n.po`,
      locale: Locales.ENGLISH,
      priority: 1, // Гарантує, що ці PO-файли мають пріоритет над файлами в `./locales/en/${key}.po`
    }),
    /**
     * Завантажить та запише вивід та переклади назад у PO-файли в каталозі locales
     */
    syncPO({
      source: ({ key, locale }) => `./locales/${locale}/${key}.po`,
      priority: 0,
    }),
  ],
};

export default config;
```

## Плагін `syncPO`

### Швидкий старт

Додайте плагін у свій `intlayer.config.ts` та вкажіть на існуючу структуру PO.

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  // Синхронізація поточних PO-файлів зі словниками Intlayer
  plugins: [
    syncPO({
      // Структура за локалями та просторами імен
      source: ({ key, locale }) => `./locales/${locale}/${key}.po`,
    }),
  ],
};

export default config;
```

Альтернатива: один файл на локаль:

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  plugins: [
    syncPO({
      source: ({ locale }) => `./locales/${locale}.po`,
    }),
  ],
};

export default config;
```

#### Як це працює

- Читання: плагін виявляє PO-файли за допомогою вашого збірника `source` та завантажує їх як словники Intlayer.
- Запис: після збірки та заповнення він записує локалізовані PO назад за тими ж шляхами (з правильними заголовками Gettext).
- Автозаповнення: Запуск `intlayer fill` за замовчуванням оновлює лише відсутні переклади у ваших PO-файлах.

API:

```ts
syncPO({
  source: ({ key, locale }) => string, // обов'язково
  location?: string, // 'local' | 'hybrid' | 'remote' (за замовчуванням: `dictionary.location` з конфігурації) або довільна назва джерела
  priority?: number, // необов'язковий пріоритет для вирішення конфліктів, за замовчуванням: 0
});
```

### Кілька джерел PO та пріоритет

Ви можете додати кілька плагінів `syncPO` для синхронізації різних джерел PO. Це корисно, коли у вас є кілька джерел перекладу або різні структури PO у вашому проекті.

#### Система пріоритетів

Коли кілька плагінів націлені на один і той же ключ словника, параметр `priority` визначає, який плагін має перевагу:

- Вищі числа пріоритету перемагають нижчі
- Пріоритет файлів `.content` за замовчуванням дорівнює `0`
- Пріоритет плагінів за замовчуванням дорівнює `0`
- Плагіни з однаковим пріоритетом обробляються в тому порядку, в якому вони з'являються в конфігурації

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },

  plugins: [
    // Основне джерело PO (найвищий пріоритет)
    syncPO({
      source: ({ key, locale }) => `./locales/${locale}/${key}.po`,
      location: "main-translations",
      priority: 10,
    }),

    // Резервне джерело PO (нижчий пріоритет)
    syncPO({
      source: ({ locale }) => `./fallback-locales/${locale}.po`,
      location: "fallback-translations",
      priority: 5,
    }),

    // Застаріле джерело PO (найнижчий пріоритет)
    syncPO({
      source: ({ locale }) => `/my/other/app/legacy/${locale}/messages.po`,
      location: "legacy-translations",
      priority: 1,
    }),
  ],
};

export default config;
```

## Плагін Load PO

### Швидкий старт

Додайте плагін у свій `intlayer.config.ts`, щоб поглинати існуючі PO-файли як словники Intlayer. Цей плагін працює тільки на читання (без запису на диск):

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  plugins: [
    // Поглинання повідомлень PO, розташованих у будь-якому місці вашого дерева вихідних кодів
    loadPO({
      source: ({ key }) => `./src/**/${key}.i18n.po`,
      // Завантаження однієї локалі на екземпляр плагіна (за замовчуванням використовується defaultLocale з конфігурації)
      locale: Locales.ENGLISH,
      priority: 0,
    }),
  ],
};

export default config;
```

Альтернатива: структура за локалями, все ще тільки для читання (завантажується тільки вибрана локаль):

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  plugins: [
    loadPO({
      // Тільки файли для Locales.UKRAINIAN будуть завантажені за цим шаблоном
      source: ({ key, locale }) => `./locales/${locale}/${key}.po`,
      locale: Locales.UKRAINIAN,
    }),
  ],
};

export default config;
```

### Як це працює

- Виявлення: створює glob з вашого збірника `source` та збирає відповідні PO-файли.
- Поглинання: завантажує кожен PO-файл як словник Intlayer з вказаною локаллю `locale`.
- Тільки читання: не записує та не форматує вихідні файли; використовуйте `syncPO`, якщо вам потрібна двостороння синхронізація.
- Автозаповнення: немає. Файли доступні лише для читання, тому `intlayer fill` повідомляє для них про помилку. Щоб заповнювати їх, використовуйте `syncPO`.

### API

```ts
loadPO({
  // Збірка шляхів до ваших PO. `locale` необов'язковий, якщо у вашій структурі немає сегмента локалі
  source: ({ key, locale }) => string,

  // Цільова локаль для словників, що завантажуються цим екземпляром плагіна
  // За замовчуванням використовується configuration.internationalization.defaultLocale
  locale?: Locale,

  // Необов'язкова мітка для ідентифікації джерела
  location?: string, // 'local' | 'hybrid' | 'remote' (за замовчуванням: `dictionary.location` з конфігурації) або довільна назва джерела

  // Пріоритет, що використовується для вирішення конфліктів з іншими джерелами
  priority?: number, // за замовчуванням: 0
});
```

### Поведінка та угоди

- Якщо ваша маска `source` включає заповнювач локалі, поглинаються лише файли для вибраної локалі `locale`.
- Якщо у вашій масці немає сегмента `{key}`, ключем словника буде "index".
- Ключі отримуються зі шляхів до файлів шляхом заміни заповнювача `{key}` у вашому збірнику `source`.
- Плагін використовує лише виявлені файли та не створює відсутні локалі або ключі.
- Плагін не задає шляху `fill`: `intlayer fill` не записує ці файли.

## Вирішення конфліктів

Коли один і той же ключ перекладу існує в кількох джерелах PO:

1. Плагін з найвищим пріоритетом визначає кінцеве значення.
2. Джерела з нижчим пріоритетом використовуються як резервні для відсутніх ключів.
3. Це дозволяє вам зберігати застарілі переклади, поступово переходячи на нові структури.

## CLI

Синхронізовані PO-файли будуть розглядатися так само, як і інші файли `.content`. Це означає, що для синхронізованих PO-файлів будуть доступні всі команди intlayer. Включаючи:

- `intlayer content test` для перевірки наявності відсутніх перекладів
- `intlayer content list` для виведення списку синхронізованих PO-файлов
- `intlayer fill` для заповнення відсутніх перекладів
- `intlayer push` для відправки синхронізованих PO-файлов
- `intlayer pull` для отримання синхронізованих PO-файлов

Див. [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md) для отримання детальнішої інформації.

- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md)

## Обмеження (поточні)

- Відсутність підтримки вставок або множини/ICU при націлюванні на сторонні бібліотеки.
- Візуальний редактор поки недоступний для середовищ виконання, відмінних від Intlayer.
- Тільки синхронізація PO; формати каталогів, відмінні від PO, не підтримуються.

## Чому це важливо

- Ми можемо рекомендувати встановлені рішення i18n і позиціонувати Intlayer як доповнення.
- Ми використовуємо їх SEO/ключові слова з навчальними посібниками, які закінчуються пропозицією використовувати Intlayer для керування PO.
- Розширює цільову аудиторію з «нових проектів» до «будь-якої команди, що вже використовує i18n».

## Поширені запитання

<FAQ>

<Question title="Чи підтримує Intlayer форми множини та msgctxt у PO-файлах?">

Повідомлення з `msgctxt` підтримуються: контекст є частиною ключа словника, тож той самий `msgid` може мати різні переклади. Повідомлення з множиною (`msgid_plural`) поки не відображаються у словники. Вони залишаються у вашому PO-файлі з власними формами `msgstr[n]`, коли Intlayer записує його назад, тож перекладайте їх і далі своїми інструментами Gettext.

</Question>

<Question title="Що відбувається з fuzzy-записами в PO-файлі, синхронізованому з Intlayer?">

Intlayer вважає fuzzy або порожній `msgstr` неперекладеним, як і Gettext. У локалі за замовчуванням запис читається як його `msgid`. В інших локалях він не потрапляє у словник, тож `intlayer fill` може перекласти його, коли файл синхронізується через `syncPO`. Новий переклад замінює `msgstr` і знімає прапорець `fuzzy`.

</Question>

</FAQ>
