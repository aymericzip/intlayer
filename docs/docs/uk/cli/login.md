---
createdAt: 2025-12-16
updatedAt: 2026-12-25
priority: 5
title: "intlayer login: вхід до Studio"
description: Дізнайтеся, як використовувати команду login Intlayer CLI для автентифікації в Intlayer Studio та отримання облікових даних доступу.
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

# Команда Intlayer CLI, login

## Опис

Команда `login` автентифікує CLI в Intlayer Studio. Вона відкриває браузер за замовчуванням, де ви створюєте сесійний токен на 2 години або обираєте ключ доступу (Client ID та Client Secret).

## Використання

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

або

```bash
intlayer login [options]
```

## Параметри

### `--studio-url <url>`

Вкажіть URL Intlayer Studio, до якого потрібно підключитися для аутентифікації.

- **Тип**: `string`
- **За замовчуванням**: Значення, вказане в `studio.url` або `https://studio.intlayer.org`
- **Приклад**:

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

### Параметри конфігурації

Ви також можете використовувати загальні параметри конфігурації:

- `--env-file <path>`: Шлях до файлу середовища
- `-e, --env <env>`: Середовище виконання
- `--base-dir <dir>`: Базовий каталог проекту
- `--verbose`: Увімкнути детальний вивід (за замовчуванням: true)
- `--prefix <prefix>`: Префікс для логів

## Як це працює

1. **Запуск локального сервера**: Команда запускає локальний HTTP‑сервер на випадковому порті, щоб отримати облікові дані від Studio
2. **Відкриття браузера**: команда автоматично відкриває ваш браузер за замовчуванням на URL для входу в Studio
3. **Аутентифікація**: Увійдіть в обліковий запис Intlayer, оберіть організацію та проєкт, а потім сесійний токен на 2 години або ключ доступу
4. **Отримання облікових даних**: Локальний сервер отримує ваш вибір від Studio. Сесійний токен зберігається в `.intlayer/tmp/cli-session.json` до завершення терміну дії
5. **Інструкції**: Якщо обрано ключ доступу, термінал і сторінка в браузері показують, що додати до проєкту

## Вивід

Для сесійного токена команда виводить дату завершення його дії. Для ключа доступу вона відображає:

1. **Отримані облікові дані** (Client ID та Client Secret)
2. **Інструкції для файлу `.env`**:

```bash
INTLAYER_CLIENT_ID=your_client_id
INTLAYER_CLIENT_SECRET=your_client_secret
```

3. **Інструкції для файлу конфігурації Intlayer**:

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

## Збереження ключа доступу в безпеці

**Ключ доступу** це пара `clientId` / `clientSecret`, яку всі команди з авторизацією (`push`, `pull`, `fill`, `configuration push`, `live`, …) використовують для автентифікації. Ви створюєте або обираєте його під час `intlayer login`.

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

> **`clientSecret` це серверна облікові дані.** Вони надають повний доступ до API в межах проекту, читання та запис ваших словників, вашого проекту та вашої організації. Зберігайте це в `.env` (git-ignored) або у вашому сховищі секретів CI, і ніколи не вставляйте це в файл конфігурації.

Intlayer забезпечує це, а не просто документує:

- `clientSecret` **видаляється з конфігурації, яку inline ваш bundler**, тому він не може потрапити в bundle браузера, незалежно від того, яку інтеграцію фреймворку ви використовуєте. Він читається лише на сервері під час виконання з навколишнього середовища.
- `clientId` інший: це **публічний** ключ проекту, безпечний для розповсюдження, і використовується [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/analytics.md#configuration) для отримання короткочасного токена лише для прийому.

Закоментування `clientId` достатньо, щоб вимкнути кожну поведінку з авторизацією (отримання віддалених словників, доступ до Studio, аналітику) навіть якщо змінні середовища все ще визначені.

Для конвеєрів CI надавайте перевагу прапорцю `--ci`, який вводить облікові дані на час виконання однієї операції, замість того щоб зберігати їх.

## Ручна конфігурація

Якщо браузер не відкрився автоматично, ви можете вручну перейти за URL, вказаним у терміналі.

## Приклади

### Вхід із власною URL-адресою Studio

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

### Вхід із конкретним файлом середовища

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

### Вхід у verbose-режимі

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

## Усунення несправностей

### Браузер не відкривається

Якщо браузер не відкривається автоматично, скопіюйте URL, показаний у терміналі, і відкрийте його вручну у браузері.

### Проблеми з підключенням

Якщо виникають проблеми з підключенням, перевірте:

1. Що URL Studio вказано правильно
2. Що ваше інтернет-з'єднання працює належним чином
3. Що жодні фаєрволи не блокують з'єднання

### Облікові дані не отримано

Якщо облікові дані не надійшли:

1. Переконайтеся, що ви завершили процес аутентифікації в браузері
2. Перевірте, що локальний порт не заблокований
3. Спробуйте виконати команду ще раз

## Наступні кроки

Після завершення входу:

1. Додайте облікові дані до вашого файлу `.env`
2. Сконфігуруйте ваш файл `intlayer.config.*` з цими обліковими даними
3. Використовуйте CLI-команди для керування вашими словниками:
   - [`npx intlayer push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/push.md)
   - [`npx intlayer pull`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/pull.md)
   - [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/fill.md)

## Див. також

- [Документація CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md)
- [Конфігурація Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)
