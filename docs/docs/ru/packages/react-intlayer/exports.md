---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: Документация пакета react-intlayer
description: Специализированная для React реализация Intlayer, предоставляющая хуки и провайдеры для React-приложений.
keywords:
  - react-intlayer
  - react
  - internationalization
  - i18n
slugs:
  - doc
  - packages
  - react-intlayer
  - exports
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "Удалены устаревшие экспорты. Добавлена утилита usePathname"
  - version: 7.5.14
    date: 2026-01-21
    changes: "Унифицированная документация для всех экспортов"
author: aymericzip
---

# Пакет react-intlayer

Пакет `react-intlayer` предоставляет необходимые инструменты для интеграции Intlayer в React-приложения. Он включает провайдеры контекста, хуки и компоненты для работы с мультиязычным содержимым.

## Установка

```bash
npm install react-intlayer
```

## Экспорты

### Провайдеры

Импорт:

```tsx
import "react-intlayer";
import "react-intlayer/html"; // HTMLProvider
```

| Компонент                 | Описание                                                                                                                              | Связанная документация                                                                                                        |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `IntlayerProvider`        | Основной провайдер, который оборачивает ваше приложение и предоставляет контекст Intlayer. По умолчанию включает поддержку редактора. | [IntlayerProvider](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/react-intlayer/IntlayerProvider.md) |
| `IntlayerProviderContent` | Компонент-провайдер, ориентированный на контент без функций редактора. Используйте его, когда визуальный редактор не нужен.           | -                                                                                                                             |
| `HTMLProvider`            | Провайдер для настроек интернационализации, связанных с HTML. Позволяет переопределять компоненты для HTML-тегов.                     | -                                                                                                                             |

### Хуки

Импорт:

```tsx
import "react-intlayer";
import "react-intlayer/html"; // useHTMLRenderer, useHTMLContext
import "react-intlayer/markdown"; // useMarkdownRenderer
import "react-intlayer/format"; // useIntl
```

| Hook                   | Описание                                                                                                                                               | Связанная документация                                                                                                  |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| `useHTMLRenderer`      | Хук для получения предварительно настроенной функции рендеринга HTML.                                                                                  | -                                                                                                                       |
| `useMarkdownRenderer`  | Хук для получения предварительно настроенной функции рендеринга Markdown.                                                                              | -                                                                                                                       |
| `useIntlayer`          | Клиентский хук, который выбирает один словарь по его ключу и возвращает его содержимое. Использует локаль из контекста, если она не указана.           | [useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/react-intlayer/useIntlayer.md)     |
| `useDictionary`        | Hook, который преобразует объект словаря и возвращает содержимое для текущего locale. Обрабатывает `t()` переводы, перечисления и т.д.                 | [useDictionary](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/react-intlayer/useDictionary.md) |
| `useDictionaryAsync`   | Hook, который обрабатывает асинхронные словари. Принимает мапу словарей, где значения. Promise, и получает результирующий словарь для текущего locale. | -                                                                                                                       |
| `useDictionaryDynamic` | Хук, который обрабатывает динамические словари, загружаемые по ключу. Внутри использует React Suspense для состояний загрузки.                         | -                                                                                                                       |
| `useLocale`            | Клиентский хук для получения текущей локали, локали по умолчанию, доступных локалей и функции для смены локали.                                        | [useLocale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/react-intlayer/useLocale.md)         |
| `useLocaleBase`        | Хук для получения текущей локали и всех связанных полей (locale, defaultLocale, availableLocales, setLocale) из контекста.                             | -                                                                                                                       |
| `usePathname`          | Хук, возвращающий текущий путь (pathname) с удаленным сегментом локали. Реактивно реагирует на навигацию браузера через `popstate`.                    | [usePathname](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/react-intlayer/usePathname.md)     |
| `useRewriteURL`        | Клиентский хук для управления перезаписью URL. Если для текущего pathname и локали существует правило перезаписи, он обновит URL.                      | [useRewriteURL](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/react-intlayer/useRewriteURL.md) |
| `useI18n`              | Хук, который предоставляет функцию перевода `t()` для доступа к вложенному содержимому по ключу. Имитирует паттерн i18next/next-intl.                  | [useI18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/react-intlayer/useI18n.md)             |
| `useIntl`              | Хук, который предоставляет объект `Intl`, привязанный к локали. Автоматически внедряет текущую локаль и использует оптимизированный кэш.               | -                                                                                                                       |
| `useLocaleStorage`     | Хук, который обеспечивает сохранение локали в localStorage или cookies. Возвращает функции получения и установки.                                      | -                                                                                                                       |
| `useLoadDynamic`       | Hook для загрузки динамических словарей с использованием React Suspense. Принимает ключ и promise, кэширует результаты.                                | -                                                                                                                       |
| `useIntlayerContext`   | Hook, который предоставляет текущие значения контекста клиента Intlayer (locale, setLocale и т.д.).                                                    | -                                                                                                                       |
| `useHTMLContext`       | Хук для доступа к переопределениям HTML-компонентов из контекста HTMLProvider.                                                                         | -                                                                                                                       |

