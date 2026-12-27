---
createdAt: 2026-09-19
updatedAt: 2026-12-25
priority: 5
title: Документація пакета remix-intlayer
description: Документація щодо експортів пакета remix-intlayer, що забезпечує інтернаціоналізацію (i18n) для додатків Remix 3.
keywords:
  - remix-intlayer
  - remix
  - remix-3
  - intlayer
  - інтернаціоналізація
  - i18n
slugs:
  - doc
  - packages
  - remix-intlayer
  - exports
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "Додано `setVariant`, `serializeLocaleCookies`, підшляхи `remix-intlayer/flags` і `remix-intlayer/analytics`, описано значення, яке повертає `useIntl`"
  - version: 9.12.0
    date: 2026-12-12
    changes: "Додано subpaths `remix-intlayer/navigation` і `remix-intlayer/jsx-runtime`"
  - version: 9.5.5
    date: 2026-09-19
    changes: "Початкова документація щодо експортів remix-intlayer"
author: aymericzip
---

# Пакет remix-intlayer

Пакет `remix-intlayer` надає інструменти для інтеграції Intlayer у додатки Remix 3. Він включає проміжне програмне забезпечення (middleware) для визначення локалі запиту, доступ до контексту запиту та хуки для отримання словників і керування локалями.

## Встановлення

```bash
npm install remix-intlayer
```

## Експорти пакета

### Проміжне програмне забезпечення (Middleware)

Імпорт:

```tsx
import { intlayer } from "remix-intlayer";
```

| Експорт    | Тип                | Опис                                                                                                                          | Пов'язаний документ                                                                                                                |
| ---------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `intlayer` | Функція Middleware | Проміжне програмне забезпечення для Remix 3, яке визначає локаль запиту, керує перенаправленнями та заповнює контекст запиту. | [Middleware intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/packages/remix-intlayer/intlayerMiddleware.md) |

### Зберігання контексту

Імпорт:

```tsx
import { Intlayer, INTLAYER_CONTEXT_PROPERTY } from "remix-intlayer";
```

| Експорт                     | Тип                           | Опис                                                                                                                                               | Пов'язаний документ                                                                                                    |
| --------------------------- | ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `Intlayer`                  | Ключ RequestContext / Сховище | Ключ контексту запиту, який використовується для отримання стану Intlayer з контексту запиту Remix 3 (`context.get(Intlayer)`).                    | [Контекст Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/packages/remix-intlayer/Intlayer.md) |
| `INTLAYER_CONTEXT_PROPERTY` | `string`                      | Ім'я властивості (`'intlayer'`), встановлене безпосередньо в контексті запиту, що надає доступ через `context.intlayer` і `context.get(Intlayer)`. | -                                                                                                                      |

### Хуки

Імпорт:

```tsx
import { useIntlayer, useDictionary, useLocale } from "remix-intlayer";
```

| Експорт         | Тип | Опис                                                                                                        | Пов'язаний документ                                                                                                         |
| --------------- | --- | ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `useIntlayer`   | Хук | Отримує та декорує вміст словника за ключем для поточної локалі запиту.                                     | [Хук useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/packages/remix-intlayer/useIntlayer.md)     |
| `useDictionary` | Хук | Повертає вміст попередньо імпортованого об'єкта словника для поточної локалі запиту.                        | [Хук useDictionary](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/packages/remix-intlayer/useDictionary.md) |
| `useLocale`     | Хук | Надає доступ до поточної локалі запиту, локалі за замовчуванням та списку всіх доступних у проєкті локалей. | [Хук useLocale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/packages/remix-intlayer/useLocale.md)         |

### Утиліти

Імпорт:

```tsx
import {
  createLocaleRouting,
  getAnalyticsProps,
  getIntlayerState,
  serializeLocaleCookies,
  setVariant,
} from "remix-intlayer";
```

