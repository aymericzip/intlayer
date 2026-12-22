---
createdAt: 2024-08-11
updatedAt: 2026-12-21
priority: 5
title: "intlayer pull: завантаження словників із Studio"
description: "Завантажте в проєкт словники, відредаговані у візуальному редакторі або Intlayer Studio, щоб віддалені зміни потрапили в код."
keywords:
  - Витягування
  - Словники
  - CLI
  - Intlayer
  - Редактор
  - Studio
slugs:
  - doc
  - concept
  - cli
  - pull
author: aymericzip
---

# Отримання віддалених словників

```bash packageManager="npm"
npx intlayer pull
```

```bash packageManager="yarn"
yarn intlayer pull
```

```bash packageManager="pnpm"
pnpm intlayer pull
```

```bash packageManager="bun"
bun x intlayer pull
```

Якщо встановлено [редактор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md), ви також можете витягувати словники з редактора. Таким чином ви можете перезаписати вміст ваших словників відповідно до потреб вашого застосунку.

- [редактор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)

## Псевдоніми:

- `npx intlayer dictionaries pull`
- `npx intlayer dictionary pull`
- `npx intlayer dic pull`

## Аргументи:

**Опції словника:**

- **`-d, --dictionaries`**: Ідентифікатори словників, які потрібно витягнути. Якщо не вказано, будуть витягнуті всі словники.

  > Приклад: `npx intlayer dictionary pull -d my-dictionary-id my-other-dictionary-id`

- **`--dictionary`**: Ідентифікатори словників, які потрібно витягнути (аліас для --dictionaries).

  > Приклад: `npx intlayer dictionary pull --dictionary my-dictionary-id my-other-dictionary-id`

**Параметри конфігурації:**

- **`--base-dir`**: Вказати базову директорію проекту. Щоб отримати конфігурацію intlayer, команда шукатиме файл `intlayer.config.{ts,js,json,cjs,mjs}` у базовій директорії.

  > Приклад: `npx intlayer dictionary push --env-file .env.production.local`

- **`--no-cache`**: Вимкнути кеш.

  > Приклад: `npx intlayer build --no-cache`

- **`--ci`**: Виконує команду в кожному проєкті Intlayer монорепозиторію (або лише в поточному при запуску з директорії проєкту). Облікові дані для кожного проєкту можна підставити через `INTLAYER_PROJECT_CREDENTIALS`, JSON-об'єкт, що зіставляє шлях проєкту з `{ "clientId", "clientSecret" }`.

  > Приклад: `npx intlayer pull --ci`

**Параметри змінних середовища:**

- **`--env`**: Вказати середовище (наприклад, `development`, `production`).
- **`--env-file`**: Надати власний файл середовища для завантаження змінних.
- **`--base-dir`**: Вказати базову директорію для проекту. Щоб отримати конфігурацію intlayer, команда шукатиме файл `intlayer.config.{ts,js,json,cjs,mjs}` у базовій директорії.

  > Приклад: `npx intlayer dictionary push --env-file .env.production.local`

  > Приклад: `npx intlayer dictionary push --env production`

**Параметри виводу:**

- **`--new-dictionaries-path`** : Шлях до директорії, у якій будуть збережені нові словники. Якщо не вказано, нові словники будуть збережені в директорії `./intlayer-dictionaries` проекту. Якщо у вмісті вашого словника вказано поле `filePath`, словники не враховуватимуть цей аргумент і будуть збережені у вказаній директорії `filePath`.

**Параметри логування:**

- **`--verbose`**: Увімкнути детальне логування для налагодження. (за замовчуванням true у CLI)

## Приклад:

```bash packageManager="npm"
npx intlayer dictionary pull --new-dictionaries-path ./my-dictionaries-dir/
```

```bash packageManager="yarn"
yarn intlayer dictionary pull --new-dictionaries-path ./my-dictionaries-dir/
```

```bash packageManager="pnpm"
pnpm intlayer dictionary pull --new-dictionaries-path ./my-dictionaries-dir/
```

```bash packageManager="bun"
bun x intlayer dictionary pull --new-dictionaries-path ./my-dictionaries-dir/
```