### Функции

Импорт:

```tsx
import "react-intlayer";
import "react-intlayer/html"; // renderHTML
import "react-intlayer/markdown"; // renderMarkdown
```

| Функция              | Описание                                                                                                                                                     | Связанный документ                                                                                 |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| `renderHTML`         | Автономная утилита для рендеринга HTML вне компонентов.                                                                                                      | -                                                                                                  |
| `renderMarkdown`     | Автономная утилита для рендеринга Markdown вне компонентов.                                                                                                  | -                                                                                                  |
| `t`                  | Функция перевода на стороне клиента, которая возвращает перевод переданного мультиязычного содержимого. Использует локаль из контекста, если она не указана. | [перевод](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/translation.md) |
| `getDictionary`      | Обрабатывает объекты словаря и возвращает содержимое для указанной локали. Обрабатывает переводы `t()`, перечисления, Markdown, HTML и т.д.                  | -                                                                                                  |
| `getIntlayer`        | Извлекает словарь по его ключу из сгенерированной декларации и возвращает его содержимое для указанной локали. Оптимизированная версия `getDictionary`.      | -                                                                                                  |
| `setLocaleInStorage` | Устанавливает локаль в хранилище (local storage или cookie в зависимости от конфигурации).                                                                   | -                                                                                                  |
| `localeInStorage`    | Получает локаль из хранилища (local storage или cookie).                                                                                                     | -                                                                                                  |

### Компоненты

Импорт:

```tsx
import "react-intlayer/html"; // HTMLRenderer
```

or

```tsx
import "react-intlayer/markdown";
```

| Компонент          | Описание                                                                                                                                                     | Связанный документ                                                                                                            |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| `HTMLRenderer`     | Рендерит HTML-контент с использованием пользовательских компонентов.                                                                                         | -                                                                                                                             |
| `MarkdownProvider` | Провайдер контекста рендеринга markdown. Позволяет задавать кастомные компоненты для элементов markdown.                                                     | -                                                                                                                             |
| `MarkdownRenderer` | Рендерит контент в markdown с использованием кастомных компонентов. Поддерживает все стандартные возможности markdown и синтаксис, специфичный для Intlayer. | [MarkdownRenderer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/react-intlayer/MarkdownRenderer.md) |

### Типы

Импорт:

```tsx
import "react-intlayer";
```

| Тип            | Описание                                                                                                 |
| -------------- | -------------------------------------------------------------------------------------------------------- |
| `IntlayerNode` | Тип, представляющий узел в дереве контента Intlayer. Используется для type-safe манипуляций с контентом. |

### Серверная сторона (react-intlayer/server)

Импорт:

```tsx
import "react-intlayer/server";
```

| Export                   | Type        | Description                                                                                 |
| ------------------------ | ----------- | ------------------------------------------------------------------------------------------- |
| `IntlayerServerProvider` | `Component` | Провайдер для серверного рендеринга.                                                        |
| `IntlayerServer`         | `Component` | Обёртка Intlayer-контента для серверной стороны.                                            |
| `t`                      | `Function`  | Серверная версия функции перевода.                                                          |
| `useLocale`              | `Hook`      | Хук для доступа к локали на стороне сервера.                                                |
| `useIntlayer`            | `Hook`      | Серверная версия `useIntlayer`.                                                             |
| `useDictionary`          | `Hook`      | Серверная версия `useDictionary`.                                                           |
| `useI18n`                | `Hook`      | Серверная версия `useI18n`.                                                                 |
| `locale`                 | `Value`     | Локаль серверного контекста, считывается при загрузке модуля. Задайте её через `setLocale`. |
