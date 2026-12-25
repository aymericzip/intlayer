---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "Миграция с React Intl на Intlayer"
description: "Узнайте, как перенести ваше приложение React с react-intl на Intlayer, используя адаптер совместимости."
keywords:
  - react-intl
  - formatjs
  - intlayer
  - миграция
  - compat
slugs:
  - doc
  - compatibility
  - react-intl
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Инициализация истории"
author: aymericzip
---

# Миграция с React Intl на Intlayer

Compat-адаптер поддерживает ICU MessageFormat и все компоненты `Formatted*` из `react-intl` (FormatJS), поэтому React-приложение можно перевести на Intlayer.

## Что делать

Начните с запуска команды инициализации в вашем проекте:

```bash
npx intlayer init --interactive
```

С Vite добавьте `reactIntlVitePlugin()`: при сборке он перенаправляет `react-intl` на `@intlayer/react-intl`. С другим сборщиком, например с Next.js, переименуйте импорты самостоятельно и добавьте плагин Intlayer для вашего сборщика (`withIntlayer` из `next-intlayer/server`).

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import reactIntlVitePlugin from "@intlayer/react-intl/plugin";

export default defineConfig({
  plugins: [react(), reactIntlVitePlugin()],
});
```

## Что происходит под капотом

Вы сохраняете свой `IntlProvider`, но без пропа `messages`: сборка извлекает ключи, а сообщения берутся из словарей Intlayer во время выполнения. Импорты, оставленные как `react-intl`, сохраняют его типы: импортируйте из `@intlayer/react-intl`, чтобы типизировать id сообщений.

- **ICU MessageFormat:** Intlayer использует resolver `resolveMessage(..., 'icu')`, который полностью поддерживает множественное число ICU, выбор, форматирование дат/чисел и теги rich text изначально.
- **Вызовы методов и JSX:** `intl.formatMessage({ id: 'a.b' })` и `<FormattedMessage id="a.b">` идентифицируются плагинами компилятора Intlayer (`@intlayer/babel` / `@intlayer/swc`), преобразуя плоские точечные ключи, чтобы первый сегмент правильно разрешал на ключ словаря Intlayer.
- **Форматеры:** `<FormattedNumber>`, `<FormattedDate>` и т. д. переходят в встроенные `core/formatters`, используя `Intl`.

> Чтобы понять, откуда взялись эти библиотеки, прочитайте историю i18n в JavaScript.

- [История i18n в JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/history_of_i18n.md)

Пошаговая настройка описана в [руководстве по миграции с react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_react-intl_to_intlayer.md).
