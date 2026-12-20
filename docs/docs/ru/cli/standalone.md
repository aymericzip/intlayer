---
createdAt: 2024-08-11
updatedAt: 2026-12-20
priority: 5
title: "intlayer standalone: Intlayer для любой страницы"
description: "Соберите единый JavaScript-бандл Intlayer и нужных пакетов для страниц без пакетного менеджера и сборщика."
keywords:
  - Standalone
  - Bundle
  - CLI
  - Intlayer
  - Editor
  - Studio
slugs:
  - doc
  - concept
  - cli
  - standalone
history:
  - version: 9.5.2
    date: 2026-09-12
    changes: "Добавлен флаг `--ci`"
  - version: 8.6.4
    date: 2026-03-31
    changes: "Инициализация документации команды standalone"
author: aymericzip
---

# Standalone Bundle

Команда `standalone` позволяет создать автономную JavaScript-сборку, содержащую Intlayer и любые другие указанные пакеты. Это особенно полезно для использования Intlayer в средах без менеджера пакетов или сборщика, например, в простом приложении на HTML/JS.

Сборка использует [esbuild](https://esbuild.github.io/) для объединения запрошенных пакетов и их зависимостей в один файл, который можно легко импортировать в любой веб-проект.

## Использование

```bash packageManager="npm"
npx intlayer standalone --packages [пакеты...] [опции]
```

```bash packageManager="yarn"
yarn intlayer standalone --packages [пакеты...] [опции]
```

```bash packageManager="pnpm"
pnpm intlayer standalone --packages [пакеты...] [опции]
```

```bash packageManager="bun"
bun x intlayer standalone --packages [пакеты...] [опции]
```

## Опции

- `-o, --outfile [outfile]` - Необязательно. Имя выходного файла. По умолчанию: `intlayer-bundle.js`.
- `--packages [пакеты...]` - Обязательно. Список пакетов для включения в сборку (например, `intlayer`, `vanilla-intlayer`).
- `--version [version]` - Необязательно. Версия пакетов для сборки. Если не указана, по умолчанию используется версия Intlayer CLI.
- `--minify` - Необязательно. Нужно ли минифицировать результат. По умолчанию: `true`.
- `--platform [platform]` - Необязательно. Целевая платформа для сборки (например, `browser`, `node`). По умолчанию: `browser`.
- `--format [format]` - Необязательно. Выходной формат для сборки (например, `esm`, `cjs`, `iife`). По умолчанию: `esm`.

## Общие опции

- `--env-file [envFile]` - Файл окружения.
- `-e, --env [env]` - Окружение.
- `--base-dir [baseDir]` - Базовая директория.
- `--no-cache` - Отключить кэш.
- `--ci` - Выполняет команду в каждом проекте Intlayer монорепозитория (или только в текущем при запуске из директории проекта). Учетные данные для каждого проекта можно подставить через `INTLAYER_PROJECT_CREDENTIALS`, JSON-объект, сопоставляющий путь проекта с `{ "clientId", "clientSecret" }`.
- `--verbose` - Подробный вывод.

## Примеры:

### Создание сборки для Vanilla JS:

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

Это создаст файл `intlayer.js`, содержащий пакеты `intlayer` и `vanilla-intlayer`, минифицированный и в формате ESM, готовый к использованию в браузере через тег `<script>`.

### Сборка конкретной версии:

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

### Сборка в другом формате:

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

## Что она делает:

1. **Создает временную среду** - Настраивает временную директорию для управления зависимостями.
2. **Устанавливает пакеты** - Использует `npm` или `bun` (если доступен) для установки запрошенных пакетов и их зависимостей.
3. **Генерирует точку входа** - Создает временный файл точки входа, который экспортирует все запрошенные пакеты и делает их доступными в виде глобальных переменных при запуске в браузере.
4. **Собирает с помощью esbuild** - Использует esbuild для объединения всего в один файл с применением минификации и форматирования в соответствии с запросом.
5. **Генерирует файл** - Записывает итоговую сборку по указанному пути вывода.

## Глобальные переменные

Когда сборка загружается в браузере, она предоставляет запрошенные пакеты в виде глобальных переменных объекта `window`. Имена переменных производны от имен пакетов (например, `intlayer` становится `Intlayer`, `vanilla-intlayer` становится `VanillaIntlayer`).

```javascript
// Доступ к Intlayer из сборки
const { getLocaleName } = window.Intlayer;
const { installIntlayer, useIntlayer } = window.VanillaIntlayer;
```
