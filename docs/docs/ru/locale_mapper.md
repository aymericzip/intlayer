---
createdAt: 2025-07-27
updatedAt: 2026-12-26
priority: 8
title: "Locale Mapper: localeMap, localeFlatMap, localeRecord"
description: "Преобразуйте данные локалей с помощью localeMap, localeFlatMap и localeRecord, чтобы генерировать маршруты, статические параметры и объекты по локалям."
keywords:
  - Отображатель локалей
  - Начало работы
  - Intlayer
  - Приложение
  - Пакеты
slugs:
  - doc
  - locale-mapper
history:
  - version: 5.7.2
    date: 2025-07-27
    changes: "Добавлена документация по locale mapper"
author: aymericzip
---

# Отображатель локалей

Отображатель локалей строит данные для каждой вашей локали с помощью трёх функций: `localeMap`, `localeFlatMap` и `localeRecord`.

## Как работает Отображатель локалей

Отображатель локалей работает с объектом `LocaleData`, который содержит всю необходимую информацию о локали:

```typescript
type LocaleData = {
  locale: LocalesValues; // Текущий код локали (например, 'en', 'fr')
  defaultLocale: LocalesValues; // Код локали по умолчанию
  isDefault: boolean; // Является ли эта локаль локалью по умолчанию
  locales: LocalesValues[]; // Массив всех доступных локалей
  urlPrefix: string; // Префикс URL для этой локали (например, '/fr' или '')
};
```

Функции отображателя автоматически генерируют эти данные для каждой локали в вашей конфигурации, учитывая:

- Ваш список настроенных локалей
- Настройку локали по умолчанию
- Нужно ли добавлять префикс для локали по умолчанию в URL

## Основные функции

### `localeMap`

Преобразует каждую локаль в один объект с помощью функции отображения.

```typescript
localeMap<T>(
  mapper: (locale: LocaleData) => T,
  locales?: LocalesValues[],
  defaultLocale?: LocalesValues,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): T[]
```

**Пример: Создание объектов маршрутов**

```typescript
import { localeMap } from "intlayer";

const routes = localeMap((localizedData) => ({
  path: localizedData.urlPrefix,
  name: localizedData.locale,
  isDefault: localizedData.isDefault,
  locales: localizedData.locales,
  defaultLocale: localizedData.defaultLocale,
}));

// Результат:
// [
//   { path: '', name: 'en', isDefault: true, locales: ['en', 'fr', 'es'], defaultLocale: 'en' },
//   { path: '/fr', name: 'fr', isDefault: false, locales: ['en', 'fr', 'es'], defaultLocale: 'en' },
//   { path: '/es', name: 'es', isDefault: false, locales: ['en', 'fr', 'es'], defaultLocale: 'en' }
// ]
```

### `localeFlatMap`

Похож на `localeMap`, но функция преобразования возвращает массив объектов, который затем объединяется в один плоский массив.

```typescript
localeFlatMap<T>(
  mapper: (locale: LocaleData) => T[],
  locales?: LocalesValues[],
  defaultLocale?: LocalesValues,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): T[]
```

**Пример: Создание нескольких маршрутов для каждой локали**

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

Создаёт объект-запись, где каждая локаль является ключом, отображающимся на значение, преобразованное функцией mapper.

```typescript
localeRecord<T>(
  mapper: (locale: LocaleData) => T,
  locales?: Locales[],
  defaultLocale?: Locales,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): Record<Locales, T>
```

**Пример: Загрузка файлов переводов**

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

## Настройка Locale Mapper

Locale Mapper автоматически использует вашу конфигурацию Intlayer, но вы можете переопределить значения по умолчанию, передав параметры:

### Использование конфигурации по умолчанию

```typescript
import { localeMap } from "intlayer";

// Использует конфигурацию из intlayer.config.ts
const routes = localeMap((data) => ({
  path: data.urlPrefix,
  locale: data.locale,
}));
```

### Переопределение конфигурации

```typescript
import { localeMap } from "intlayer";

// Переопределение локалей и локали по умолчанию
const customRoutes = localeMap(
  (data) => ({ path: data.urlPrefix, locale: data.locale }),
  //  ["en", "fr", "de"], // Пользовательские локали
  "en", // Пользовательская локаль по умолчанию
  "prefix-all" // Режим маршрутизации: префикс для всех локалей, включая локаль по умолчанию
);
```

## Расширенные примеры использования

### Создание навигационных меню

```typescript
import { localeMap } from "intlayer";

const navigationItems = localeMap((data) => ({
  label: data.locale.toUpperCase(),
  href: data.urlPrefix || "/",
  isActive: data.isDefault,
  flag: `/flags/${data.locale}.svg`, // путь к изображению флага
}));
```

### Генерация данных для Sitemap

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

### Динамическая загрузка переводов

```typescript
import { localeRecord } from "intlayer";

const translationModules = localeRecord(({ locale }) => ({
  messages: import(`./locales/${locale}/messages.json`), // импорт сообщений перевода
  validation: import(`./locales/${locale}/validation.json`), // импорт правил валидации
  metadata: {
    locale,
    direction: ["ar", "he", "fa"].includes(locale) ? "rtl" : "ltr", // направление текста: справа налево для арабского, иврита, фарси
  },
}));
```

## Интеграция с конфигурацией

Locale Mapper читает вашу конфигурацию Intlayer:

- **Локали**: Автоматически использует `configuration.internationalization.locales`
- **Локаль по умолчанию**: Использует `configuration.internationalization.defaultLocale`
- **Префикс URL**: Учитывает `configuration.routing.mode`

## Часто задаваемые вопросы

<FAQ>

<Question title="Как сгенерировать static params для всех локалей в Next.js App Router?">

Реэкспортируйте готовую функцию из `next-intlayer` в layout или странице `[locale]`:

```ts
export { generateStaticParams } from "next-intlayer";
```

Она возвращает по объекту `{ locale }` на каждую настроенную локаль. Используйте `localeMap(({ locale }) => ({ locale }))` из `intlayer`, когда нужно отфильтровать список или объединить его с другими параметрами маршрута.

</Question>

<Question title="Как вывести все языки приложения с их самоназваниями?">

Объедините `localeMap` с `getLocaleName`, которая при одном аргументе возвращает название локали на самом этом языке:

```ts
import { getLocaleName, localeMap } from "intlayer";

const languages = localeMap(({ locale }) => ({
  locale,
  label: getLocaleName(locale), // "English", "Français", "Español"
}));
```

</Question>

<Question title="Что использовать для многоязычного sitemap: localeFlatMap или generateSitemap?">

Для XML sitemap используйте `generateSitemap` из `intlayer`. Она принимает канонические пути и `siteUrl`, а затем записывает альтернативы `hreflang` и запись `x-default` с учётом режима маршрутизации, rewrites и доменов. `localeFlatMap` подходит для нестандартных структур, например таблицы маршрутов или объекта sitemap в формате вашего фреймворка. См. [руководство по Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nextjs_16.md).

</Question>

<Question title="Почему urlPrefix пустой для локали по умолчанию?">

Режим маршрутизации по умолчанию, `prefix-no-default`, отдаёт локаль по умолчанию без префикса, поэтому её `urlPrefix` равен `''`. Задайте `routing.mode` значение `prefix-all` или передайте его четвёртым аргументом функции маппинга, чтобы получить `/en`. В режимах `no-prefix` и `search-params` `urlPrefix` пуст для всех локалей.

</Question>

</FAQ>
