---
createdAt: 2025-07-27
updatedAt: 2026-12-26
priority: 8
title: "Locale Mapper: localeMap, localeFlatMap, localeRecord"
description: "Перетворюйте дані локалей за допомогою localeMap, localeFlatMap і localeRecord, щоб генерувати маршрути, статичні параметри й об'єкти за локалями."
keywords:
  - Locale Mapper
  - Початок роботи
  - Intlayer
  - Додаток
  - Пакети
slugs:
  - doc
  - locale-mapper
history:
  - version: 5.7.2
    date: 2025-07-27
    changes: "Додано документацію для Locale Mapper"
author: aymericzip
---

# Маппер локалей

Маппер локалей будує дані для кожної вашої локалі за допомогою трьох функцій: `localeMap`, `localeFlatMap` та `localeRecord`.

## Як працює Маппер локалей

Мапер локалей працює з об'єктом `LocaleData`, який містить всю необхідну інформацію про локаль:

```typescript
type LocaleData = {
  locale: LocalesValues; // Поточний код локалі (наприклад, 'en', 'fr')
  defaultLocale: LocalesValues; // Код локалі за замовчуванням
  isDefault: boolean; // Чи є ця локаль за замовчуванням
  locales: LocalesValues[]; // Масив всіх доступних локалей
  urlPrefix: string; // Префікс URL для цієї локалі (наприклад, '/fr' або '')
};
```

Функції-мапери автоматично генерують ці дані для кожної локалі у вашій конфігурації, враховуючи:

- Ваш список налаштованих локалей
- Налаштування локалі за замовчуванням
- Чи слід додавати префікс для локалі за замовчуванням у URL

## Основні функції

### `localeMap`

Перетворює кожну локаль на один об'єкт за допомогою функції mapper.

```typescript
localeMap<T>(
  mapper: (locale: LocaleData) => T,
  locales?: LocalesValues[],
  defaultLocale?: LocalesValues,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): T[]
```

**Приклад: створення об'єктів маршрутів**

```typescript
import { localeMap } from "intlayer";

const routes = localeMap((localizedData) => ({
  path: localizedData.urlPrefix,
  name: localizedData.locale,
  isDefault: localizedData.isDefault,
  locales: localizedData.locales,
  defaultLocale: localizedData.defaultLocale,
}));

// Result:
// [
//   { path: '', name: 'en', isDefault: true, locales: ['en', 'fr', 'es'], defaultLocale: 'en' },
//   { path: '/fr', name: 'fr', isDefault: false, locales: ['en', 'fr', 'es'], defaultLocale: 'en' },
//   { path: '/es', name: 'es', isDefault: false, locales: ['en', 'fr', 'es'], defaultLocale: 'en' }
// ]
```

### `localeFlatMap`

Подібно до `localeMap`, але функція mapper повертає масив об'єктів, який згортається в один масив.

```typescript
localeFlatMap<T>(
  mapper: (locale: LocaleData) => T[],
  locales?: LocalesValues[],
  defaultLocale?: LocalesValues,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): T[]
```

**Приклад: Створення кількох маршрутів для кожної локалі**

```typescript
import { localeFlatMap } from "intlayer";

const routes = localeFlatMap((localizedData) => [
  {
    path: localizedData.urlPrefix,
    name: localizedData.locale,
    isDefault: localizedData.isDefault,
  },
  {
    path: `${localizedData.urlPrefix}/about`,
    name: `${localizedData.locale}-about`,
    isDefault: localizedData.isDefault,
  },
]);

// Результат:
// [
//   { path: '', name: 'en', isDefault: true },
//   { path: '/about', name: 'en-about', isDefault: true },
//   { path: '/fr', name: 'fr', isDefault: false },
//   { path: '/fr/about', name: 'fr-about', isDefault: false },
//   { path: '/es', name: 'es', isDefault: false },
//   { path: '/es/about', name: 'es-about', isDefault: false }
// ]
```

### `localeRecord`

Створює об'єкт запису, де кожна локаль є ключем, що відображається на значення, перетворене функцією mapper.

```typescript
localeRecord<T>(
  mapper: (locale: LocaleData) => T,
  locales?: Locales[],
  defaultLocale?: Locales,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): Record<Locales, T>
```

**Приклад: Завантаження файлів перекладу**

```typescript
import { localeRecord } from "intlayer";

const translations = localeRecord(({ locale }) =>
  require(`./translations/${locale}.json`)
);

// Результат:
// {
//   en: { welcome: 'Welcome', hello: 'Hello' },
//   fr: { welcome: 'Bienvenue', hello: 'Bonjour' },
//   es: { welcome: 'Bienvenido', hello: 'Hola' }
// }
```

