---
createdAt: 2026-09-23
updatedAt: 2026-12-25
priority: 5
title: CLI - Оновлення пакетів Intlayer
description: Дізнайтеся, як використовувати команду upgrade в Intlayer CLI, щоб оновити всі пакети Intlayer вашого проєкту або монорепозиторію та мігрувати його конфігурацію і файли контенту.
keywords:
  - CLI
  - Upgrade
  - Оновлення
  - Пакети
  - Монорепозиторій
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - upgrade
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "Видалення застарілих пакетів Intlayer. Перетворення файлів декларації контенту на синтаксис `$`. Міграція файлів конфігурації на v10. Видалення sync-плагінів, перетворених на правила контенту. Оновлення встановлених скілів Intlayer"
  - version: 9.8.1
    date: 2026-11-13
    changes: "Встановлення та реєстрація плагінів lint / Prettier, оновлення записів MCP-сервера"
  - version: 9.5.8
    date: 2026-09-23
    changes: "Додати команду upgrade"
author: aymericzip
---

# Оновлення пакетів Intlayer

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

Команда `upgrade` знаходить пакети Intlayer, оголошені в кожному `package.json` вашого проєкту, включно з workspaces монорепозиторію, і оновлює їх до останньої опублікованої версії: інтеграції з фреймворками, `eslint-plugin-intlayer`, `prettier-plugin-intlayer`, `intlayer-editor`, `@intlayer/mcp` і всі інші пакети `@intlayer/*`. Потім вона мігрує ваші файли конфігурації та файли декларації контенту й оновлює інструменти довкола них.

