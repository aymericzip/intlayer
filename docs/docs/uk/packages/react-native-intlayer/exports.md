---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: Документація пакета react-native-intlayer
description: Підтримка React Native для Intlayer, надає провайдери, хуки, поліфіли та конфігурацію Metro.
keywords:
  - react-native-intlayer
  - react-native
  - інтернаціоналізація
  - i18n
slugs:
  - doc
  - packages
  - react-native-intlayer
  - exports
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "Видалено застарілі експорти"
  - version: 9.12.0
    date: 2026-12-12
    changes: "Додано subpath navigation і опцію navigation у configMetroIntlayer"
  - version: 9.0.0
    date: 2026-06-25
    changes: "Реекспорт повного API react-intlayer (хуки, утиліти, підшляхи format/html/markdown), щоб застосунок React Native залежав лише від react-native-intlayer"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Узагальнена документація для всіх експортів"
author: aymericzip
---

# Пакет react-native-intlayer

Пакет `react-native-intlayer` надає необхідні інструменти для інтеграції Intlayer у застосунки React Native. Він реекспортує повний API `react-intlayer` (хуки та утиліти) з `IntlayerProvider`, адаптованим для React Native, а також поліфіли та конфігурацію Metro, необхідні для React Native.

> У застосунку React Native імпортуйте **все** з `react-native-intlayer`. Встановлювати або імпортувати `react-intlayer` безпосередньо не потрібно.

## Встановлення

```bash
npm install react-native-intlayer
```

## Експорти

### Провайдер

| Компонент          | Опис                                                                                                                 |
| ------------------ | -------------------------------------------------------------------------------------------------------------------- |
| `IntlayerProvider` | Компонент-провайдер, який обгортає ваш додаток і надає контекст Intlayer. Автоматично застосовує необхідні поліфіли. |

```tsx
import { IntlayerProvider } from "react-native-intlayer";
```

### Хуки та утиліти

Вони реекспортуються з `react-intlayer`, тому ви можете імпортувати їх безпосередньо з `react-native-intlayer`:

| Експорт                                                                         | Опис                                                                         |
| ------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `useIntlayer`                                                                   | Доступ до локалізованого вмісту за ключем словника.                          |
| `useLocale`                                                                     | Читання та зміна поточної локалі.                                            |
| `useDictionary`, `useDictionaryAsync`, `useDictionaryDynamic`, `useLoadDynamic` | Завантаження вмісту словника різними способами.                              |
| `useI18n`                                                                       | Хук, сумісний з i18next.                                                     |
| `useIntl`                                                                       | Об'єкт `Intl`, прив'язаний до локалі, для форматування чисел, дат і списків. |
| `t`                                                                             | Допоміжна функція для вбудованого перекладу.                                 |
| `getIntlayer`, `getDictionary`                                                  | Імперативні геттери контенту.                                                |
| `localeInStorage`, `setLocaleInStorage`, `useLocaleStorage`                     | Допоміжні функції для збереження локалі.                                     |

```tsx
import { useIntlayer, useLocale, t } from "react-native-intlayer";
import { useIntl } from "react-native-intlayer/format";
```

### Поліфіл

| Функція            | Опис                                                                                            |
| ------------------ | ----------------------------------------------------------------------------------------------- |
| `intlayerPolyfill` | Функція, що застосовує необхідні поліфіли для React Native, щоб забезпечити підтримку Intlayer. |

```tsx
import { intlayerPolyfill } from "react-native-intlayer";
```

> Поліфіл застосовується автоматично при імпорті `react-native-intlayer`.

### Форматери

Хуки форматування чисел, дат та інші функції на базі Intl доступні з підшляху `/format`:

```tsx
import { useNumber, useDate } from "react-native-intlayer/format";
```

### Markdown та HTML

```tsx
import { MarkdownProvider } from "react-native-intlayer/markdown";
import { HTMLProvider } from "react-native-intlayer/html";
```

### Локалізована навігація

Локалізує посилання та навігацію Expo Router для додатків, розгорнутих також у вебі (`/about` веде на `/fr/about`). Див. [Локалізація посилань Expo Router](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_react_native+expo.md).

| Експорт (`react-native-intlayer/navigation`) | Опис                                                                                                                      |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `localize`                                   | Обгортає компонент, хук або об'єкт роутера (`Link`, `useRouter`, `router`), щоб його адреси призначення слідували локалі. |
| `useLocalizeHref`                            | Повертає функцію, яка локалізує адресу призначення для поточної локалі.                                                   |

```tsx
import { localize } from "react-native-intlayer/navigation";
```

### Конфігурація Metro

Пакет `react-native-intlayer` надає утиліти конфігурації Metro, щоб гарантувати правильну роботу Intlayer з React Native.

| Функція                   | Опис                                                                                 |
| ------------------------- | ------------------------------------------------------------------------------------ |
| `configMetroIntlayer`     | Асинхронна функція, яка готує Intlayer та об'єднує конфігурацію Metro.               |
| `configMetroIntlayerSync` | Синхронна функція, яка об'єднує конфігурацію Metro без підготовки ресурсів Intlayer. |
| `exclusionList`           | Створює патерн RegExp для blockList Metro, щоб виключати файли контенту з бандлу.    |

```tsx
import { configMetroIntlayer } from "react-native-intlayer/metro";
```

Передайте `{ navigation: true }` другим аргументом, щоб локалізувати імпорти `expo-router` у вашому коді під час збирання бандла Metro: `configMetroIntlayer(defaultConfig, { navigation: true })`.
