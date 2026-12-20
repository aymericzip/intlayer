---
createdAt: 2026-12-04
updatedAt: 2026-12-19
priority: 8
title: "Paraglide 被 GT 收购：2027 年应该迁移吗？"
description: "Paraglide JS 已加入 General Translation。了解如何迁移到 Intlayer，将文本写回组件，由编译器提取，并且只加载当前语言。"
keywords:
  - Paraglide
  - Paraglide JS
  - 迁移
  - General Translation
  - Intlayer
  - 编译器
  - TanStack Start
  - 国际化
  - i18n
  - Bundle 大小
  - 博客
slugs:
  - blog
  - migrate-from-paraglide-to-intlayer
author: aymericzip
---

# 为什么应考虑在 2027 年从 Paraglide JS 迁移？

Paraglide JS 曾是 TanStack 推荐的 i18n 库。TanStack Router 官方 i18n 指南和 `start-i18n-paraglide` 示例都基于它。

2026 年 11 月 16 日，Paraglide JS 加入 General Translation（GT）。它仍采用 MIT 许可证，现有应用仍能运行。但方向已经改变：[Paraglide README](https://github.com/opral/paraglide-js) 现在推荐使用 General Translation 翻译消息文件；若想把文本放回组件，GT 则建议使用自己的 SDK，[`gt-react` 或 `gt-next`](https://github.com/generaltranslation/gt)。

风险在于 Paraglide 的维护可能在未来数月下降。公告称项目由 GT 团队维护，却未说明创始人或 Paraglide.js 背后的 Inlang 公司加入 GT；过去的核心开发者几乎都已转赴其他公司。
此外，GT 自己也有要推广的 SDK，而它在 2026 年 12 月仍远未成熟（见下文）。虽然承诺修复 bug 和安全问题，路线图却指向 GT 的翻译 CLI、dashboard 和推理服务。[`@inlang/paraglide-js`](https://www.npmjs.com/package/@inlang/paraglide-js) 的 npm 周下载量从 151 万（11 月 7 至 13 日）降至 132 万（11 月 27 日至 12 月 3 日），约降 13%。后一时段包含美国感恩节周，因此部分下降属于季节因素。

如果你不想依赖以销售翻译为业务的公司，本指南可供参考。Intlayer 可在本机免费生成翻译，使用自己的 API key（OpenAI、Anthropic、Mistral 等），或在 Ollama、LM Studio 中运行的本地模型。

<TOC/>

## Paraglide 做对了什么

Paraglide 将每条消息编译为独立 JavaScript 函数（`m.hero_title()`）。页面只导入所调用的函数，因此 bundler 能移除其他页面的消息。在 [TanStack Start 基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/tanstack.md)中，Paraglide 的其他页面内容泄漏为 0%，而大多数库为每种语言发送一个大型 JSON。

- [TanStack Start 基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/tanstack.md)

## 代价是什么

每条消息函数会导入所有 locale 的文本：

```js fileName="paraglide/messages/_index.js"
export const hero_title = (inputs = {}, options = {}) => {
  const locale = options.locale ?? getLocale();

  if (locale === "en") return en.hero_title(inputs);
  if (locale === "fr") return fr.hero_title(inputs);
  // ...one branch per locale
};
```

法国访客会下载页面每个字符串的英语、西班牙语、德语等版本。两种 locale 时，一半翻译是无用负担；十种时，90% 的翻译内容从未显示。Paraglide 没有动态模式解决这一点，而逐条懒加载消息函数会造成数千次请求。

第二项成本是 `getLocale()`。没有 provider，每次 `m.key()` 调用都会重新解析 locale（cookie、存储、URL）。包含 200 个字符串的页面，每次渲染都会解析 200 次。

详见 [Intlayer 比 Paraglide 更轻吗？](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/is_intlayer_lighter_than_paraglide.md)。

- [Intlayer 比 Paraglide 更轻吗？](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/is_intlayer_lighter_than_paraglide.md)

## 更适合 Svelte，较不适合 React

Paraglide 将普通 JavaScript 生成到 codebase 中，同一结果适用于 Svelte、Vue、原生 JS 和 React。在 Svelte 模板中，`{m.hero_title()}` 是惯用写法，其 tree shaking 在 Svelte + Vite 基准测试中效果最好。

- 在 React 中，为每个字符串调用函数（`<>{m.hero_title()}</>`）可视为反模式。
- React 不知道结果依赖 locale，因此切换后不会重新渲染。Paraglide 的 `setLocale()` 默认重载整个页面。
- 每个组件的每次渲染都会重新调用函数，包括解析 locale。
- 富内容（句子中的链接或 `<strong>`）无法放进返回字符串的函数。

Intlayer 同样跨框架，但为各框架和元框架提供符合其渲染方式的专用集成：React context 与 Server Components、Vue refs、Svelte stores、Solid 与 Angular signals，以及 Next.js、Nuxt、SvelteKit、TanStack Start、React Router、Astro 和 Express、Hono 等服务端框架。

## General Translation 呢？

GT 是年轻的框架，业务是通过 CDN 提供 AI 翻译。我们分析了使用 `gt-react` 的生产应用（[T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/t3code_i18n_reverse_engineered.md)），发现：

- gzip 后 runtime 为 **38 KB**，约为 `react-i18next` 的两倍；
- 整个应用每个 locale 一个目录，法国用户加载的 **63%** 内容属于尚未打开的页面；
- 每个字符串发送**两次**：代码中的英文源文，以及目录中的翻译；
- 字符串以英文文本的 hash 为键，因此修正拼写错误会改变键。

- [T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/t3code_i18n_reverse_engineered.md)

如果你因 bundle 大小选择 Paraglide，GT 走的是相反方向。

## 为什么选择 Intlayer

Intlayer 也在使用位置导入字典，不会带入其他页面内容。通过 `importMode: "dynamic"`，还可只加载当前 locale，而 Paraglide 做不到。Provider 每次渲染只读一次 locale，而非每个字符串一次；编译器允许在 JSX 写普通文本，并在构建时提取。

TanStack Start，10 个页面，gzip 后：

| 配置                                | 页面 JS 平均值 | 相比基线    | 其他 locale 泄漏 | 其他页面泄漏 |
| ----------------------------------- | -------------- | ----------- | ---------------- | ------------ |
| 基线（无 i18n）                     | 111.0 KB       | -           | 0.0%             | 0.0%         |
| `paraglide`（任意策略）             | 125.1 KB       | +14.1 KB    | 49.7%            | 0.0%         |
| `intlayer`（`importMode: dynamic`） | **118.6 KB**   | **+7.6 KB** | **0.0%**         | **0.0%**     |

<I18nBenchmark framework="tanstack" packages="paraglide,intlayer" vertical/>

> 完整数据：[TanStack Start 基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/tanstack.md)、[Next.js 基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/nextjs.md)。

- [TanStack Start 基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/tanstack.md)
- [Next.js 基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/nextjs.md)

## 功能对比

| 功能                        | Intlayer                                                        | Paraglide JS                         | General Translation（`gt-react`、`gt-next`）      |
| --------------------------- | --------------------------------------------------------------- | ------------------------------------ | ------------------------------------------------- |
| **维护方**                  | Intlayer 团队（Apache-2.0）                                     | 2026 年 11 月起由 GT 团队维护（MIT） | 销售 AI 翻译的 GT（SDK 为 MIT）                   |
| **翻译靠近组件**            | ✅ 同目录内容文件，或编译器提取普通文本                         | ❌ 每个 locale 一个 JSON             | ⚠️ 源文内联，翻译在集中目录                       |
| **TypeScript 集成**         | ✅ 自动生成类型                                                 | ✅ 类型化消息函数                    | ⚠️ 没有可类型化的键（源文 hash）                  |
| **缺失翻译检测**            | ✅ 类型错误、构建警告、CI 中 `npx intlayer test`                | ⚠️ 回退到基础 locale                 | ⚠️ 回退到源文                                     |
| **富内容（JSX、Markdown）** | ✅ 直接支持                                                     | ⚠️ 仅字符串                          | ✅ `<T>` 内的 JSX                                 |
| **复数**                    | ✅ `plural()`、`enu()`                                          | ✅ 变体                              | ✅ `<Plural>`、`<Branch>`                         |
| **本地化路由**              | ✅ 内置（Next.js、Vite）                                        | ✅ `urlPatterns` 和路由重写          | ✅ `gt-next` middleware                           |
| **按页拆分内容**            | ✅ 按字典                                                       | ✅ 按消息（取决于 bundler）          | ❌ 整个应用每个 locale 一个目录                   |
| **仅加载当前 locale**       | ✅ `importMode: "dynamic"` 或 `"fetch"`                         | ❌ 每条消息包含全部 locale           | ⚠️ 一个目录加代码中英文源文                       |
| **解析 locale**             | ✅ provider 中一次                                              | ⚠️ 每次消息调用                      | ✅ provider 中一次                                |
| **runtime 大小（gzip）**    | ~5 KB                                                           | 1.8 KB，加生成到应用的 runtime       | ~38 KB                                            |
| **AI 翻译**                 | ✅ 免费，使用自己的 API key 或本地模型（Ollama、LM Studio）     | ⚠️ 非内置，文档推荐 GT 服务          | ⚠️ GT 付费托管服务                                |
| **可视化编辑器 / CMS**      | ✅ 本地编辑器和可选 CMS                                         | ⚠️ inlang 应用                       | ✅ GT 托管 dashboard                              |
| **VS Code 扩展**            | ✅ 跳转定义、提取、内联提示、重命名键                           | ⚠️ Sherlock（inlang），通过插件      | ❌ 未找到                                         |
| **LSP（Zed、Neovim 等）**   | ✅ `@intlayer/lsp`                                              | ❌ 无                                | ❌ 无                                             |
| **框架**                    | React、Next.js、Vue、Svelte、Angular、Solid、Astro、Lit、后端等 | 任意 JS 框架                         | React、Next.js、React Native、TanStack Start、Vue |

> runtime 大小来自 [TanStack Start 基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/tanstack.md)和 [T3 Code 分析](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/t3code_i18n_reverse_engineered.md)。另见 [VS Code 扩展](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)、[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/lsp.md) 和 [AI provider 配置](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)。

- [TanStack Start 基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/tanstack.md)
- [T3 Code 分析](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/t3code_i18n_reverse_engineered.md)
- [VS Code 扩展](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)
- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/lsp.md)
- [AI provider 配置](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)

## API 对应关系

| Paraglide JS                         | Intlayer                                               |
| ------------------------------------ | ------------------------------------------------------ |
| `project.inlang/settings.json`       | `intlayer.config.ts`                                   |
| `messages/{locale}.json`             | 组件普通文本（编译器）或 `.content.ts`                 |
| `m.hero_title()`                     | JSX 中 `Ship faster`，或 `content.title`               |
| `m.greeting({ name })`               | JSX 中 `Hello {name}`，或 `content.greeting({ name })` |
| `getLocale()` / `setLocale()`        | `react-intlayer` 的 `useLocale()`                      |
| `localizeHref()`                     | `intlayer` 的 `getLocalizedUrl()`                      |
| `server.ts` 的 `paraglideMiddleware` | 内置于 Vite 插件 `intlayer()`                          |
| 路由 `rewrite`（`deLocalizeUrl`）    | `{-$locale}` 路由段                                    |
| `urlPatterns`（本地化路径）          | `intlayer.config.ts` 的 `routing.rewrite`              |
| `paraglideVitePlugin`                | `vite-intlayer` 的 `intlayer()`                        |

## 逐步迁移

以下示例使用 TanStack Start 和 React。配合对应 Intlayer package，同样适用于 Next.js、Svelte、Vue 或 Astro。

<Steps>
<Step number={1} title="安装 Intlayer">

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

命令检测框架，安装 `intlayer`、`react-intlayer`、`vite-intlayer`，并创建 `intlayer.config.ts`。询问时选择 **Compiler**。

</Step>
<Step number={2} title="迁移 locale 并启用编译器">

从 `project.inlang/settings.json` 复制 locale：

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default", // /about, /fr/about
  },
  dictionary: {
    importMode: "dynamic", // load only the current locale
  },
  compiler: {
    enabled: true,
  },
  content: [
    // Write the extracted content next to each component
    {
      code: "**/*",
      content: ({ fileName, extension }) => `./${fileName}${extension}`,
    },
  ],
};

