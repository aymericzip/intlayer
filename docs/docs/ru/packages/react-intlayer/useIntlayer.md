---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: Документация по хуку useIntlayer | react-intlayer
description: "Используйте useIntlayer в React, чтобы читать локализованный контент словаря по ключу с типами из файлов объявления контента."
keywords:
  - useIntlayer
  - словарь
  - ключ
  - Intlayer
  - Интернационализация
  - Документация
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
    changes: "Инициализация истории"
author: aymericzip
---

# Документация хука useIntlayer

Хук `useIntlayer` получает локализованное содержимое словаря по его ключу. Он основан на `useDictionary`, но автоматически подставляет оптимизированную версию словаря из сгенерированных объявлений.

## Использование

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

## Описание

Хук выполняет следующие задачи:

1. **Определение локали**: Использует текущую локаль из контекста `IntlayerProvider`.
2. **Подстановка словаря**: Автоматически подставляет содержимое словаря для указанного ключа, используя оптимизированные объявления, сгенерированные компилятором Intlayer.
3. **Обработка переводов**: Разрешает содержимое по определённой локали, обрабатывая определения `t()`, `enu()` и т. д. в словаре.
