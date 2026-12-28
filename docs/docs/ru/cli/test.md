---
createdAt: 2024-08-11
updatedAt: 2026-12-27
priority: 5
title: Тестирование отсутствующих переводов
description: Узнайте, как тестировать и выявлять отсутствующие переводы в ваших словарях.
keywords:
  - Тест
  - Отсутствующие переводы
  - CLI
  - Intlayer
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - cli
  - test
author: aymericzip
---

# Тестирование отсутствующих переводов

```bash packageManager="npm"
npx intlayer content test
```

```bash packageManager="yarn"
yarn intlayer content test
```

```bash packageManager="pnpm"
pnpm intlayer content test
```

```bash packageManager="bun"
bun x intlayer content test
```

<iframe title="Ваши JSON-файлы i18n, проверенные и заполненные ИИ" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Псевдонимы:

- `npx intlayer test`

Выводит недостающие переводы для каждой настроенной локали по ключам словарей. Завершается с кодом 1, если отсутствует обязательная локаль.

## Пример вывода:

```bash
pnpm intlayer content test
Missing translations:
 - home-page                      - tr         - src/components/HomePage/homePage.content.ts
 - server-component               - es, tr     - src/components/ServerComponent/serverComponent.content.ts
 - client-component               - pl, tr     - src/components/ClientComponent/clientComponent.content.ts
Локали: en, ru, ja, fr, ko, zh, es, de, ar, it, en-GB, pt, hi, tr, pl
Обязательные локали: en
Отсутствующие локали: pl, tr, es
Отсутствующие обязательные локали: -
Всего отсутствующих локалей: 3
Всего отсутствующих обязательных локалей: 0
```

## Аргументы:

**Опции конфигурации:**

- **`--env`**: Указать окружение (например, `development`, `production`).
- **`--env-file [envFile]`**: Указать пользовательский файл окружения для загрузки переменных.
- **`--base-dir`**: Указать базовую директорию проекта.

> Пример: `npx intlayer content test --base-dir ./src --env-file .env.production.local`

- **`--no-cache`**: Отключить кэш.

  > Пример: `npx intlayer test --no-cache`

- **`--ci`**: Выполняет команду в каждом проекте Intlayer монорепозитория (или только в текущем при запуске из директории проекта). Учетные данные для каждого проекта можно подставить через `INTLAYER_PROJECT_CREDENTIALS`, JSON-объект, сопоставляющий путь проекта с `{ "clientId", "clientSecret" }`.

  > Пример: `npx intlayer test --ci`

**Опции подготовки:**

- **`--build`**: Собрать словари перед проверкой, чтобы гарантировать актуальность контента. Значение true принудительно запускает сборку, false пропускает сборку, undefined позволяет использовать кэш сборки.

**Опции логирования:**

- **`--verbose`**: Включить подробное логирование для отладки. (по умолчанию true при использовании CLI)

  > Пример: `npx intlayer content test --verbose`

## Пример:

```bash packageManager="npm"
npx intlayer content test --verbose
```

```bash packageManager="yarn"
yarn intlayer content test --verbose
```

```bash packageManager="pnpm"
pnpm intlayer content test --verbose
```

```bash packageManager="bun"
bun x intlayer content test --verbose
```
