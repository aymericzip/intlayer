---
createdAt: 2025-12-30
updatedAt: 2026-12-27
priority: 5
title: "intlayer init：在项目中配置 Intlayer"
description: "运行 intlayer init 将 Intlayer 添加到现有项目：它会检测你的框架或当前的 i18n 库，安装依赖包，写入配置并接入你的打包工具。"
keywords:
  - 初始化
  - CLI
  - Intlayer
  - AI
slugs:
  - doc
  - concept
  - cli
  - init
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "init ci 可生成 GitLab CI、Bitbucket Pipelines 和 Codeberg 流水线"
  - version: 10.0.0
    date: 2026-12-19
    changes: "写入内容规则，取代 `compiler.output` 和 sync 插件"
  - version: 9.12.1
    date: 2026-12-18
    changes: "新增 init editor。新增 init database。新增 init analytics"
  - version: 9.11.0
    date: 2026-12-09
    changes: "补充框架设置、i18n 库检测、交互式问题和 init repository 的文档"
  - version: 9.8.1
    date: 2026-11-13
    changes: "init 也会注册 lint / Prettier 插件；新增 init ai；在 TanStack 路由中忽略 .content 文件"
  - version: 9.5.13
    date: 2026-09-29
    changes: "init 仅安装依赖包并配置框架；为每个步骤新增专用子命令；没有终端时 --interactive 会失败"
  - version: 9.5.6
    date: 2026-09-21
    changes: "添加 init infra 子命令"
  - version: 8.6.4
    date: 2026-03-31
    changes: "添加 --no-gitignore 选项"
  - version: 7.5.9
    date: 2025-12-30
    changes: "添加 init 命令内容"
author: aymericzip
---

# 初始化 Intlayer

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

`intlayer init` 将 Intlayer 添加到现有项目。它会检测你的框架、包管理器以及你已经在用的 i18n 库，然后安装依赖包并为你写好配置。完成后，按照对应框架的指南声明你的内容。

