---
createdAt: 2025-09-09
updatedAt: 2026-12-26
priority: 8
title: Intlayer 编译器 | 用于 i18n 的自动内容提取
description: "使用 Intlayer 编译器自动从组件中提取内容，让 Vite、Next.js 等项目的 i18n 更快完成。"
keywords:
  - Intlayer
  - 编译器
  - 国际化
  - i18n
  - 自动化
  - 提取
  - 速度
  - Vite
  - Next.js
  - React
  - Vue
  - Svelte
slugs:
  - doc
  - compiler
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: '用内容规则选择提取内容的去向。`compiler.output`、`compiler.noMetadata` 和 `compiler.dictionaryKeyPrefix` 被取代。提取无需输出路径即可工作，也可以写入 next-intl、i18next、vue-i18n、react-intl 或 Lingui 的消息文件。支持提取 Angular 模板和 Vue 的 Pug 模板，跳过 `translate="no"`，解析 Flow 文件，新增 `intlayer extract --check`'
  - version: 9.11.0
    date: 2026-12-09
    changes: "修正使用 `intlayer init --interactive` 设置编译器的提示"
  - version: 9.9.7
    date: 2026-12-02
    changes: "默认提取 `description`，新增 `extractAttributes`、`extractComponentProps` 和 `cache`，说明切换语言后模块级字符串的行为"
  - version: 9.7.4
    date: 2026-11-12
    changes: "Extract single capitalized words, add intlayer-ignore comment directives"
  - version: 8.2.0
    date: 2026-03-09
    changes: "更新编译器选项，添加 FilePathPattern 支持"
  - version: 8.1.7
    date: 2026-02-25
    changes: "更新编译器选项"
  - version: 7.3.1
    date: 2025-11-27
    changes: "发布编译器"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1230s
---

# Intlayer 编译器：用于 i18n 的自动内容提取

<iframe title="关于 i18n 的一切：Web 国际化完整指南" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1230&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## 什么是 Intlayer 编译器？

**Intlayer 编译器**用于自动化国际化（i18n）。它扫描源代码（JSX、TSX、JS、TS、Vue、Svelte、Astro，以及通过 `intlayer extract` 处理的 Angular 模板），提取内容并生成字典文件。内容仍与组件放在一起，Intlayer 负责保持字典同步。

![Intlayer 编译器将 Home.tsx 中的文本转换为 home.content.ts 文件](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/compiler.svg?raw=true)

## 为什么使用 Intlayer 编译器？

- **自动化**：消除手动将内容复制粘贴到字典中的步骤。
- **速度**：优化的内容提取，确保构建过程保持快速。
- **开发者体验**：将内容声明保留在使用它们的位置，提高可维护性。
- **实时更新**：接入模块热替换（HMR），开发过程中编辑过的组件会被重新提取。

请参阅[Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/compiler_vs_declarative_i18n.md)博客文章，了解更深入的比较。

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/compiler_vs_declarative_i18n.md)

## 为什么不使用 Intlayer 编译器？

编译器开箱即用，但有一些取舍：

- **启发式歧义**：编译器必须猜测哪些是用户可见的内容，哪些是应用逻辑（`className="active"`、状态码、产品 ID）。在复杂的代码库中，可能出现误报或遗漏的字符串，需要用注解和例外来修正。
- **仅静态提取**：提取依赖静态分析。仅在运行时存在的字符串（API 错误码、CMS 字段等）无法被发现或翻译，因此仍需要为它们准备运行时 i18n 策略。

有关更深入的架构比较，请参阅博客文章[Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/compiler_vs_declarative_i18n.md)。

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/compiler_vs_declarative_i18n.md)

如果想在完全掌控内容的同时实现 i18n 自动化，可以改用 `intlayer extract` 命令（参见 [CLI 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/extract.md)），或 Intlayer VS Code 扩展的 `Intlayer: extract content to Dictionary` 命令（参见 [VS Code 扩展文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)）。

- [CLI 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/extract.md)
- [VS Code 扩展文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)

## 使用方法

> 接入编译器最快的方式是 `npx intlayer init --interactive`：当它询问你如何声明内容时，选择一种布局，它就会写入对应的内容规则。参见 [`init` 命令参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/init.md)。在 Next.js 和 Vite 中，设置 `compiler.enabled` 后编译器即生效。没有任何规则时，提取的内容写入每个组件旁的 `./{{fileName}}.content.ts`。

<Tabs>
 <Tab value='vite'>

### Vite

在 Vite 应用（React、Vue、Svelte 等）中，编译器已包含在 `vite-intlayer` 的 `intlayer()` 插件里，无需单独注册插件。

