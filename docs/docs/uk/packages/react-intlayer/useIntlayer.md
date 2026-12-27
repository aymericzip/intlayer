---
createdAt: 2025-08-23
updatedAt: 2026-12-25
priority: 5
title: Документація хуку useIntlayer | react-intlayer
description: "Використовуйте useIntlayer у React, щоб читати локалізований контент словника за ключем із типами з файлів оголошення контенту."
keywords:
  - useIntlayer
  - dictionary
  - key
  - Intlayer
  - Internationalization
  - Documentation
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - react-intlayer
  - useIntlayer
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Init history"
author: aymericzip
---

# Документація хука useIntlayer

Хук `useIntlayer` отримує локалізований вміст словника за його ключем. Він базується на `useDictionary`, але автоматично підставляє оптимізовану версію словника зі згенерованих оголошень.

## Використання

```tsx
import { useIntlayer } from "react-intlayer";

const MyComponent = () => {
  const content = useIntlayer("my-dictionary-key");

  return (
    <div>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </div>
  );
};
```

## Опис

Хук виконує такі завдання:

1. **Визначення локалі**: Використовує поточну локаль із контексту `IntlayerProvider`.
2. **Підстановка словника**: Автоматично підставляє вміст словника для вказаного ключа, використовуючи оптимізовані оголошення, згенеровані компілятором Intlayer.
3. **Обробка перекладів**: Розв’язує вміст за визначеною локаллю, обробляючи визначення `t()`, `enu()` тощо в словнику.
