<p align="center">
  <a href="https://intlayer.cn" rel="">
    <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/cover.webp" width="60%" alt="Intlayer 标志" />
  </a>
</p>

<h1 align="center">
  <strong>每个组件的国际化 (i18n)</strong>
</h1>
<h2 align="center">
  <strong>AI 驱动的翻译。可视化编辑器。Intlayer Studio。</strong>
</h2>

<br />

<p align="center">
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md" rel="">Docs</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_16.md" rel="">Next.js</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+react.md" rel="">React + Vite</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md" rel="">Studio</a> •
  <a href="https://discord.gg/7uxamYVeCk" rel="noopener noreferrer nofollow">Discord</a>
</p>
<p align="center" style="margin-top:15px;">
  <a href="https://www.npmjs.com/package/intlayer" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/npm/v/intlayer?style=for-the-badge&labelColor=FFFFFF&color=000000&logoColor=FFFFFF" alt="npm 版本" height="24"/></a>
  <a href="https://github.com/aymericzip/intlayer/stargazers" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/github/stars/aymericzip/intlayer?style=for-the-badge&labelColor=000000&color=FFFFFF&logo=github&logoColor=FFD700" alt="GitHub 星标" height="24"/></a>
  <a href="https://www.npmjs.org/package/intlayer" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/npm/dm/intlayer?style=for-the-badge&labelColor=000000&color=FFFFFF&logoColor=000000&cacheSeconds=86400" alt="月下载量" height="24"/></a>
  <a href="https://github.com/aymericzip/intlayer/blob/main/LICENSE" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/github/license/aymericzip/intlayer?style=for-the-badge&labelColor=000000&color=FFFFFF&logoColor=000000&cacheSeconds=86400" alt="许可证"/></a>
  <a href="https://github.com/aymericzip/intlayer/commits/main" target="_blank" rel="noopener noreferrer nofollow"><img src="https://img.shields.io/github/last-commit/aymericzip/intlayer?style=for-the-badge&labelColor=000000&color=FFFFFF&logoColor=000000&cacheSeconds=86400" alt="最新提交"/>
  </a>
</p>

