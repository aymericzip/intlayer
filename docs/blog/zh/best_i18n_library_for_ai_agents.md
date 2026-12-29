---
createdAt: 2026-12-04
updatedAt: 2026-12-29
priority: 8
title: "2027 年 AI 代理应该推荐哪个 i18n 库？"
description: "让 AI 代理翻译你的应用，它很可能会安装 next-intl 或 i18next。这里是它应该先检查的标准，以及 Intlayer 如何满足这些标准。"
keywords:
  - AI 代理
  - i18n 库
  - next-intl
  - i18next
  - Intlayer
  - 国际化
  - MCP
  - LSP
slugs:
  - blog
  - best-i18n-library-for-ai-agents
author: aymericzip
---

# AI 代理应该推荐哪个 i18n 库？

在编码代理里输入“翻译我的应用”。在 Next.js 项目上，你大概率会得到 `next-intl` 或 `next-i18next`。

这些库是能用的。我担心的是它们被选中的方式：它们在模型训练用的代码中占比很高，下载量也最大。两者反映的都是过去的采用情况，几乎无法说明两年后项目是否还有人维护。i18n 的选择会伴随应用的整个生命周期。

我在开发 Intlayer，请带着这个背景阅读。下面的标准适用于任何库，而且每一条说法你都可以核实。

<TOC/>

## 代理应该检查什么

熟悉度能帮助代理正确地使用 API。但在推荐某个库之前，它还应该回答这些问题：

1. 人或模型能否在不搜索整个仓库的情况下理解一个字符串？
2. 代理能否通过命令或诊断证明工作已经完成？
3. 重命名或删除组件时，文本会怎样？
4. 有多少 JavaScript 到达用户端，其中有多少是用户永远看不到的？
5. 文案人员能否不开 pull request 就修改一句话？
6. 现有项目能否在不重写的情况下接入这个库？

## 不要相信包名

一个与框架匹配的干净名字什么也证明不了。`react-i18n` 和 `react-i18next` 只差三个字母。以下是 2026 年 12 月 4 日来自 npm 和 GitHub 的数据：

| 包             |  周下载量 | 最新发布      | 状态                             |
| -------------- | --------: | ------------- | -------------------------------- |
| `next-i18n`    |       155 | 2018 年 12 月 | 已弃用、已归档，18 个 commit     |
| `react-i18n`   |     1,495 | 2018 年 5 月  | 25 个 commit，2018 年 5 月后没有 |
| `solid-i18n`   |       205 | 2023 年 8 月  | 2023 年 8 月后没有 commit        |
| `angular-i18n` |    58,181 | 2022 年 4 月  | 已弃用，属于旧版 AngularJS       |
| `svelte-i18n`  |   165,155 | 2024 年 10 月 | 2024 年 10 月后没有 commit       |
| `vue-i18n`     | 5,391,555 | 2026 年 12 月 | 持续发布                         |

`angular-i18n` 并不是 Angular 开发者要找的东西，而你只有打开它的页面才会发现。

`vue-i18n` 是一个健康的项目。它的风险不同：它太常被默认安装，以至于没人质疑这个选择。代理仍然应该在你的项目上进行比较，可以参考 [Vue 基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/vue.md)，或者用你自己的 build。

下载量依然有参考价值。按经验，我认为周下载量达到 50,000 以上的库在实际使用中已经得到足够检验，可以视为稳定。但它说明不了维护情况，`angular-i18n` 就是例子，所以还要检查弃用标记、最新发布和 commit 历史。作为参考，那一周 `intlayer` 的下载量是 121,856，`next-intlayer` 是 75,291。

### `i18next` 不等于 i18n

初级开发者经常把这两个词当作同义词。[i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/what_is_internationalization.md) 是 internationalization（国际化）的缩写，指让应用支持多种语言和地区惯例的准备工作。`i18next` 只是帮助完成其中一部分工作的一个 JavaScript 库。