## Налаштування Locale Mapper

Locale Mapper автоматично використовує вашу конфігурацію Intlayer, але ви можете перевизначити значення за замовчуванням, передавши параметри:

### Використання конфігурації за замовчуванням

```typescript
import { localeMap } from "intlayer";

// Використовує конфігурацію з intlayer.config.ts
const routes = localeMap((data) => ({
  path: data.urlPrefix,
  locale: data.locale,
}));
```

### Перевизначення конфігурації

```typescript
import { localeMap } from "intlayer";

// Перевизначити локалі та локаль за замовчуванням
const customRoutes = localeMap(
  (data) => ({ path: data.urlPrefix, locale: data.locale }),
  ["en", "fr", "de"], // Користувацькі локалі
  "en", // Користувацька локаль за замовчуванням
  "prefix-all" // Режим маршрутизації: префікс для всіх локалей, включно з локаллю за замовчуванням
);
```

## Розширені приклади використання

### Створення навігаційних меню

```typescript
import { localeMap } from "intlayer";

const navigationItems = localeMap((data) => ({
  label: data.locale.toUpperCase(),
  href: data.urlPrefix || "/",
  isActive: data.isDefault,
  flag: `/flags/${data.locale}.svg`,
}));
```

### Генерація даних Sitemap

```typescript
import { localeFlatMap } from "intlayer";

const sitemapUrls = localeFlatMap((data) => [
  {
    url: `${data.urlPrefix}/`,
    lastmod: new Date().toISOString(),
    changefreq: "daily",
    priority: data.isDefault ? 1.0 : 0.8,
  },
  {
    url: `${data.urlPrefix}/about`,
    lastmod: new Date().toISOString(),
    changefreq: "monthly",
    priority: data.isDefault ? 0.8 : 0.6,
  },
]);
```

### Динамічне завантаження перекладів

```typescript
import { localeRecord } from "intlayer";

const translationModules = localeRecord(({ locale }) => ({
  messages: import(`./locales/${locale}/messages.json`),
  validation: import(`./locales/${locale}/validation.json`),
  metadata: {
    locale,
    direction: ["ar", "he", "fa"].includes(locale) ? "rtl" : "ltr",
  },
}));
```

## Інтеграція конфігурації

Locale Mapper читає вашу конфігурацію Intlayer:

- **Locales**: Автоматично використовує `configuration.internationalization.locales`
- **Локаль за замовчуванням**: Використовує `configuration.internationalization.defaultLocale`
- **Додавання префіксу до URL**: Дотримується `configuration.routing.mode`

## Поширені запитання

<FAQ>

<Question title="Як згенерувати static params для кожної локалі в Next.js App Router?">

Реекспортуйте готову функцію з `next-intlayer` у своєму layout або page в `[locale]`:

```ts
export { generateStaticParams } from "next-intlayer";
```

Вона повертає по одному об'єкту `{ locale }` на кожну налаштовану локаль. Використовуйте `localeMap(({ locale }) => ({ locale }))` з `intlayer`, коли потрібно відфільтрувати список або поєднати його з іншими параметрами маршруту.

</Question>

<Question title="Як вивести всі мови застосунку з їхніми рідними назвами?">

Поєднайте `localeMap` з `getLocaleName`, яка повертає назву локалі тією самою мовою, коли передано один аргумент:

```ts
import { getLocaleName, localeMap } from "intlayer";

const languages = localeMap(({ locale }) => ({
  locale,
  label: getLocaleName(locale), // "English", "Français", "Español"
}));
```

</Question>

<Question title="Що використовувати для багатомовного sitemap: localeFlatMap чи generateSitemap?">

Для XML sitemap використовуйте `generateSitemap` з `intlayer`. Вона приймає ваші канонічні шляхи та `siteUrl`, а потім записує альтернативи `hreflang` і запис `x-default` відповідно до вашого режиму маршрутизації, перезаписів і доменів. `localeFlatMap` підходить для власних структур, як-от таблиця маршрутів або об'єкт sitemap у форматі вашого фреймворку. Див. [посібник з Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nextjs_16.md).

</Question>

<Question title="Чому urlPrefix порожній для локалі за замовчуванням?">

Режим маршрутизації за замовчуванням, `prefix-no-default`, віддає локаль за замовчуванням без префікса, тому її `urlPrefix` дорівнює `''`. Щоб отримати `/en`, задайте `routing.mode` як `prefix-all` або передайте його четвертим аргументом функції mapper. У режимах `no-prefix` та `search-params` `urlPrefix` порожній для кожної локалі.

</Question>

</FAQ>
