---
createdAt: 2025-06-07
updatedAt: 2026-12-26
priority: 6
title: "Мовний сервер Intlayer (LSP) для вашої IDE"
description: Дізнайтеся, як мовний сервер Intlayer додає перехід до визначення, пошук посилань, спливаючі підказки, автодоповнення ключів і діагностику до вашої IDE та вашого ШІ-агента.
keywords:
  - LSP
  - Мовний сервер
  - Go to Definition
  - Автодоповнення
  - Діагностика
  - IDE
  - Intlayer
  - VS Code
  - Neovim
  - TypeScript
slugs:
  - doc
  - lsp
history:
  - version: 9.9.4
    date: 2026-11-30
    changes: "Виправлення налаштування Zed, попередній перегляд значень і підтримка Vue, Svelte та Astro"
  - version: 9.1.3
    date: 2026-08-10
    changes: "Додано пошук посилань, спливаючі підказки, автодоповнення та діагностику"
  - version: 8.12.0
    date: 2026-06-01
    changes: "Release LSP"
author: aymericzip
---

# LSP-сервер Intlayer

**Мовний сервер Intlayer** пов’язує виклик на кшталт `useIntlayer("home")` із файлом `.content.ts`, який його оголошує, в обидва боки. Він реалізує [Language Server Protocol (LSP)](https://microsoft.github.io/language-server-protocol/), тож ним можуть користуватися ваша IDE та ваш ШІ-агент.

## Можливості

| Можливість                      | Комбінація клавіш   | Що робить                                                                                                      |
| ------------------------------- | ------------------- | -------------------------------------------------------------------------------------------------------------- |
| **Перейти до визначення**       | `F12` / `Cmd+Клік`  | Перейти від ключа словника або використання поля до його оголошення у файлі контенту                           |
| **Знайти всі посилання**        | `Shift+F12`         | З файлу контенту показати всі місця виклику, що використовують цей ключ або поле                               |
| **Спливаюча підказка**          | навести курсор      | Переглянути поля словника або перекладене значення поля, не залишаючи файл                                     |
| **Автодоповнення**              | `"` `'` `` ` `` `.` | Пропонувати оголошені ключі словників усередині ґетера та поля контенту після `.` або під час деструктуризації |
| **Діагностика**                 | автоматично         | Попереджати, коли ключ не оголошено в жодному файлі контенту                                                   |
| **Попередній перегляд значень** | автоматично         | Показувати значення кожного поля в локалі за замовчуванням у кінці рядка                                       |
| **Невикористаний контент**      | автоматично         | Приглушувати словники й поля, які не читає жоден компонент                                                     |

- **Об’єднані словники**: ключ, розділений між кількома файлами контенту, повертає по одному результату на файл.
- **Підтримка монорепозиторіїв**: сервер знаходить _найближчий_ до кожного файлу `intlayer.config.*`, тож кілька проєктів в одному робочому просторі отримують власні словники.
- **В обидва боки**: у файлі контенту Go-to-Definition показує компоненти, які використовують ключ або поле.
- **Vue, Svelte і Astro**: single-file components аналізуються через їхні блоки script.

### Підтримувані виклики

Ключ зчитується або з позиційного рядкового аргументу, або з об’єкта опцій (`{ namespace }`, `{ id }`).

| Бібліотека                  | Виклики                                                  |
| --------------------------- | -------------------------------------------------------- |
| **Intlayer**                | `useIntlayer`, `getIntlayer`                             |
| **i18next / react-i18next** | `useTranslation`, `getFixedT`, `t`, `Trans`              |
| **next-intl / use-intl**    | `useTranslations`, `getTranslations`, `createTranslator` |
| **react-intl**              | `formatMessage`, `FormattedMessage`                      |
| **Lingui**                  | `useLingui`, `t`, `Trans`, `_`                           |
| **vue-i18n**                | `useI18n`                                                |

Підтримувані пакети: усі пакети `*-intlayer` (`next-intlayer`, `react-intlayer`, `vue-intlayer`, `svelte-intlayer`, `solid-intlayer`, `preact-intlayer`, `angular-intlayer`, `lit-intlayer`, `express-intlayer`, `hono-intlayer`, `fastify-intlayer`, `intlayer`) та пакети-адаптери сумісності, які зберігають наявний синтаксис i18n.

> Сервер читає словники з результату збірки: виконайте `npx intlayer build` або тримайте dev-сервер запущеним.

## Встановлення

Сервер постачається як бінарний файл `intlayer-lsp` у складі `@intlayer/lsp`:

```bash packageManager="npm"
npm install --save-dev @intlayer/lsp
```

```bash packageManager="yarn"
yarn add --dev @intlayer/lsp
```

```bash packageManager="pnpm"
pnpm add --save-dev @intlayer/lsp
```

```bash packageManager="bun"
bun add --dev @intlayer/lsp
```

Встановіть його глобально (`npm install -g @intlayer/lsp`), якщо вашому редактору потрібен `intlayer-lsp` у `PATH`, як плагіну Claude Code та конфігураціям нижче, що викликають бінарний файл напряму.

## Налаштування

<Tabs defaultTab="vscode">
  <Tab label="VS Code" value="vscode">

Встановіть [розширення Intlayer для VS Code](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension). Мовний сервер входить до нього починаючи з v8.12.0 і запускається автоматично, **налаштування не потрібне**.

Інші можливості розширення:

- [документації розширення VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)

  </Tab>
  <Tab label="Cursor / Windsurf" value="cursor">

[Cursor](https://www.cursor.com/) і [Windsurf](https://windsurf.com/) є форками VS Code: встановіть [розширення Intlayer для VS Code](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension) один раз, і сервер активується автоматично, **налаштування не потрібне**.

  </Tab>
  <Tab label="Claude Code" value="claude-code">

**Плагін для Claude Code**, розміщений у репозиторії Intlayer, розв’язує ваші ключі словників як символи замість відкоту до `grep`.

Помістіть бінарний файл у `PATH`, потім зареєструйте маркетплейс і встановіть плагін:

```bash
npm install -g @intlayer/lsp

claude plugin marketplace add intlayer@github:aymericzip/intlayer
claude plugin install intlayer-lsp@intlayer
```

`install` також вмикає плагін. **Перезапустіть Claude Code**: мовні сервери завантажуються під час старту, тож до перезапуску плагін не діє.

Після цього Claude Code запускає сервер для файлів `.ts`, `.tsx`, `.js`, `.jsx`, `.vue`, `.astro` та `.svelte` і використовує `goToDefinition`, `findReferences` та `hover` під час навігації кодом.

Якщо перехід до визначення досі не працює, ваша версія Claude Code може приховувати інструмент LSP за прапорцем:

```json fileName="~/.claude/settings.json"
{
  "env": {
    "ENABLE_LSP_TOOL": "1"
  }
}
```

  </Tab>
  <Tab label="Zed" value="zed">

Zed запускає лише мовні сервери, зареєстровані самим Zed або розширенням, тому для `@intlayer/lsp` потрібне розширення **Intlayer**. Сам лише запис `lsp.intlayer-lsp.binary` у налаштуваннях (наприклад, `npx --yes @intlayer/lsp`) нічого не запускає.

Встановіть **Intlayer** зі сторінки розширень Zed. Доки його там не опубліковано, встановіть [`apps/zed-extension`](https://github.com/aymericzip/intlayer/tree/main/apps/zed-extension) через `zed: install dev extension`. Dev-встановлення компілює розширення, тому потрібен Rust, встановлений через [rustup](https://rustup.rs), з target `wasm32-wasip2` (`rustup target add wasm32-wasip2`).

Розширення встановлює `@intlayer/lsp` з npm, підтримує його в актуальному стані та запускає власним бінарним файлом Node.js із Zed поруч з іншими мовними серверами Zed: налаштування не потрібні. Щоб бачити значення полів просто в коді, увімкніть inlay hints:

```json fileName="~/.config/zed/settings.json"
{
  "inlay_hints": {
    "enabled": true,
    "show_type_hints": false,
    "show_parameter_hints": false
  }
}
```

`show_type_hints` і `show_parameter_hints` діють на всі мовні сервери. Значення `false` приховує підказки типів і параметрів TypeScript і залишає значення Intlayer.

Розширення також реєструє [MCP-сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md) Intlayer, щоб агент Zed міг читати документацію Intlayer і запускати CLI. Увімкніть його в налаштуваннях Agent Panel.

Щоб запустити іншу збірку сервера, наприклад локальний checkout, задайте `lsp.intlayer-lsp.binary`. Тоді розширення запускає цю команду замість npm-пакета; за замовчуванням `arguments` дорівнює `["--stdio"]`:

```json fileName="~/.config/zed/settings.json"
{
  "lsp": {
    "intlayer-lsp": {
      "binary": {
        "path": "/usr/local/bin/node",
        "arguments": [
          "/path/to/intlayer/packages/@intlayer/lsp/dist/esm/index.mjs",
          "--stdio"
        ]
      }
    }
  }
}
```

  </Tab>
  <Tab label="Neovim" value="neovim">

За допомогою [nvim-lspconfig](https://github.com/neovim/nvim-lspconfig) зареєструйте власну конфігурацію сервера:

```lua fileName="~/.config/nvim/init.lua"
local lspconfig = require('lspconfig')
local configs = require('lspconfig.configs')

if not configs.intlayer_lsp then
  configs.intlayer_lsp = {
    default_config = {
      -- Запускати сервер через npx, щоб не потребувати глобального встановлення
      cmd = { 'npx', '--yes', '@intlayer/lsp' },
      filetypes = {
        'typescript',
        'typescriptreact',
        'javascript',
        'javascriptreact',
        'vue',
        'svelte',
      },
      root_dir = lspconfig.util.root_pattern(
        'intlayer.config.ts',
        'intlayer.config.js',
        'package.json'
      ),
    },
  }
end

lspconfig.intlayer_lsp.setup({})
```

Після перезапуску Neovim `gd` на ключі словника виконує перехід до визначення, а `gr`, пошук посилань.

  </Tab>
  <Tab label="coc.nvim" value="coc">

```json fileName="~/.config/nvim/coc-settings.json"
{
  "languageserver": {
    "intlayer": {
      "command": "npx",
      "args": ["@intlayer/lsp"],
      "filetypes": [
        "typescript",
        "typescriptreact",
        "javascript",
        "javascriptreact",
        "vue",
        "svelte"
      ],
      "rootPatterns": [
        "intlayer.config.ts",
        "intlayer.config.js",
        "package.json"
      ]
    }
  }
}
```

  </Tab>
  <Tab label="Helix" value="helix">

```toml fileName="~/.config/helix/languages.toml"
[language-server.intlayer-lsp]
command = "npx"
args = ["@intlayer/lsp"]

[[language]]
name = "typescript"
language-servers = ["intlayer-lsp", "typescript-language-server"]

[[language]]
name = "tsx"
language-servers = ["intlayer-lsp", "typescript-language-server"]
```

  </Tab>
  <Tab label="Інші редактори" value="other">

Будь-який редактор із підтримкою LSP може запускати `@intlayer/lsp`. Укажіть йому:

- **Виконуваний файл**: `npx @intlayer/lsp` або бінарний файл `intlayer-lsp`
- **Транспорт**: stdio (стандартний)
- **Можливості**: `definitionProvider`, `referencesProvider`, `hoverProvider`, `completionProvider` (символи-тригери `"` `'` `` ` `` `.`), push-діагностика, `textDocumentSync: Incremental`
- **Шаблони кореня**: `intlayer.config.ts`, `intlayer.config.js`, `package.json`

Точний формат конфігурації дивіться в документації LSP вашого редактора.

  </Tab>
</Tabs>

## Примітка про ШІ-агентів у терміналі

**Claude Code** працює як повноцінний LSP-клієнт, див. вкладку вище.

**OpenAI Codex** і більшість інших термінальних інструментів не є LSP-клієнтами: вони читають і пишуть файли напряму. Запуск сервера сам по собі їм не допоможе; користь з’являється, коли він активний у супутньому редакторі, чий індекс агент може запитувати (Cursor Composer, Windsurf Cascade, Copilot Chat).

## Як це працює

Сервер завантажує найближчий до кожного файлу `intlayer.config.*`, щоб знайти скомпільовані словники. Конфігурація, словники та список вихідних файлів кешуються з коротким TTL і скидаються при зміні відстежуваного файлу (контенту, конфігурації чи зібраного словника).

На запит сервер розбирає документ (через [oxc](https://oxc.rs/)) і аналізує позицію курсора:

1. **На рядку ключа** (`useIntlayer("home")`) → повертає кожен файл контенту, що оголошує цей ключ, із позицією на рядку `key:`.
2. **На використанні поля** (`content.title`, деструктуризована властивість, `t('path.to.field')`, `<Trans>`, …) → зводить змінну назад до її словника й повертає відповідне поле у файлах контенту.
3. **З файлу контенту** → виконує зворотний пошук, переглядаючи джерела проєкту в пошуках місць виклику цього ключа або поля.

## Усунення несправностей

| Симптом                                     | Ймовірна причина                      | Рішення                                                                    |
| ------------------------------------------- | ------------------------------------- | -------------------------------------------------------------------------- |
| Нічого не відбувається                      | Сервер не запущено                    | Переконайтеся, що `@intlayer/lsp` встановлено і редактор його запускає     |
| Працює в редакторі, але не в Claude Code    | Плагін встановлено під час сесії      | Перезапустіть Claude Code, мовні сервери завантажуються під час старту     |
| Визначення для ключа не знайдено            | Словники не зібрано                   | Виконайте `npx intlayer build` або запустіть dev-сервер                    |
| Усі ключі позначені як неоголошені          | Конфігурацію не розв’язано            | Перевірте, що `intlayer.config.ts` (або `.js`) є в корені проєкту          |
| У монорепозиторії використано не той проєкт | Немає конфігурації в пакеті           | Додайте `intlayer.config.*` до кожного пакета, що оголошує власний контент |
| Сервер падає при запуску                    | Застара версія Node.js                | Потрібен Node.js ^20.19 або ≥ 22.12                                        |
| Немає попереднього перегляду значень у Zed  | Inlay hints за замовчуванням вимкнено | Задайте `inlay_hints.enabled` значення `true`                              |

У VS Code сервер пише логи у **Вигляд → Вивід → «Intlayer LSP»** це допомагає з’ясувати, яку конфігурацію було розв’язано і скільки словників знайдено.

## Поширені запитання

<FAQ>

<Question title="Чи замінює language server Intlayer сервер мови TypeScript?">

Ні. Обидва працюють паралельно з тими самими файлами. TypeScript далі відповідає за типи, помилки та імпорти, а `intlayer-lsp` додає те, що залежить від ваших словників: перехід від ключа до його файлу `.content`, пошук компонентів, які читають поле, попередній перегляд перекладів і позначення неоголошених ключів.

</Question>

<Question title="Чи можна використовувати Intlayer LSP з викликами `react-i18next` або `next-intl`?">

Так, він розпізнає виклики `useTranslation`, `useTranslations` та `getTranslations`. Він резолвить їх за словниками Intlayer, тож проєкту потрібні конфігурація Intlayer і зібраний контент, зазвичай через [compat-адаптер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/react-i18next.md). Окреме налаштування i18next або next-intl він самостійно не індексує.

</Question>

<Question title="Яка різниця між Intlayer LSP та MCP-сервером?">

LSP забезпечує навігацію кодом: визначення, посилання, hover, автодоповнення й діагностику в позиції курсора. [MCP-сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md) дає AI-асистенту інструменти для виклику, наприклад читання документації Intlayer або запуск build і fill. Можна встановити обидва, адже вони розв'язують різні задачі.

</Question>

</FAQ>