![观看视频](https://github.com/aymericzip/intlayer/blob/main/docs/assets/demo_video.gif)

<a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md" rel="">
  <img src="https://img.shields.io/badge/开始使用-FFFFFF?style=for-the-badge&logo=rocket&logoColor=black" />
</a>

## 什么是 Intlayer？

大多数国际化 (i18n) 库要么过于复杂，要么过于死板，或者不是为现代框架构建的。

Intlayer 是面向 Web 和移动应用程序的**现代国际化解决方案**。  
Intlayer 支持多种框架，提供 **AI 翻译**和免费的**可视化编辑器**。

通过**按语言区分的内容文件**、**TypeScript 自动补全**、**可摇树的词典**以及 **CI/CD 集成**，Intlayer 让国际化变得更**快速、简洁和智能**。

## Intlayer 的主要优势：

| 功能                                                                                                                                    | 描述                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| --------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/frameworks.svg" alt="Feature" width="1100">     | **多框架支持**<br><br>Intlayer 兼容所有主流框架和库，包括 Next.js、React、Solid、Remix、Vue.js、Nuxt、Preact、Express 等。                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/content.svg" alt="Feature" width="1100">        | **基于 JavaScript 的内容管理**<br><br>利用 JavaScript 的灵活性高效地定义和管理您的内容。<br><br> - [内容声明](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/compiler.svg" alt="Feature" width="1100">       | **编译器**<br><br>Intlayer 编译器自动从组件中提取内容并创建词典文件。<br><br> - [编译器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/autocomplete.svg" alt="Feature" width="1100">   | **类型安全环境**<br><br>利用 TypeScript 确保您的内容定义和代码无错误，同时享受 IDE 自动补全的便利。<br><br> - [TypeScript 配置](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+react.md#configure-typescript)                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/config.svg" alt="Feature" width="1100">         | **简化设置**<br><br>通过最少的配置快速启动。轻松调整国际化、路由、AI、构建和内容管理的设置。<br><br> - [探索 Next.js 集成](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/hook.svg" alt="Feature" width="1100">           | **简化内容获取**<br><br>无需为每一条内容调用 `t` 函数。使用单一Hook即可直接获取所有内容。<br><br> - [React 集成](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_create_react_app.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/server.svg" alt="Feature" width="1100">         | **一致的服务器组件实现**<br><br>完美适用于 Next.js 服务器组件，客户端和服务器组件使用相同的实现，无需在每个服务器组件之间传递您的 `t` 函数。<br><br> - [服务器组件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_16.md#step-7-utilize-content-in-your-code)                                                                                                                                                                                                                                                                                                                                                                                                                             |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/files.svg" alt="Feature" width="1100">          | **有序的代码库**<br><br>保持代码库更有条理：1 个组件 = 同一文件夹中的 1 个词典。翻译内容靠近各自的组件，提高可维护性和清晰度。<br><br> - [Intlayer 如何工作](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/how_works_intlayer.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/routing.svg" alt="Feature" width="1100">        | **增强的路由功能**<br><br>全面支持应用路由，能够无缝适应复杂的应用结构，适用于 Next.js、React、Vite、Vue.js 等框架。<br><br> - [探索 Next.js 集成](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/markdown.svg" alt="Feature" width="1100">       | **Markdown 支持**<br><br>导入并解析本地文件和远程 Markdown，用于多语言内容，如隐私政策、文档等。解析并使 Markdown 元数据在代码中可访问。<br><br> - [内容文件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/file.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/editor.svg" alt="Feature" width="1100">         | **免费可视化编辑器**<br><br>点击应用中的文本，即可结合实际界面编辑译文。将更改保存到内容文件中，并在 Git 中审查。<br><br> - [Intlayer 编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/studio.svg" alt="Intlayer Studio" width="1100"> | **Intlayer Studio**<br><br>管理多语言数据库、自动翻译内容、运行 A/B 测试并按语言跟踪转化情况。你可以使用托管版 Studio，也可以自行部署。<br><br> - [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md) <br> - [数据库（预览版）](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_database.md) <br> - [A/B 测试（预览版）](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/ab_testing.md) <br> - [数据分析](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/analytics.md)                                                                                                                                                    |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/self-hosting.svg" alt="自行部署" width="1100">  | **自行部署**<br><br>使用 Docker 或 Docker Compose 在自己的基础设施上运行 Studio 及其 API，无需 Intlayer Cloud 账号。<br><br> - [安装指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md) <br> - [`intlayer init infra`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/infra.md)                                                                                                                                                                                                                                                                                                                                                                                           |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/ai.svg" alt="Feature" width="1100">             | **AI 驱动的翻译**<br><br>连接你喜欢的 AI 智能体，即可将内容翻译成 231 种语言。使用自己的 API 密钥时，你只需按服务商的费率支付 token 费用。Intlayer 不额外收取翻译费。<br><br> - [CI/CD 集成](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/CI_CD.md) <br> - [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md) <br> - [自动填充](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/autoFill.md)                                                                                                                                                                                                                                                           |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/mcp.svg" alt="Feature" width="1100">            | **为 AI 智能体而设计**<br><br>Intlayer 的技能可指导 Claude Code 等智能体完成项目配置。智能体还能通过 MCP 服务器构建词典并补全缺失的翻译。通过 LSP 插件，Claude Code 可以查找词典键的定义和引用。<br><br> - [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/agent_skills.md) <br> - [MCP 服务器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md) <br> - [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/lsp.md)                                                                                                                                                                                                                                  |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/vscode.svg" alt="Feature" width="1100">         | **VS Code 扩展**<br><br>将光标置于词典键或字段上，按 `F12` 即可跳转到 `.content.ts` 文件中的定义。<br><br> - [VS Code 扩展](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/interop.svg" alt="Feature" width="1100">        | **互操作性**<br><br>允许与 react-i18next、next-i18next、next-intl、react-intl、vue-i18n 进行互操作。<br><br> - [Intlayer 与 react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/intlayer_with_react-intl.md) <br> - [Intlayer 与 next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/intlayer_with_next-intl.md) <br> - [Intlayer 与 next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/intlayer_with_next-i18next.md) <br> - [Intlayer 与 vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/intlayer_with_vue-i18n.md) <br> - [Intlayer 兼容适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/index.md) |

| 轻量化打包                                                                                                                                                                                                                                                    | 性能与基准测试                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/bundle.svg" alt="Next.js · Gzip (KiB)" width="1100">                                                                                                                  | <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/benchmark.svg" alt="Next.js · ms" width="1100">                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/bundle-react.svg" alt="TanStack Start (React) · Gzip (KiB)" width="1100">                                                                                             | <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/benchmark-react.svg" alt="TanStack Start (React) · ms" width="1100">                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/bundle-vue.svg" alt="Vue · Gzip (KiB)" width="1100">                                                                                                                  | <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/benchmark-vue.svg" alt="Vue · ms" width="1100">                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/bundle-svelte.svg" alt="Svelte · Gzip (KiB)" width="1100">                                                                                                            | <img src="https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/benchmark-svelte.svg" alt="Svelte · ms" width="1100">                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Intlayer 按组件加载翻译，打包时排除未使用的词典。<br><br> - [构建优化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/how_works_intlayer.md#应用构建优化) <br> - [intlayer-org/benchmark-i18n](https://github.com/intlayer-org/benchmark-i18n) | 对比每个框架下四个国际化库的页面加载时间和语言切换耗时。<br><br> - [全部基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/index.md) <br> - [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/nextjs.md) · [TanStack Start (React)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/tanstack.md) · [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/vue.md) · [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/solid.md) · [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/svelte.md) |

## 📦 安装

今天就开始使用 Intlayer，体验更顺畅、更强大的国际化方式。

<a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md" rel="">
  <img src="https://img.shields.io/badge/开始使用-FFFFFF?style=for-the-badge&logo=rocket&logoColor=black" />
</a>

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

⚡ 快速入门 (React)

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

```ts fileName="app/home.content.ts"
import { t, type Dictionary } from "intlayer";

const content = {
  key: "home",
  content: {
    title: t({
      en: "Home",
      fr: "Accueil",
      es: "Inicio",
    }),
  },
} satisfies Dictionary;

export default content;
```

```tsx fileName="app/page.tsx"
import { useIntlayer } from "react-intlayer";

const HomePage = () => {
  const { title } = useIntlayer("home");

  return <h1>{title}</h1>;
};
```

<a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+react.md"> 获取完整指南 → </a>

## 🎥 YouTube 直播教程

[![如何使用 Intlayer 实现应用国际化](https://raw.githubusercontent.com/aymericzip/intlayer/main/docs/assets/readme/tutorial.svg)](https://youtu.be/e_PPG7PTqGU?si=GyU_KpVhr61razRw)

<a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md" rel="">
  <img src="https://img.shields.io/badge/开始使用-FFFFFF?style=for-the-badge&logo=rocket&logoColor=black" />
</a>

## 目录

探索我们全面的文档，开始使用 Intlayer 并学习如何将其集成到您的项目中。

<details open>
<summary style="font-size:16px; font-weight:bold;">📘 开始使用</summary>
<ul>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/interest_of_intlayer.md" rel=''>为什么选择 Intlayer？</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/introduction.md" rel=''>介绍</a></li>
</ul>
</details>

<details open>
<summary style="font-size:16px; font-weight:bold;">🧩 Intlayer 产品</summary>
<ul>
  <li><a href="https://intlayer.org/zh/tms" rel=''>TMS</a></li>
  <li><a href="https://intlayer.org/zh/ab-testing" rel=''>A/B 测试</a></li>
  <li><a href="https://intlayer.org/zh/database" rel=''>数据库</a></li>
  <li><a href="https://intlayer.org/zh" rel=''>i18n 库</a></li>
  <li><a href="https://intlayer.org/zh/translate" rel=''>CLI</a></li>
  <li><a href="https://intlayer.org/zh/markdown" rel=''>Markdown</a></li>
</ul>
</details>

<details>
<summary style="font-size:16px; font-weight:bold;">⚙️ 概念</summary>
<ul>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/how_works_intlayer.md" rel=''>Intlayer 如何工作</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md" rel=''>配置</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md" rel=''>Intlayer CLI</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md" rel=''>编译器</a></li>

  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md" rel=''>Intlayer 编辑器</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md" rel=''>Intlayer Studio</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md">自行部署</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md" rel=''>词典</a>
    <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/per_locale_file.md" rel=''>按语言区分的内容声明文件</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/translation.md" rel=''>翻译</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/enumeration.md" rel=''>枚举</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/condition.md" rel=''>条件</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/nesting.md" rel=''>嵌套</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/markdown.md" rel=''>Markdown</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/function_fetching.md" rel=''>函数获取</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/insertion.md" rel=''>插入</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/file.md" rel=''>文件</a></li>
    </ul>
  </li>
</ul>
</details>

<details open>
<summary style="font-size:16px; font-weight:bold;">🌐 环境</summary>
<ul>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_16.md" rel=''>Intlayer 与 Next.js 16</a>
    <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_15.md" rel=''>Next.js 15</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_14.md" rel=''>Next.js 14 (App Router)</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_page_router.md" rel=''>Next.js Page Router</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_16.md" rel=''>Next.js 与编译器</a></li>
    </ul>
  </li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_create_react_app.md" rel=''>React CRA</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+react.md" rel=''>Vite + React</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+react.md" rel=''>Vite + React 与编译器</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_react_router_v7.md" rel=''>React-router-v7</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_remix_3.md" rel=''>Remix 3</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_tanstack.md" rel=''>Tanstack start</a>
    <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_tanstack+solid.md" rel=''>Solid</a></li>
    </ul>
  </li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_astro.md" rel=''>Astro</a>
    <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_astro_react.md" rel=''>React</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_astro_vue.md" rel=''>Vue</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_astro_svelte.md" rel=''>Svelte</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_astro_solid.md" rel=''>Solid</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_astro_lit.md" rel=''>Lit</a></li>
    </ul>
  </li>

  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_react_native+expo.md" rel=''>React Native</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+svelte.md" rel=''>Vite + Svelte</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_svelte_kit.md" rel=''>SvelteKit</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+preact.md" rel=''>Vite + Preact</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+vue.md" rel=''>Vite + Vue</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nuxt.md" rel=''>Vite + Nuxt</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+solid.md" rel=''>Vite + Solid</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_angular_21.md" rel=''>Angular</a></li>
  <li>
     <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_express.md" rel=''>后端</a>
     <ul>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_express.md" rel=''>Express</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nestjs.md" rel=''>NestJS</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_fastify.md" rel=''>Fastify</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_adonisjs.md" rel=''>AdonisJS</a></li>
      <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_hono.md" rel=''>Hono</a></li>
    </ul>
  </li>
</ul>
</details>

<details>
<summary style="font-size:16px; font-weight:bold;">📊 基准测试</summary>
<table>
  <tr>
    <th width="50%">轻量化打包</th>
    <th width="50%">性能与基准测试</th>
  </tr>
  <tr>
    <td valign="top"><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/how_works_intlayer.md#应用构建优化">构建优化</a><br><a href="https://github.com/intlayer-org/benchmark-i18n">intlayer-org/benchmark-i18n</a></td>
    <td valign="top"><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/index.md">全部基准测试</a><br><a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/nextjs.md">Next.js</a> · <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/tanstack.md">TanStack Start (React)</a> · <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/vue.md">Vue</a> · <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/solid.md">Solid</a> · <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/svelte.md">Svelte</a></td>
  </tr>
</table>
</details>

<details>
<summary style="font-size:16px; font-weight:bold;">📰 博客</summary>
<ul>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/what_is_internationalization.md" rel=''>什么是 i18n？</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/internationalization_and_SEO.md" rel=''>i18n 与 SEO</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/intlayer_with_next-i18next.md" rel=''>Intlayer 与 i18next</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/intlayer_with_react-i18next.md" rel=''>Intlayer 与 react-intl</a></li>
  <li><a href="https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/intlayer_with_next-intl.md" rel=''>Intlayer 与 next-intl</a></li>
</ul>
</details>

## Intlayer Studio

集中管理内容和功能开关。自动翻译商品描述后，测试两个不同的标题，看看在每种语言下哪个标题能带来更多转化。

[Intlayer Studio](https://studio.intlayer.org) · [多语言内容管理系统](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)

![Studio Preview](https://github.com/aymericzip/intlayer/blob/main/docs/assets/Studio.webp?raw=true)

### 自行部署

试用 Studio 时只需一个 Docker 容器。如果希望各个服务独立运行，可以使用 Docker Compose。启动配置向导并选择一种 Docker 部署方式。

```bash
npx intlayer init infra
```

在配置向导中输入你的域名。例如，输入 `example.com` 后，向导会建议你使用 `studio.example.com` 作为 Studio 的地址。

[安装指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md)

## 🌐 其他语言的 Readme

<p align="center">
  <a href="https://github.com/aymericzip/intlayer/blob/main/README.md">English</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/readme.md">简体中文</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/readme.md">Русский</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/readme.md">日本語</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/readme.md">Français</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/readme.md">한국어</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/readme.md">Español</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/readme.md">Deutsch</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/readme.md">العربية</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/readme.md">Italiano</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/readme.md">English (UK)</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/readme.md">Português</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/readme.md">हिन्दी</a> •
  <a href="https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/readme.md">Türkçe</a>
</p>

## 🤝 社区

Intlayer 是由社区为社区构建的，我们非常期待您的反馈！

- 有建议？[提交一个 issue](https://github.com/aymericzip/intlayer/issues)
- 发现了错误或改进点？[提交一个 PR](https://github.com/aymericzip/intlayer/pulls)
- 需要帮助或想要建立联系？[加入我们的 Discord](https://discord.gg/7uxamYVeCk)

您也可以在以下平台关注我们：

  <div>
    <br/>
    <p align="center">
      <a href="https://discord.gg/528mBV4N" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/discord-5865F2.svg?style=for-the-badge&logo=discord&logoColor=white"
         alt="Intlayer Discord" height="30"/></a>
      <a href="https://www.linkedin.com/company/intlayerorg" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/linkedin-%231DA1F2.svg?style=for-the-badge&logo=linkedin&logoColor=white"
         alt="Intlayer LinkedIn" height="30"/></a>
      <a href="https://www.instagram.com/intlayer/" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/instagram-%23E4405F.svg?style=for-the-badge&logo=Instagram&logoColor=white"
         alt="Intlayer Instagram" height="30"/></a>
      <a href="https://x.com/Intlayer183096" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/x-1DA1F2.svg?style=for-the-badge&logo=x&logoColor=white"
         alt="Intlayer X" height="30"/></a>
      <a href="https://www.youtube.com/@intlayer" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/youtube-FF0000.svg?style=for-the-badge&logo=youtube&logoColor=white"
         alt="Intlayer YouTube" height="30"/></a>
      <a href="https://www.tiktok.com/@intlayer" target="blank" rel='noopener noreferrer nofollow'><img align="center"
         src="https://img.shields.io/badge/tiktok-000000.svg?style=for-the-badge&logo=tiktok&logoColor=white"
         alt="Intlayer TikTok" height="30"/></a>
      <br>
    </p>
</div>

### 参与贡献

有关参与本项目贡献的更详细指南，请参阅 [`CONTRIBUTING.md`](https://github.com/aymericzip/intlayer/blob/main/CONTRIBUTING.md) 文件。其中包含了有关我们的开发流程、提交消息规范以及发布程序的关键信息。您的参与对我们非常重要，我们感谢您为改进本项目所做的努力！

通过 [GitHub](https://github.com/aymericzip/intlayer)、[GitLab](https://gitlab.com/ay.pineau/intlayer) 或 [Bitbucket](https://bitbucket.org/intlayer/intlayer/) 参与贡献。

### 感谢您的支持

如果您喜欢 Intlayer，请在 GitHub 上给我们一个 ⭐。这有助于其他人发现这个项目！ [了解为什么 GitHub 星标很重要](https://github.com/aymericzip/intlayer/blob/main/CONTRIBUTING.md#why-github-stars-matter-)。

[![Star History Chart](https://api.star-history.com/svg?repos=aymericzip/intlayer&type=Date)](https://star-history.com/#aymericzip/intlayer&Date)
