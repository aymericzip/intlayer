---
createdAt: 2025-02-07
updatedAt: 2026-12-25
priority: 5
title: Хук useDictionary - Документация React Intlayer
description: "Используйте useDictionary в React, чтобы обработать объявленный вами объект словаря с переводами, перечислениями и другим."
keywords:
  - useDictionary
  - React
  - хук
  - intlayer
  - локализация
  - i18n
  - словарь
  - перевод
slugs:
  - doc
  - packages
  - react-intlayer
  - useDictionary
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Инициализация истории"
author: aymericzip
---

# Документация хука useDictionary

Хук `useDictionary` обрабатывает объект, похожий на словарь (с ключом и содержимым), и работает с переводами, перечислениями и т. д. внутри него. В отличие от `useIntlayer`, рассчитанного на сгенерированные объявления словарей, `useDictionary` гибче и подходит для любого объекта со структурой словаря.

## Использование

```tsx
import { useDictionary } from "react-intlayer";
import { t } from "intlayer";

const MyComponent = () => {
  const content = useDictionary({
    key: "my-key",
    content: {
      myTranslation: t({
        en: "Hello",
        fr: "Bonjour",
      }),
    },
  });

  return (
    <div>
      <p>{content.myTranslation}</p>
    </div>
  );
};
```

## Описание

Хук выполняет следующие задачи:

1. **Определение локали**: Использует текущую локаль из контекста `IntlayerProvider`.
2. **Обработка переводов**: Разрешает содержимое по определённой локали, обрабатывая определения `t()`, `enu()` и т. д. в объекте.
3. **Гибкое содержимое**: Работает напрямую с переданным объектом, поэтому подходит для объектов вне заранее собранных словарей. Результат мемоизируется по `key` словаря и локали, поэтому изменение только `content` не вызывает пересчёт.
