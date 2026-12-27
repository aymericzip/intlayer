---
createdAt: 2025-06-07
updatedAt: 2026-12-26
priority: 6
title: "适用于 IDE 的 Intlayer 语言服务器（LSP）"
description: 了解 Intlayer 语言服务器如何为你的 IDE 和 AI 智能体带来转到定义、查找引用、悬停预览、键名自动补全与诊断能力。
keywords:
  - LSP
  - 语言服务器
  - Go to Definition
  - 自动补全
  - 诊断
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
    changes: "修复 Zed 配置，新增值预览以及 Vue、Svelte 和 Astro 支持"
  - version: 9.1.3
    date: 2026-08-10
    changes: "新增查找引用、悬停、自动补全与诊断"
  - version: 8.12.0
    date: 2026-06-01
    changes: "Release LSP"
author: aymericzip
---

# Intlayer LSP 服务器

**Intlayer 语言服务器**把 `useIntlayer("home")` 这样的调用与声明它的 `.content.ts` 文件双向关联起来。它实现了 [Language Server Protocol (LSP)](https://microsoft.github.io/language-server-protocol/)，因此你的 IDE 和 AI 智能体都可以使用它。

## 功能

| 功能             | 快捷键              | 说明                                                              |
| ---------------- | ------------------- | ----------------------------------------------------------------- |
| **转到定义**     | `F12` / `Cmd+点击`  | 从字典键或字段使用处跳转到内容文件中的声明                        |
| **查找所有引用** | `Shift+F12`         | 从内容文件出发，列出使用该键或字段的所有调用点                    |
| **悬停**         | 将光标悬停其上      | 无需离开当前文件即可预览字典的字段，或某个字段的翻译值            |
| **自动补全**     | `"` `'` `` ` `` `.` | 在 getter 内提示已声明的字典键，并在 `.` 之后或解构时提示内容字段 |
| **诊断**         | 自动                | 当某个键未在任何内容文件中声明时发出警告                          |
| **值预览**       | 自动                | 在行末显示每个字段在默认语言环境中的值                            |
| **未使用的内容** | 自动                | 淡化显示没有任何组件读取的字典和字段                              |

- **合并字典**：分散在多个内容文件中的键会按文件各返回一个结果。
- **支持 monorepo**：服务器会解析距离每个文件_最近的_ `intlayer.config.*`，因此同一工作区中的多个项目各自拥有独立的字典。
- **双向导航**：在内容文件中，跳转到定义会列出使用该键或字段的组件。
- **Vue、Svelte 和 Astro**：单文件组件通过其 script 块进行分析。

### 支持的调用

键既可以从位置字符串参数读取，也可以从选项对象（`{ namespace }`、`{ id }`）读取。

| 库                          | 调用                                                     |
| --------------------------- | -------------------------------------------------------- |
| **Intlayer**                | `useIntlayer`, `getIntlayer`                             |
| **i18next / react-i18next** | `useTranslation`, `getFixedT`, `t`, `Trans`              |
| **next-intl / use-intl**    | `useTranslations`, `getTranslations`, `createTranslator` |
| **react-intl**              | `formatMessage`, `FormattedMessage`                      |
| **Lingui**                  | `useLingui`, `t`, `Trans`, `_`                           |
| **vue-i18n**                | `useI18n`                                                |

支持的包：所有 `*-intlayer` 包（`next-intlayer`、`react-intlayer`、`vue-intlayer`、`svelte-intlayer`、`solid-intlayer`、`preact-intlayer`、`angular-intlayer`、`lit-intlayer`、`express-intlayer`、`hono-intlayer`、`fastify-intlayer`、`intlayer`），以及让你保留现有 i18n 语法的 compat 适配包。

> 服务器从构建产物中读取字典：请运行 `npx intlayer build`，或保持开发服务器运行。

## 安装

服务器以 `@intlayer/lsp` 中的 `intlayer-lsp` 可执行文件形式发布：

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

如果你的编辑器需要在 `PATH` 中找到 `intlayer-lsp`（Claude Code 插件以及下文中直接调用该可执行文件的配置就是如此），请全局安装（`npm install -g @intlayer/lsp`）。

## 配置

<Tabs defaultTab="vscode">
  <Tab label="VS Code" value="vscode">

安装 [Intlayer VS Code 扩展](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension)。语言服务器自 v8.12.0 起已内置并会自动启动，**无需任何配置**。

该扩展的其他功能：

- [VS Code 扩展文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)

  </Tab>
  <Tab label="Cursor / Windsurf" value="cursor">

[Cursor](https://www.cursor.com/) 和 [Windsurf](https://windsurf.com/) 是 VS Code 的分支：安装一次 [Intlayer VS Code 扩展](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension)，服务器便会自动启用，**无需任何配置**。

  </Tab>
  <Tab label="Claude Code" value="claude-code">

托管在 Intlayer 仓库中的 **Claude Code 插件**会把字典键作为符号来解析，而不必退回到 `grep`。

先把可执行文件放入 `PATH`，然后注册 marketplace 并安装插件：

```bash
npm install -g @intlayer/lsp

claude plugin marketplace add intlayer@github:aymericzip/intlayer
claude plugin install intlayer-lsp@intlayer
```

`install` 同时会启用该插件。**请重启 Claude Code**：语言服务器在启动时加载，因此在重启前插件不会生效。

之后 Claude Code 会在 `.ts`、`.tsx`、`.js`、`.jsx`、`.vue`、`.astro` 和 `.svelte` 文件上启动该服务器，并在浏览代码时使用 `goToDefinition`、`findReferences` 和 `hover`。

如果转到定义仍然没有反应，你使用的 Claude Code 版本可能通过一个开关来控制 LSP 工具：

```json fileName="~/.claude/settings.json"
{
  "env": {
    "ENABLE_LSP_TOOL": "1"
  }
}
```

  </Tab>
  <Tab label="Zed" value="zed">

Zed 只会启动由 Zed 本身或扩展注册的语言服务器，因此 `@intlayer/lsp` 需要 **Intlayer** 扩展。仅在设置中添加 `lsp.intlayer-lsp.binary` 条目（例如 `npx --yes @intlayer/lsp`）不会启动任何服务器。

请从 Zed 的 Extensions 页面安装 **Intlayer**。在其发布之前，请使用 `zed: install dev extension` 安装 [`apps/zed-extension`](https://github.com/aymericzip/intlayer/tree/main/apps/zed-extension)。dev 安装会编译扩展，因此需要通过 [rustup](https://rustup.rs) 安装 Rust 并添加 `wasm32-wasip2` target（`rustup target add wasm32-wasip2`）。

该扩展会从 npm 安装 `@intlayer/lsp`，保持其为最新版本，并使用 Zed 自带的 Node.js 二进制文件，与 Zed 的其他语言服务器一同启动它，无需任何设置。若要在代码中直接看到字段值，请开启 inlay hints：

```json fileName="~/.config/zed/settings.json"
{
  "inlay_hints": {
    "enabled": true,
    "show_type_hints": false,
    "show_parameter_hints": false
  }
}
```

`show_type_hints` 和 `show_parameter_hints` 对所有语言服务器生效。将它们设为 `false` 会隐藏 TypeScript 的类型和参数提示，同时保留 Intlayer 的值。

该扩展还会注册 Intlayer [MCP 服务器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md)，让 Zed 的 agent 可以阅读 Intlayer 文档并运行 CLI。请在 Agent Panel 设置中启用它。

要运行服务器的其他构建（例如本地 checkout），请设置 `lsp.intlayer-lsp.binary`。扩展随后会启动该命令而不是 npm 包；`arguments` 默认为 `["--stdio"]`：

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

使用 [nvim-lspconfig](https://github.com/neovim/nvim-lspconfig) 注册一个自定义服务器配置：

```lua fileName="~/.config/nvim/init.lua"
local lspconfig = require('lspconfig')
local configs = require('lspconfig.configs')

if not configs.intlayer_lsp then
  configs.intlayer_lsp = {
    default_config = {
      -- 用 npx 启动服务器，这样就不需要全局安装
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

重启 Neovim 后，在字典键上按 `gd` 会执行转到定义，按 `gr` 会执行查找引用。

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
  <Tab label="其他编辑器" value="other">

任何支持 LSP 的编辑器都可以运行 `@intlayer/lsp`。请将其指向：

- **可执行文件**：`npx @intlayer/lsp`，或 `intlayer-lsp` 可执行文件
- **传输方式**：stdio（标准）
- **能力**：`definitionProvider`、`referencesProvider`、`hoverProvider`、`completionProvider`（触发字符 `"` `'` `` ` `` `.`）、推送式诊断、`textDocumentSync: Incremental`
- **根目录匹配模式**：`intlayer.config.ts`、`intlayer.config.js`、`package.json`

确切的配置格式请查阅你所用编辑器的 LSP 文档。

  </Tab>
</Tabs>

## 关于终端 AI 智能体的说明

**Claude Code** 是一个真正的 LSP 客户端，参见上面的标签页。

**OpenAI Codex** 及大多数其他终端工具并不是 LSP 客户端：它们直接读写文件。单独运行服务器对它们没有帮助；真正的价值在于服务器在一个配套编辑器中处于活跃状态，而智能体可以查询该编辑器的索引（Cursor Composer、Windsurf Cascade、Copilot Chat）。

## 工作原理

服务器加载距离每个文件最近的 `intlayer.config.*`，以找到已编译的字典。配置、字典和源文件列表会以较短的 TTL 缓存，并在被监听的文件（内容、配置或已构建字典）发生变化时失效。

收到请求时，服务器会（通过 [oxc](https://oxc.rs/)）解析文档并检查光标位置：

1. **位于键字符串上**（`useIntlayer("home")`）→ 返回声明该键的每个内容文件，并定位到其 `key:` 所在行。
2. **位于字段使用处**（`content.title`、解构出的属性、`t('path.to.field')`、`<Trans>` 等）→ 将变量回溯到其字典，并返回内容文件中对应的字段。
3. **从内容文件出发** → 执行反向查找，扫描项目源码以寻找该键或字段的调用点。

## 故障排查

| 现象                                    | 可能原因             | 解决办法                                               |
| --------------------------------------- | -------------------- | ------------------------------------------------------ |
| 完全没有反应                            | 服务器未运行         | 检查是否已安装 `@intlayer/lsp`，以及编辑器是否会启动它 |
| 在编辑器中可用，在 Claude Code 中不可用 | 会话中途安装了插件   | 重启 Claude Code，语言服务器在启动时加载               |
| 找不到某个键的定义                      | 字典尚未构建         | 运行 `npx intlayer build`，或启动开发服务器            |
| 所有键都被报告为未声明                  | 配置未解析           | 确认项目根目录存在 `intlayer.config.ts`（或 `.js`）    |
| 在 monorepo 中使用了错误的项目          | 缺少各自的包级配置   | 为每个声明自有内容的包添加 `intlayer.config.*`         |
| 服务器启动时崩溃                        | Node.js 版本过低     | 需要 Node.js ^20.19 或 ≥ 22.12                         |
| Zed 中没有值预览                        | Inlay hints 默认关闭 | 将 `inlay_hints.enabled` 设为 `true`                   |

在 VS Code 中，服务器会将日志输出到 **查看 → 输出 → “Intlayer LSP”**，便于确认解析到的是哪份配置以及找到了多少字典。

## 常见问题

<FAQ>

<Question title="Intlayer language server 会取代 TypeScript language server 吗？">

不会。两者在同一批文件上并行运行。TypeScript 继续处理类型、错误和 import，`intlayer-lsp` 则补充依赖字典的功能：从 key 跳转到其 `.content` 文件、查找读取某字段的组件、预览翻译以及标记未声明的 key。

</Question>

<Question title="Intlayer LSP 能用于 `react-i18next` 或 `next-intl` 的调用吗？">

能，它识别 `useTranslation`、`useTranslations` 和 `getTranslations` 等调用。它根据 Intlayer 字典解析它们，因此项目需要 Intlayer 配置和已构建的内容，通常通过 [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/react-i18next.md)。它本身不会为独立的 i18next 或 next-intl 项目建立索引。

</Question>

<Question title="Intlayer LSP 和 MCP server 有什么区别？">

LSP 服务于代码导航：定义、引用、悬停、补全和光标处的诊断。[MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md) 给 AI 助手提供可调用的工具，例如读取 Intlayer 文档或运行 build 和 fill。两者满足不同需求，可以同时安装。

</Question>

</FAQ>
