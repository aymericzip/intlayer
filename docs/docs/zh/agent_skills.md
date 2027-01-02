---
createdAt: 2026-02-09
updatedAt: 2026-12-26
priority: 6
title: "面向 AI 编程代理的 Intlayer Agent Skills"
description: "为你的 AI 编程代理提供 Intlayer 技能：内容、元数据、站点地图和 Server Actions 的配置指南。"
keywords:
  - Intlayer
  - Agent Skills
  - AI 代理
  - 国际化
  - 文档
slugs:
  - doc
  - agent_skills
history:
  - version: 8.1.0
    date: 2026-02-09
    changes: "初始化历史"
author: aymericzip
---

# Agent Skills

## 设置

### 使用 CLI

`intlayer init skills` 是设置 Agent Skills 最简单的方法。它会检测您的环境，并安装您的平台所需的配置文件。

```bash packageManager="npm"
npx intlayer init skills
```

```bash packageManager="yarn"
yarn intlayer init skills
```

```bash packageManager="pnpm"
pnpm intlayer init skills
```

```bash packageManager="bun"
bun x intlayer init skills
```

### 使用 Vercel Skill SDK

```bash
npx skills add aymericzip/intlayer-skills
```

### 使用 VS Code 扩展

1. 打开命令面板 (Ctrl+Shift+P 或 Cmd+Shift+P)。
2. 输入 `Intlayer: Setup AI Agent Skills`
3. 选择您使用的平台（例如 `VS Code`、`Cursor`、`Windsurf`、`OpenCode`、`Claude Code`、`GitHub Copilot Workspace` 等）。
4. 选择您要安装的 Agent Skills（例如 `Next.js`、`React`、`Content`、`Compiler`、`Configuration`）。
5. 按 Enter 键。

## Agent Skills 列表

**intlayer-config**

- 让代理了解项目的 i18n 设置，从而准确配置语言区域、路由模式和回退策略。

**intlayer-cli**

- 让代理通过命令行自主管理翻译：审查缺失的翻译、构建词典并同步内容。

**intlayer-angular**

- 指导代理按照 Angular 最佳实践实现响应式 i18n 模式和信号。

**intlayer-astro**

- 涵盖 Astro 特有的服务端翻译和本地化路由模式。

**intlayer-content**

- 指导代理使用复数、条件和 markdown 等内容节点构建丰富、动态的本地化词典。

**intlayer-next-js**

- 涵盖 Next.js 服务端和客户端组件中的 i18n，包括 SEO 优化和本地化路由。

**intlayer-react**

- 涵盖任意基于 React 的环境中的声明式 i18n 组件和 hooks。

**intlayer-preact**

- 指导代理使用 `useIntlayer` hook 编写轻量级的本地化 Preact 组件。

**intlayer-solid**

- 利用 SolidJS 的细粒度响应性实现高性能的本地化内容。

**intlayer-svelte**

- 指导代理在 Svelte 和 SvelteKit 应用中使用 Svelte stores 和惯用语法编写响应式、类型安全的本地化内容。

**intlayer-remote-content**

- 让代理集成并管理远程内容，包括通过 Intlayer Studio 实现实时同步和远程翻译。

**intlayer-usage**

- 指导代理采用最高效的 i18n 项目结构和内容声明工作流。

**intlayer-vue**

- 涵盖 Vue 模式（包括 Composables 和 Nuxt 支持），用于本地化 Web 应用。

**intlayer-compiler**

- 代理直接在代码中编写可翻译字符串：内容自动提取，无需手动维护词典文件。

**intlayer-bundle-optimization**

- 指导代理通过 `build.purge` 移除未使用的字典字段，用 `build.minify` 缩短键名，并通过 `importMode` 选择字典的加载方式，从而减小打包体积。

**intlayer-dynamic-dictionaries**

- 指导代理将多个内容文件归到同一个字典键下，并在调用 `useIntlayer` 时用 `item` 选择集合中的条目，或用 `variant` 选择内容变体。

**intlayer-lit**

- 教代理使用 `useIntlayer` 和 `useLocale` ReactiveController 翻译 Lit Web 组件。

**intlayer-vanilla**

- 使代理能够通过 `vanilla-intlayer` 本地化纯 JavaScript / TypeScript 页面，无论是否使用打包工具。

**intlayer-remix**

- 为代理提供 Remix 3 路由中间件以及请求作用域的 `useIntlayer` / `useLocale` Hook。

**intlayer-backend**

- 使代理能够通过统一的中间件 + `t` / `getIntlayer` 模式，在 Express、Fastify、Hono、NestJS、AdonisJS 和 Elysia 中翻译服务器响应。

**intlayer-dev-tools**

- 让代理为您的代码搭建 Intlayer 工具链：用于检测硬编码字符串的 ESLint 规则、Language Server、VS Code 和 Chrome 扩展、MCP 服务器以及 CI/CD 翻译检查。

**intlayer-markdown**

- 教代理声明 Markdown 内容（`md()`、`.content.md` 文件、外部文件），并通过 MDX 组件、全局 `MarkdownProvider`、Suspense 和服务端解析进行渲染。

**intlayer-compat**

- 指导代理借助保留原有 API 的兼容适配器，从 i18next、react-i18next、next-intl、next-i18next、react-intl、vue-i18n 或 Lingui 迁移，无需重写翻译调用。

**intlayer-database**

- 指导代理用 Zod 声明多语言表，通过 `@intlayer/db` 读写数据，使用 Auto Fill 自动翻译多语言字段，并允许用户在浏览器中编辑自己的记录。

**intlayer-analytics**

- 指导代理使用 `@intlayer/analytics` 统计页面浏览量和内容曝光，通过 `useTracker` 跟踪目标，并按变体查看 A/B 测试结果。

**intlayer-feature-flags**

- 指导代理在 `intlayer.config.ts` 中声明带类型的功能开关，在任意框架中用 `useFlag` 或 `getFlag` 读取开关值，并通过 Live Content 在 Studio 中修改这些值，无需重新构建。

**intlayer-ab-testing**

- 指导代理对内容或代码进行 A/B 测试：声明实验、为每个分组编写一个变体、定向访客、跟踪目标并结束测试。

**intlayer-live-content**

- 指导代理配置、部署和调试 `intlayer live`，让 Studio 中的更改无需重新构建即可到达正在运行的应用。

## 常见问题

<FAQ>

<Question title="哪些 AI 编程 agent 可以使用 Intlayer Agent Skills？">

`intlayer init skills` 支持 Claude Code、Cursor、Windsurf、VS Code、GitHub Copilot、OpenCode、Cline、Continue、Roo Code、Kiro 等。它会尽可能自动检测你的平台，否则请手动指定：

```bash
npx intlayer init skills --platform Claude
```

</Question>

<Question title="Intlayer skills 安装在项目的什么位置？">

每个 skill 是一个包含 `SKILL.md` 文件的文件夹，放在你的 agent 的 skills 目录中：Claude Code 为 `.claude/skills`，Cursor 为 `.cursor/skills`，Windsurf 为 `.windsurf/skills`，GitHub Copilot 为 `.github/skills`。如果希望团队中的 agent 遵循相同的指令，请将它们提交到仓库。

</Question>

<Question title="升级 Intlayer 之后如何更新 Intlayer Agent Skills？">

运行 `npx intlayer upgrade`。除了迁移 package 和配置外，它还会刷新项目及其 workspaces 中已安装的 Intlayer skills。你也可以再次运行 `npx intlayer init skills`，添加第一次没有选择的 skills。参阅 [upgrade 命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/upgrade.md)。

</Question>

</FAQ>
