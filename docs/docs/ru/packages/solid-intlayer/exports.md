---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: Документация пакета solid-intlayer
description: Интеграция Intlayer, специфичная для Solid, предоставляющая провайдеры и хуки для приложений на Solid.
keywords:
  - solid-intlayer
  - solidjs
  - internationalization
  - i18n
slugs:
  - doc
  - packages
  - solid-intlayer
  - exports
history:
  - version: 9.8.2
    date: 2026-11-18
    changes: "Описание поддержки Solid 1 и Solid 2"
  - version: 10.0.0
    date: 2026-06-23
    changes: "Добавлена утилита usePathname"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Унифицированная документация для всех экспортов"
author: aymericzip
---

# Пакет solid-intlayer

Пакет `solid-intlayer` предоставляет необходимые инструменты для интеграции Intlayer в приложения на Solid. Он включает провайдеры и хуки для работы с многоязычным контентом.

Он поддерживает Solid 1.9 и Solid 2 в одном пакете: установленная версия `solid-js` определяется во время выполнения, поэтому настройка не требуется.

## Установка

```bash
npm install solid-intlayer
```

## Экспорты

### Провайдер

Импорт:

```tsx
import "solid-intlayer";
```

| Компонент          | Описание                                                                                   | Связанный документ                                                                                                            |
| ------------------ | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| `IntlayerProvider` | Основной провайдер, который оборачивает ваше приложение и предоставляет контекст Intlayer. | [IntlayerProvider](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/solid-intlayer/IntlayerProvider.md) |

### Хуки

Импорт:

```tsx
import "solid-intlayer";
```

| Хук                    | Описание                                                                                                                        | Связанная документация                                                                                                  |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `useIntlayer`          | На основе `useDictionary`, но внедряет оптимизированную версию словаря из сгенерированного объявления.                          | [useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/solid-intlayer/useIntlayer.md)     |
| `useDictionary`        | Обрабатывает объекты, похожие на словари (ключ, содержимое). Обрабатывает переводы `t()`, перечисления и т. д.                  | -                                                                                                                       |
| `useDictionaryAsync`   | То же, что и `useDictionary`, но работает с асинхронными словарями.                                                             | -                                                                                                                       |
| `useDictionaryDynamic` | То же, что и `useDictionary`, но работает с динамическими словарями.                                                            | -                                                                                                                       |
| `useLocale`            | Возвращает текущую локаль и функцию для её установки.                                                                           | [useLocale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/solid-intlayer/useLocale.md)         |
| `usePathname`          | Возвращает текущий путь (pathname) как `Accessor<string>` с удаленным сегментом локали. Реактивен к `popstate`.                 | [usePathname](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/solid-intlayer/usePathname.md)     |
| `useRewriteURL`        | Клиентский хук для управления перезаписями URL. Автоматически обновляет URL, если существует локализованное правило перезаписи. | [useRewriteURL](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/solid-intlayer/useRewriteURL.md) |
| `useIntl`              | Возвращает объект Intl для текущей локали (`solid-intlayer/format`).                                                            | -                                                                                                                       |
| `useLoadDynamic`       | Хук для загрузки динамических словарей.                                                                                         | -                                                                                                                       |
| `t`                    | Выбирает контент на основе текущей локали.                                                                                      | [translation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/translation.md)                  |

### Компоненты

Импорт:

```tsx
import "solid-intlayer/markdown";
```

| Компонент          | Описание                                     |
| ------------------ | -------------------------------------------- |
| `MarkdownProvider` | Провайдер для контекста рендеринга Markdown. |
