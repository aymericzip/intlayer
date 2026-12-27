---
createdAt: 2025-08-23
updatedAt: 2026-12-25
priority: 5
title: Документація функції getEnumeration | intlayer
description: "Використовуйте getEnumeration (аліас enu), щоб вибрати контент, що відповідає кількості, з об'єкта перелічення за його умовами."
keywords:
  - getEnumeration
  - переклад
  - Intlayer
  - intlayer
  - Інтернаціоналізація
  - Документація
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - intlayer
  - getEnumeration
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Ініціалізація історії"
author: aymericzip
---

# Документація: функція `getEnumeration` в `intlayer`

## Опис

Функція `getEnumeration` повертає контент, що відповідає певній кількості, на основі заздалегідь визначених умов в об'єкті перечислення. Умови задаються як ключі, а їхній пріоритет визначається порядком їх розташування в об'єкті.

Для більш детальної інформації про те, як оголошувати перелічення, див. [документацію Enumeration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/enumeration.md).

- [документацію Enumeration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/enumeration.md)

## Параметри

- `enumerationContent: QuantityContent<Content>`
  - **Опис**: Об'єкт, де ключі представляють умови (наприклад `<=`, `<`, `>=`, `=`), а значення, відповідний вміст. Порядок ключів визначає пріоритет їхнього зіставлення.
  - **Тип**: `QuantityContent<Content>`
    - `Content` може бути будь-якого типу.

- `quantity: number`
  - **Опис**: Числове значення, яке використовується для співставлення з умовами в `enumerationContent`.
  - **Тип**: `number`

## Повертає

- **Тип**: `Content`
- **Опис**: Вміст, що відповідає першій умові, яка збіглася в `enumerationContent`. Якщо збігів не знайдено, поведінка залежить від реалізації (наприклад, помилка або запасний вміст).

## Приклад використання

### Базове використання

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getEnumeration } from "intlayer";

const content = getEnumeration(
  {
    "<=-2.3": "У вас менше ніж -2.3",
    "<1": "У вас менше ніж один",
    "2": "У вас два",
    ">=3": "У вас три або більше",
  },
  2
);

console.log(content); // Вивід: "У вас два"
```

### Пріоритет умов

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getEnumeration } from "intlayer";

const content = getEnumeration(
  {
    "<4": "You have less than four",
    "=2": "You have two",
  },
  2
);

console.log(content); // Вивід: "You have less than four"
```

## Граничні випадки

- **Відсутність відповідної умови:**
  - Якщо жодна умова не підходить, функція повертає вміст ключа `fallback` або `undefined`, якщо його немає.

- **Неоднозначні умови:**
  - Якщо умови перекриваються, пріоритет має перша знайдена умова (в порядку визначення в об'єкті). Цілочислові ключі на кшталт `"2"` перевіряються першими (порядок ключів у JavaScript): напишіть `"=2"`, щоб зберегти свій порядок.

- **Невірні ключі:**
  - Функція припускає, що всі ключі в `enumerationContent` є дійсними та розбираються як умови. Невірні або неправильно відформатовані ключі можуть призвести до непередбаченої поведінки.

- **Забезпечення TypeScript:**
  - Функція гарантує, що тип `Content` узгоджений для всіх ключів, що дозволяє забезпечити типобезпеку при отриманні вмісту.

## Примітки

- Утиліта `findMatchingCondition` використовується для визначення відповідної умови на основі заданої кількості.