| Функція                  | Опис                                                                                                                                                           | Пов'язана документація |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| `createLocaleRouting`    | Чиста функція, яка обчислює рішення щодо маршрутизації локалі (`redirect`, `rewrite` або `pass`) на основі запиту, конфігурації та параметрів.                 | -                      |
| `getIntlayerState`       | Зчитує поточний стан `IntlayerState` (`locale`, `defaultLocale`, `availableLocales`) з області запиту `AsyncLocalStorage` поза компонентами React.             | -                      |
| `setVariant`             | Задає ambient-варіант поточного запиту: кожен наступний `useIntlayer` / `useDictionary` цього запиту читає його, як prop `variant` у React `IntlayerProvider`. | -                      |
| `serializeLocaleCookies` | Повертає рядки `document.cookie`, що зберігають локаль. Передайте їх у client entry перемикача мови, який запише їх перед навігацією.                          | -                      |
| `getAnalyticsProps`      | Props для client entry `IntlayerAnalytics` поточного запиту: клієнтські налаштування `intlayer.config.ts`, локаль, відвідувач і експерименти.                  | -                      |

### Форматери (remix-intlayer/format)

Імпорт:

```tsx
import {
  useIntl,
  useDate,
  useNumber,
  useCurrency,
  usePercentage,
  useRelativeTime,
  useList,
  useUnit,
  useCompact,
} from "remix-intlayer/format";
```

| Хук               | Опис                                                                                                        |
| ----------------- | ----------------------------------------------------------------------------------------------------------- |
| `useIntl`         | Повертає `{ intl, subscribe }`: `intl` — кешований Intl, прив'язаний до локалі запиту. Див. примітку нижче. |
| `useDate`         | Повертає функцію форматування дати, прив'язану до поточної локалі (`Intl.DateTimeFormat`).                  |
| `useNumber`       | Повертає функцію форматування чисел, прив'язану до поточної локалі (`Intl.NumberFormat`).                   |
| `useCurrency`     | Повертає функцію форматування валюти, прив'язану до поточної локалі.                                        |
| `usePercentage`   | Повертає функцію форматування відсотків, прив'язану до поточної локалі.                                     |
| `useRelativeTime` | Повертає функцію форматування відносного часу, прив'язану до поточної локалі (`Intl.RelativeTimeFormat`).   |
| `useList`         | Повертає функцію форматування списків, прив'язану до поточної локалі (`Intl.ListFormat`).                   |
| `useUnit`         | Повертає функцію форматування одиниць вимірювання, прив'язану до поточної локалі.                           |
| `useCompact`      | Повертає функцію компактного форматування чисел, прив'язану до поточної локалі (наприклад, `1.5K`).         |

`useIntl()` повертає `{ intl, subscribe }`, тоді як `react-intlayer` повертає сам об'єкт Intl. Деструктуруйте результат: `const { intl } = useIntl();`. `subscribe` викликає callback із новим `intl`, коли локаль змінюється в браузері. Серверний компонент рендериться один раз за запит: читайте `intl` напряму.

### Утиліти HTML (remix-intlayer/html)

Імпорт:

```tsx
import { renderHTML, useHTML, useHTMLRenderer } from "remix-intlayer/html";
```

| Експорт           | Тип        | Опис                                                               |
| ----------------- | ---------- | ------------------------------------------------------------------ |
| `renderHTML`      | `Function` | Автономна утиліта для рендерингу вузлів HTML.                      |
| `useHTML`         | `Hook`     | Хук для отримання контексту постачальника HTML та конфігурації.    |
| `useHTMLRenderer` | `Hook`     | Хук для отримання попередньо налаштованої функції рендерингу HTML. |

### Утиліти Markdown (remix-intlayer/markdown)

Імпорт:

```tsx
import {
  compileMarkdown,
  renderMarkdown,
  parseMarkdown,
  useMarkdown,
  useMarkdownRenderer,
} from "remix-intlayer/markdown";
```

| Експорт               | Тип        | Опис                                                                   |
| --------------------- | ---------- | ---------------------------------------------------------------------- |
| `compileMarkdown`     | `Function` | Компілює рядки markdown у структуроване представлення.                 |
| `renderMarkdown`      | `Function` | Рендерить вміст markdown у вихідні вузли.                              |
| `parseMarkdown`       | `Function` | Аналізує необроблений вміст markdown у дерево AST.                     |
| `useMarkdown`         | `Hook`     | Хук для отримання контексту постачальника markdown.                    |
| `useMarkdownRenderer` | `Hook`     | Хук для отримання попередньо налаштованої функції рендерингу Markdown. |

### Локалізована навігація

Локалізує посилання й редиректи для локалі запиту: `/about` веде на `/fr/about`. Див. [Інтернаціоналізовані посилання](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_remix_3.md).

