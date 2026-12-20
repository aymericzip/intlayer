---
createdAt: 2024-08-11
updatedAt: 2026-12-01
priority: 5
title: Документация функции getLocaleName | intlayer
description: "Используйте getLocaleName, чтобы получить название локали на другом языке, например «French» или «Français», для переключателя языка."
keywords:
  - getLocaleName
  - перевод
  - Intlayer
  - intlayer
  - Интернационализация
  - Документация
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - intlayer
  - getLocaleName
history:
  - version: 9.10.0
    date: 2026-12-01
    changes: "Название всегда начинается с заглавной буквы, чтобы сервер и браузер отображали одинаковый текст"
  - version: 7.5.0
    date: 2025-12-18
    changes: "Добавление polyfills для React Native и старых сред"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Инициализация истории"
author: aymericzip
---

# Документация: функция `getLocaleName` в `intlayer`

## Описание

Функция `getLocaleName` возвращает локализованное название заданной локали (`targetLocale`) на языке отображения (`displayLocale`). Если `targetLocale` не указан, функция возвращает название `displayLocale` на его собственном языке.

## Параметры

- `displayLocale: Locales`
  - **Описание**: Локаль, на языке которой будет отображаться название целевой локали.
  - **Тип**: Enum или строка, представляющая допустимые локали.

- `targetLocale?: Locales`
  - **Описание**: Локаль, название которой нужно локализовать.
  - **Тип**: Необязательный параметр. Enum или строка, представляющая допустимые локали.

## Возвращаемое значение

- **Тип**: `string`
- **Описание**: Локализованное название `targetLocale` на языке `displayLocale`, или собственное название `displayLocale`, если `targetLocale` не указан. Если перевод не найден, возвращается `"Unknown locale"`.

## Пример использования

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, getLocaleName } from "intlayer";

getLocaleName(Locales.ENGLISH); // Вывод: "English"
getLocaleName(Locales.ENGLISH, Locales.FRENCH); // Вывод: "Anglais"
getLocaleName(Locales.ENGLISH, Locales.ESPANOL); // Вывод: "Inglés"
getLocaleName(Locales.ENGLISH, Locales.ENGLISH); // Вывод: "English"

getLocaleName(Locales.FRENCH); // Вывод: "Français"
getLocaleName(Locales.FRENCH, Locales.FRENCH); // Вывод: "Français"
getLocaleName(Locales.FRENCH, Locales.ESPANOL); // Вывод: "Francés"
getLocaleName(Locales.FRENCH, Locales.ENGLISH); // Вывод: "French"

getLocaleName(Locales.CHINESE); // Вывод: "中文"
getLocaleName(Locales.CHINESE, Locales.FRENCH); // Вывод: "Chinois"
getLocaleName(Locales.CHINESE, Locales.ESPANOL); // Вывод: "Chino"
getLocaleName(Locales.CHINESE, Locales.ENGLISH); // Вывод: "Chinese"

getLocaleName("unknown-locale"); // Вывод: "Unknown locale"
```

## Крайние случаи

- **Если `targetLocale` не указан:**
  - Функция по умолчанию возвращает собственное имя `displayLocale`.
- **Регистр:**
  - Название всегда начинается с заглавной буквы (`"Русский"`, `"Español"`) по правилам регистра той локали, на которой оно написано. JavaScript-движки здесь расходятся: V8 (Node.js, Chrome) возвращает `"русский"`, а JavaScriptCore (Bun, Safari) — `"Русский"`. Сервер и браузер на разных движках отобразили бы разный текст, что вызвало бы ошибку гидратации.
- **Отсутствие переводов:**
  - Если `localeNameTranslations` не содержит записи для `targetLocale` или конкретного `displayLocale`, функция возвращает `ownLocalesName` или `"Unknown locale"`.

## Polyfills для React Native и старых сред

Функция `getLocaleName` зависит от API `Intl.DisplayNames`, которая недоступна в React Native или старых средах JavaScript. Если вы используете `getLocaleName` в этих средах, вам нужно добавить polyfills.

Импортируйте polyfills в начале вашего приложения, желательно в файле точки входа (например, `index.js`, `App.tsx` или `main.tsx`):

```typescript
import "intl";
import "@formatjs/intl-locale/polyfill";
import "@formatjs/intl-displaynames/polyfill";
```

Для получения дополнительной информации см. [документацию по polyfills FormatJS](https://formatjs.io/docs/polyfills/intl-displaynames/).
