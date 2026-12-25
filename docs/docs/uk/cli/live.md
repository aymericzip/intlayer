---
createdAt: 2024-08-11
updatedAt: 2026-12-25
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

Live Content застосовує зміни контенту зі Studio до застосунку під час виконання, без перезбирання та повторного розгортання. Оновлення передаються на сервер Live Content, який оновлює словники, що їх читає застосунок. Див. [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

```json fileName="package.json"
"scripts": {
  "intlayer:live:start": "npx intlayer live --with 'next dev --turbopack'"
}
```

`intlayer live` працює перед застосунком (`npx intlayer live 3000:4143 --with 'next start'`) або на власному порту (`npx intlayer live --with 'next start'`). Див. [схеми обох конфігурацій](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/live-sync.md) та [як перевірити, що все працює](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/live-sync.md).

## Аргументи:

- **`[ports]`**: Публічний порт і порт застосунку, наприклад `3000:4143`. `intlayer live` обслуговує застосунок і live-маршрути на першому порту. Див. [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/live-sync.md).

- **`--with`**: Команда запуску застосунку. `intlayer live` зупиняється разом із ним, з тим самим кодом виходу.

  > Приклад: `npx intlayer live 3000:4143 --with 'next start'`

- **`--snapshot <path>`**: Файл, що зберігає контент Studio між запусками. Він віддається під час старту, поки Studio недоступна, та ігнорується, якщо старіший за збірку.

  > Приклад: `npx intlayer live 3000:4143 --snapshot /data/live.json --with 'next start'`

**Параметри конфігурації:**

- **`--base-dir`**: Вкажіть базову директорію проєкту. Щоб отримати конфігурацію intlayer, команда шукатиме файл `intlayer.config.{ts,js,json,cjs,mjs}` у базовій директорії.

- **`--no-cache`**: Вимкнути кеш.

  > Приклад: `npx intlayer live --no-cache`

- **`--ci`**: Виконує команду в кожному проєкті Intlayer монорепозиторію (або лише в поточному при запуску з директорії проєкту). Облікові дані для кожного проєкту можна підставити через `INTLAYER_PROJECT_CREDENTIALS`, JSON-об'єкт, що зіставляє шлях проєкту з `{ "clientId", "clientSecret" }`.

  > Приклад: `npx intlayer live --ci`

**Параметри логування:**

- **`--verbose`**: Увімкнути детальне логування для відлагодження. (за замовчуванням true у CLI)