#### 安装

```bash
npm install vite-intlayer
```

#### 配置

`intlayer()` 插件已经包含编译器。在 `intlayer.config.ts` 中设置 `compiler.enabled` 后即生效（参见下文[自定义配置](#自定义配置)）：

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [intlayer()],
});
```

> 独立的 `intlayerCompiler()` 插件仍然为高级设置导出。与 `intlayer()` 一起注册是安全的，编译器会自行去重并且只运行一次。

查看完整教程： [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+react.md)

- [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+react.md)

#### 框架支持

Vite 插件会自动检测并处理不同的文件类型：

- **React / JSX / TSX**：原生支持。

- **Vue**： 由 `@intlayer/vue-compiler` 处理，它包含在 `vue-intlayer` 中。

- **Svelte**： 由 `@intlayer/svelte-compiler` 处理，它包含在 `svelte-intlayer` 中。

- **使用 Pug 的 Vue**（`<template lang="pug">`）：通过项目为编译它而已安装的 `pug` 包读取。

无需额外的包：两个提取器都随你已安装的框架包一起提供。

 </Tab>
 <Tab value='nextjs'>

### Next.js

在 Next.js 上，编译器作为打包器 loader `next-intlayer/extractor-loader` 运行。`withIntlayer` 会在 Turbopack 和 webpack **两者**上注册它，因此无需编写 `babel.config.js`。

#### 安装

```bash
npm install @intlayer/babel
```

#### 配置

安装 `@intlayer/babel`，并用 `withIntlayer` 包装 `next.config.ts`，它会注册该 loader：

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({});
```

loader 处理 `.tsx`、`.jsx` 和 `.js` 文件（Next.js 16 之前的 Turbopack 仅处理 `.tsx` 和 `.jsx`），不处理 `.ts`。它在 `next-swc-loader` 之前运行，因此读取的是原始 JSX。每个文件编译时，其内容会被提取到 `.content` 文件并构建到 `.intlayer`。

</Tab>

 <Tab value="Babel">

### Babel

对于使用 Babel 的 Next.js 或其他基于 Webpack 的应用，可以通过 `@intlayer/babel` 插件配置编译器。

#### 安装

```bash
npm install @intlayer/babel
```

#### 配置

更新您的 `babel.config.js`（或 `babel.config.json`）以包含提取插件。我们提供了一个辅助函数 `getExtractPluginOptions`，用于自动加载您的 Intlayer 配置。

```js fileName="babel.config.js"
const {
  intlayerExtractBabelPlugin,
  intlayerOptimizeBabelPlugin,
  getExtractPluginOptions,
  getOptimizePluginOptions,
} = require("@intlayer/babel");

module.exports = {
  presets: ["next/babel"],
  plugins: [
    // 从组件提取内容到字典
    [intlayerExtractBabelPlugin, getExtractPluginOptions()],
    // 通过将 useIntlayer 替换为直接字典导入来优化导入
    [intlayerOptimizeBabelPlugin, getOptimizePluginOptions()],
  ],
};
```

随后，组件中的内容会在构建时被提取到字典中。

 </Tab>
</Tabs>

### 自定义配置

要自定义编译器行为，请修改项目根目录下的 `intlayer.config.ts` 文件。每个组件内容的去向、字典键和目标格式都由[内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)设置。运行 `npx intlayer config explain <component>` 查看应用于某个组件的规则。

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  /**
   * 提取内容的写入位置：最精确的 `code` glob 优先。
   * 没有规则时，写入每个组件旁的 `./{{fileName}}.content.ts`。
   */
  content: [
    {
      code: "src/**/*.tsx",
      content: ({ fileName }) => `./${fileName}.content.ts`,
    },
    {
      // 页面写入 next-intl 消息文件，每个组件一个键
      code: "src/app/**/*.tsx",
      format: "next-intl",
    },
  ],

  compiler: {
    /**
     * 指示是否应启用编译器。
     * 设置为 “build-only” 以在开发期间跳过编译器并加快启动速度。
     */
    enabled: true,

    /**
     * 指示在转换后是否应保存组件。
     *
     * - 如果为 `true`，编译器将重写磁盘中的组件文件。因此转换将是永久性的，编译器将跳过下一次进程的转换。这样，编译器可以在转换应用后被移除。
     *
     * - 如果为 `false`，编译器仅在构建输出中将 `useIntlayer()` 函数调用注入代码中，并保持基础代码库不变。转换将仅在内存中进行。
     */
    saveComponents: false,

    /**
     * 除内置的 `title`、`description`、`placeholder`、`alt`、`aria-label` 和 `label` 外，
     * 在每个元素上额外提取的属性。
     */
    extractAttributes: ["subtitle", "tooltip"],

    /**
     * 同时提取组件中类似文案的字符串 props
     * （`<SettingsRow hint="Shown in the sidebar" />`）。
     */
    extractComponentProps: false,

    /**
     * 在多次构建之间复用未更改组件的提取结果
     */
    cache: true,
  },
};

