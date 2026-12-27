---
createdAt: 2025-04-18
updatedAt: 2026-12-26
priority: 8
title: "按语言环境拆分的内容声明文件"
description: 了解如何在 Intlayer 中按语言声明内容。遵循文档以理解不同格式和使用场景。
keywords:
  - 国际化
  - 文档
  - Intlayer
  - 每语言
  - TypeScript
  - JavaScript
slugs:
  - doc
  - concept
  - per-locale-file
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "初始化历史"
author: aymericzip
---

# Intlayer 中的“每语言”内容声明

Intlayer 支持两种声明多语言内容的方式：

- 单文件包含所有翻译
- 每个语言一个文件（每语言格式）

这样可以：

- 轻松迁移自其他国际化工具
- 支持自动化翻译工作流程
- 将翻译清晰地组织到独立的、特定语言的文件中

## 单文件多语言翻译

以下情况使用此格式：

- 代码中的快速迭代。
- 与内容管理系统（Studio）的无缝集成。

设置 `locale` 字段，即可每种语言一个文件：

```tsx fileName="hello-world.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { t, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  content: {
    multilingualContent: t({
      en: "Title of my component",
      es: "Título de mi componente",
    }),
  },
} satisfies Dictionary;

export default helloWorldContent;
```

```js fileName="hello-world.content.cjs" contentDeclarationFormat="commonjs"
const { t } = require("intlayer");

/** @type {import('intlayer').Dictionary} */
// 定义包含多语言内容的字典对象
const helloWorldContent = {
  key: "hello-world",
  content: {
    multilingualContent: t({
      en: "Title of my component",
      es: "Título de mi componente",
    }),
  },
};

module.exports = helloWorldContent;
```

```json fileName="hello-world.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "content": {
    "multilingualContent": {
      "$t": {
        "en": "Title of my component",
        "es": "Título de mi componente"
      }
    }
  }
}
```

```json5 fileName="hello-world.zh.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "locale": "zh", // 重要
  "content": {
    "multilingualContent": "我的组件标题",
  },
}
```

> 重要：`locale` 字段告诉 Intlayer 该文件代表哪种语言。

> 注意：两种格式下，文件名都必须匹配 `*.content.{ts,tsx,js,jsx,mjs,cjs,json}`。`.[locale]` 后缀只是可选的命名约定。

### 每个语言区域文件的全局配置

在 `intlayer.config.ts` 中设置单语言文件的默认语言：

```ts
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    locale: Locales.ENGLISH,
  },
};

export default config;
```

这样单语言文件默认为英语，`extract` 命令和编译器生成的 `.content` 文件也一样。(参见 [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md), [Extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/extract.md).)

- [编译器 (Compiler)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md)

## 按语言区域格式

适用于：

- 您希望独立版本控制或覆盖翻译。
- 您正在集成机器或人工翻译工作流。

多数场景推荐使用：所有翻译集中在一处。

```tsx fileName="hello-world.en.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.ENGLISH, // 重要
  content: { multilingualContent: "我的组件标题" },
} satisfies Dictionary;

export default helloWorldContent;
```

```tsx fileName="hello-world.es.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.SPANISH, // 重要
  content: { multilingualContent: "Título de mi componente" },
} satisfies Dictionary;

export default helloWorldContent;
```

```json5 fileName="hello-world.es.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "locale": "es", // 重要
  "content": {
    "multilingualContent": "Título de mi componente",
  },
}
```

> 最适合配合 Intlayer 可视化编辑器，或在代码中管理翻译。

## 混合格式

同一内容键可以组合两种格式。例如：

- 在像 index.content.ts 这样的文件中静态声明您的基础内容。
- 在单独的文件中添加或覆盖特定的翻译，例如 index.fr.content.ts 或 index.content.json。

适用于：

- 您想在代码中定义初始内容结构。
- 您计划稍后使用 Studio 或自动化工具丰富或完善翻译。

```bash codeFormat="typescript"
.
└── Components
    └── MyComponent
        ├── index.content.ts
        ├── index.content.json
        └── index.ts
```

### 示例

共用同一个键的单语言文件和多语言文件：

```tsx fileName="Components/MyComponent/index.content.ts"
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.ENGLISH,
  content: {
    multilingualContent: "我的组件标题",
    projectName: "我的项目",
  },
} satisfies Dictionary;

export default helloWorldContent;
```

```json fileName="Components/MyComponent/index.content.json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "content": {
    "multilingualContent": {
      "$t": {
        "fr": "Titre de mon composant",
        "es": "Título de mi componente"
      }
    }
  }
}
```

Intlayer 会自动合并多语言和每个语言环境的文件。

```tsx fileName="Components/MyComponent/index.ts"
import { getIntlayer, Locales } from "intlayer";

const intlayer = getIntlayer("hello-world"); // 默认语言是英语，因此它将返回英语内容

console.log(JSON.stringify(intlayer, null, 2));
// 结果:
// {
//  "multilingualContent": "我的组件标题",
//  "projectName": "我的项目"
// }

const spanishContent = getIntlayer("hello-world", Locales.SPANISH);

console.log(JSON.stringify(spanishContent, null, 2));
// 结果:
// {
//  "multilingualContent": "Título de mi componente",
//  "projectName": "我的项目"
// }

const frenchContent = getIntlayer("hello-world", Locales.FRENCH);

console.log(JSON.stringify(frenchContent, null, 2));
// 结果:
// {
//  "multilingualContent": "Titre de mon composant",
//  "projectName": "我的项目"
// }
```

### 自动翻译生成

使用 [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)，通过你选择的服务补全缺失的翻译。

- [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)

## 常见问题

<FAQ>

<Question title="在 Intlayer 中某个语言文件缺少翻译会怎样？">

缺失字段从你的 `defaultLocale` 读取。对于 `fr-CA` 这样的地区 locale，Intlayer 会先尝试 `fr`。如果要生成缺失值而不是回退，运行 `npx intlayer fill`。参阅 [fill 命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/fill.md)。

</Question>

<Question title="两个内容文件声明了相同的 key 和字段时，哪个生效？">

Intlayer 合并所有共享同一 key 的字典，因此不同字段会组合在一起。对同一字段，`priority` 更高的字典胜出，手写字典覆盖自动填充的字典。默认情况下，本地文件还会覆盖远程内容。参阅[字典合并](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md)。

</Question>

</FAQ>