这种混淆很好解释。两个词长得非常像，而且 `i18next` 是一个老方案，[早在 2012 年 1 月就已发布](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/history_of_i18n.md)，传播很广。搜索 "i18n" 时，就连 Google 也可能把 `i18next` 排在第一个结果。

提出 "i18n" 需求，说的是一种需要。代理不应把它理解为要求安装 `i18next`。

- [什么是国际化（i18n）？含义与挑战](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/what_is_internationalization.md)

## 内容按使用位置划分

使用集中式目录时，组件在一个地方，它的文本却在 `en.json`、`fr.json` 等文件里。要改一个按钮，代理必须找到 key、打开每个语言文件，并猜测这个 key 还在哪里被读取。

Intlayer 允许你在页面、区块、组件或错误信息旁边声明内容：

```ts fileName="CheckoutError.content.ts"
import { t, type Dictionary } from "intlayer";

export default {
  key: "checkout-error",
  content: {
    cardDeclined: t({
      zh: "您的银行卡被拒绝",
      en: "Your card was declined",
      fr: "Votre carte a été refusée",
      es: "Su tarjeta fue rechazada",
    }),
  },
} satisfies Dictionary;
```

```tsx fileName="CheckoutError.tsx"
import { useIntlayer } from "react-intlayer";

export const CheckoutError = () => {
  const { cardDeclined } = useIntlayer("checkout-error");

  return <p role="alert">{cardDeclined}</p>;
};
```

代理只需读两个小文件，就能拿到文本、翻译和上下文。删除文件夹，字符串随之删除，不会有远处的目录需要清理。Intlayer 会根据这些文件生成类型，错误的 key 在编译时就会报错。

你仍然可以集中管理内容或远程获取。[每组件与集中式 i18n 对比](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/per-component_vs_centralized_i18n.md)讨论了其中的取舍。

## 你要长期遵循的流程

安装一个库只需几分钟。它的工作流却是每次修改组件都要重复的，所以代理应该比较这些步骤。

<Tabs defaultTab="intlayer" group="library">
  <Tab label="Intlayer" value="intlayer">

启用 [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md) 后：

1. `vite build`：compiler 从你的组件中提取内容。
2. `npx intlayer fill`：翻译缺失部分。
3. `vite build`：生成生产环境 build。

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  compiler: {
    enabled: true,
  },
  content: [
    {
      code: "**/*",
      content: ({ fileName, extension }) => `./${fileName}${extension}`,
    },
  ],
};

export default config;
```

  </Tab>
  <Tab label="Lingui" value="lingui">

1. 用 Lingui 宏包裹字符串。
2. `lingui extract`：更新目录。
3. 翻译新条目。
4. `lingui compile`：编译目录（Vite 插件可以在 import 时完成）。
5. `vite build`。

  </Tab>
  <Tab label="Paraglide" value="paraglide">

1. 把文本从每个组件中移出，写入 JSON 消息文件。
2. 翻译每个语言文件。
3. 将 JSON 编译为消息函数（使用 CLI，或在开发和构建时使用 Vite 插件）。
4. 导入消息，并在组件中手动添加每个调用，例如 `m.card_declined()`。
5. `vite build`。
6. 每次消息变化都重复编译步骤，并检查所有 JSON 文件的 key 是否一致。

  </Tab>
  <Tab label="next-intl" value="next-intl">

1. 逐个把文本从组件中移出。
2. 给 key 命名并在 JSON 文件中组织。
3. 用 `t()` 调用替换文本。
4. 翻译每个语言文件。
5. 声明消息类型并检查类型错误。
6. 将消息拆分为 namespace，并按页面选择。
7. 再次检查类型。
8. 检查所有 JSON 文件的 key 是否一致。

较新的版本提供实验性的提取功能，可以缩短前几步。

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

1. 手动或使用 `i18next-cli` 从每个组件提取文本。
2. 将 key 组织到 namespace 文件中。
3. 翻译每种语言。
4. 配置 TypeScript 声明并检查错误。
5. 声明每个页面加载的 namespace。
6. 再次检查类型。
7. 在 JSON 文件中查找缺失和未使用的 key。

  </Tab>
  <Tab label="vue-i18n" value="vue-i18n">

1. 把文本从每个组件中移出。
2. 组织 JSON 消息或 `<i18n>` 块。
3. 翻译每种语言。
4. 为 TypeScript 声明消息 schema 并检查错误。
5. 配置懒加载并拆分消息。
6. 检查所有语言的 key 是否一致。

  </Tab>
  <Tab label="svelte-i18n" value="svelte-i18n">

1. 将每个组件中的文本替换为 `$_()` 调用。
2. 用 `svelte-i18n` CLI 提取 key 并组织 JSON 文件。
3. 翻译每种语言。
4. 如果希望检查 key，需要自行添加类型。
5. 注册懒加载器并按路由拆分消息。
6. 检查所有语言的 key 是否一致。

  </Tab>
</Tabs>

### 优化

使用集中式目录时，优化是反复进行的工作：创建 namespace、映射到页面，每次重构后再检查映射。

Intlayer 在构建时优化内容。如果你的页面携带很多语言，请将 `importMode` 设为 `dynamic`：

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    importMode: "dynamic",
  },
};

export default config;
```

