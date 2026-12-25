---
createdAt: 2025-08-23
updatedAt: 2026-12-25
priority: 5
title: "Документація: функція getHTMLTextDir | intlayer"
description: "Використовуйте getHTMLTextDir, щоб отримати напрямок тексту локалі (ltr, rtl чи auto) та задати атрибут dir у HTML."
keywords:
  - getHTMLTextDir
  - переклад
  - Intlayer
  - intlayer
  - інтернаціоналізація
  - документація
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - intlayer
  - getHTMLTextDir
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Ініціалізація історії"
author: aymericzip
---

# Документація: функція `getHTMLTextDir` в `intlayer`

## Опис

Функція `getHTMLTextDir` визначає напрямок тексту (`ltr`, `rtl` або `auto`) на основі заданої локалі. Вона призначена, щоб допомогти розробникам встановити атрибут `dir` в HTML для коректного відображення тексту.

## Параметри

- `locale?: Locales`
  - **Опис**: Рядок локалі (наприклад, `Locales.ENGLISH`, `Locales.ARABIC`), що використовується для визначення напрямку тексту.
  - **Тип**: `Locales` (необов'язковий)

## Повертає

- **Тип**: `Dir` (`'ltr' | 'rtl' | 'auto'`)
- **Опис**: Напрямок тексту, що відповідає локалі:
  - `'ltr'` для мов з напрямком зліва направо.
  - `'rtl'` для мов з напрямком справа наліво.
  - `'auto'` якщо локаль не розпізнана.

## Приклад використання

### Визначення напряму тексту

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getHTMLTextDir, Locales } from "intlayer";

getHTMLTextDir(Locales.ENGLISH); // Output: "ltr"
getHTMLTextDir(Locales.FRENCH); // Output: "ltr"
getHTMLTextDir(Locales.ARABIC); // Output: "rtl"
```

## Крайні випадки

- **Локаль не вказано:**
  - Функція повертає `'auto'`, коли `locale` має значення `undefined`.

- **Невідома локаль:**
  - Для невідомих локалей функція за замовчуванням повертає `'auto'`.

## Використання в компонентах:

Функцію `getHTMLTextDir` можна використовувати для динамічної установки атрибута `dir` в HTML-документі для коректного відображення тексту залежно від локалі.

```tsx codeFormat={["typescript", "esm", "commonjs"]}
import type { FC, PropsWithChildren } from "react";
import { getHTMLTextDir, type Locales } from "intlayer";

export const HTMLLayout: FC<PropsWithChildren<{ locale: Locales }>> = ({
  children,
  locale,
}) => (
  <html dir={getHTMLTextDir(locale)} lang={locale}>
    <body>{children}</body>
  </html>
);
```

У наведеному вище прикладі атрибут `dir` динамічно встановлюється на основі локалі.
