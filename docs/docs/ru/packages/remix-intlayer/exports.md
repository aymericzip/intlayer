---
createdAt: 2026-09-19
updatedAt: 2026-12-25
priority: 5
title: Документация пакета remix-intlayer
description: Документация по экспортам пакета remix-intlayer, обеспечивающего интернационализацию (i18n) для приложений Remix 3.
keywords:
  - remix-intlayer
  - remix
  - remix-3
  - intlayer
  - интернационализация
  - i18n
slugs:
  - doc
  - packages
  - remix-intlayer
  - exports
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "Добавлены `setVariant`, `serializeLocaleCookies`, подпути `remix-intlayer/flags` и `remix-intlayer/analytics`, описано возвращаемое значение `useIntl`"
  - version: 9.12.0
    date: 2026-12-12
    changes: "Добавлены subpaths `remix-intlayer/navigation` и `remix-intlayer/jsx-runtime`"
  - version: 9.5.5
    date: 2026-09-19
    changes: "Начальная документация по экспортам remix-intlayer"
author: aymericzip
---

# Пакет remix-intlayer

Пакет `remix-intlayer` предоставляет инструменты для интеграции Intlayer в приложения Remix 3. Он включает промежуточное ПО (middleware) для определения локали запроса, доступ к контексту запроса и хуки для получения словарей и управления локалями.

## Установка

```bash
npm install remix-intlayer
```

## Экспорты пакета

### Промежуточное ПО (Middleware)

Импорт:

```tsx
import { intlayer } from "remix-intlayer";
```

| Экспорт    | Тип                | Описание                                                                                                                 | Связанная документация                                                                                                                   |
| ---------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `intlayer` | Функция Middleware | Промежуточное ПО для Remix 3, определяющее локаль запроса, управляющее перенаправлениями и заполняющее контекст запроса. | [Промежуточное ПО intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/remix-intlayer/intlayerMiddleware.md) |

### Хранилище контекста

Импорт:

```tsx
import { Intlayer, INTLAYER_CONTEXT_PROPERTY } from "remix-intlayer";
```

| Экспорт                     | Тип                             | Описание                                                                                                                                                  | Связанная документация                                                                                                 |
| --------------------------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `Intlayer`                  | Ключ RequestContext / Хранилище | Ключ контекста запроса, используемый для извлечения состояния Intlayer из контекста запроса Remix 3 (`context.get(Intlayer)`).                            | [Контекст Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/remix-intlayer/Intlayer.md) |
| `INTLAYER_CONTEXT_PROPERTY` | `string`                        | Имя свойства (`'intlayer'`), установленное непосредственно в контексте запроса, обеспечивающее доступ через `context.intlayer` и `context.get(Intlayer)`. | -                                                                                                                      |

### Хуки

Импорт:

```tsx
import { useIntlayer, useDictionary, useLocale } from "remix-intlayer";
```

| Экспорт         | Тип | Описание                                                                                       | Связанная документация                                                                                                      |
| --------------- | --- | ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `useIntlayer`   | Хук | Получает и декорирует контент словаря по ключу с учетом текущей локали запроса.                | [Хук useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/remix-intlayer/useIntlayer.md)     |
| `useDictionary` | Хук | Возвращает контент предварительно импортированного словаря для текущей локали запроса.         | [Хук useDictionary](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/remix-intlayer/useDictionary.md) |
| `useLocale`     | Хук | Предоставляет доступ к текущей локали запроса, локали по умолчанию и списку доступных локалей. | [Хук useLocale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/remix-intlayer/useLocale.md)         |

### Утилиты

Импорт:

```tsx
import {
  createLocaleRouting,
  getAnalyticsProps,
  getIntlayerState,
  serializeLocaleCookies,
  setVariant,
} from "remix-intlayer";
```