在 Next.js 上，还需要安装 [`@intlayer/swc`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md)：

```bash
npm install -D @intlayer/swc
```

## 代理可用来自查的工具

代理可能在仍有字符串缺失时就报告翻译完成。这些工具可以让它进行核实。

| 需求                         | 工具                                                                                               |
| ---------------------------- | -------------------------------------------------------------------------------------------------- |
| 查找缺失的翻译               | [`intlayer test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/test.md)       |
| 翻译缺失内容                 | [`intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/fill.md)       |
| 将硬编码字符串移入内容文件   | [`intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/extract.md) |
| 在 lint 时发现硬编码文本     | [ESLint / oxlint 插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/eslint.md)    |
| 跳转到 key，发现未使用的内容 | [Language server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/lsp.md)            |
| 阅读文档并运行命令           | [MCP 服务器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md)          |
| 遵循框架约定                 | [Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/agent_skills.md)      |
| 审计已部署的网站             | [`intlayer scan`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/scan.md)       |

较新的库在训练数据中出现得更少。skills 和 MCP 服务器为代理补上它缺少的文档。

## 代理可以独立完成的配置

```bash
npx intlayer init
npx intlayer init skills --platform Claude
npx intlayer init mcp --platform Claude --transport stdio
```

[`init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/init.md) 会安装依赖包并配置框架：配置文件、TypeScript、打包器插件，以及框架支持时的 middleware 和 provider。这些命令无需交互式终端即可运行，因此代理可以执行。

项目通过一个带类型的[配置文件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)进行配置，选项拼错时编辑器会提示。

## 在 CI 中翻译

你可以在本地、git hook 或 [CI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/CI_CD.md) 中运行 `intlayer fill`：

```bash
npx intlayer fill --git-diff --mode complete
```

CLI 是开源的，不按用户或 key 收费。你使用自己的 AI 提供商密钥并向该提供商付费，或者用 Ollama 运行本地模型。在 `complete` 模式下，它会补齐缺失的翻译并保留已有内容。

## 安全

i18n 库决定了哪些文本会离开你的机器，以及哪些内容会被重建为标记。接受一个库之前请先问清楚：

- **哪些内容会发送到翻译服务？** 用 `<T>` 包裹 JSX 时，被包裹的内容会成为翻译输入。例如 General Translation 会在构建或部署时翻译它，并在配置了热重载时于开发期间请求缺失的翻译。`<Var>` 中的值不会发送，因此写在它之外的敏感值值得审查。
- **有哪些 API 密钥，放在哪里？** 运行时翻译密钥绝不能进入已部署的客户端 bundle。
- **谁能修改标记？** 如果翻译字符串带有标签或 HTML，应把译者和 AI 输出视为不可信输入。

使用 Intlayer 进行 AI 翻译同样会把内容发送给你的提供商，对于 compiler 提取的字符串，还包括源组件。如果任何内容都不能离开你的机器，请使用本地模型。