export default config;
```

### 编译器配置参考

在 `intlayer.config.ts` 的 `compiler` 块中设置以下选项：

- **enabled**:
  - _类型_: `boolean | 'build-only'`
  - _默认值_: `false`
  - _描述_: 指示是否应启用编译器。

- **saveComponents**:
  - _类型_: `boolean`
  - _默认值_: `false`
  - _描述_: 指示在转换后是否应保存组件。
    - 如果为 `true`，编译器会改写磁盘上的组件文件。修改是永久的，之后可以移除编译器。
    - 如果为 `false`，仅在构建产物中（内存里）注入 `useIntlayer()` 调用，源文件保持不变。

- **extractAttributes**:
  - _类型_: `string[]`
  - _默认值_: `undefined`
  - _描述_：在每个元素上提取的属性，作为内置 `title`、`description`、`placeholder`、`alt`、`aria-label` 和 `label` 的补充。适用于 React、Vue、Svelte 和 Angular 组件。
  - _示例_: `extractAttributes: ['subtitle', 'tooltip']`

- **extractComponentProps**:
  - _类型_: `boolean`
  - _默认值_: `false`
  - _描述_: 同时提取组件中类似文案的字符串 props，例如 `<SettingsRow hint="Shown in the sidebar" />`。
  - _注意_: 仅适用于首字母大写的元素（`SettingsRow`、`Menu.Item`）以及包含两个或更多单词的值。标识符和样式类 props 永远不会被提取：`className`、`variant`、`href`、`type`、`size`、`*Id`、`data-*`、`on*`…

- **cache**:
  - _类型_: `boolean`
  - _默认值_: `true`
  - _描述_：如果组件源码、编译器配置及其内容声明自上次构建以来没有变化，则复用其提取结果。结果保存在 `.intlayer/cache/compiler` 中。
  - _注意_: 编辑某个组件或其提取到的内容文件时，只会重新提取该组件。设为 `false` 可在每次构建时提取所有组件。

### 提取的属性

在 JSX、Vue、Svelte 和 Angular 模板中，编译器会提取每个元素上以下属性的字符串值：`title`、`description`、`placeholder`、`alt`、`aria-label` 和 `label`。

```tsx
<SettingsRow title="Theme" description="Choose how the app looks" />
// → <SettingsRow title={content.theme.value} description={content.chooseHowTheAppLooks.value} />
```

使用 `compiler.extractAttributes` 添加更多属性，或通过 `compiler.extractComponentProps` 让编译器挑选组件中类似文案的 props。要将某个值排除在字典之外，请用 `intlayer-ignore-next-line` 标记它（见下文）。

### 在模块级别声明的字符串

在组件外声明的字符串（常量、配置数组）只在模块加载时读取一次。因此编译器改为在每次访问时读取其字典，使它们跟随语言切换：

```ts fileName="src/settings/labels.ts"
export const SETTINGS = [{ id: "theme", label: "Theme" }];

// 编译为：
const content = () => getIntlayer("labels");
export const SETTINGS = [
  {
    id: "theme",
    get label() {
      return content().theme;
    },
  },
];
```

对象属性会变成 getter，函数在被调用时读取字典。在模块级只计算一次的值（`const LABEL = "Theme"` 或数组内的字符串）会保留当时的语言，构建时会在警告中列出它们。要让它跟随语言，请将其移到组件、函数或对象属性中。

### 从提取中排除字符串

编译器会提取所有看起来是用户文案的字符串，哪怕只是单个单词（`Save`、`Settings`、`Counter`）。它无法区分标签与专有名词或品牌名，因此请用注释指令标记：

- `intlayer-ignore-next-line`: 跳过下一行的字符串。放在 JSX、Vue 或 Svelte 元素上方时，也会跳过该元素的文本和属性。
- `intlayer-ignore-line`: 跳过其所在行的字符串。
- `intlayer-ignore-file`: 跳过整个文件。请将其放在文件顶部。

```tsx fileName="src/components/Author.tsx"
export const Author = () => {
  const brand = "Intlayer"; // intlayer-ignore-line

  return (
    <div>
      {/* intlayer-ignore-next-line */}
      <p title="John Doe">John Doe</p>
      <p>Written with {brand}</p>
    </div>
  );
};
```

在 Vue、Svelte 和 Angular 模板中，使用 HTML 注释：`<!-- intlayer-ignore-next-line -->`。在 Pug 模板中，使用 `//- intlayer-ignore-next-line`。

