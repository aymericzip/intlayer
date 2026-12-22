---
createdAt: 2024-08-11
updatedAt: 2026-12-20
priority: 5
title: "intlayer live: синхронізація контенту Studio у рантаймі"
description: "Використовуйте Live Content в Intlayer, щоб застосовувати зміни з Studio до запущеного застосунку без перезбирання та повторного деплою."
keywords:
  - Live Content
  - Studio
  - Runtime
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - live
author: aymericzip
---

# Команди Live Content

Live Content дозволяє вашому застосунку відображати зміни контенту Studio під час виконання. Перебудова або повторне розгортання не потрібні. Коли увімкнено, оновлення передаються на сервер Live Content, який оновлює словники, які читає ваш застосунок. Детальніше див. [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

```json fileName="package.json"
"scripts": {
  "intlayer:live:start": "npx intlayer live start --with 'next dev --turbopack'"
}
```

## Аргументи:

**Параметри конфігурації:**

- **`--base-dir`**: Вкажіть базову директорію проєкту. Щоб отримати конфігурацію intlayer, команда шукатиме файл `intlayer.config.{ts,js,json,cjs,mjs}` у базовій директорії.

- **`--no-cache`**: Вимкнути кеш.

  > Приклад: `npx intlayer dictionary push --env-file .env.production.local`

- **`--ci`**: Виконує команду в кожному проєкті Intlayer монорепозиторію (або лише в поточному при запуску з директорії проєкту). Облікові дані для кожного проєкту можна підставити через `INTLAYER_PROJECT_CREDENTIALS`, JSON-об'єкт, що зіставляє шлях проєкту з `{ "clientId", "clientSecret" }`.

  > Приклад: `npx intlayer live --ci`

**Параметри логування:**

- **`--verbose`**: Увімкнути детальне логування для відлагодження. (за замовчуванням true у CLI)
