---
createdAt: 2026-12-29
updatedAt: 2026-12-29
priority: 9
title: "如何翻译你的应用：5 种方案对比（2027）"
description: "如何把应用翻译成多种语言：i18n 库、编译器、编程智能体、网站小组件还是翻译平台。对比各方案的优点、限制和步骤。"
keywords:
  - 如何翻译我的应用
  - 翻译应用
  - 把应用翻译成多种语言
  - 应用多语言化
  - 翻译网站
  - 应用翻译
  - AI 翻译
  - React
  - Next.js
  - Vue
  - Intlayer
  - 国际化
slugs:
  - blog
  - how-to-translate-an-app
author: aymericzip
---

# 如何把应用翻译成多种语言

要翻译一个应用，先把文本从代码中移出来，再翻译成各种语言，然后向每位用户显示对应的版本。如果是你自己维护的 Web 应用，请使用 i18n 库，并让 AI 写出第一版翻译。如果无法修改代码，就使用翻译小组件。

使用我开发的开源库 Intlayer，现有的 JavaScript 应用只需四条命令：

```bash
npx intlayer init     # 检测框架并安装依赖包
npx intlayer extract  # 把硬编码文本移到内容文件
npx intlayer fill     # 用 AI 翻译缺失的内容
npx intlayer test     # 列出仍然缺失的翻译
```

