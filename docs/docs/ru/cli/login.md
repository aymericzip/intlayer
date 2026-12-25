---
createdAt: 2025-12-16
updatedAt: 2026-12-25
priority: 5
title: "intlayer login: вход в Studio"
description: Узнайте, как использовать команду login в Intlayer CLI для аутентификации в Intlayer Studio и получения учетных данных доступа.
keywords:
  - CLI
  - Login
  - Authentication
  - Studio
  - Intlayer
  - Credentials
slugs:
  - doc
  - concept
  - cli
  - login
author: aymericzip
---

# Команда входа Intlayer CLI

## Описание

Команда `login` аутентифицирует CLI в Intlayer Studio. Она открывает браузер по умолчанию, где вы создаёте сессионный токен на 2 часа или выбираете ключ доступа (Client ID и Client Secret).

## Использование

```bash packageManager="npm"
npx intlayer login [options]
```

```bash packageManager="yarn"
yarn intlayer login [options]
```

```bash packageManager="pnpm"
pnpm intlayer login [options]
```

```bash packageManager="bun"
bun x intlayer login [options]
```

или

```bash
intlayer login [options]
```

## Параметры

### `--studio-url <url>`

Укажите URL Intlayer Studio, к которой нужно подключиться для аутентификации.

- **Тип**: `string`
- **По умолчанию**: Значение, настроенное в `studio.url` или `https://studio.intlayer.org`
- **Пример**:

```bash packageManager="npm"
npx intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="yarn"
yarn intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="pnpm"
pnpm intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="bun"
bun x intlayer login --studio-url https://studio.intlayer.org
```

### Параметры конфигурации

Вы также можете использовать общие параметры конфигурации:

- `--env-file <path>`: Путь к файлу окружения
- `-e, --env <env>`: Среда выполнения
- `--base-dir <dir>`: Базовая директория проекта
- `--verbose`: Включить подробный вывод (по умолчанию: true)
- `--prefix <prefix>`: Префикс для логов

## Как это работает

1. **Запуск локального сервера**: команда запускает локальный HTTP-сервер на случайном порту для получения учетных данных от Studio
2. **Открытие браузера**: команда автоматически открывает ваш браузер по умолчанию на URL входа в Studio
3. **Аутентификация**: Войдите в учетную запись Intlayer, выберите организацию и проект, затем сессионный токен на 2 часа или ключ доступа
4. **Получение учетных данных**: Локальный сервер получает ваш выбор от Studio. Сессионный токен сохраняется в `.intlayer/tmp/cli-session.json` до истечения срока действия
5. **Инструкции**: При выборе ключа доступа терминал и страница в браузере показывают, что добавить в проект

## Вывод

Для сессионного токена команда выводит дату окончания его действия. Для ключа доступа она выводит:

1. **Полученные учетные данные** (Client ID и Client Secret)
2. **Инструкции для файла `.env`**:

```bash
INTLAYER_CLIENT_ID=your_client_id
INTLAYER_CLIENT_SECRET=your_client_secret
```

3. **Инструкции для конфигурационного файла Intlayer**:

```typescript
{
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  editor: {
    enabled: true,
  },
  studio: {
    url: 'https://studio.intlayer.org',
  },
}
```

## Безопасность ключа доступа

**Ключ доступа** это пара `clientId` / `clientSecret`, которую используют для аутентификации все аутентифицированные команды (`push`, `pull`, `fill`, `configuration push`, `live`, …). Вы создаёте или выбираете его во время `intlayer login`.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
};

export default config;
```

> **`clientSecret` это учетные данные на стороне сервера.** Он предоставляет полный доступ к API в области проекта, чтение и запись ваших словарей, вашего проекта и вашей организации. Сохраняйте его в `.env` (игнорируется git) или в хранилище секретов CI, и никогда не встраивайте его непосредственно в файл конфигурации.

Intlayer это обеспечивает, а не только документирует:

- `clientSecret` **удаляется из конфигурации, которую встраивает ваш bundler**, поэтому он не может попасть в bundle браузера, независимо от того, какую интеграцию framework вы используете. Он читается только на стороне сервера, во время выполнения, из окружения.
- `clientId` отличается: это **открытый** ключ проекта, безопасный для распространения и используемый [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/analytics.md#configuration) для получения краткосрочного токена только для приема.

Достаточно закомментировать `clientId`, чтобы отключить все аутентифицированное поведение (получение удаленных словарей, доступ к Studio, аналитику) даже если переменные окружения все еще определены.

Для CI pipelines предпочитайте флаг `--ci`, который внедряет учетные данные на время одного запуска вместо их сохранения.

## Ручная настройка

Если браузер не откроется автоматически, вы можете вручную перейти по URL, отображаемому в терминале.

## Примеры

### Вход с указанием пользовательского URL Studio

```bash packageManager="npm"
npx intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="yarn"
yarn intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="pnpm"
pnpm intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="bun"
bun x intlayer login --studio-url https://custom-cms.example.com
```

### Вход с указанием файла окружения

```bash packageManager="npm"
npx intlayer login --env-file .env.production
```

```bash packageManager="yarn"
yarn intlayer login --env-file .env.production
```

```bash packageManager="pnpm"
pnpm intlayer login --env-file .env.production
```

```bash packageManager="bun"
bun x intlayer login --env-file .env.production
```

### Вход в verbose-режиме

```bash packageManager="npm"
npx intlayer login --verbose
```

```bash packageManager="yarn"
yarn intlayer login --verbose
```

```bash packageManager="pnpm"
pnpm intlayer login --verbose
```

```bash packageManager="bun"
bun x intlayer login --verbose
```

## Устранение неполадок

### Браузер не открылся

Если браузер не откроется автоматически, скопируйте URL, показанный в терминале, и откройте его вручную в браузере.

### Проблемы с подключением

Если возникают проблемы с подключением, проверьте:

1. Что URL Studio указан корректно
2. Что ваше интернет-соединение работает корректно
3. Что брандмауэры не блокируют соединение

### Учетные данные не получены

Если учетные данные не получены:

1. Убедитесь, что вы завершили процесс аутентификации в браузере
2. Проверьте, что локальный порт не заблокирован
3. Повторите команду

## Следующие шаги

После завершения входа:

1. Добавьте учетные данные в файл `.env`
2. Настройте файл `intlayer.config.*`, указав учетные данные
3. Используйте команды CLI для управления словарями:
   - [`npx intlayer push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/push.md)
   - [`npx intlayer pull`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/pull.md)
   - [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/fill.md)

## См. также

- [Документация CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md)
- [Конфигурация Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)
