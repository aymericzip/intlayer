---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: Документация пакета react-native-intlayer
description: Поддержка React Native для Intlayer, предоставляющая провайдеры, хуки, полифилы и конфигурацию Metro.
keywords:
  - react-native-intlayer
  - react-native
  - internationalization
  - i18n
slugs:
  - doc
  - packages
  - react-native-intlayer
  - exports
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "Удалены устаревшие экспорты"
  - version: 9.12.0
    date: 2026-12-12
    changes: "Добавлены subpath navigation и опция navigation в configMetroIntlayer"
  - version: 9.0.0
    date: 2026-06-25
    changes: "Реэкспорт полного API react-intlayer (хуки, утилиты, подпути format/html/markdown), чтобы приложение React Native зависело только от react-native-intlayer"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Унифицированная документация для всех экспортов"
author: aymericzip
---

# Пакет react-native-intlayer

Пакет `react-native-intlayer` предоставляет необходимые инструменты для интеграции Intlayer в приложения React Native. Он реэкспортирует полный API `react-intlayer` (хуки и утилиты) с `IntlayerProvider`, адаптированным для React Native, а также полифилы и конфигурацию Metro, необходимые для работы в React Native.

> В приложении React Native импортируйте **всё** из `react-native-intlayer`. Устанавливать или импортировать `react-intlayer` напрямую не нужно.

## Установка

```bash
npm install react-native-intlayer
```

## Экспорты

### Провайдер

| Компонент          | Описание                                                                                                                                  |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `IntlayerProvider` | Провайдер-компонент, который оборачивает ваше приложение и предоставляет контекст Intlayer. Автоматически применяет необходимые полифилы. |

```tsx
import { IntlayerProvider } from "react-native-intlayer";
```

### Хуки и утилиты

Они реэкспортируются из `react-intlayer`, поэтому вы можете импортировать их напрямую из `react-native-intlayer`:

| Экспорт                                                                         | Описание                                                                      |
| ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `useIntlayer`                                                                   | Доступ к локализованному контенту по ключу словаря.                           |
| `useLocale`                                                                     | Чтение и изменение текущей локали.                                            |
| `useDictionary`, `useDictionaryAsync`, `useDictionaryDynamic`, `useLoadDynamic` | Загрузка содержимого словаря различными способами.                            |
| `useI18n`                                                                       | Совместимый с i18next хук.                                                    |
| `useIntl`                                                                       | Объект `Intl`, привязанный к локали, для форматирования чисел, дат и списков. |
| `t`                                                                             | Вспомогательная функция для встроенного перевода.                             |
| `getIntlayer`, `getDictionary`                                                  | Императивные геттеры контента.                                                |
| `localeInStorage`, `setLocaleInStorage`, `useLocaleStorage`                     | Вспомогательные функции для сохранения локали.                                |

```tsx
import { useIntlayer, useLocale, t } from "react-native-intlayer";
import { useIntl } from "react-native-intlayer/format";
```

### Полифил

| Функция            | Описание                                                                         |
| ------------------ | -------------------------------------------------------------------------------- |
| `intlayerPolyfill` | Функция, применяющая необходимые полифилы для поддержки Intlayer в React Native. |

```tsx
import { intlayerPolyfill } from "react-native-intlayer";
```

> Полифил применяется автоматически при импорте `react-native-intlayer`.

### Форматтеры

Хуки форматирования чисел, дат и другие функции на базе Intl доступны из подпути `/format`:

```tsx
import { useNumber, useDate } from "react-native-intlayer/format";
```

### Markdown и HTML

```tsx
import { MarkdownProvider } from "react-native-intlayer/markdown";
import { HTMLProvider } from "react-native-intlayer/html";
```

### Локализованная навигация

Локализует ссылки и навигацию Expo Router для приложений, развёрнутых также в вебе (`/about` ведёт на `/fr/about`). См. [Локализация ссылок Expo Router](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_react_native+expo.md).

| Экспорт (`react-native-intlayer/navigation`) | Описание                                                                                                                     |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `localize`                                   | Оборачивает компонент, хук или объект роутера (`Link`, `useRouter`, `router`), чтобы его адреса назначения следовали локали. |
| `useLocalizeHref`                            | Возвращает функцию, которая локализует адрес назначения для текущей локали.                                                  |

```tsx
import { localize } from "react-native-intlayer/navigation";
```

### Конфигурация Metro

Пакет `react-native-intlayer` предоставляет утилиты конфигурации Metro, чтобы гарантировать корректную работу Intlayer с React Native.

| Функция                   | Описание                                                                                    |
| ------------------------- | ------------------------------------------------------------------------------------------- |
| `configMetroIntlayer`     | Асинхронная функция, которая подготавливает Intlayer и объединяет конфигурацию Metro.       |
| `configMetroIntlayerSync` | Синхронная функция, которая объединяет конфигурацию Metro без подготовки ресурсов Intlayer. |
| `exclusionList`           | Создаёт шаблон RegExp для blockList Metro, чтобы исключать файлы контента из бандла.        |

```tsx
import { configMetroIntlayer } from "react-native-intlayer/metro";
```

Передайте `{ navigation: true }` вторым аргументом, чтобы локализовать импорты `expo-router` в вашем коде при сборке бандла Metro: `configMetroIntlayer(defaultConfig, { navigation: true })`.
