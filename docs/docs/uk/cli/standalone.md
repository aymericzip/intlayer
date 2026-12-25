---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer standalone: Intlayer для будь-якої сторінки"
description: "Зберіть єдиний JavaScript-бандл Intlayer і потрібних пакетів для сторінок без пакетного менеджера та збирача."
keywords:
  - Standalone
  - Збірка
  - CLI
  - Intlayer
  - Редактор
  - Studio
slugs:
  - doc
  - concept
  - cli
  - standalone
history:
  - version: 9.5.2
    date: 2026-09-12
    changes: "Додано прапорець `--ci`"
  - version: 8.6.4
    date: 2026-03-31
    changes: "Ініціалізація документації команди standalone"
author: aymericzip
---

# Автономна збірка (Standalone Bundle)

Команда `standalone` збирає Intlayer і вибрані пакети в один JavaScript-файл для сторінок без менеджера пакетів і збирача (звичайний HTML/JS).

Для об’єднання цих пакетів та їхніх залежностей використовується [esbuild](https://esbuild.github.io/).

## Використання

```bash packageManager="npm"
npx intlayer standalone --packages [пакети...] [опції]
```

```bash packageManager="yarn"
yarn intlayer standalone --packages [пакети...] [опції]
```

```bash packageManager="pnpm"
pnpm intlayer standalone --packages [пакети...] [опції]
```

```bash packageManager="bun"
bun x intlayer standalone --packages [пакети...] [опції]
```

## Опції

- `-o, --outfile [outfile]` - Опціонально. Ім'я вихідного файлу. За замовчуванням: `intlayer-bundle.js`.
- `--packages [пакети...]` - Необов’язково. Пакети для включення (`intlayer`, `vanilla-intlayer`). За замовчуванням усі пакети Intlayer.
- `--version [version]` - Опціонально. Версія пакетів для збірки. Якщо не вказано, за замовчуванням використовується версія Intlayer CLI.
- `--minify` - Опціонально. Чи потрібно мініфікувати вихідні дані. За замовчуванням: `true`.
- `--platform [platform]` - Опціонально. Цільова платформа для збірки (наприклад, `browser`, `node`). За замовчуванням: `browser`.
- `--format [format]` - Опціонально. Формат вихідних даних збірки (наприклад, `esm`, `cjs`, `iife`). За замовчуванням: `esm`.

## Загальні опції

- `--env-file [envFile]` - Файл середовища.
- `-e, --env [env]` - Середовище.
- `--base-dir [baseDir]` - Базова директорія.
- `--no-cache` - Вимкнути кеш.
- `--ci` - Виконує команду в кожному проєкті Intlayer монорепозиторію (або лише в поточному при запуску з директорії проєкту). Облікові дані для кожного проєкту можна підставити через `INTLAYER_PROJECT_CREDENTIALS`, JSON-об'єкт, що зіставляє шлях проєкту з `{ "clientId", "clientSecret" }`.
- `--verbose` - Детальний вивід.

## Приклади:

### Створення збірки для Vanilla JS:

```bash packageManager="npm"
npx intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

```bash packageManager="yarn"
yarn intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

```bash packageManager="pnpm"
pnpm intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

```bash packageManager="bun"
bun x intlayer standalone --packages intlayer vanilla-intlayer --outfile intlayer.js
```

Буде створено `intlayer.js` з `intlayer` і `vanilla-intlayer`, мініфікований, у форматі ESM, готовий для тегу `<script>`.

### Збірка конкретної версії:

```bash packageManager="npm"
npx intlayer standalone --packages intlayer --version 8.6.4
```

```bash packageManager="yarn"
yarn intlayer standalone --packages intlayer --version 8.6.4
```

```bash packageManager="pnpm"
pnpm intlayer standalone --packages intlayer --version 8.6.4
```

```bash packageManager="bun"
bun x intlayer standalone --packages intlayer --version 8.6.4
```

### Збірка в іншому форматі:

```bash packageManager="npm"
npx intlayer standalone --packages intlayer --format iife
```

```bash packageManager="yarn"
yarn intlayer standalone --packages intlayer --format iife
```

```bash packageManager="pnpm"
pnpm intlayer standalone --packages intlayer --format iife
```

```bash packageManager="bun"
bun x intlayer standalone --packages intlayer --format iife
```

## Що вона робить:

1. **Створює тимчасове середовище** - Налаштовує тимчасову директорію для керування залежностями.
2. **Встановлює пакети** - Використовує `npm` або `bun` (якщо є), щоб встановити запитані пакети та їхні залежності.
3. **Генерує точку входу** - Створює тимчасовий файл точки входу, який експортує всі запитані пакети та робить їх доступними як глобальні змінні при запуску в браузері.
4. **Збирає за допомогою esbuild** - Використовує esbuild для об'єднання всього в один файл, застосовує мініфікацію та форматування згідно із запитом.
5. **Генерує файл** - Записує результуючу збірку за вказаним вихідним шляхом.

## Глобальні змінні

У браузері кожен пакет доступний у `window` під ім’ям, утвореним від назви пакета (`intlayer` стає `Intlayer`, `vanilla-intlayer` стає `VanillaIntlayer`).

```javascript
// Доступ до Intlayer зі збірки
const { getLocaleName } = window.Intlayer;
const { installIntlayer, useIntlayer } = window.VanillaIntlayer;
```
