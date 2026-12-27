---
createdAt: 2025-08-23
updatedAt: 2026-12-25
priority: 5
title: Документація функції getTranslation | intlayer
description: "Використовуйте getTranslation, щоб вибрати вміст потрібної локалі з мапи перекладів, із необов'язковою резервною локаллю."
keywords:
  - getTranslation
  - translation
  - Intlayer
  - intlayer
  - Internationalization
  - Documentation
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
    changes: "Видалено застарілі експорти"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Ініціалізація історії"
author: aymericzip
---

# Документація: функція `getTranslation` в `intlayer`

## Опис

Функція `getTranslation` (відповідник `t` під час виконання) отримує вміст певної локалі з набору налаштовуваного мовного вмісту. Якщо локаль не знайдено, повертається вміст локалі `fallback` або `undefined`, якщо її не передано.

Для більш детальної інформації про те, як оголошувати переклади, див. [документацію Translation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/translation.md).

- [документацію Translation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/translation.md)

## Параметри

- `languageContent: CustomizableLanguageContent<Content>`
  - **Опис**: Об'єкт, що містить переклади для різних локалей. Кожний ключ відповідає локалі, а його значення, відповідний вміст.
  - **Тип**: `CustomizableLanguageContent<Content>`
    - `Content` може бути будь-якого типу, за замовчуванням, `string`.

- `locale: Locales`
  - **Опис**: Локаль, для якої потрібно отримати вміст.
  - **Тип**: `Locales`

- `fallback?: Locales`
  - **Опис**: Локаль, яка використовується, коли для `locale` немає вмісту.
  - **Тип**: `Locales`

## Повертає

- **Тип**: `Content`
- **Опис**: Вміст вказаної локалі, інакше локалі `fallback`.

## Приклад використання

### Базове використання

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const content = getTranslation(
  {
    en: "Hello",
    fr: "Bonjour",
  },
  Locales.FRENCH
);

console.log(content); // Виведе: "Bonjour"
```

### Відсутня локаль:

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

console.log(content); // Вивід: "Hello" (вміст резервної локалі)
```

### Використання власних типів контенту:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const customContent = getTranslation<Record<string, string>>(
  {
    en: { greeting: "Hello" },
    fr: { greeting: "Bonjour" },
  },
  Locales.FRENCH
);

console.log(customContent.greeting); // Вивід: "Bonjour"
```

## Особливі випадки

- **Локаль не знайдена:**
  - Коли `locale` (і його базової мови, `fr` для `fr-CA`) немає в `languageContent`, функція повертає вміст локалі `fallback`.
- **Неповний вміст мови:**
  - Часткові об'єкти глибоко об'єднуються з базовою мовою та локаллю `fallback`.
- **Забезпечення TypeScript:**
  - Якщо локалі в `languageContent` не відповідають конфігурації проєкту, TypeScript вимагатиме визначення всіх необхідних локалей, гарантуючи, що вміст повний і безпечний з точки зору типів.
