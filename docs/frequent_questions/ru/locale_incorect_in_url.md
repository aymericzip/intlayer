---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: Неверная локаль, полученная из URL
description: "Исправьте неверную локаль из URL в Next.js, например «about» вместо «en», используя структуру папок [locale], которую ожидает Intlayer."
keywords:
  - локаль
  - url
  - intlayer
  - next.js
  - vite
  - фреймворк
  - middleware
  - конфигурация
  - prefixDefault
  - noPrefix
slugs:
  - frequent-questions
  - locale-incorect-in-url
author: aymericzip
---

# Неверная локаль, полученная из URL

## Описание проблемы

При попытке получить параметр локали из URL вы можете столкнуться с проблемой, когда значение локали неверно:

```js
const { locale } = await params;
console.log(locale); // возвращает "about" вместо ожидаемой локали
```

## Решение

### 1. Проверьте структуру файлов

Убедитесь, что путь маршрутизатора вашего приложения Next.js соответствует следующей структуре:

```bash
src/app/[locale]/about/page.tsx
```

### 2. Проверьте конфигурацию Middleware

Проблема часто возникает, когда middleware отсутствует или не срабатывает. Файл middleware должен находиться по адресу:

```bash
src/proxy.ts      # Next.js 16+
src/middleware.ts # Next.js 15 and below
```

В режиме по умолчанию `prefix-no-default` этот middleware переписывает маршруты без префикса. Например, он внутренне переписывает `/about` в `/en/about`.

### 3. Шаблоны URL в зависимости от конфигурации

#### Конфигурация по умолчанию (`routing.mode: 'prefix-no-default'`)

- Английский: `/about`
- Французский: `/fr/about`
- Испанский: `/es/about`

#### При `routing.mode: 'prefix-all'`

- Английский: `/en/about`
- Французский: `/fr/about`
- Испанский: `/es/about`

#### При `routing.mode: 'no-prefix'`

- Английский: `/about`
- Французский: `/about`
- Испанский: `/about`

Для получения дополнительной информации об этих параметрах конфигурации смотрите [Документацию по конфигурации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md).
