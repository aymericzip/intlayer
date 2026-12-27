---
createdAt: 2025-08-23
updatedAt: 2026-12-25
priority: 5
title: Документация функции getTranslation | intlayer
description: "Используйте getTranslation, чтобы выбрать содержимое нужной локали из карты переводов, с необязательной резервной локалью."
keywords:
  - getTranslation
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
  - getTranslation
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "Удалены устаревшие экспорты"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Инициализация истории"
author: aymericzip
---

# Документация: функция `getTranslation` в `intlayer`

## Описание

Функция `getTranslation` (аналог `t` во время выполнения) извлекает содержимое определённой локали из набора настраиваемого языкового контента. Если локаль не найдена, возвращается содержимое локали `fallback` или `undefined`, если она не передана.

Для получения дополнительной информации о том, как объявлять переводы, см. [документацию по переводам](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/translation.md).

- [документацию по переводам](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/translation.md)

## Параметры

- `languageContent: CustomizableLanguageContent<Content>`
  - **Описание**: Объект, содержащий переводы для различных локалей. Каждый ключ представляет локаль, а значение - соответствующее содержимое.
  - **Тип**: `CustomizableLanguageContent<Content>`
    - `Content` может быть любого типа, по умолчанию `string`.

- `locale: Locales`
  - **Описание**: Локаль, для которой необходимо получить содержимое.
  - **Тип**: `Locales`

- `fallback?: Locales`
  - **Описание**: Локаль, используемая, когда для `locale` нет содержимого.
  - **Тип**: `Locales`

## Возвращаемое значение

- **Тип**: `Content`
- **Описание**: Содержимое указанной локали, иначе локали `fallback`.

## Пример использования

### Базовое использование

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const content = getTranslation(
  {
    en: "Hello",
    fr: "Bonjour",
  },
  Locales.FRENCH
);

console.log(content); // Вывод: "Bonjour"
```

### Отсутствующая локаль:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const content = getTranslation(
  {
    en: "Hello",
    fr: "Bonjour",
  },
  Locales.SPANISH,
  Locales.ENGLISH
);

console.log(content); // Вывод: "Hello" (содержимое резервной локали)
```

### Использование пользовательских типов содержимого:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const customContent = getTranslation<Record<string, string>>(
  {
    en: { greeting: "Hello" },
    fr: { greeting: "Bonjour" },
  },
  Locales.FRENCH
);

console.log(customContent.greeting); // Вывод: "Bonjour"
```

## Крайние случаи

- **Локаль не найдена:**
  - Если `locale` (и его базовый язык, `fr` для `fr-CA`) отсутствует в `languageContent`, функция возвращает содержимое локали `fallback`.
- **Неполное содержимое языка:**
  - Частичные объекты глубоко объединяются с базовым языком и локалью `fallback`.
- **Контроль TypeScript:**
  - Если локали в `languageContent` не соответствуют конфигурации проекта, TypeScript потребует определения всех необходимых локалей, обеспечивая полноту и типобезопасность содержимого.
