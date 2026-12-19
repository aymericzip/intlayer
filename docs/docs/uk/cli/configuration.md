---
createdAt: 2024-08-11
updatedAt: 2026-12-19
priority: 5
title: "intlayer configuration: отримання та надсилання конфігурації"
description: "Виведіть підсумкову конфігурацію через CLI Intlayer і надішліть її в Intlayer CMS, щоб панель і проєкт залишалися синхронізованими."
keywords:
  - Конфігурація
  - Налаштування
  - CLI
  - Intlayer
  - CMS
slugs:
  - doc
  - concept
  - cli
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Додано команду `configuration migrate`"
author: aymericzip
---

# Керування конфігурацією

## Отримати конфігурацію

Команда `configuration get` отримує поточну конфігурацію для Intlayer, зокрема налаштування локалі. Це корисно для перевірки вашої установки.

```bash packageManager="npm"
npx intlayer configuration get
```

```bash packageManager="yarn"
yarn intlayer configuration get
```

```bash packageManager="pnpm"
pnpm intlayer configuration get
```

```bash packageManager="bun"
bun x intlayer configuration get
```

## Аліаси:

- `npx intlayer config get`
- `npx intlayer conf get`

## Аргументи:

- **`--env`**: Вкажіть середовище (наприклад, `development`, `production`).
- **`--env-file`**: Надайте власний файл середовища для завантаження змінних.
- **`--base-dir`**: Вказати базовий каталог проекту.
- **`--verbose`**: Увімкнути детальне логування для відлагодження. (за замовчуванням true при використанні CLI)
- **`--no-cache`**: Вимкнути кеш.
- **`--ci`**: Виконує команду в кожному проєкті Intlayer монорепозиторію (або лише в поточному при запуску з директорії проєкту). Облікові дані для кожного проєкту можна підставити через `INTLAYER_PROJECT_CREDENTIALS`, JSON-об'єкт, що зіставляє шлях проєкту з `{ "clientId", "clientSecret" }`.

## Надіслати конфігурацію

Команда `configuration push` завантажує вашу конфігурацію в Intlayer CMS та редактор. Цей крок необхідний для увімкнення використання віддалених словників в Intlayer Visual Editor.

```bash packageManager="npm"
npx intlayer configuration push
```

```bash packageManager="yarn"
yarn intlayer configuration push
```

```bash packageManager="pnpm"
pnpm intlayer configuration push
```

```bash packageManager="bun"
bun x intlayer configuration push
```

## Аліаси:

- `npx intlayer config push`
- `npx intlayer conf push`

## Аргументи:

- **`--env`**: Вказати середовище (наприклад, `development`, `production`).
- **`--env-file`**: Надати власний файл середовища для завантаження змінних.
- **`--base-dir`**: Вказати базовий каталог проекту.
- **`--verbose`**: Увімкнути детальне логування для налагодження. (за замовчуванням true при використанні CLI)
- **`--no-cache`**: Вимкнути кеш.
- **`--ci`**: Виконує команду в кожному проєкті Intlayer монорепозиторію (або лише в поточному при запуску з директорії проєкту). Облікові дані для кожного проєкту можна підставити через `INTLAYER_PROJECT_CREDENTIALS`, JSON-об'єкт, що зіставляє шлях проєкту з `{ "clientId", "clientSecret" }`.

Після пушу конфігурації ваш проєкт повністю інтегрується з Intlayer CMS, що дозволяє безшовне керування словниками між командами.

## Міграція конфігурації

Команда `configuration migrate` переносить ключі v9 у файлі конфігурації на їхнє місце у v10: `editor` до `auth`, `cms` і `liveSync`. Вона змінює файл на місці та зберігає кожне значення в записаному вигляді, включно з посиланнями на `process.env`. `npx intlayer upgrade` запускає її за вас.

```bash packageManager="npm"
npx intlayer configuration migrate
```

```bash packageManager="yarn"
yarn intlayer configuration migrate
```

```bash packageManager="pnpm"
pnpm intlayer configuration migrate
```

```bash packageManager="bun"
bun x intlayer configuration migrate
```

## Аліаси:

- `npx intlayer config migrate`
- `npx intlayer conf migrate`

## Аргументи:

- **`--file`**: Файл конфігурації для міграції відносно базової директорії, наприклад preset (за замовчуванням: `intlayer.config.*`).
- **`--dry-run`**: Показує ключі для перенесення, не записуючи файл.
- **`--base-dir`**: Вказати базовий каталог проекту.