其他一切（AI 翻译、CI workflows、代理 skills、MCP 服务器、编辑器工具、Studio、可视化编辑器、数据分析、数据库、基础设施）都是可选的：在 [`--interactive` 的清单](#交互模式)中选择，或者运行对应的[子命令](#逐步配置)。

## 目录

<TOC/>

## 它做了什么

在项目根目录运行时，`intlayer init` 会：

1. 为你的技术栈**安装依赖包**（如 `intlayer`、`react-intlayer`、`vite-intlayer`），并更新过时的 Intlayer 包。
2. **创建配置文件**：`intlayer.config.ts`，在 JavaScript 项目中为 `intlayer.config.mjs`。已有的配置文件绝不会被覆盖。
3. **配置 TypeScript**：将 Intlayer 类型（`.intlayer/**/*.ts`）添加到每个 `tsconfig.json`。
4. **更新 `.gitignore`**：在已有文件中添加生成的 `.intlayer` 文件夹（用 `--no-gitignore` 跳过）。
5. **接入你的框架**，参见[下表](#框架配置)。
6. **注册 lint 和格式化插件**：如果项目使用 ESLint (9+) 或 oxlint 进行 lint，或使用 Prettier 格式化，它会安装 `eslint-plugin-intlayer` / `prettier-plugin-intlayer` 并添加到你的配置中。对于无法安全修改的配置，它会输出需要粘贴的 snippet。

生成的配置只声明英语，或所找到的 JSON 消息文件对应的语言。在 `internationalization.locales` 中添加你的语言（[配置参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)）。

### 框架配置

| 框架                                                                            | `init` 的改动                                                                                                                                                        |
| ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Next.js App Router                                                              | 用 `withIntlayer()` 包裹 `next.config.ts`，创建 `proxy.ts`（Next.js 16 之前为 `middleware.ts`），将页面移到 `app/[locale]` 下，并用 `IntlayerProvider` 包裹根 layout |
| Next.js Pages Router                                                            | 用 `withIntlayer()` 包裹 `next.config.ts`                                                                                                                            |
| TanStack Start (React)                                                          | 在 `vite.config.ts` 中添加 `intlayer()`，忽略 `routes/` 中的 `.content` 文件，将路由移到 `{-$locale}` 下，并用 `IntlayerProvider` 包裹根文档                         |
| Vite 应用（React、Vue、Svelte、Solid、Preact、Lit、React Router、SvelteKit 等） | 在 `vite.config.ts` 中添加 `intlayer()` 插件，使用 TanStack Router 时忽略 `routes/` 中的 `.content` 文件                                                             |
| Nuxt                                                                            | 在 `nuxt.config.ts` 中添加 `nuxt-intlayer` 模块                                                                                                                      |
| Astro                                                                           | 在 `astro.config.mjs` 中添加 `intlayer()` 集成                                                                                                                       |
| React Native / Expo                                                             | 在 `metro.config.js` 中添加 Intlayer 的 Metro 插件，或创建该文件                                                                                                     |
| Express, Fastify, Hono, Elysia, NestJS （基于 Express）                         | 在服务器入口文件中注册 Intlayer 中间件                                                                                                                               |

- 只有当 locale 是 URL 的一部分时（[路由](#选项) `prefix-no-default` 或 `prefix-all`），页面和路由才会移到 locale 段下。
- 无法安全转换的代码保持不变：命令会输出需要手动添加的内容。
- `--no-framework-setup` 跳过项目配置：配置文件、`tsconfig.json`、`.gitignore` 和框架文件。

### 从其他 i18n 库迁移

如果项目已经在使用 i18n 库（i18next、react-i18next、next-intl、next-i18next、vue-i18n、`@nuxtjs/i18n`、react-intl、Lingui、svelte-i18n、ngx-translate 等），`init` 会改为在它背后接入 Intlayer：

- 安装对应的 `@intlayer/*` 兼容适配器
- 将原库移到 `devDependencies`，因为适配器在 bundle 中取代了它
- 创建 `intlayer.config.ts`，包含找到的 locale 以及指向你消息文件的[内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)，例如 `{ format: 'next-intl' }`
- 将适配器插件添加到 `vite.config.ts`、`astro.config.mjs`、`next.config.ts` 或 `nuxt.config.ts`
- 不改动你的路由、provider 和 layout

你的翻译调用照常工作。参见各个库的[迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration.md)。

## 交互模式

```bash
npx intlayer init --interactive
```

`--interactive`（`-i`）让你选择要配置的内容：

1. **配置步骤清单**，除 GitHub App、Chrome 扩展、可视化编辑器、数据分析、数据库和基础设施外全部预先勾选（lint 和 Prettier 仅在项目已使用时勾选）：
   - **Codebase**：依赖包、项目配置、AI 翻译、CI 流水线、GitHub App
   - **DevTools**：VS Code 扩展、lint 规则、Prettier 插件、Chrome 扩展
   - **编码助手**：AI skills、MCP 服务器、编辑器 LSP
   - **Studio**：Studio 登录、本地可视化编辑器、数据分析、数据库、git 仓库、基础设施（桌面应用或自托管）
2. Web 应用的 **locale 路由**，与 `--routing` 相同。
3. **你如何声明内容**，与 `--content` 相同：组织方式、格式，以及 JSON 目录的消息语法。

检测到已有的 i18n 库时，会跳过路由和内容相关的问题，因为它会保留自己的路由和目录。

`--interactive` 需要终端。没有终端时（AI 代理、CI 任务），命令会失败并列出应改为运行的[子命令](#逐步配置)。

## 选项

- `--project-root [projectRoot]`: 项目根目录。默认为从工作目录开始向上查找到的最近一个包含 `package.json` 的文件夹。
- `-i, --interactive`: 从清单中选择配置步骤，参见[交互模式](#交互模式)。
- `--routing <routing>`: locale 在 URL 中的呈现方式：
  - `prefix-no-default` (默认): `/about`, `/fr/about`
  - `prefix-all`: `/en/about`, `/fr/about`
  - `no-prefix`: `/about`，locale 来自 cookie 或 header
  - `search-params`: `/about?locale=fr`
  - `none`: 没有 proxy，也没有 locale 段，由你自行管理 locale
- `--content <layout>`: 你如何声明内容：
  - `multilingual`：组件旁的 `{fileName}.content.{ts,json}`，所有 locale 在一个文件中（`ts` 的默认值，`json` 使用一条内容规则）
  - `per-locale`：组件旁的 `{fileName}.{locale}.content.{ts,json}`（添加一条内容规则）
  - `centralized`：每个 locale 一个 `/locales/{locale}.{json,po}` 文件（添加一条内容规则）
  - `namespaces`：`/locales/{locale}/{namespace}.{json,po}` 文件（添加一条内容规则）
- `--content-format <format>`: 与 `--content` 一起使用。`multilingual` / `per-locale` 可选 `ts` 或 `json`，`centralized` / `namespaces` 可选 `json` 或 `po`。默认为前者。
- `--message-format <format>`：在 JSON 中与 `--content centralized` 或 `namespaces` 一起使用。文件的消息语法，写入规则的 `format`：`icu`（默认）、`i18next`、`vue-i18n` 或 `intlayer`。
- `--no-gitignore`: 不将 `.intlayer` 添加到 `.gitignore`。
- `--no-framework-setup`: 跳过项目配置。
- `--no-eslint`: 不启用 Intlayer 的 lint 规则。
- `--no-prettier`: 不添加 Intlayer 的 Prettier 插件。
- `--no-github-actions`: 与 `--interactive` 一起使用时，即使已勾选也不生成 CI 流水线。

## 逐步配置

`--interactive` 清单中的每个步骤都有自己的子命令。当值通过 flags 传入时，它们不会提问，因此可以在 AI 代理或 CI 任务中运行（`studio` 和 `repository` 仍会等待你在浏览器中操作）。

| 命令                                                                           | 配置内容                                                                                                                                                              |
| ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `intlayer init packages`                                                       | 安装缺失的 Intlayer 包并更新过时的包                                                                                                                                  |
| `intlayer init project [--routing <routing>] [--content <layout>]`             | 配置文件、TypeScript、`.gitignore` 以及[框架配置](#框架配置)                                                                                                          |
| `intlayer init ai [--provider <provider>] [--model <model>] [--api-key <key>]` | 安装 AI 提供商的 SDK，列出其模型，并将 API key 保存到 `.env`                                                                                                          |
| `intlayer init ci [--provider <provider>]`                                     | `github`、`gitlab`、`bitbucket` 或 `codeberg` 的 `fill` 和 `test` 流水线。默认取 `origin` remote 的托管平台                                                           |
| `intlayer init github-app`                                                     | 打开 [GitHub App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/github_app.md) 的安装页面，它会通过 pull request 添加相同的流水线。仅支持 GitHub 仓库 |
| `intlayer init vscode-extension`                                               | 在 `.vscode/extensions.json` 中推荐 Intlayer 扩展                                                                                                                     |
| `intlayer init lsp`                                                            | `.vscode/settings.json` 中的 Intlayer 语言服务器                                                                                                                      |
| `intlayer init eslint`                                                         | Intlayer lint 规则（ESLint / oxlint），前提是项目已在进行 lint                                                                                                        |
| `intlayer init prettier`                                                       | Intlayer Prettier 插件，前提是项目已在使用 Prettier 格式化                                                                                                            |
| `intlayer init skills [--platform <platform>] [--skills <skills…>]`            | 以 AI 代理 skills 形式提供的 Intlayer 文档                                                                                                                            |
| `intlayer init mcp [--platform <platform>] [--transport <stdio/sse>]`          | Intlayer MCP 服务器                                                                                                                                                   |
| `intlayer init extension [--browser <chrome/firefox>]`                         | 打开 Intlayer 浏览器扩展的商店页面                                                                                                                                    |
| `intlayer init studio`                                                         | 通过浏览器登录 Intlayer Studio，并将凭据保存到 `.env`                                                                                                                 |
| `intlayer init editor`                                                         | 将 `intlayer-editor` 安装为开发依赖项，并在配置中启用编辑器                                                                                                           |
| `intlayer init analytics`                                                      | 安装 `@intlayer/analytics`，统计实际展示的内容并对其进行 A/B 测试                                                                                                     |
| `intlayer init database`                                                       | 安装 `@intlayer/db` 和 `zod`，将应用数据存储在多语言表中                                                                                                              |
| `intlayer init repository`                                                     | 通过浏览器将你的 git 仓库连接到 Studio 项目，并设置其构建参数                                                                                                         |
| `intlayer init infra --mode <desktop/docker/compose>`                          | 桌面应用或自托管 stack                                                                                                                                                |

### 在 AI 代理或 CI 任务中运行

AI 代理的 shell 没有终端，因此无法回答提示。先运行默认命令，再运行你需要的子命令：

```bash
npx intlayer init
npx intlayer init skills --platform Claude
npx intlayer init mcp --platform Claude --transport stdio
```

没有终端时：

- 除非设置了 `--skills`（如 `--skills Usage Content React`），`init skills` 会安装与你的技术栈匹配的 skills。
- 除非设置了 `--platform`，`init skills` 和 `init mcp` 会使用检测到的 AI 平台（Claude Code、Cursor、VS Code、Windsurf 等），如果一个都没检测到，则失败并列出可用平台。
- 除非设置了 `--transport`，`init mcp` 使用 `stdio` 传输。
- `init infra` 需要 `--mode`；除非设置了 `--browser`，`init extension` 只输出商店链接。

MCP 服务器始终在项目内配置（对 Claude Code 而言在 `.mcp.json` 中）。

## 示例

```bash
# 为每个 URL 加上 locale 前缀
npx intlayer init --routing prefix-all

# 每个组件一个 .content.ts 文件，包含所有语言
npx intlayer init --content multilingual --content-format ts

# 使用 i18next 语法编写的集中式 JSON 目录
npx intlayer init --content centralized --message-format i18next

# monorepo 中的一个包
npx intlayer init --project-root ./apps/web

# 保持 .gitignore 不变
npx intlayer init --no-gitignore
```

### 配置基础设施（桌面应用或自托管）

```bash
npx intlayer init infra
```

先询问你想如何运行 Intlayer，然后下载并运行托管的安装程序（`https://intlayer.org/install.sh`，Windows 上为 `install.ps1`）：

- **桌面应用**：在你的机器上安装原生 dashboard，并连接到 Intlayer Cloud。
- **一体化 Docker**：dashboard + API + MongoDB + Redis + MinIO 在一个容器中。
- **Docker Compose**：每个服务一个容器，适合可扩展的自托管。

用 `--mode` 跳过菜单：

```bash
npx intlayer init infra --mode compose
```

安装程序的设置参见 [`init infra` 参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/infra.md)，各模式会配置哪些内容参见[自托管指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md)。

## 输出示例

在 Vite + React 项目中：

```bash
npx intlayer init
Checking Intlayer configuration...
Installing missing Intlayer dependencies...
✓ Installed: intlayer, react-intlayer, vite-intlayer
✓ Added .intlayer to .gitignore
✓ Updated tsconfig.json to include intlayer types
✓ Created intlayer.config.ts
✓ Updated vite.config.ts to include Intlayer plugin
✓ Intlayer init setup complete.
Next → Follow the instructions in the documentation to complete the setup:
https://intlayer.org/doc/environment/vite-and-react
```

## 常见问题

<FAQ>

<Question title="如何给现有的 Next.js、Vite 或 Nuxt 项目添加 i18n？">

在项目根目录运行 `npx intlayer init`。它会检测框架和 package manager，安装依赖，创建 `intlayer.config.ts`，更新 `tsconfig.json` 和 `.gitignore`，并接入 bundler 或 module。然后在 `internationalization.locales` 中添加语言并声明内容。无法安全修改的代码会保持原样，并打印出操作说明。

</Question>

<Question title="运行两次 intlayer init 安全吗？">

安全。该命令是幂等的：第二次运行会跳过已配置的部分，且永远不会覆盖现有的配置文件。它会升级过时的 Intlayer package。如果只想安装 package，而不改动配置文件、`tsconfig.json`、`.gitignore` 或框架文件，请传入 `--no-framework-setup`。

</Question>

<Question title="为什么 intlayer init --interactive 在 CI 或 AI agent 中失败？">

`--interactive` 清单需要终端来读取你的回答，而 CI job 和 agent shell 没有终端。请不带该 flag 运行 `npx intlayer init`，然后用子命令添加需要的步骤，例如 `intlayer init ci` 或 `intlayer init mcp --platform Claude`。通过 flag 传入的值不会再询问。

</Question>

</FAQ>

## 注意事项

- 该命令是幂等的：可以放心地重复运行，已配置的部分会被跳过。
- 已有的配置文件绝不会被覆盖。
- 没有 `include` 数组的 `tsconfig.json` 文件（带 references 的 solution 风格配置）会被跳过。
- 如果在项目根目录找不到 `package.json`，命令会报错退出。
