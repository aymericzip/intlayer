---
createdAt: 2025-09-09
updatedAt: 2026-12-19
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
    changes: '支持提取 Angular 模板和 Vue 的 Pug 模板，跳过 `translate="no"`，解析 Flow 文件，新增 `intlayer extract --check`'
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

**Intlayer 编译器** 是一个强大的工具，旨在自动化您应用程序中的国际化（i18n）流程。它会扫描您的源代码（JSX、TSX、Vue、Svelte）中的内容声明，提取它们，并自动生成所需的字典文件。这使您能够将内容与组件放置在一起，而 Intlayer 则负责管理和同步您的字典。

## 为什么使用 Intlayer 编译器？

- **自动化**: 消除了手动将内容复制粘贴到字典中的需要。

- **Speed**: 优化的内容提取，确保您的构建过程保持快速。

- **自动化**：消除手动将内容复制粘贴到字典中的步骤。
- **速度**：优化的内容提取，确保构建过程保持快速。
- **开发者体验**：将内容声明保留在使用它们的位置，提高可维护性。
- **实时更新**：支持模块热替换（HMR），在开发过程中即时反馈。

- **Live Updates**: 支持 Hot Module Replacement (HMR)，在开发过程中提供即时反馈。

请参阅[Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/compiler_vs_declarative_i18n.md)博客文章，了解更深入的比较。

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/compiler_vs_declarative_i18n.md)

## 为什么不使用 Intlayer 编译器？

编译器虽然提供了一个优秀的"开箱即用"的体验，但它也引入了一些你应该了解的权衡：

虽然编译器提供了出色的"开箱即用"体验，但它也引入了一些您应该了解的权衡：

- **启发式歧义**：编译器必须猜测什么是面向用户的内容，什么是应用程序逻辑（例如，`className="active"`、状态代码、产品 ID）。在复杂的代码库中，这可能导致误报或遗漏的字符串，需要手动注释和异常处理。
- **仅静态提取**：基于编译器的提取依赖于静态分析。仅在运行时存在的字符串（API 错误代码、CMS 字段等）无法被编译器单独发现或翻译，因此您仍然需要补充的运行时 i18n 策略。

有关更深入的架构比较，请参阅博客文章[Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/compiler_vs_declarative_i18n.md)。

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/compiler_vs_declarative_i18n.md)

作为替代方案，为了在保持对内容的完全控制的同时自动化您的 i18n 流程，Intlayer 还提供了自动提取命令 `intlayer extract`（请参阅[CLI 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/extract.md)），或 Intlayer VS Code 扩展的 `Intlayer: extract content to Dictionary` 命令（请参阅[VS Code 扩展文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)）。

- [CLI 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/extract.md)
- [VS Code 扩展文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)

## 使用方法

> 接入编译器最快的方式是 `npx intlayer init --interactive`：当它询问你如何声明内容时，选择使用 `.content` 文件的布局（多语言或按 locale 拆分），它就会为你设置 `compiler.output`。请参阅 [`init` 命令参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/init.md)。在 Next.js 和 Vite 中，只要设置了 `compiler.enabled` 并配置了 `compiler.output` 路径，编译器就会自动启用。

<Tabs>
 <Tab value='vite'>

### Vite

对于基于 Vite 的应用（React、Vue、Svelte 等），使用编译器最简单的方法是通过 `vite-intlayer` 插件。

#### 安装

```bash
npm install vite-intlayer
```

#### 配置

更新你的 `vite.config.ts`，以包含 `intlayerCompiler` 插件：

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [intlayer()],
});
```

> 独立的 `intlayerCompiler()` 插件仍然为高级设置导出。与 `intlayer()` 一起注册是安全的，编译器会自行去重并且只运行一次。

See complete tutorial: [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+react.md)

- [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+react.md)

#### 框架支持

Vite 插件会自动检测并处理不同的文件类型：

- **React / JSX / TSX**：原生支持。

- **Vue**： 由 `vue-intlayer/compiler` 处理，它包含在 `vue-intlayer` 中。

- **Svelte**： 由 `svelte-intlayer/compiler` 处理，它包含在 `svelte-intlayer` 中。

- **使用 Pug 的 Vue**（`<template lang="pug">`）：通过项目为编译它而已安装的 `pug` 包读取。

无需额外安装包：Vue 和 Svelte 的提取器已包含在项目中已安装的 `vue-intlayer` 和 `svelte-intlayer` 里。

 </Tab>
 <Tab value='nextjs'>

### Next.js

在 Next.js 中，编译器作为打包器加载器 `next-intlayer/extractor-loader` 运行。`withIntlayer` 会在 Turbopack 和 webpack **两者**中自动为您注册，无需编写 `babel.config.js`。

#### 安装

```bash
npm install @intlayer/babel
```

#### 配置

无需任何配置。只要您的 `next.config.ts` 经过 `withIntlayer`，安装 `@intlayer/babel` 就足以注册该加载器：

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({});
```