export default config;
```

</Step>
<Step number={3} title="替换 Vite 插件并移除 Paraglide middleware">

```ts fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    // paraglideVitePlugin({ project: "./project.inlang", outdir: "./src/paraglide" }),
    intlayer(),
    tanstackStart({
      router: {
        routeFileIgnorePattern:
          ".content.(ts|tsx|js|mjs|cjs|jsx|json|jsonc|json5|md|mdx|yaml|yml)$",
      },
    }),
    viteReact(),
  ],
});
```

`intlayer()` 插件包含 `paraglideMiddleware` 的 locale 检测和重定向功能，因此可删除 `src/server.ts`（或其中的 middleware 调用），以及 `src/router.tsx` 的 `rewrite` 块。

</Step>
<Step number={4} title="将路由移到 {-$locale} 下">

Paraglide 用路由重写移除 locale 前缀。Intlayer 改用可选路由段，因此 TanStack Router 了解 locale，类型化链接也能继续工作：

```bash
src/routes/
├── __root.tsx
└── {-$locale}/
    ├── route.tsx      # Validates the prefix, renders <IntlayerProvider>
    ├── index.tsx      # / and /fr
    └── about.tsx      # /about and /fr/about
```

[TanStack Start 指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_tanstack.md)包含完整的 `route.tsx`、根布局、本地化链接和 locale 切换器。

- [TanStack Start 指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_tanstack.md)

</Step>
<Step number={5} title="把字符串放回组件">

将每个 `m.key()` 调用替换为它返回的英文文本：

```tsx fileName="src/components/Hero.tsx"
// Before
import { m } from "../paraglide/messages.js";

