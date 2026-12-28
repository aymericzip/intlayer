---
createdAt: 2026-12-19
updatedAt: 2026-12-27
priority: 8
title: "内容规则：Intlayer 在哪里读写你的翻译"
description: "用内容规则配置内容所在位置：.content 文件，next-intl、i18next、vue-i18n、react-intl 或 Lingui 消息文件，提取目标以及 AI fill 的写入位置。"
keywords:
  - 内容规则
  - 配置
  - 消息文件
  - next-intl
  - i18next
  - Lingui
  - 编译器
  - Fill
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - content-rules
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "规则的 `content` 可以更改 `.content` 扩展名，例如改为 `.i18n.ts`。为规则新增 `exclude`，取代 `system.excludedPath`；由最精确的规则决定排除什么。`code` 可指定项目之外或包中的代码，取代 `system.codeDir`。新增内容规则，取代 `content.contentDir`、`compiler.output`、`dictionary.fill` 和 sync 插件"
author: aymericzip
---

# 内容规则

`intlayer.config.ts` 的 `content` 字段告诉 Intlayer 你的内容在哪里。它取代了 v9 的 `content.contentDir`、`compiler.output`、`dictionary.fill` 以及 `syncJSON` / `syncPO` 插件。

每条规则最多回答三个问题：

