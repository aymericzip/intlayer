---
createdAt: 2024-08-11
updatedAt: 2026-12-20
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

Live Content позволяет вашему приложению отражать изменения контента Studio во время выполнения. Пересборка или повторное развертывание не требуются. При включении обновления передаются на сервер Live Content, который обновляет словари, используемые вашим приложением. Подробнее смотрите в разделе [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)

```json fileName="package.json"
"scripts": {
  "intlayer:live:start": "npx intlayer live start --with 'next dev --turbopack'"
}
```

## Аргументы:

**Опции конфигурации:**

- **`--base-dir`**: Укажите базовый каталог для проекта. Для получения конфигурации intlayer команда будет искать файл `intlayer.config.{ts,js,json,cjs,mjs}` в базовом каталоге.

- **`--no-cache`**: Отключить кэш.

  > Пример: `npx intlayer dictionary push --env-file .env.production.local`

- **`--ci`**: Выполняет команду в каждом проекте Intlayer монорепозитория (или только в текущем при запуске из директории проекта). Учетные данные для каждого проекта можно подставить через `INTLAYER_PROJECT_CREDENTIALS`, JSON-объект, сопоставляющий путь проекта с `{ "clientId", "clientSecret" }`.

  > Пример: `npx intlayer live --ci`

**Опции логирования:**

- **`--verbose`**: Включить подробное логирование для отладки. (по умолчанию включено при использовании CLI)