| Експорт (`remix-intlayer/navigation`) | Опис                                                                                                                   |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `localize`                            | Обгортає функцію, наприклад `redirect` (`remix/response/redirect`), щоб її адреси призначення слідували локалі запиту. |

```tsx
import { localize } from "remix-intlayer/navigation";
```

Вкажіть `"jsxImportSource": "remix-intlayer"` у `tsconfig.json` (`remix-intlayer/jsx-runtime`), щоб `href` ваших елементів `<a>` локалізувався під час рендерингу.

### Feature flags (remix-intlayer/flags)

```tsx
import { getFlag, getFlags, useFlag, useFlags } from "remix-intlayer/flags";
```

| Експорт                 | Опис                                                                                                                                                                         |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `useFlag` / `getFlag`   | Значення прапорця з `intlayer.config.ts` для відвідувача запиту: його cookie `INTLAYER_VISITOR`, локаль, шлях, країна, пристрій і значення, задані через `?intlayer_force=`. |
| `useFlags` / `getFlags` | Значення всіх прапорців за ключами для відвідувача запиту.                                                                                                                   |

Middleware `intlayer()` задає відвідувача кожного запиту. Cookie `INTLAYER_VISITOR` записується лише тоді, коли прапорець або експеримент читає ідентифікатор відвідувача.

### Analytics (remix-intlayer/analytics)

Встановіть `@intlayer/analytics`, потім відрендеріть client entry у документі з props, прочитаними на сервері:

```tsx fileName="src/views/Document.tsx"
import { getAnalyticsProps } from "remix-intlayer";
import { IntlayerAnalytics } from "remix-intlayer/analytics";

<body>
  {children}
  <IntlayerAnalytics {...getAnalyticsProps()} />
</body>;
```

| Експорт             | Опис                                                                                                                                           |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `IntlayerAnalytics` | Client entry, що запускає клієнт аналітики в браузері: перегляди сторінок, зміни локалі та покази контенту.                                    |
| `useTracker`        | Повертає `{ track }` для запису цілі з client entry: `track('signup', { value: 49 })`. Нічого не робить на сервері та коли аналітику вимкнено. |

Налаштування надходять із сервера як props, тому браузер ніколи не читає конфігурацію. Віддавайте `remix-intlayer` через asset server (`allowPackages`).

### Візуальний редактор (remix-intlayer/editor)

Встановіть `@intlayer/editor`, потім відрендеріть client entry у документі з props, прочитаними на сервері:

```tsx fileName="src/views/Document.tsx"
import { getEditorProps } from "remix-intlayer";
import { IntlayerEditor } from "remix-intlayer/editor";

<body>
  {children}
  <IntlayerEditor {...getEditorProps()} />
</body>;
```

| Експорт          | Опис                                                                                                                              |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `IntlayerEditor` | Client entry, яка підключає сторінку до візуального редактора та Intlayer Studio. Нічого не завантажує, якщо сторінка не у frame. |

`getEditorProps` імпортується з `remix-intlayer`. Віддавайте `remix-intlayer` через asset server (`allowPackages`).

### Типи

Імпорт:

```tsx
import type {
  IntlayerState,
  IntlayerMiddlewareOptions,
  LocaleRoutingOptions,
  LocaleRoutingAction,
  LocaleRoutingRequest,
  UseLocaleResult,
} from "remix-intlayer";
```

| Тип                         | Опис                                                                                                           |
| --------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `IntlayerState`             | Об'єкт стану, що містить `locale`, `defaultLocale` та `availableLocales`, збережений у контексті запиту Remix. |
| `IntlayerMiddlewareOptions` | Параметри конфігурації, передані у проміжне ПЗ `intlayer()`.                                                   |
| `LocaleRoutingOptions`      | Параметри для налаштування префіксів локалей, виявлення та перенаправлень.                                     |
| `LocaleRoutingAction`       | Дискриміноване об'єднання, що представляє рішення маршрутизації: `redirect`, `rewrite` або `pass`.             |
| `LocaleRoutingRequest`      | Мінімальне представлення запиту, необхідне для `createLocaleRouting`.                                          |
| `UseLocaleResult`           | Тип повернення `useLocale()`, що містить `locale`, `defaultLocale` та `availableLocales`.                      |