- **`code`**：当[编译器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md)或 `intlayer extract` 提取字符串时，规则适用于哪些组件？
- **`content`**：这些组件的内容在哪里，或者应该读取哪些文件？
- **`fill`**：AI 翻译写到哪里？

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  content: [
    {
      code: "src/**/*.tsx",
      content: ({ componentName }) => `./${componentName}.content.ts`,
    },
    {
      code: "src/pages/**/*.tsx",
      format: "i18next",
      content: ({ locale, key }) => `/public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

<iframe title="由 AI 检查并补全的 i18n JSON 文件" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## 目录

<TOC/>

## 你可能不需要任何规则

没有 `content` 时，Intlayer 会读取项目中所有 `.content.*` 文件（`.ts`、`.tsx`、`.js`、`.json`、`.jsonc`、`.json5`、`.md`、`.mdx`、`.yaml`…），编译器会在每个组件旁写入 `./{{fileName}}.content.ts`（没有 TypeScript 的项目中为 `.content.js`）。

无论添加什么规则，`.content.*` 文件都会被读取，除非某条规则[更改了它们的扩展名](#更改扩展名)或[限定了它们的搜索位置](#示例)。`node_modules`、构建输出（`dist`、`build`、`.next`…）和测试文件默认被排除。

## 添加设计系统

要使用位于项目之外的设计系统的组件，请添加一条指定其代码的规则。项目的其余部分保持默认行为。

```ts fileName="intlayer.config.ts"
content: [{ code: "../../packages/design-system/src/**" }],
```

设计系统组件旁的 `.content` 文件也会被读取，编译器会把提取的内容写在它们旁边。已安装的包同理：`{ code: "@my-org/design-system/dist/**" }`。编译到 `dist` 或 `node_modules` 中的 `.content` 文件不会被读取，因此不会重复声明字典。

## 更改扩展名

通过一条覆盖整个项目的规则，将内容文件命名为 `.i18n.ts` 而不是 `.content.ts`：

```ts fileName="intlayer.config.ts"
content: [
  {
    code: "**/*",
    content: ({ componentName }) => `./${componentName}.i18n.ts`,
  },
],
```

该规则会取代默认行为：读取所有 `.i18n.*` 文件（`.i18n.ts`、`.i18n.json`、`.i18n.md`…），编译器写入 `.i18n.ts` 文件，`.content.*` 文件不再被读取。添加该规则时，请重命名已有文件。

如果 `code` 范围更窄，例如 `src/shop/**`，则在读取项目的 `.content.*` 文件之外，还会读取该文件夹中的 `.i18n.*` 文件。

路径以 `.json` 或 `.po` 结尾的规则描述的是消息文件，无论扩展名前面是什么；`.content.json` 除外，它仍是内容文件：`./{{key}}.i18n.json` 只包含消息。写成 `./{{fileName}}.i18n.{{format}}` 可以不限定格式。

## 排除文件

`exclude` 列出规则在其代码和内容中排除的路径。未设置时，应用默认列表。

```ts fileName="intlayer.config.ts"
content: [
  // 项目的其余部分
  { exclude: ["**/node_modules/**", "**/*.stories.*"] },
  // 设计系统保留默认列表
  { code: "../../packages/design-system/src/**" },
],
```

- 设置 `exclude` 会替换该规则的默认列表。
- 不带 `code` 的规则决定项目其余部分排除什么。
- 与 `.gitignore` 一样，名称（`generated`）适用于任意层级，路径（`src/legacy/**`）则从项目根目录开始。
- `code` 或 `content` 的 glob 所起始的文件夹，即使位于被排除的文件夹内也会被读取（`node_modules/@my-org/ui`）。排除规则作用于它之下。
- 当多条规则匹配同一个文件时，应用最精确的那条，由它的 `exclude` 决定。更宽泛的规则或项目其余部分，永远不会收回它已排除的文件。
- 要单独处理某个文件夹，请为它设置专属规则：在 `{ code: "src/**", exclude: ["src/admin"] }` 的基础上，添加 `{ code: "src/admin/public/**" }` 即可把该文件夹找回来。
- `code` 不接受 `!` 模式：请把这些路径列在 `exclude` 中。

## 接受的写法

| 你写的                    | Intlayer 读取的      |
| ------------------------- | -------------------- |
| 不写                      | 默认行为             |
| `{ format: 'next-intl' }` | 一条规则             |
| `[{ … }, { … }]`          | 多条规则             |
| `[]`                      | 仅 `.content.*` 文件 |

项目的 `content` 会替换其 [preset](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md) 中的设置。要扩展它，请导入 preset 并展开（spread）其数组。

## 规则字段

| 字段        | 说明                                                                                                  | 默认值                         |
| ----------- | ----------------------------------------------------------------------------------------------------- | ------------------------------ |
| `code`      | 组件的 glob（或 glob 列表），这些组件提取出的内容遵循此规则。可以位于项目之外或包中。                 | 无：该规则仅用于读取           |
| `content`   | 内容的路径或 glob。                                                                                   | `format` 的约定                |
| `fill`      | AI 翻译的写入位置。`false` 会为该规则或某个 locale 禁用 fill。                                        | `content`，或同一文件          |
| `key`       | 字典键，例如 `` ({ key }) => `shop-${key}` `` 或 `'common'`。                                         | 以组件命名                     |
| `format`    | 文件所面向的库：`next-intl`、`react-intl`、`i18next`、`vue-i18n`、`lingui`、`icu`、`po`、`intlayer`。 | `intlayer`                     |
| `locale`    | 路径中没有 `{{locale}}` 的文件的 locale。                                                             | `defaultLocale`                |
| `readOnly`  | 从不改写这些文件。此时翻译需要一个 `fill` 路径。                                                      | `false`                        |
| `priority`  | 多个来源声明同一个键时的合并顺序。                                                                    | `0`                            |
| `name`      | 日志和 Studio 中的来源名称。                                                                          | `content source 1`：按其位置   |
| `splitKeys` | 文件的每个顶层键是否各自成为一个字典。`'key-prefix'` 会按第一段拆分 Lingui 的 id。                    | `format` 的约定                |
| `exclude`   | 从规则的代码和内容中排除的路径。设置后会替换默认列表。                                                | `node_modules`、构建输出、测试 |

## 路径与变量

路径可以是函数，也可以是 `{{variable}}` 模板。两者等价。在 TypeScript 中推荐使用函数：变量带有类型。

<Tabs>
  <Tab label="函数（TypeScript）">

```ts
content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
```

  </Tab>
  <Tab label="模板（JSON、JavaScript）">

```json
"content": "/locales/{{locale}}/{{key}}.json"
```

  </Tab>
</Tabs>

`src/pages/home/HeroBanner.tsx` 对应的值：

| 变量                 | 值               | 可用于 `key` |
| -------------------- | ---------------- | ------------ |
| `componentName`      | `HeroBanner`     | 是           |
| `fileName`           | `heroBanner`     | 是           |
| `key`                | `hero-banner`    | 是           |
| `componentDirPath`   | `src/pages/home` | 是           |
| `componentFileName`  | `HeroBanner`     | 是           |
| `componentExtension` | `.tsx`           | 是           |
| `componentFormat`    | `ts`             | 是           |
| `locale`             | `fr`             | 否           |
| `extension`          | `.content.ts`    | 否           |
| `format`             | `ts`             | 否           |

使用 `format: 'i18next'` 时，模板还接受 `{{lng}}` 和 `{{ns}}`。

路径的起点：

| 路径开头     | 带 `code` 的规则 | 不带 `code` 的规则 |
| ------------ | ---------------- | ------------------ |
| `./`, `../`  | 组件所在文件夹   | 项目根目录         |
| `/` 或无前缀 | 项目根目录       | 项目根目录         |

消息文件的路径函数只能插值其变量：Intlayer 会从文件路径反向读取键。

## 规则重叠时

规则的顺序无关紧要：最精确的规则生效。Intlayer 依次比较字面路径段的数量、字面字符的数量，然后是 `**` 和通配符的多少（越少越精确）。

| 文件                      | 规则                                                  | 生效的规则                |
| ------------------------- | ----------------------------------------------------- | ------------------------- |
| `src/pages/home/Hero.tsx` | `src/**/*.tsx`, `src/pages/home/**/*.tsx`             | `src/pages/home/**/*.tsx` |
| `src/components/Hero.tsx` | `src/components/**/*.tsx`, `src/components/Hero.tsx`  | `src/components/Hero.tsx` |
| `locales/fr/home.json`    | `…/{{locale}}/{{key}}.json`, `…/{{locale}}/home.json` | `…/{{locale}}/home.json`  |

当两条规则精确度完全相同时，最后一条生效，并且 Intlayer 会发出警告。要查看哪条规则适用于某个文件以及原因：

```bash
npx intlayer config explain src/pages/home/Hero.tsx
```

## 格式

`format` 决定消息语法、文件如何拆分为字典，以及默认路径：

| `format`                     | 语法           | 一个字典对应                                                         | `content` 默认值                       |
| ---------------------------- | -------------- | -------------------------------------------------------------------- | -------------------------------------- |
| 无，`.content.*`             | intlayer       | 一个文件                                                             | `./{{fileName}}.content.ts`            |
| `next-intl`（以及 use-intl） | ICU            | 一个顶层键                                                           | `/messages/{{locale}}.json`            |
| `react-intl`                 | ICU            | id 的第一段                                                          | `/src/i18n/{{locale}}.json`            |
| `i18next`（react-、next-）   | i18next        | 一个文件（namespace）                                                | `/src/locales/{{locale}}/{{key}}.json` |
| `vue-i18n`（以及 Nuxt）      | vue-i18n       | 有 `{{key}}` 时为一个文件，否则为一个顶层键                          | `/locales/{{locale}}/{{key}}.json`     |
| `lingui`                     | ICU 或 gettext | 整个目录                                                             | `/src/locales/{{locale}}/{{key}}.po`   |
| `icu`, `po`                  | ICU, gettext   | 有 `{{key}}` 时为一个文件，否则为一个顶层键（`icu`）或该文件（`po`） | 无：需设置 `content`                   |

以库命名的格式是一种约定：库无需 Intlayer 即可读取 Intlayer 写入的文件，缺失的翻译保持缺失以便库的回退机制生效，并且不会添加任何 Intlayer 元数据。

消息文件也可以用 TypeScript 或 JavaScript 编写，使用默认导出或唯一的导出对象：

```ts
content: {
  format: "next-intl",
  content: ({ locale }) => `/messages/${locale}.ts`,
},
```

Intlayer 只修改文件中写明的消息，并保留其余代码：import、类型、`as const` 和注释。路径必须包含语言环境，或者在规则中设置 `locale`。文件导入或计算得出的消息可以读取，但修改它们会报错：请让规则指向实际包含这些消息的文件，例如 `/messages/${locale}/${key}.ts`，其中每个 `index.ts` 都会被忽略。

库无法读取的内容会报错，绝不会近似写入。Intlayer 会指出字典、字段和替代方案。已用各个库本身验证：

| 内容                                  | ICU (next-intl, react-intl) | Lingui                     | vue-i18n | i18next |
| ------------------------------------- | --------------------------- | -------------------------- | -------- | ------- |
| 文本、`insert()`、`md()`              | 是                          | 是                         | 是       | 是      |
| 带标签的 `html()`                     | 是（rich text）             | 是（原样，用于 `<Trans>`） | 是       | 是      |
| 带属性的 `html()`                     | 否                          | 是                         | 是       | 是      |
| 基于 `count` 的 `plural()`            | 是                          | 是                         | 是       | 是      |
| 含字面 `#` 的 `plural()`              | 是                          | 否                         | 是       | 是      |
| 基于其他变量的 `plural()`             | 是                          | 是                         | 是       | 否      |
| 使用精确数值的 `enu()`                | 是                          | 是                         | 是       | 否      |
| 使用范围（`<=3`）的 `enu()`、`cond()` | 否                          | 否                         | 否       | 否      |
| `gender()`, `select()`                | 是                          | 是                         | 否       | 是      |
| 字段的 `nest()`                       | 否                          | 否                         | 否       | 是      |
| `plural()` 周围的文本（数组）         | 是                          | 是                         | 否       | 否      |
| 数字、布尔值                          | 否                          | 否                         | 否       | 是      |

提取出的文本会针对目标语法进行转义（ICU 中为 `{`、`}`、`'`、`<`，vue-i18n 中为 `{`、`}`、`@`、`|`）。i18next 没有针对 `{{` 和 `$t(` 的转义：提取会在此处停止，并建议添加 `intlayer-ignore-next-line` 注释。

## 示例

<Tabs>
  <Tab label="现有库">

保持库的消息文件不变。将使用该格式的默认路径：

```ts
content: { format: "next-intl" },
```

  </Tab>
  <Tab label="自定义路径">

```ts
content: {
  format: "i18next",
  content: ({ locale, key }) => `/public/locales/${locale}/${key}.json`,
},
```

i18next 的 `loadPath` 是一个 URL：`/locales/…` 通常对应文件 `/public/locales/…`。

  </Tab>
  <Tab label="渐进式迁移">

现有文件保留，新代码改用 `.content` 文件：

```ts
content: [
  { format: "i18next" },
  {
    code: "src/features/**/*.tsx",
    content: ({ fileName }) => `./${fileName}.content.ts`,
  },
],
```

  </Tab>
  <Tab label="提取到 next-intl">

编译器把每个组件写为 `messages/{{locale}}.json` 中的一个键：

```ts
content: { code: "src/**/*.tsx", format: "next-intl" },
```

  </Tab>
</Tabs>

更多场景：

```ts
// 每个区域一个 JSON，bundle 中仍是每个组件一个字典
content: [
  {
    code: "src/components/**/*.tsx",
    content: ({ locale }) => `/locales/${locale}/common.json`,
  },
  {
    code: "src/pages/home/**/*.tsx",
    content: ({ locale }) => `/locales/${locale}/home.json`,
  },
],

// 带提取的 Lingui，按 id 的第一段拆分
content: { code: "src/**/*.tsx", format: "lingui", splitKeys: "key-prefix" },

// 每个组件旁边每个 locale 一个 JSON
content: {
  code: "src/**/*.tsx",
  content: ({ locale, componentName }) => `./${locale}/${componentName}.json`,
},

// 只读来源，翻译写到其他位置
content: {
  content: ({ key }) => `/vendor/en/${key}.json`,
  readOnly: true,
  fill: ({ locale, key }) => `/locales/${locale}/${key}.json`,
},

// 限制 .content 文件的搜索范围（v9 的 `contentDir`）
content: [
  { content: "/src/**/*.content.*" },
  { content: "@my-company/design-system/**/*.content.*" },
],
```

## 内容写入位置

所有写入方（编译器、`intlayer extract`、`intlayer fill`、`intlayer pull`、可视化编辑器和 VS Code 扩展）都遵循相同的规则：

- 已有的键写回声明它的文件；
- 从组件提取的新键写入其最精确规则的 `content`；
- 翻译依次写入 `.content` 文件的 `fill`、规则的 `fill`、依赖 `{{locale}}` 时的 `content`，否则写入同一文件。

文件会保留键顺序、扁平或嵌套结构、缩进、`$schema` 和注释。在共享文件中，只重写发生变化的键。

## 从 v9 迁移

用一条命令升级包并迁移配置（TypeScript、JavaScript 或 JSON）：

```bash
npx intlayer@latest upgrade
```

如果你的包已经是 v10，`npx intlayer config migrate` 只迁移配置。没有 `content` 的配置不需要任何规则：默认读取所有 `.content.*` 文件。

| v9                               | v10                                               |
| -------------------------------- | ------------------------------------------------- |
| `content.contentDir`             | 不带 `code`、使用 glob 的规则                     |
| `content.fileExtensions`         | 已移除：读取所有扩展名                            |
| `content.codeDir`                | 带 `code` 的规则，例如 `{ code: '../ui/src/**' }` |
| `content.excludedPath`           | 规则的 `exclude`                                  |
| `content.watch`, `formatCommand` | `build.watch`, `build.formatCommand`              |
| `compiler.output`                | `{ code: '**/*', content }`                       |
| `compiler.dictionaryKeyPrefix`   | `` key: ({ key }) => `prefix-${key}` ``           |
| `compiler.noMetadata`            | 已移除：消息文件不包含元数据                      |
| `dictionary.fill`                | 规则的 `fill`                                     |
| `syncJSON({ source, format })`   | `{ content, format }`                             |
| `syncPO({ source })`             | 使用 `.po` 路径的 `{ content }`                   |
| `loadJSON`, `loadPO`             | `{ content, readOnly: true }`                     |
| 插件的 `location`                | `name`                                            |

sync 插件在 v10 中仍可使用（会显示警告），并将在未来版本中移除。参见 [v10 发布说明](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/releases/v10.md)。

## 常见问题

<FAQ>

<Question title="Intlayer compiler 能把提取的字符串写入 next-intl 或 i18next 的 JSON 文件吗？">

可以。添加一个带 `code` glob 和库 `format` 的 content rule，例如 `content: { code: "src/**/*.tsx", format: "next-intl" }`。之后 compiler 和 `intlayer extract` 会把这些组件的字符串写入该库的消息文件，该库不借助 Intlayer 也能读取它们。没有 `code` glob 时，不会向其中提取任何内容。

</Question>

<Question title="如何阻止 Intlayer 扫描 stories 或遗留文件夹？">

把它们列在规则的 `exclude` 字段中。设置 `exclude` 会替换默认列表，因此需要重复你仍要保留的默认项，例如 `node_modules`、构建目录和测试文件：

```ts
content: [
  { exclude: ["**/node_modules/**", "**/dist/**", "**/*.stories.*", "src/legacy/**"] },
],
```

</Question>

<Question title="添加 content rule 后，为什么我的 .content.ts 文件被忽略了？">

一个覆盖整个项目并指定其他扩展名的规则（例如带 `code: "**/*"` 的 `./${componentName}.i18n.ts`）会替换默认行为，因此 `.content.*` 文件不再被读取。请重命名它们，或把 `code` glob 缩小到某个文件夹。同时检查规则的 `exclude`，并运行 `npx intlayer config explain <file>` 查看适用哪条规则。

</Question>

</FAQ>

## 相关文档

- [配置](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)
- [编译器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md)
- [自动 fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/autoFill.md)
- [兼容适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat)
