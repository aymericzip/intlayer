---
createdAt: 2026-09-23
updatedAt: 2026-12-25
priority: 5
title: CLI - Обновление пакетов Intlayer
description: Узнайте, как использовать команду upgrade в Intlayer CLI для обновления всех пакетов Intlayer вашего проекта или монорепозитория и миграции его конфигурации и файлов контента.
keywords:
  - CLI
  - Upgrade
  - Обновление
  - Пакеты
  - Монорепозиторий
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - upgrade
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "Удаление устаревших пакетов Intlayer. Конвертация файлов декларации контента в синтаксис `$`. Миграция файлов конфигурации на v10. Удаление sync-плагинов, превращённых в правила контента. Обновление установленных скиллов Intlayer"
  - version: 9.8.1
    date: 2026-11-13
    changes: "Установка и регистрация плагинов lint / Prettier, обновление записей MCP-сервера"
  - version: 9.5.8
    date: 2026-09-23
    changes: "Добавить команду upgrade"
author: aymericzip
---

# Обновление пакетов Intlayer

```bash packageManager="npm"
npx intlayer upgrade
```

```bash packageManager="yarn"
yarn intlayer upgrade
```

```bash packageManager="pnpm"
pnpm intlayer upgrade
```

```bash packageManager="bun"
bun x intlayer upgrade
```

Команда `upgrade` находит пакеты Intlayer, объявленные в каждом `package.json` вашего проекта, включая workspaces монорепозитория, и обновляет их до последней опубликованной версии: интеграции с фреймворками, `eslint-plugin-intlayer`, `prettier-plugin-intlayer`, `intlayer-editor`, `@intlayer/mcp` и все остальные пакеты `@intlayer/*`. Затем она мигрирует ваши файлы конфигурации и файлы декларации контента и обновляет окружающие их инструменты.

