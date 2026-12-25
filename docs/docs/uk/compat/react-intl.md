---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "Міграція з React Intl на Intlayer"
description: "Дізнайтеся, як перенести вашу React-додаток з react-intl на Intlayer, використовуючи адаптер сумісності."
keywords:
  - react-intl
  - formatjs
  - intlayer
  - migration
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
    changes: "Init history"
author: aymericzip
---

# Перехід від React Intl до Intlayer

Compat-адаптер підтримує ICU MessageFormat та всі компоненти `Formatted*` з `react-intl` (FormatJS), тож ваш React-застосунок можна перевести на Intlayer.

## Що робити

Почніть із запуску команди ініціалізації у вашому проекті:

```bash
npx intlayer init --interactive
```

З Vite додайте `reactIntlVitePlugin()`: під час збірки він перенаправляє `react-intl` на `@intlayer/react-intl`. З іншим збирачем, наприклад із Next.js, перейменуйте імпорти самостійно та додайте плагін Intlayer для вашого збирача (`withIntlayer` з `next-intlayer/server`).

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import reactIntlVitePlugin from "@intlayer/react-intl/plugin";

export default defineConfig({
  plugins: [react(), reactIntlVitePlugin()],
});
```

## Що він робить під капотом

Ви зберігаєте свій `IntlProvider`, але без пропа `messages`: збірка витягує ключі, а повідомлення надходять зі словників Intlayer під час виконання. Імпорти, залишені як `react-intl`, зберігають його типи: імпортуйте з `@intlayer/react-intl`, щоб типізувати id повідомлень.

- **ICU MessageFormat:** Intlayer використовує resolver `resolveMessage(..., 'icu')` який повністю підтримує ICU множину, вибір, форматування дати/числа та теги багатого тексту нативно.
- **Методи та JSX callers:** `intl.formatMessage({ id: 'a.b' })` та `<FormattedMessage id="a.b">` ідентифікуються плагінами компілятора Intlayer (`@intlayer/babel` / `@intlayer/swc`), конвертуючи плоскі ключі з крапками так, щоб перший сегмент коректно розв'язувався на ключ словника Intlayer.
- **Форматери:** `<FormattedNumber>`, `<FormattedDate>` тощо мостять до нативних `core/formatters` використовуючи `Intl`.

> Щоб зрозуміти, звідки взялися ці бібліотеки, прочитайте історію i18n у JavaScript.

- [Історія i18n у JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/history_of_i18n.md)

Покрокове налаштування описано в [посібнику з міграції з react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_react-intl_to_intlayer.md).