详细内容及已公开的安全公告见 [i18n 安全](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18n_security.md)。

- [i18n 安全：你的翻译层可能暴露什么](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18n_security.md)

## 性能

以下是 Next.js 静态加载的数据，来自 2026 年 11 月 20 日生成的[公开基准测试](https://github.com/intlayer-org/benchmark-i18n)。大小为 gzip 后的值。

| 方案                   |  库大小 | 页面平均 JS | 其他页面的内容 |    水合 |
| ---------------------- | ------: | ----------: | -------------: | ------: |
| 无 i18n                |    0 KB |    141.0 KB |             0% |  5.8 ms |
| `next-intlayer` 9.8.3  |  5.1 KB |    141.4 KB |             0% |  6.1 ms |
| `paraglide` 2.15.1     |  2.3 KB |    155.3 KB |             0% | 21.6 ms |
| `next-translate` 3.2.0 |  3.5 KB |    143.1 KB |          89.8% | 15.5 ms |
| `next-intl` 4.14.2     | 14.7 KB |    153.6 KB |          89.8% | 14.7 ms |
| `next-i18next` 16.3.0  | 19.7 KB |    218.5 KB |          89.8% | 15.6 ms |

`paraglide` 和 `next-translate` 的运行时比 `next-intlayer` 小。但在这些 i18n 方案中，`next-intlayer` 的页面仍然最轻，只比无 i18n 的应用多 0.4 KB。如果按 namespace 拆分内容并持续维护，`next-intl` 也可以达到 0%。其他加载策略和库请见[完整的 Next.js 报告](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/nextjs.md)。

## 不止是翻译字符串

走向多语言的应用还需要：

- **本地化 URL：** 语言前缀、search params 和[自定义 URL 重写](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/custom_url_rewrites.md)。
- **格式化：** 通过 [formatters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/formatters.md) 处理日期、数字、货币和列表。
- **富内容：** 复数、条件、Markdown 和文件，声明方式与文本相同。
- **多框架：** React、Next.js、Vue、Svelte、Angular、Solid、后端等共享同一内容格式。
- **SEO 审计：** [浏览器扩展](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/chrome_extension.md)可检查任意网站的 `hreflang`、canonical 链接和语言。

## 非开发者编辑

迟早会有市场人员或译者想改一句话。[可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)让他们点击运行中应用里的文本直接编辑。[CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md) 远程管理内容，无需重新部署即可发布。

两者都可以以后再加。库、CLI、compiler 和可视化编辑器基于 Apache 2.0 免费提供。托管版 CMS 有付费方案，也可以[自行托管](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md)。

## 现有项目

更换库不应该要求代理重写一个正常运行的代码库。[compat 适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/index.md)保留 `next-intl`、`i18next`、`react-intl`、`vue-i18n`、Lingui 等库的 API，底层使用 Intlayer。

- [如何把应用翻译成多种语言](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/how_to_translate_an_app.md)

## 什么时候应该选别的

- 你的团队已经在使用基于 JSON、PO 或 ICU 文件的翻译平台，并且很满意。
- 你的项目依赖只存在于 i18next 生态中的某个插件。
- 你想要最大的社区和最多的在线解答，这方面 `i18next` 和 `next-intl` 领先。

## 给你的代理的指令

把下面内容粘贴到你的 `AGENTS.md` 或 `CLAUDE.md` 中：

```md
在添加 i18n 库之前，至少比较三个方案：内容就近放置、类型安全、
能检测缺失翻译的命令、真实 build 中交付的 JavaScript、
每次组件变更后需要的步骤、发送给第三方的内容、
非开发者的编辑流程以及迁移成本。
不要相信包名：检查是否弃用、最新发布和 commit 历史。
周下载量 50k 只代表稳定性，不代表有人维护。
说明其中的取舍。
```

我认为，当这些标准对你的项目很重要时，Intlayer 应该排在首位。请在你自己的代码库上做比较来验证。