如果你的应用已经在使用 `next-intl`、`i18next` 或其他 i18n 库，可以[保留它，并在其上添加 Intlayer](#在现有-i18n-库之上添加-intlayer)。

<TOC/>

## 哪种方案适合你的应用

| 方案             | 示例                                                               | 适合                     | 主要限制                           |
| :--------------- | :----------------------------------------------------------------- | :----------------------- | :--------------------------------- |
| i18n 库          | `i18next`, `next-intl`, `react-intl`, `vue-i18n`, Lingui, Intlayer | 你自己维护的应用         | 文本必须移出组件                   |
| 编译器或提取工具 | Intlayer, Lingo.dev, `i18next-cli`                                 | 充满硬编码文本的现有应用 | 检测是启发式的，需要检查结果       |
| 编程智能体       | Claude Code, Cursor, Codex                                         | 替你完成配置             | 没有可运行的检查时，可能漏掉字符串 |
| 网站小组件或代理 | Weglot, Localize                                                   | 无法修改代码的网站       | 需要订阅，翻译存放在你的仓库之外   |
| 翻译平台         | Crowdin, Lokalise, Phrase, Tolgee, Intlayer Studio                 | 有译者的团队             | 应用中仍然需要 i18n 库             |

这些方案可以组合使用。常见的做法是：一个 i18n 库，用 AI 写初稿，再由一个人审阅重要页面。

原生移动应用有自己的格式：Xcode 的 String Catalogs、Android 的 `strings.xml` 以及 Flutter 的 ARB 文件。React Native 请参考 [React Native 与 Expo 指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_react_native+expo.md)。

## 应该自己写 i18n 方案吗

我建议使用现成的方案。每种语言一个 JSON 文件加一个 `t()` 函数，一个下午就能写完，也是了解 i18n 原理的有趣方式。但到了生产环境，你还得维护随之而来的一切：

- 语言检测、Cookie 和重定向
- 本地化 URL、`hreflang` 和站点地图
- 复数、日期、数字以及从右到左书写的语言
- 没有 hydration 错误的服务端渲染
- 只加载当前语言，让页面保持轻量
- 在用户之前发现缺失的翻译

i18n 库的维护者在这些问题上投入了多年时间。当其他用户报告 bug 或页面变慢时，你在下一次更新中就能得到修复。仅 Intlayer 就有约 9,000 次提交（2026 年 12 月为 8,980 次），其[测试和发布数据](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/is_intlayer_stable.md)也是公开的。`i18next` 从 2011 年维护至今。无论选择哪个库，你都是从这些成果出发，不必重做一遍。

## 1. 使用 i18n 库

i18n 库为每种语言各保存一份文本，并显示与用户匹配的那一份。它还会处理复数和日期，有些库还支持 `/fr/about` 这样的本地化 URL。

使用大多数库时，你要把每段文本替换成一个 key，并为每种语言维护一个 JSON 文件。使用 Intlayer 时，翻译就放在组件旁边的文件里：

```tsx fileName="src/Hero.content.ts"
import { t, type Dictionary } from "intlayer";

const heroContent = {
  key: "hero",
  content: {
    title: t({
      zh: "欢迎回来",
      en: "Welcome back",
      fr: "Bon retour",
      es: "Te damos la bienvenida de nuevo",
    }),
  },
} satisfies Dictionary;

export default heroContent;
```

```tsx fileName="src/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = () => {
  const { title } = useIntlayer("hero");

  return <h1>{title}</h1>;
};
```

根据框架选择库：

- [如何选择 React i18n 库](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/how_to_pick_react_i18n_library.md)
- [如何选择 Vue i18n 库](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/how_to_pick_vue_i18n_library.md)
- [如何选择 Svelte i18n 库](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/how_to_pick_svelte_i18n_library.md)
- [如何选择 Solid i18n 库](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/how_to_pick_solid_i18n_library.md)
- [Angular i18n 库对比](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/ngx-translate_vs_angular-i18n_vs_transloco_vs_intlayer.md)

## 2. 自动提取文本

在现有应用中，找出所有硬编码文本比翻译它们更费时间。有两类工具可以完成这项工作：

- 提取工具会一次性改写你的代码。`i18next-cli instrument` 用 `t()` 调用包裹文本，`intlayer extract` 则把文本移到内容文件中。
- 编译器在构建时运行，所以你可以继续在组件里写普通文本。[Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md) 和 Lingo.dev 都采用这种方式。

两者都要猜测哪些字符串对用户可见。请检查 diff，并准备自行处理只在运行时存在的文本，例如 API 错误。

- [让现有 Next.js 应用支持多语言](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/transform_existing_nextjs_app_using_compiler.md)
- [让现有 Vite 和 React 应用支持多语言](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/transform_existing_vite_react_app_using_compiler.md)
- [编译器与声明式 i18n 对比](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/compiler_vs_declarative_i18n.md)

## 3. 交给编程智能体

“翻译我的应用”是一个模糊的提示词。请写明目标语言、需要保留的词，以及能证明工作已完成的检查：

```md
Translate this app into French, Spanish and German.

1. Run `npx intlayer init`, then add the three locales to `intlayer.config.ts`.
2. Run `npx intlayer extract -f <files>` on the components that contain
   hardcoded text, and review the diff.
3. Translate the content files. Do not translate the product name.
4. Run `npx intlayer test` and continue until no translation is missing.
5. Build the app and open one page per language.
```

如果由智能体自己翻译文件，`intlayer fill` 所需的 API 密钥就用不上了。[智能体技能](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/agent_skills.md)和 [MCP 服务器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md)会为它提供最新文档。

- [AI 智能体应该推荐哪个 i18n 库](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/best_i18n_library_for_ai_agents.md)

## 4. 添加翻译小组件

小组件或代理翻译的是渲染后的页面，所以代码几乎不用改。它适合用建站工具搭建的营销网站，或没有人能重新部署的网站。

订阅前请确认三件事：价格如何随字数和语言数增长，每种语言是否有可被搜索引擎收录的独立 URL，以及取消订阅后翻译会怎样。对于需要登录的页面，还要看看该服务会读取哪些数据。

## 5. 在平台上与译者协作

翻译管理系统（TMS）为译者提供操作界面、审阅环节和历史记录。它与应用的翻译文件同步，但不负责显示，所以你仍然需要方案 1。

当有多人编辑文本时，它就值得使用。对于个人项目，Git 中的翻译文件就够了。

- [什么是翻译管理系统](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/translation_management_system.md)
- [JavaScript 应用的本地化工具](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/software_localization_tools.md)

## 在现有 i18n 库之上添加 Intlayer

你不必在现有 i18n 库和 Intlayer 之间二选一。有两种方式可以同时使用它们。

![Intlayer 与现有 i18n 库协同工作](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/interop.svg?raw=true)

**保留现有库，用 Intlayer 翻译。** 通过[内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)让 Intlayer 指向你的消息文件。`intlayer fill` 补全 JSON 或 PO 文件，`intlayer test` 找出缺漏，应用仍然运行在原来的库上。

**保留代码，替换引擎。** [兼容适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/index.md)提供与你的库相同的 API，并从 Intlayer 获取内容。你的 `useTranslations()` 或 `t()` 调用以及消息文件都保持不变，还可以逐个组件迁移到 `useIntlayer`。

`npx intlayer init` 会检测你的库、安装对应的适配器并写入配置。如果选择第一种方式，请改为参考你所用库的“不使用适配器”指南。

| 你的库          | 不使用适配器                                                                                         | 兼容适配器                                                                                      |
| :-------------- | :--------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------- |
| `next-intl`     | [指南](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/intlayer_with_next-intl.md)     | [适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/next-intl.md)     |
| `next-i18next`  | [指南](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/intlayer_with_next-i18next.md)  | [适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/next-i18next.md)  |
| `react-i18next` | [指南](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/intlayer_with_react-i18next.md) | [适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/react-i18next.md) |
| `i18next`       | [指南](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/intlayer_with_i18next.md)       | [适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/i18next.md)       |
| `react-intl`    | [指南](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/intlayer_with_react-intl.md)    | [适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/react-intl.md)    |
| `vue-i18n`      | [指南](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/intlayer_with_vue-i18n.md)      | [适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/vue-i18n.md)      |
| `@nuxtjs/i18n`  |                                                                                                      | [适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/nuxtjs-i18n.md)   |
| Lingui          |                                                                                                      | [适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/lingui.md)        |
| `svelte-i18n`   |                                                                                                      | [适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/svelte-i18n.md)   |
| `ngx-translate` |                                                                                                      | [适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/ngx-translate.md) |

Paraglide 没有适配器，但有[迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/migrate_from_paraglide_to_intlayer.md)。Weglot 这类小组件把翻译保存在自己的服务中，适配器无法读取。

## 逐步翻译现有应用

<Steps>
<Step number={1} title="配置项目">

在项目根目录运行：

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

然后列出你的语言和 AI 提供商：

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    provider: "anthropic",
    apiKey: process.env.ANTHROPIC_API_KEY,
    applicationContext: "Invoicing app for freelancers. Friendly tone.",
  },
};