| Функция                  | Описание                                                                                                                                                           | Связанная документация |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------- |
| `createLocaleRouting`    | Чистая функция, которая вычисляет решение о маршрутизации локали (`redirect`, `rewrite` или `pass`) на основе запроса, конфигурации и параметров.                  | -                      |
| `getIntlayerState`       | Считывает текущее состояние `IntlayerState` (`locale`, `defaultLocale`, `availableLocales`) из области запроса `AsyncLocalStorage` вне компонентов React.          | -                      |
| `setVariant`             | Задаёт ambient-вариант текущего запроса: каждый следующий `useIntlayer` / `useDictionary` этого запроса читает его, как prop `variant` у React `IntlayerProvider`. | -                      |
| `serializeLocaleCookies` | Возвращает строки `document.cookie`, сохраняющие локаль. Передайте их в client entry переключателя языка, который запишет их перед навигацией.                     | -                      |
| `getAnalyticsProps`      | Props для client entry `IntlayerAnalytics` текущего запроса: клиентские настройки `intlayer.config.ts`, локаль, посетитель и эксперименты.                         | -                      |

### Форматтеры (remix-intlayer/format)

Импорт:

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

| Хук               | Описание                                                                                                            |
| ----------------- | ------------------------------------------------------------------------------------------------------------------- |
| `useIntl`         | Возвращает `{ intl, subscribe }`: `intl` — кешированный Intl, привязанный к локали запроса. См. примечание ниже.    |
| `useDate`         | Возвращает функцию форматирования даты, предварительно привязанную к текущей локали (`Intl.DateTimeFormat`).        |
| `useNumber`       | Возвращает функцию форматирования чисел, предварительно привязанную к текущей локали (`Intl.NumberFormat`).         |
| `useCurrency`     | Возвращает функцию форматирования валюты, предварительно привязанную к текущей локали.                              |
| `usePercentage`   | Возвращает функцию форматирования процентов, предварительно привязанную к текущей локали.                           |
| `useRelativeTime` | Возвращает функцию форматирования относительного времени, привязанную к текущей локали (`Intl.RelativeTimeFormat`). |
| `useList`         | Возвращает функцию форматирования списков, привязанную к текущей локали (`Intl.ListFormat`).                        |
| `useUnit`         | Возвращает функцию форматирования единиц измерения, привязанную к текущей локали.                                   |
| `useCompact`      | Возвращает функцию компактного форматирования чисел, привязанную к текущей локали (например, `1.5K`).               |

`useIntl()` возвращает `{ intl, subscribe }`, тогда как `react-intlayer` возвращает сам объект Intl. Деструктурируйте результат: `const { intl } = useIntl();`. `subscribe` вызывает callback с новым `intl`, когда локаль меняется в браузере. Серверный компонент рендерится один раз за запрос: читайте `intl` напрямую.

### HTML-утилиты (remix-intlayer/html)

Импорт:

```tsx
import { renderHTML, useHTML, useHTMLRenderer } from "remix-intlayer/html";
```

| Экспорт           | Тип        | Описание                                                              |
| ----------------- | ---------- | --------------------------------------------------------------------- |
| `renderHTML`      | `Function` | Автономная служебная функция для рендеринга HTML-узлов.               |
| `useHTML`         | `Hook`     | Хук для получения контекста и конфигурации HTML-провайдера.           |
| `useHTMLRenderer` | `Hook`     | Хук для получения предварительно настроенной функции рендеринга HTML. |

### Markdown-утилиты (remix-intlayer/markdown)

Импорт:

```tsx
import {
  compileMarkdown,
  renderMarkdown,
  parseMarkdown,
  useMarkdown,
  useMarkdownRenderer,
} from "remix-intlayer/markdown";
```

| Экспорт               | Тип        | Описание                                                                  |
| --------------------- | ---------- | ------------------------------------------------------------------------- |
| `compileMarkdown`     | `Function` | Компилирует строки markdown в структурированное представление.            |
| `renderMarkdown`      | `Function` | Рендерит содержимое markdown в выходные узлы.                             |
| `parseMarkdown`       | `Function` | Анализирует необработанный markdown в AST.                                |
| `useMarkdown`         | `Hook`     | Хук для получения контекста провайдера markdown.                          |
| `useMarkdownRenderer` | `Hook`     | Хук для получения предварительно настроенной функции рендеринга Markdown. |

### Локализованная навигация