加载器在 `next-swc-loader` 之前运行于 `.tsx` 和 `.jsx` 文件上，因此它读取的是您原始的 JSX。组件中声明的内容会被提取到 `.content` 文件中，并在文件编译时构建到 `.intlayer` 中。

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

此配置确保在构建过程中，组件中声明的内容会被自动提取并用于生成字典。

 </Tab>
</Tabs>

### 自定义配置

要自定义编译器的行为，您可以更新项目根目录中的 `intlayer.config.ts` 文件。

````ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  compiler: {
    /**
     * 指示是否应启用编译器。
     * 设置为 “build-only” 以在开发期间跳过编译器并加快启动速度。
     */
    enabled: true,

    /**
     * 定义输出文件路径。替换 `outputDir`。
     *
     * - 以 `./` 开头的路径相对于组件目录解析。
     * - 以 `/` 开头的路径相对于项目根目录 (`baseDir`) 解析。
     *
     * - 在路径中包含 `{{locale}}` 变量将启用按语言分离开的字典生成。
     *
     * 示例：
     * ```ts
     * {
     *   // 在组件旁边创建多语言 .content.ts 文件
     *   output: ({ fileName, extension }) => `./${fileName}${extension}`,
     *
     *   // output: './{{fileName}}{{extension}}', // 使用字符串模板的等效写法
     * }
     * ```
     *
     * ```ts
     * {
     *   // 在项目根目录下创建按语言集中的 JSON 文件
     *   output: ({ key, locale }) => `/locales/${locale}/${key}.content.json`,
     *
     *   // output: '/locales/{{locale}}/{{key}}.content.json', // 使用字符串模板的等效写法
     * }
     * ```
     *
     * 变量列表：
     *   - `fileName`: 文件名。
     *   - `key`: 内容键。
     *   - `locale`: 内容语言。
     *   - `extension`: 文件扩展名。
     *   - `componentFileName`: 组件文件名。
     *   - `componentExtension`: 组件文件扩展名。
     *   - `format`: 字典格式。
     *   - `componentFormat`: 组件字典格式。
     *   - `componentDirPath`: 组件目录路径。
     */
    output: ({ fileName, extension }) => `./${fileName}${extension}`,

    /**
     * 指示在转换后是否应保存组件。
     *
     * - 如果为 `true`，编译器将重写磁盘中的组件文件。因此转换将是永久性的，编译器将跳过下一次进程的转换。这样，编译器可以在转换应用后被移除。
     *
     * - 如果为 `false`，编译器仅在构建输出中将 `useIntlayer()` 函数调用注入代码中，并保持基础代码库不变。转换将仅在内存中进行。
     */
    saveComponents: false,

    /**
     * 仅在生成的文件中插入内容。对于每种语言的 i18next 或 ICU MessageFormat JSON 输出非常有用。
     *
     * - `output: ({ locale, key }) => `./locale/${locale}/${key}.json`,`
     */
    noMetadata: false,

    /**
     * 字典键前缀
     */
    dictionaryKeyPrefix: "", // 为提取的字典键添加可选前缀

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
````

### 编译器配置参考

可以在 `intlayer.config.ts` 文件的 `compiler` 块中配置以下属性：

- **enabled**:
  - _类型_: `boolean | 'build-only'`
  - _默认值_: `true`
  - _描述_: 指示是否应启用编译器。

- **dictionaryKeyPrefix**:
  - _类型_: `string`
  - _默认值_: `''`
  - _描述_: 提取的字典键的前缀。

- **transformPattern**:
  - _类型_: `string | string[]`
  - _默认值_: `['**/*.{js,ts,mjs,cjs,jsx,tsx,vue,svelte}', '!**/node_modules/**']`
  - _描述_: (已弃用：请改为使用 `build.traversePattern`) 遍历代码进行优化的模式。

- **excludePattern**:
  - _类型_: `string | string[]`
  - _默认值_: `['**/node_modules/**']`
  - _描述_: (已弃用：请改为使用 `build.traversePattern`) 优化中排除的模式。

- **output**:
  - _类型_: `FilePathPattern`
  - _默认值_: `({ key }) => 'compiler/${key}.content.json'`
  - _描述_: 定义输出文件路径。替换 `outputDir`。处理动态变量，如 `{{locale}}`、`{{key}}`、`{{fileName}}`、`{{extension}}`、`{{format}}`、`{{dirPath}}`、`{{componentFileName}}`、`{{componentExtension}}`、`{{componentFormat}}`。可以设置为字符串（使用 `'my/{{var}}/path'` 格式）或函数。
  - _注意_: `./**/*` 路径相对于组件解析。`/**/*` 路径相对于 Intlayer 的 `baseDir` 解析。
  - _注意_: 如果路径中定义了语言，字典将按语言生成。
  - _示例_: `output: ({ locale, key }) => 'compiler/${locale}/${key}.json'`

- **noMetadata**:
  - _类型_: `boolean`
  - _默认值_: `false`
  - _描述_: 指示是否应在文件中保存元数据。如果为 true，编译器将不会保存字典的元数据（键、内容包装器）。
  - _注意_: 如果与 `loadJSON` 插件一起使用，则非常有用。
  - _示例_:
    如果为 `true`：
    ```json
    {
      "key": "value"
    }
    ```
    如果为 `false`：
    ```json
    {
      "key": "value",
      "content": {
        "key": "value"
      }
    }
    ```

- **saveComponents**:
  - _类型_: `boolean`
  - _默认值_: `false`
  - _描述_: 指示在转换后是否应保存组件。
    - 如果为 `true`，编译器将重写磁盘中的组件文件。转换将是永久性的，编译器随后可以被移除。
    - 如果为 `false`，编译器仅在构建输出中将 `useIntlayer()` 函数调用注入代码中，并保持基础代码库不变。转换将仅在内存中进行。

- **extractAttributes**:
  - _类型_: `string[]`
  - _默认值_: `undefined`
  - _描述_: 除内置的 `title`、`description`、`placeholder`、`alt`、`aria-label` 和 `label` 外，在每个元素上额外提取的属性。适用于 React、Vue 和 Svelte 组件。
  - _示例_: `extractAttributes: ['subtitle', 'tooltip']`

- **extractComponentProps**:
  - _类型_: `boolean`
  - _默认值_: `false`
  - _描述_: 同时提取组件中类似文案的字符串 props，例如 `<SettingsRow hint="Shown in the sidebar" />`。
  - _注意_: 仅适用于首字母大写的元素（`SettingsRow`、`Menu.Item`）以及包含两个或更多单词的值。标识符和样式类 props 永远不会被提取：`className`、`variant`、`href`、`type`、`size`、`*Id`、`data-*`、`on*`…

- **cache**:
  - _类型_: `boolean`
  - _默认值_: `true`
  - _描述_: 当组件的源码、编译器配置及其内容声明自上次构建以来均未更改时，复用该组件的提取结果，因此第二次构建不会再次提取相同的组件。结果存储在 `.intlayer/cache/compiler` 中。
  - _注意_: 编辑某个组件或其提取到的内容文件时，只会重新提取该组件。设为 `false` 可在每次构建时提取所有组件。

### 提取的属性

在 JSX、Vue 和 Svelte 模板中，编译器会提取每个元素上以下属性的字符串值：`title`、`description`、`placeholder`、`alt`、`aria-label` 和 `label`。

```tsx
<SettingsRow title="Theme" description="Choose how the app looks" />
// → <SettingsRow title={content.theme.value} description={content.chooseHowTheAppLooks.value} />
```

使用 `compiler.extractAttributes` 添加更多属性，或通过 `compiler.extractComponentProps` 让编译器挑选组件中类似文案的 props。要将某个值排除在字典之外，请用 `intlayer-ignore-next-line` 标记它（见下文）。

### 在模块级别声明的字符串

在组件外部声明的字符串（常量、配置数组）会在模块加载时被读取。编译器改为在每次访问时读取其字典，因此这些字符串会跟随语言切换：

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

对象属性会变为 getter，函数会在被调用时读取字典。在模块级别只计算一次的值，例如 `const LABEL = "Theme"` 或数组中的字符串，会保留当时的语言。构建时会在警告中列出这些字符串。将它们移入组件、函数或对象属性中，即可让它们跟随语言切换。

### 从提取中排除字符串

编译器会提取所有看起来像面向用户文本的字符串，包括 `Save`、`Settings` 或 `Counter` 这样的单个单词。它无法区分标签与专有名词或品牌名称，因此请用注释指令标记这些字符串：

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

[VS Code 扩展](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)会替您写入这些注释：在 React、Vue、Svelte 和 Angular 文件中，每个包含硬编码文本的行末尾都会显示 `Extract · Ignore`。

- [VS Code 扩展](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)

标有 `translate="no"` 的元素会原样保留其文本和属性，适用于 JSX、Vue、Svelte 和 Angular 模板：

```html
<span translate="no">Intlayer</span>
```

ESLint 规则 `intlayer/no-raw-text` 读取相同的指令，因此被跳过的字符串也不会被报告。

### 填充缺失的翻译

Intlayer 提供了一个 CLI 工具来帮助您填充缺失的翻译。您可以使用 `intlayer` 命令来测试并从代码中填充缺失的翻译。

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

Intlayer 提供了一个 CLI 工具来从您的代码中提取内容。您可以使用 `intlayer extract` 命令从代码中提取内容。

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

在 Angular 项目中，`intlayer extract` 会连同模板一起重写每个组件，模板可以是内联的（`template`）或位于 `templateUrl` 文件中。类通过 signal 字段 `content = useIntlayer('key')` 读取内容：模板使用 `content().title`，方法使用 `this.content().title.value`。文本字段会变成 getter 以跟随语言；代码重新赋值的字段则保留其创建时所用语言的文本。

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