> **Переходите с v9 на v10?** Запустите `npx intlayer@latest upgrade`. Без `@latest` запустится установленный CLI v9, а он не мигрирует ни конфигурацию, ни файлы контента. См. [заметки о миграции на v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/releases/v10.md#миграция-однои-командои).

## Аргументы:

- `--project-root [projectRoot]` - Необязательно. Корневой каталог проекта. По умолчанию команда начинает поиск с ближайшего `package.json` выше текущего рабочего каталога.
- `--dry-run` - Необязательно. Выводит пакеты с целевой версией, ключи конфигурации и файлы контента для миграции, а также устаревшие скиллы Intlayer, не изменяя ни одного файла.
- `--tag <tag>` - Необязательно. npm dist-tag для обновления (например, `canary`). По умолчанию `latest`.
- `--no-eslint` - Необязательно. Не устанавливает и не регистрирует правила линтинга Intlayer.
- `--no-prettier` - Необязательно. Не устанавливает и не регистрирует плагин Prettier от Intlayer.

## Что делает команда:

1. **Составляет список пакетов Intlayer** - Сканирует каждый `package.json` проекта (пропуская `node_modules` и результаты сборки) на наличие зависимостей и dev-зависимостей `intlayer`, `@intlayer/*`, `*-intlayer` и `intlayer-*`.
2. **Получает целевую версию** - Считывает версию выбранного dist-tag (по умолчанию `latest`) каждого пакета из реестра npm.
3. **Переписывает диапазоны** - Обновляет каждый устаревший диапазон прямо в файле, сохраняя его оператор (`^`, `~` или без оператора) и форматирование файла. Dist-tag (`latest`, `canary`) заменяется диапазоном с `^`: для тега npm оставляет любую уже установленную или закэшированную версию, поэтому прежние пакеты могли бы остаться на вашем CI. Пакеты, которые больше не входят в Intlayer, например `@intlayer/dictionaries-entry`, `@intlayer/chokidar` или `intlayer-cli`, удаляются из `package.json`: `intlayer` уже предоставляет то, что они давали.
4. **Устанавливает за один раз** - Выполняет единую установку из корня воркспейса (ближайшего каталога с lock-файлом), используя пакетный менеджер, которому принадлежит lock-файл:

| Lock-файл                   | Команда        |
| --------------------------- | -------------- |
| `bun.lock` / `bun.lockb`    | `bun install`  |
| `pnpm-lock.yaml`            | `pnpm install` |
| `yarn.lock`                 | `yarn install` |
| `package-lock.json` или нет | `npm install`  |

Если lock-файл отсутствует, используется поле `packageManager` из `package.json` (например, `"bun@1.2.0"`), прежде чем вернуться к npm.

Диапазоны, не указывающие на реестр, такие как `workspace:*`, `file:`, `link:`, `catalog:` или git-URL, никогда не изменяются.

5. **Файлы конфигурации** - Мигрирует файл `intlayer.config.*` или `.intlayerrc` проекта и каждого workspace на актуальные ключи, как это делает [`intlayer config migrate`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/configuration.md#миграция-конфигурации). Когда все плагины `syncJSON`, `loadJSON`, `syncPO` или `loadPO` превращены в правила контента, `@intlayer/sync-json-plugin` или `@intlayer/sync-po-plugin` удаляется из `package.json`, и установка запускается снова. Пакет остаётся, если его ещё упоминает другой файл проекта.
6. **Декларации контента** - Конвертирует узлы контента каждого файла `.json`, `.jsonc`, `.json5`, `.yaml` и `.yml` в проекте (как деклараций `.content.*`, так и источников правил контента) из формы v9 с `nodeType` в [синтаксис `$`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/releases/v10.md#узлы-контента-используют-долларовыи-синтаксис): `{ "nodeType": "translation", "translation": { … } }` становится `{ "$t": { … } }`. Комментарии и порядок ключей сохраняются. Файл, где это невозможно, заново формируется из его данных с выводом предупреждения. Объекты с `nodeType`, написанные вручную в файле `.content.ts` или `.content.js`, выводятся с указанием файла и строки, но не переписываются: замените их соответствующей функцией (`t()`, `enu()`…). Файлы, уже использующие синтаксис `$`, остаются без изменений.
7. **Плагины lint и Prettier** - Если проект использует ESLint / oxlint для lint или Prettier для форматирования, устанавливает `eslint-plugin-intlayer` / `prettier-plugin-intlayer`, если их нет, и регистрирует их: `...intlayer.configs.recommended` в flat config ESLint, правила в `.oxlintrc.json` и плагин в конфигурации Prettier (JSON, YAML, JavaScript или TypeScript). Для конфигурации, форму которой нельзя безопасно изменить, выводится snippet для вставки.
8. **MCP-сервер** - Направляет stdio-записи Intlayer MCP в проекте (`.mcp.json`, `.cursor/mcp.json`, `.vscode/mcp.json`…) на `@intlayer/mcp@<tag>`, чтобы `npx` запускал обновлённый сервер, а не закэшированную копию.
9. **Скиллы** - Ищет скиллы Intlayer (`intlayer-usage`, `intlayer-react`…), установленные командой [`intlayer init skills`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/init.md), в папке каждого AI-инструмента (`.claude/skills`, `.cursor/skills`, `.agents/skills`…), включая воркспейсы. Файлы, которые отличаются от текущей версии, включая справочную документацию, перезаписываются, поэтому внесённые в них изменения заменяются. Новые скиллы не добавляются, а остальные ваши скиллы остаются без изменений.

## Примеры:

### Вывести список доступных обновлений без их применения:

```bash packageManager="npm"
npx intlayer upgrade --dry-run
```

```bash packageManager="yarn"
yarn intlayer upgrade --dry-run
```

```bash packageManager="pnpm"
pnpm intlayer upgrade --dry-run
```

```bash packageManager="bun"
bun x intlayer upgrade --dry-run
```

### Обновить до canary-релиза:

```bash packageManager="npm"
npx intlayer upgrade --tag canary
```

```bash packageManager="yarn"
yarn intlayer upgrade --tag canary
```

```bash packageManager="pnpm"
pnpm intlayer upgrade --tag canary
```

```bash packageManager="bun"
bun x intlayer upgrade --tag canary
```

## Пример вывода:

```bash
npx intlayer upgrade
Intlayer packages:
  package.json
    intlayer ^9.0.0 → ^9.5.7
  apps/web/package.json
    next-intlayer ^9.5.7 (latest)
    vite-intlayer ~9.2.0 → ~9.5.7
Running bun install...
✓ Upgraded 2 Intlayer dependencies to latest
```

## Примечания:

- Запустите команду из корня вашего репозитория, чтобы обновить все воркспейсы. Запустите ее из конкретного воркспейса, чтобы обновить только его.
- Если ваш собственный код напрямую импортирует устаревший пакет, обновите этот импорт: пакет удаляется без проверки ваших исходных файлов.
- Пакеты, версию которых не удалось получить (приватный или неопубликованный пакет), выводятся в списке и остаются без изменений. Если не удалось получить ни одной (офлайн, прокси, неизвестный dist-tag), команда останавливается, не записав ни одного файла.
- Скиллы берутся из той версии CLI, которую вы запускаете. Используйте `npx intlayer@latest upgrade`, чтобы получить последние.
- Если установка завершается с ошибкой, обновленные диапазоны сохраняются в `package.json`. Запустите команду установки вашего пакетного менеджера вручную.