Локализует ссылки и редиректы для локали запроса: `/about` ведёт на `/fr/about`. См. [Интернационализированные ссылки](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_remix_3.md).

| Экспорт (`remix-intlayer/navigation`) | Описание                                                                                                                   |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `localize`                            | Оборачивает функцию, например `redirect` (`remix/response/redirect`), чтобы её адреса назначения следовали локали запроса. |

```tsx
import { localize } from "remix-intlayer/navigation";
```

Укажите `"jsxImportSource": "remix-intlayer"` в `tsconfig.json` (`remix-intlayer/jsx-runtime`), чтобы `href` ваших элементов `<a>` локализовался при рендеринге.

### Feature flags (remix-intlayer/flags)

```tsx
import { getFlag, getFlags, useFlag, useFlags } from "remix-intlayer/flags";
```

| Экспорт                 | Описание                                                                                                                                                                      |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `useFlag` / `getFlag`   | Значение флага из `intlayer.config.ts` для посетителя запроса: его cookie `INTLAYER_VISITOR`, локаль, путь, страна, устройство и значения, заданные через `?intlayer_force=`. |
| `useFlags` / `getFlags` | Значения всех флагов по ключам для посетителя запроса.                                                                                                                        |

Middleware `intlayer()` задаёт посетителя каждого запроса. Cookie `INTLAYER_VISITOR` записывается только тогда, когда флаг или эксперимент читает идентификатор посетителя.

### Analytics (remix-intlayer/analytics)

Установите `@intlayer/analytics`, затем отрендерите client entry в документе с props, прочитанными на сервере:

```tsx fileName="src/views/Document.tsx"
import { getAnalyticsProps } from "remix-intlayer";
import { IntlayerAnalytics } from "remix-intlayer/analytics";

<body>
  {children}
  <IntlayerAnalytics {...getAnalyticsProps()} />
</body>;
```

| Экспорт             | Описание                                                                                                                                           |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `IntlayerAnalytics` | Client entry, запускающий клиент аналитики в браузере: просмотры страниц, смены локали и показы контента.                                          |
| `useTracker`        | Возвращает `{ track }` для записи цели из client entry: `track('signup', { value: 49 })`. Ничего не делает на сервере и при отключённой аналитике. |

Настройки приходят с сервера как props, поэтому браузер никогда не читает конфигурацию. Отдавайте `remix-intlayer` через asset server (`allowPackages`).

### Визуальный редактор (remix-intlayer/editor)

Установите `@intlayer/editor`, затем отрендерите client entry в документе с props, прочитанными на сервере:

```tsx fileName="src/views/Document.tsx"
import { getEditorProps } from "remix-intlayer";
import { IntlayerEditor } from "remix-intlayer/editor";

<body>
  {children}
  <IntlayerEditor {...getEditorProps()} />
</body>;
```

| Экспорт          | Описание                                                                                                                                       |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `IntlayerEditor` | Client entry, которая подключает страницу к визуальному редактору и Intlayer Studio. Ничего не загружает, если страница не находится во frame. |

`getEditorProps` импортируется из `remix-intlayer`. Отдавайте `remix-intlayer` через asset server (`allowPackages`).

### Типы

Импорт:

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

| Тип                         | Описание                                                                                                            |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `IntlayerState`             | Объект состояния, содержащий `locale`, `defaultLocale` и `availableLocales`, сохраненный в контексте запроса Remix. |
| `IntlayerMiddlewareOptions` | Параметры конфигурации, передаваемые в промежуточное ПО `intlayer()`.                                               |
| `LocaleRoutingOptions`      | Параметры для настройки префиксов локалей, обнаружения и перенаправлений.                                           |
| `LocaleRoutingAction`       | Дискриминированное объединение, представляющее решение о маршрутизации: `redirect`, `rewrite` или `pass`.           |
| `LocaleRoutingRequest`      | Минимальное представление запроса, необходимое для `createLocaleRouting`.                                           |
| `UseLocaleResult`           | Тип возвращаемого значения `useLocale()`, содержащий `locale`, `defaultLocale` и `availableLocales`.                |
