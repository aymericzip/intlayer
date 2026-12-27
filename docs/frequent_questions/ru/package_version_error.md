---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: Я получаю ошибку, связанную с суб-пакетами `@intlayer/*`
description: "Исправьте ошибки из-за разных версий подпакетов @intlayer/*: приведите все пакеты Intlayer к одной версии и очистите кэш."
keywords:
  - @intlayer/*
  - суб-пакеты
  - intlayer
slugs:
  - frequent-questions
  - package-version-error
author: aymericzip 
---

# Я получаю ошибку, связанную с суб-пакетами `@intlayer/*`

Эта проблема обычно возникает после обновления пакетов Intlayer.

Пример сообщения об ошибке:

```bash
Error: Cannot find module '@intlayer/types'
```

```bash
TypeError: (0 , __intlayer_config_client.colorize) is not a function

at import { colorize } from '@intlayer/config';
```

```bash
✖ ERROR  No matching export in "node_modules/@intlayer/config/dist/esm/client.mjs" for import "clearModuleCache"

node_modules/@intlayer/unmerged-dictionaries-entry/dist/esm/index.mjs:3:9:
3 | import { clearModuleCache, configESMxCJSRequire } from "@intlayer/config";
  |          ~~~~~~~~~~~~~~~~

✖ ERROR  Нет соответствующего экспорта в "node_modules/@intlayer/config/dist/esm/client.mjs" для импорта "configESMxCJSRequire"

node_modules/@intlayer/unmerged-dictionaries-entry/dist/esm/index.mjs:3:27:
3 | import { clearModuleCache, configESMxCJSRequire } from "@intlayer/config";
  |                            ~~~~~~~~~~~~~~~~~~~~
```

## Причина

Базовые пакеты, такие как `intlayer`, `react-intlayer`, `react-native-intlayer`, `vue-intlayer`, повторно используют одни и те же суб-пакеты, такие как `@intlayer/config`, `@intlayer/core`, `@intlayer/types`, чтобы избежать дублирования кода.

Между двумя версиями экспорты суб-пакетов не гарантируются быть одинаковыми. Чтобы ограничить эту проблему, intlayer фиксирует версию суб-пакетов на версии основного пакета.

> Пример: `intlayer@1.0.0` использует `@intlayer/config@1.0.0`, `@intlayer/core@1.0.0`, `@intlayer/types@1.0.0`

> (За исключением `@intlayer/swc`), суб-пакеты `@intlayer/*` не предназначены для прямого использования. Поэтому мы рекомендуем не устанавливать их напрямую.

## Решение

1. Убедитесь, что версии основного пакета и суб-пакетов совпадают.

```json5
{
  "dependencies": {
    "intlayer": "7.0.1",
    "react-intlayer": "7.0.0", // Неверная версия, должна быть 7.0.1
  },
  "devDependencies": {
    "intlayer-editor": "7.0.1",
  },
}
```

2. Попробуйте удалить lockfile и папку node_modules, затем переустановить зависимости.

Иногда менеджер пакетов сохраняет старую версию суб-пакетов в lockfile или кэше. Чтобы исправить это, можно попробовать удалить lockfile и папку node_modules, а затем заново установить зависимости.

```bash
rm -rf package-lock.json node_modules
npm install # or yarn install or pnpm install or bun install
```

3. Проверьте версии локальных зависимостей

Менеджер пакетов может хранить старую версию подпакетов в закешированном lockfile.

Пример `intlayer@7.0.0` > `@intlayer/config@7.0.0` > `@intlayer/dictionary-entry@6.0.0`.

Чтобы найти расхождения между локальными зависимостями и подпакетами, выполните:

```bash
npm list --depth=3 | grep intlayer
```

```bash
yarn list --depth=3 | grep intlayer
```

```bash
pnpm list --depth=3 | grep intlayer
```

```bash
bun pm ls --all | grep intlayer
```

> В Windows замените `| grep intlayer` на `| findstr intlayer` или используйте `Select-String -Pattern "intlayer"` в PowerShell.

4. Проверьте глобальную установку

Рекомендуется устанавливать `intlayer` или `@intlayer/cli` глобально для доступа к CLI-командам. Если глобальная версия отличается от локальной, менеджер пакетов может использовать неправильную версию.

**Проверка, установлен ли пакет глобально**

```bash
npm list -g --depth=3 | grep intlayer
```

```bash
yarn global list --depth=3 | grep intlayer
```

```bash
pnpm list -g --depth=3 | grep intlayer
```

```bash
bun pm ls -g | grep intlayer
```

> В Windows замените `| grep intlayer` на `| findstr intlayer` или используйте `Select-String -Pattern "intlayer"` в PowerShell.

**Исправление возможных конфликтов глобальных зависимостей**

```bash
npm uninstall -g intlayer @intlayer/cli
```

```bash
yarn global remove intlayer @intlayer/cli
```

```bash
pnpm remove -g intlayer @intlayer/cli
```

```bash
bun remove -g intlayer @intlayer/cli
```

5. Попробуйте очистить кэш

В некоторых средах, таких как docker, github actions или платформах веб-хостинга, например Vercel, может присутствовать кэш. Вы можете попробовать очистить кэш и повторить установку.

Также можно попробовать очистить кэш вашего менеджера пакетов с помощью следующей команды:

```bash
npm cache clean --force
```

```bash
yarn cache clean
```

```bash
pnpm store prune
```

```bash
bun pm cache rm
```

6. Попробуйте удалить папку `.intlayer`

Intlayer кеширует собранную версию своей конфигурации в папке `.intlayer/cache`.

Этот кеш может быть повреждён, если установленная версия Intlayer отличается от закешированной.

Удалите папку `.intlayer` и повторите сборку.

```bash
rm -rf .intlayer
```