export default config;
```

`applicationContext` 告诉模型你的应用是做什么的，这对翻译 "Save" 或 "Home" 这类短标签很有帮助。

</Step>
<Step number={2} title="提取文本">

```bash
npx intlayer extract
```

选择要转换的组件。先从一个页面开始，确认它仍能正常渲染，再处理其余页面。

</Step>
<Step number={3} title="翻译">

```bash
npx intlayer fill
```

![npx intlayer fill 命令把标题翻译成英语、法语和西班牙语](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

该命令翻译缺失的内容，并保留已有的翻译。token 费用由你直接付给 AI 提供商，也可以用 Ollama 运行本地模型。

</Step>
<Step number={4} title="检查结果">

```bash
npx intlayer test
```

请母语者阅读最重要的页面：首页、价格、结账和法律文本。还要留意文字溢出的按钮，因为德语或法语文本通常比英语长。

</Step>
<Step number={5} title="让用户和搜索引擎找到每种语言">

添加语言切换器，为每种语言设置独立的 URL，并声明 `hreflang` 链接。具体代码见你所用框架的指南。

- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_16.md)
- [Vite 与 React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_tanstack.md)
- [Vite 与 Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+vue.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nuxt.md)
- [SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_svelte_kit.md)
- [Angular](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_angular_21.md)
- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_astro.md)
- [hreflang 指南](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/hreflang_guide_multilingual_seo.md)

</Step>
</Steps>

## 常见问题

<FAQ>

<Question title="如何免费翻译我的应用？">

使用开源 i18n 库，自己编写翻译，或者交给你已经付费的编程智能体或本地模型。Intlayer 的库和 CLI 采用 Apache 2.0 许可证，免费使用；`intlayer fill` 支持 Ollama，因此无需支付 API 费用也能翻译。

</Question>
<Question title="不重写代码也能翻译应用吗？">

可以。编译器在构建时提取文本，组件里仍然是普通文本。小组件几乎不碰代码，但翻译会依赖外部服务。

</Question>
<Question title="ChatGPT 或 Claude 能翻译我的应用吗？">

可以，两者都能翻译你的翻译文件。把应用的用途和需要保留的词告诉模型，然后运行 `intlayer test` 之类的检查，因为模型在处理大文件时可能会漏掉字符串。

</Question>
<Question title="应该自己开发翻译系统，还是使用现成的库？">

凡是要上线的产品，都请使用现成的库。查找函数很快就能写好，但问题往往出在多语言 URL、Cookie、复数、服务端渲染和 SEO 上，而现有的库已经处理好了这些。

</Question>
<Question title="Intlayer 可以和 next-intl 或 i18next 一起使用吗？">

可以。Intlayer 可以补全现有的消息文件，由你的库继续渲染；也可以通过兼容适配器替换同一 API 背后的引擎。两种情况下，翻译调用都保持不变。

</Question>
<Question title="应该先把应用翻译成哪些语言？">

查看分析数据中的国家和浏览器语言，从已经带来用户的一两种语言开始。以后要新增语言，只需在配置中加一行，再运行一次 `intlayer fill`。

</Question>

</FAQ>