[VS Code 扩展](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md) 可以代你写入这些注释：在 React、Vue、Svelte 和 Angular 文件中，每个包含硬编码文本的行末尾都会显示 `Extract · Ignore`（启用编译器时显示 `Ignore`）。

- [VS Code 扩展](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)

标有 `translate="no"` 的元素会原样保留其文本和属性，适用于 JSX、Vue、Svelte 和 Angular 模板：

```html
<span translate="no">Intlayer</span>
```

ESLint 规则 `intlayer/no-raw-text` 读取相同的指令，因此被跳过的字符串也不会被报告。

### 填充缺失的翻译

用 CLI 找出缺失的翻译，然后补全：

```bash packageManager="npm"
npx intlayer test         # 测试是否存在缺失的翻译
```

```bash packageManager="yarn"
yarn intlayer test         # 测试是否存在缺失的翻译
```

```bash packageManager="pnpm"
pnpm intlayer test         # 测试是否存在缺失的翻译
```

```bash packageManager="bun"
bun x intlayer test         # 测试是否存在缺失的翻译
```

```bash packageManager="npm"
npx intlayer fill         # 填充缺失的翻译
```

```bash packageManager="yarn"
yarn intlayer fill         # 填充缺失的翻译
```

```bash packageManager="pnpm"
pnpm intlayer fill         # 填充缺失的翻译
```

```bash packageManager="bun"
bun x intlayer fill         # 填充缺失的翻译
```

### 提取

要从代码中提取内容，请运行：

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

在 Angular 项目中，`intlayer extract` 会连同模板一起改写每个组件，无论模板是内联（`template`）还是位于 `templateUrl` 文件中。类通过 signal 字段 `content = useIntlayer('key')` 读取内容：模板中用 `content().title`，方法中用 `this.content().title.value`。文本字段会变成 getter 以跟随语言；由代码赋值的字段保留构建时的语言。

### 在 CI 中检查

`intlayer extract --check` 在内存中提取所有组件，不写入任何内容。当文本在其字典中缺失（构建时提取），或组件中仍有待提取的文本（`compiler.saveComponents`）时，以退出码 1 结束。

```bash packageManager="npm"
npx intlayer extract --check
```

```bash packageManager="yarn"
yarn intlayer extract --check
```

```bash packageManager="pnpm"
pnpm intlayer extract --check
```

```bash packageManager="bun"
bun x intlayer extract --check
```

> 有关更多详细信息，请参阅 [CLI 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)

- [CLI 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)

## 常见问题

<FAQ>

<Question title="如何自动把硬编码字符串提取到翻译文件中？">

运行 `npx intlayer extract`，一次性把组件中的文本移到内容文件。如果希望每次构建时都执行，在 `intlayer.config.ts` 中设置 `compiler.enabled: true`：在 Vite 上由 `intlayer()` 插件处理提取，在 Next.js 上则在安装 `@intlayer/babel` 后由 `withIntlayer` 处理。默认情况下，每个组件旁边会生成一个 `.content.ts` 文件。

</Question>

<Question title="为什么有些硬编码文本没有被 Intlayer Compiler 提取？">

提取依赖静态分析，因此只在运行时存在的文本（例如 API 错误消息）无法被发现。自定义属性需要 `compiler.extractAttributes`，作为组件 prop 传入的长文本可能需要 `compiler.extractComponentProps`。同时检查是否有 `translate="no"` 或 `intlayer-ignore` 注释。在 Next.js 上，loader 不处理 `.ts` 文件。

</Question>

<Question title="Intlayer Compiler 会翻译我的内容吗？">

提取和翻译是两个步骤。compiler 把你的文本按你书写的语言移入字典。要添加其他语言，先运行 `npx intlayer test` 列出缺失的翻译，再用 [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/fill.md) 通过 AI 翻译。请像审查其他代码改动一样审查生成的翻译。

</Question>

<Question title="Intlayer Compiler 能写入 next-intl 或 i18next 的 JSON 文件吗？">

可以。带 `format` 的 content rule 会把提取出的文本写入 next-intl、i18next、vue-i18n、react-intl 或 Lingui 的消息文件，而不是 `.content.ts` 文件。你用 `code` glob 匹配组件，因此应用的某一部分可以保留现有的文件布局。参阅 [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)。

</Question>

</FAQ>