export const Hero = ({ name }: { name: string }) => (
  <section>
    <h1>{m.hero_title()}</h1>
    <p>{m.hero_greeting({ name })}</p>
    <input placeholder={m.hero_search_placeholder()} />
  </section>
);
```

```tsx fileName="src/components/Hero.tsx"
// After
export const Hero = ({ name }: { name: string }) => (
  <section>
    <h1>Ship your app in every language</h1>
    <p>Hello {name}, welcome back</p>
    <input placeholder="Search the docs" />
  </section>
);
```

组件不再导入消息或引用键。大型 codebase 可给编码代理以下提示：

```text
从此项目移除 Paraglide JS。对于每次来自 "paraglide/messages" 的消息函数调用
（m.key() 或 m.key({ ... })），用 messages/en.json 中的英文文本替换。
将其内联写入 JSX，或作为属性中的字符串字面量。把 {param} 占位符转成
JSX 表达式（{param}）或模板字面量。移除不再使用的 import。
暂时不要修改 messages/*.json。
```

</Step>
<Step number={6} title="让编译器提取内容">

运行开发服务器或构建。编译器检测组件中面向用户的文本（JSX 文本、`title`、`placeholder`、`alt`、`aria-label` 等），在每个组件旁写入内容文件，并在构建结果中用 `useIntlayer()` 替换文本。源文件保持原样。

```json fileName="src/components/Hero.content.json"
{
  "key": "hero",
  "content": {
    "shipYourAppInEveryLanguage": {
      "nodeType": "translation",
      "translation": { "en": "Ship your app in every language" }
    }
  }
}
```

使用 `intlayer-ignore-next-line` 注释可排除某个字符串（品牌名、ID）。参见[编译器文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md)。

- [编译器文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md)

</Step>
<Step number={7} title="恢复现有翻译">

此时提取文件只有英文。法语、西班牙语等翻译仍在 `messages/*.json`。删除前先复制它们：

```text
对 Intlayer 编译器生成的每个 *.content.json，在 messages/en.json 找到英文值，
从 messages/{locale}.json 取对应键，为各 locale 添加到 "translation" 下。
将 {param} 占位符转换成 {{param}}。
```

然后检查是否缺失，并使用自己的 API key 或本地模型翻译剩余内容：

```bash packageManager="npm"
npx intlayer test   # list missing translations
npx intlayer fill   # translate what's missing
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

</Step>
<Step number={8} title="移除 Paraglide">

删除 `project.inlang/`、`messages/`、`src/paraglide/` 和依赖 `@inlang/paraglide-js`。打开 bundle 可视化工具，每页现在应只含自身内容和一种 locale。

</Step>
</Steps>

## 更喜欢显式内容文件？

编译器是可选的。若想自己编写内容文件，可在组件旁声明：

```ts fileName="src/components/Hero.content.ts"
import { insert, t, type Dictionary } from "intlayer";

export default {
  key: "hero",
  content: {
    title: t({
      zh: "用各种语言发布你的应用",
      en: "Ship your app in every language",
      fr: "Publiez votre app dans toutes les langues",
    }),
    greeting: insert(
      t({
        zh: "你好 {{name}}，欢迎回来",
        en: "Hello {{name}}, welcome back",
        fr: "Bonjour {{name}}, bon retour",
      })
    ),
  },
} satisfies Dictionary;
```

```tsx fileName="src/components/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = ({ name }: { name: string }) => {
  const { title, greeting } = useIntlayer("hero");

  return (
    <section>
      <h1>{title}</h1>
      <p>{greeting({ name })}</p>
    </section>
  );
};
```

运行 `npx intlayer extract` 可一次性把现有组件转换成内容文件。参见[编译器与声明式 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/compiler_vs_declarative_i18n.md)以选择方式。

- [编译器与声明式 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/compiler_vs_declarative_i18n.md)

## 常见问题

<FAQ>

<Question title="Paraglide JS 仍有人维护吗？">

是。General Translation 表示 Paraglide 继续免费采用 MIT 许可证，并会修复 bug 和安全问题。新工作面向 GT 的翻译 CLI、dashboard 和推理服务。

</Question>

<Question title="能保留 messages/*.json 而不迁移吗？">

部分可以。使用 `format: "icu"` 的[内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)会把 `messages/{locale}.json` 读取为 Intlayer 字典，简单的 `{param}` 消息可以直接使用。Paraglide 的复数变体结构不同，需要用 [`plural()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/plurial.md) 重写。此外你仍会保留一个大字典，从而失去按页面拆分。

- [内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)
- [`plural()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/plurial.md)

</Question>

<Question title="本地化 URL 会变化吗？">

只要保留相同路由模式就不会。`prefix-no-default` 生成 `/about`、`/fr/about`，与 Paraglide 默认 `url` 策略一致。本地化路径（`/fr/a-propos`）通过 `routing.rewrite` 配置，参见[自定义 URL 重写](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/custom_url_rewrites.md)。

- [自定义 URL 重写](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/custom_url_rewrites.md)

</Question>

<Question title="能逐页迁移吗？">

可以。Paraglide 与 Intlayer 不共享 runtime，可在迁移组件期间并行运行。最后一个 `m.` import 消失后再删除 Paraglide。

</Question>

</FAQ>

## 延伸阅读

- [Intlayer 比 Paraglide 更轻吗？](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/is_intlayer_lighter_than_paraglide.md)
- [TanStack Start 与 Paraglide JS 的 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/i18n_using_tanstack-start_paraglide.md)
- [T3 Code i18n 逆向分析](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/t3code_i18n_reverse_engineered.md)
- [Intlayer 编译器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md)
- [Bundle 优化与 `importMode`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md)
