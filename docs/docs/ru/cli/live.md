---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer live: синхронизация контента Studio в рантайме"
description: "Используйте Live Content в Intlayer, чтобы применять изменения из Studio к работающему приложению без пересборки и повторного деплоя."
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

# Команды Live Content

Live Content применяет изменения контента из Studio к приложению во время выполнения, без пересборки и повторного развертывания. Обновления передаются на сервер Live Content, который обновляет словари, читаемые приложением. См. [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)

```json fileName="package.json"
"scripts": {
  "intlayer:live:start": "npx intlayer live --with 'next dev --turbopack'"
}
```

`intlayer live` работает перед приложением (`npx intlayer live 3000:4143 --with 'next start'`) или на собственном порту (`npx intlayer live --with 'next start'`). См. [схемы обеих конфигураций](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/live-sync.md) и [как проверить, что всё работает](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/live-sync.md).

## Аргументы:

- **`[ports]`**: Публичный порт и порт приложения, например `3000:4143`. `intlayer live` обслуживает приложение и live-маршруты на первом порту. См. [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/live-sync.md).

- **`--with`**: Команда запуска приложения. `intlayer live` останавливается вместе с ним, с тем же кодом выхода.

  > Пример: `npx intlayer live 3000:4143 --with 'next start'`

- **`--snapshot <path>`**: Файл, хранящий контент Studio между запусками. Он отдается при старте, пока Studio недоступна, и игнорируется, если старше сборки.

  > Пример: `npx intlayer live 3000:4143 --snapshot /data/live.json --with 'next start'`

**Опции конфигурации:**

- **`--base-dir`**: Укажите базовый каталог для проекта. Для получения конфигурации intlayer команда будет искать файл `intlayer.config.{ts,js,json,cjs,mjs}` в базовом каталоге.

- **`--no-cache`**: Отключить кэш.

  > Пример: `npx intlayer live --no-cache`

- **`--ci`**: Выполняет команду в каждом проекте Intlayer монорепозитория (или только в текущем при запуске из директории проекта). Учетные данные для каждого проекта можно подставить через `INTLAYER_PROJECT_CREDENTIALS`, JSON-объект, сопоставляющий путь проекта с `{ "clientId", "clientSecret" }`.

  > Пример: `npx intlayer live --ci`

**Опции логирования:**

- **`--verbose`**: Включить подробное логирование для отладки. (по умолчанию включено при использовании CLI)