> **Переходите з v9 на v10?** Запустіть `npx intlayer@latest upgrade`. Без `@latest` запуститься встановлений CLI v9, а він не мігрує ні конфігурацію, ні файли контенту. Див. [нотатки з міграції на v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/releases/v10.md#міграція-однією-командою).

## Аргументи:

- `--project-root [projectRoot]` - Необов'язково. Кореневий каталог проєкту. За замовчуванням команда починає з найближчого `package.json` вище поточного робочого каталогу.
- `--dry-run` - Необов'язково. Виводить пакети з цільовою версією, ключі конфігурації та файли контенту для міграції, а також застарілі скіли Intlayer, не змінюючи жодного файлу.
- `--tag <tag>` - Необов'язково. npm dist-tag для оновлення (наприклад, `canary`). За замовчуванням `latest`.
- `--no-eslint` - Необов'язково. Не встановлює й не реєструє правила лінтингу Intlayer.
- `--no-prettier` - Необов'язково. Не встановлює й не реєструє плагін Prettier від Intlayer.

## Що вона робить:

1. **Складає список пакетів Intlayer** - Сканує кожен `package.json` проєкту (пропускаючи `node_modules` та результати збірки) на наявність залежностей і devDependencies `intlayer`, `@intlayer/*`, `*-intlayer` та `intlayer-*`.
2. **Отримує цільову версію** - Зчитує версію обраного dist-tag (за замовчуванням `latest`) кожного пакета з реєстру npm.
3. **Переписує діапазони версій** - Оновлює кожен застарілий діапазон безпосередньо у файлі, зберігаючи його оператор (`^`, `~` або без оператора) та форматування відступів. Dist-tag (`latest`, `canary`) замінюється діапазоном із `^`: для тегу npm залишає будь-яку вже встановлену чи кешовану версію, тому попередні пакети могли б залишитися на вашому CI. Пакети, які більше не входять до Intlayer, такі як `@intlayer/dictionaries-entry`, `@intlayer/chokidar` або `intlayer-cli`, видаляються з `package.json`: `intlayer` уже містить те, що вони надавали.
4. **Встановлює за один раз** - Виконує єдине встановлення з кореня робочого простору (найближчого каталогу з lock-файлом), використовуючи менеджер пакетів, якому належить lock-файл:

| Lock-файл                     | Команда        |
| ----------------------------- | -------------- |
| `bun.lock` / `bun.lockb`      | `bun install`  |
| `pnpm-lock.yaml`              | `pnpm install` |
| `yarn.lock`                   | `yarn install` |
| `package-lock.json` або немає | `npm install`  |

Якщо lock-файлу немає, використовується поле `packageManager` з `package.json` (наприклад, `"bun@1.2.0"`), перш ніж перейти до npm.

Діапазони, які не вказують на реєстр, такі як `workspace:*`, `file:`, `link:`, `catalog:` або URL-адреси git, ніколи не змінюються.

5. **Файли конфігурації** - Мігрує файл `intlayer.config.*` або `.intlayerrc` проєкту та кожного workspace на актуальні ключі, як це робить [`intlayer config migrate`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/configuration.md#міграція-конфігураціі). Коли всі плагіни `syncJSON`, `loadJSON`, `syncPO` або `loadPO` перетворено на правила контенту, `@intlayer/sync-json-plugin` або `@intlayer/sync-po-plugin` видаляється з `package.json`, і встановлення запускається знову. Пакет залишається, якщо його ще згадує інший файл проєкту.
6. **Декларації контенту** - Перетворює вузли контенту в кожному файлі `.json`, `.jsonc`, `.json5`, `.yaml` і `.yml` проєкту (як у деклараціях `.content.*`, так і в джерелах правил контенту) з форми v9 `nodeType` на [синтаксис `$`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/releases/v10.md#вузли-контенту-використовують-доларовии-синтаксис): `{ "nodeType": "translation", "translation": { … } }` стає `{ "$t": { … } }`. Коментарі та порядок ключів зберігаються. Файл, де це неможливо, формується заново з його даних із попередженням. Об'єкти з `nodeType`, написані вручну у файлі `.content.ts` або `.content.js`, виводяться у списку з файлом і рядком, але не переписуються: замініть їх відповідною функцією (`t()`, `enu()`…). Файли, які вже використовують синтаксис `$`, залишаються без змін.
7. **Плагіни lint і Prettier** - Якщо проєкт використовує ESLint / oxlint для lint або Prettier для форматування, встановлює `eslint-plugin-intlayer` / `prettier-plugin-intlayer`, якщо їх немає, і реєструє їх: `...intlayer.configs.recommended` у flat config ESLint, правила в `.oxlintrc.json` і плагін у конфігурації Prettier (JSON, YAML, JavaScript або TypeScript). Для конфігурації, форму якої не можна безпечно змінити, виводиться snippet для вставлення.
8. **MCP-сервер** - Спрямовує stdio-записи Intlayer MCP у проєкті (`.mcp.json`, `.cursor/mcp.json`, `.vscode/mcp.json`…) на `@intlayer/mcp@<tag>`, щоб `npx` запускав оновлений сервер, а не кешовану копію.
9. **Скіли** - Шукає скіли Intlayer (`intlayer-usage`, `intlayer-react`…), встановлені командою [`intlayer init skills`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/init.md), у папці кожного AI-інструмента (`.claude/skills`, `.cursor/skills`, `.agents/skills`…), включно з робочими просторами. Файли, що відрізняються від поточної версії, включно з довідковою документацією, перезаписуються, тому внесені в них зміни замінюються. Нові скіли не додаються, а інші ваші скіли залишаються без змін.

## Приклади:

### Показати список доступних оновлень без їх застосування:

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

### Оновити до релізу canary:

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

## Приклад виводу:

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

## Примітки:

- Запустіть команду з кореня вашого репозиторію, щоб оновити всі робочі простори. Запустіть її з конкретного робочого простору, щоб оновити лише його.
- Якщо ваш власний код напряму імпортує застарілий пакет, оновіть цей імпорт: пакет видаляється без перевірки ваших вихідних файлів.
- Пакети, версію яких неможливо отримати (приватний або неопублікований пакет), додаються до списку та залишаються без змін. Якщо не вдається отримати жодної (офлайн, проксі, невідомий dist-tag), команда зупиняється, не записавши жодного файлу.
- Скіли беруться з тієї версії CLI, яку ви запускаєте. Використовуйте `npx intlayer@latest upgrade`, щоб отримати найновіші.
- Якщо встановлення не вдалося, оновлені діапазони зберігаються в `package.json`. Запустіть команду встановлення вашого менеджера пакетів вручну.
