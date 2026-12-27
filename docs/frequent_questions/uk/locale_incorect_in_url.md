---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: Некоректна локаль, отримана з URL
description: "Виправте неправильну локаль з URL у Next.js, наприклад «about» замість «en», використавши структуру папок [locale], яку очікує Intlayer."
keywords:
  - локаль
  - url
  - intlayer
  - next.js
  - vite
  - фреймворк
  - middleware
  - конфігурація
  - prefixDefault
  - noPrefix
slugs:
  - frequent-questions
  - locale-incorect-in-url
author: aymericzip
---

# Некоректна локаль, отримана з URL

## Опис проблеми

Коли ви намагаєтеся отримати параметр locale з URL, ви можете зіткнутися з проблемою, коли значення локалі некоректне:

```js
const { locale } = await params;
console.log(locale); // повертає "about" замість очікуваної локалі
```

## Рішення

### 1. Перевірте структуру файлів

Переконайтеся, що шлях у app router вашого Next.js відповідає цій структурі:

```bash
src/app/[locale]/about/page.tsx
```

### 2. Перевірте конфігурацію middleware

Проблема часто виникає, коли middleware відсутній або не спрацьовує. Файл middleware має знаходитись за шляхом:

```bash
src/proxy.ts      # Next.js 16+
src/middleware.ts # Next.js 15 and below
```

У режимі за замовчуванням `prefix-no-default` цей middleware переписує маршрути без префікса. Наприклад, він внутрішньо переписує `/about` на `/en/about`.

### 3. Шаблони URL залежно від конфігурації

#### Конфігурація за замовчуванням (`routing.mode: 'prefix-no-default'`)

- Англійська: `/about`
- Французька: `/fr/about`
- Іспанська: `/es/about`

#### Якщо `routing.mode: 'prefix-all'`

- Англійська: `/en/about`
- Французька: `/fr/about`
- Іспанська: `/es/about`

#### Якщо `routing.mode: 'no-prefix'`

- Англійська: `/about`
- Французька: `/about`
- Іспанська: `/about`

Для докладнішої інформації про ці параметри конфігурації перегляньте [Документацію з конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md).
