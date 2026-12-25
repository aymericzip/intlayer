---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer configuration: получение и отправка конфигурации"
description: "Выведите итоговую конфигурацию через CLI Intlayer и отправьте её в Intlayer Studio, чтобы панель и проект оставались синхронизированными."
keywords:
  - Конфигурация
  - Настройка
  - CLI
  - Intlayer
  - Studio
slugs:
  - doc
  - concept
  - cli
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "Описать `system.dir`, заменяющий папки `system`. Преобразование `codeDir` и `excludedPath` в `code` и `exclude` правил контента в `configuration migrate`. Преобразование `content`, `compiler`, `dictionary.fill` и sync-плагинов в правила контента в `configuration migrate`, добавлена `configuration explain`. Добавлена команда `configuration migrate`"
author: aymericzip
---

# Управление конфигурацией

## Получение конфигурации

Команда `configuration get` выводит итоговую конфигурацию Intlayer, включая настройки локали. Используйте её, чтобы проверить настройку.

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

## Псевдонимы:

- `npx intlayer config get`
- `npx intlayer conf get`

## Аргументы:

- **`--env`**: Укажите окружение (например, `development`, `production`).
- **`--env-file`**: Укажите пользовательский файл окружения для загрузки переменных.
- **`--base-dir`**: Укажите базовый каталог для проекта.
- **`--verbose`**: Включить подробное логирование для отладки. (по умолчанию true при использовании CLI)
- **`--no-cache`**: Отключить кэш.
- **`--ci`**: Выполняет команду в каждом проекте Intlayer монорепозитория (или только в текущем при запуске из директории проекта). Учетные данные для каждого проекта можно подставить через `INTLAYER_PROJECT_CREDENTIALS`, JSON-объект, сопоставляющий путь проекта с `{ "clientId", "clientSecret" }`.

## Отправка конфигурации

Команда `configuration push` загружает вашу конфигурацию в Intlayer Studio и редактор, а также feature flags и таблицы базы данных, если они есть. Она нужна для использования удалённых словарей в визуальном редакторе Intlayer.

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

## Псевдонимы:

- `npx intlayer config push`
- `npx intlayer conf push`

## Аргументы:

- **`--env`**: Укажите окружение (например, `development`, `production`). С `--env staging` конфигурация сохраняется только в [окружении](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/studio/projects.md#use-environments) `staging`. По умолчанию обновляется сам проект.
- **`--env-file`**: Укажите пользовательский файл окружения для загрузки переменных.
- **`--base-dir`**: Укажите базовый каталог для проекта.
- **`--verbose`**: Включить подробное логирование для отладки. (по умолчанию true при использовании CLI)
- **`--no-cache`**: Отключить кэш.
- **`--ci`**: Выполняет команду в каждом проекте Intlayer монорепозитория (или только в текущем при запуске из директории проекта). Учетные данные для каждого проекта можно подставить через `INTLAYER_PROJECT_CREDENTIALS`, JSON-объект, сопоставляющий путь проекта с `{ "clientId", "clientSecret" }`.
- **`--dry-run`**: Сообщает об изменениях таблиц базы данных, не применяя их. Конфигурация и feature flags не отправляются.
- **`--force`**: Применяет несовместимые изменения таблиц. Записи, не соответствующие новой схеме, помечаются как недействительные.

После отправки проект подключён к Intlayer Studio, и ваши команды могут управлять его словарями.

## Миграция конфигурации

Команда `configuration migrate` переносит ключи v9 вашего файла конфигурации на их место в v10. Она редактирует файл на месте и сохраняет каждое значение в том виде, в каком оно записано, включая ссылки на `process.env` и комментарии. Она читает файлы TypeScript, JavaScript и JSON (`.json`, `.jsonc`, `.json5`, `.intlayerrc`) и мигрирует также файлы workspaces внутри проекта.

При переходе с v9 запустите вместо этого `npx intlayer@latest upgrade`: команда обновит пакеты, а затем выполнит эту миграцию.

- Миграция переименовывает `cms` в `studio` и `liveSync` в `liveContent`. Если существуют обе секции, она оставляет их на месте, чтобы вы объединили их вручную.
- `build.outputFormat` переходит в `system`. `codeDir` и `excludedPath` в `content`, `build` или `system` становятся полями `code` и `exclude` правил контента: правилами становятся только каталоги кода вне проекта, остальные отбрасываются, поскольку проект читается всегда.
- Папки `system` (`dictionariesDir`, `mainDir`, `cacheDir`…) становятся `system.dir`, если у них общий родитель, и удаляются, если оставлены по умолчанию.
- Ключи `editor` переходят в `auth`, `studio` и `liveContent`.
- `content.contentDir`, `compiler.output`, `compiler.dictionaryKeyPrefix` и `dictionary.fill` становятся [правилами контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md). `watch` и `formatCommand` переходят в `build`.
- Плагины `syncJSON`, `syncPO`, `loadJSON` и `loadPO` становятся правилами контента, их import удаляются, а пакеты для удаления выводятся списком. `format: 'icu'` превращается в `next-intl`, `react-intl` или `lingui`, если установлен только один из них.
- То, что нельзя преобразовать, например `contentDir`, вычисляемый во время выполнения, остаётся на месте, а в отчёте указывается причина.

Конфигурация без `content` его не получает: по умолчанию читаются все файлы `.content.*`. Повторный запуск команды ничего не меняет.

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

## Псевдонимы:

- `npx intlayer config migrate`
- `npx intlayer conf migrate`

## Аргументы:

- **`--file`**: Файл конфигурации для миграции, относительно базовой директории, например preset (по умолчанию: файл конфигурации проекта и его workspaces).
- **`--dry-run`**: Выводит список изменений, не записывая файл.
- **`--base-dir`**: Укажите базовый каталог для проекта.

## Объяснение файла

Команда `configuration explain` показывает, какое [правило контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md) применяется к компоненту или файлу контента, какие правила отброшены и почему, и куда попадает его контент. Правила выбираются по точности, а не по порядку: используйте команду, когда два правила пересекаются.

```bash packageManager="npm"
npx intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="yarn"
yarn intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="pnpm"
pnpm intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="bun"
bun x intlayer configuration explain src/pages/home/Hero.tsx
```

```text
src/pages/home/Hero.tsx (component)
Rules:
  ✓ content[1]: src/pages/home/**/*.tsx
  - content[0]: src/**/*.tsx (less precise)
  - fallback rule: **/* (the fallback rule applies last)
Dictionary key: hero
Content written to:
  locales/en/home.json (en)
  locales/fr/home.json (fr)
```

Для файла сообщений она выводит его правило, синтаксис сообщений и то, является ли каждый ключ верхнего уровня словарём.

## Аргументы:

- **`<file>`**: Компонент или файл контента, относительно базовой директории.
- **`--base-dir`**: Укажите базовый каталог для проекта.
