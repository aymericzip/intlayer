---
createdAt: 2025-03-13
updatedAt: 2026-12-20
priority: 8
title: "Auto Fill：自动翻译缺失的内容"
description: "使用 Intlayer 的 auto fill 从源语言生成缺失的翻译，并写入正确的内容文件。"
keywords:
  - 自动填充
  - 内容自动化
  - 动态内容
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - auto-fill
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "用内容规则的 `fill` 替代 `dictionary.fill`。消息文件（next-intl、i18next…）也会被填充"
  - version: 6.0.0
    date: 2025-09-20
    changes: "添加全局配置"
  - version: 6.0.0
    date: 2025-09-17
    changes: "添加 `{{fileName}}` 变量"
  - version: 5.5.10
    date: 2025-06-29
    changes: "初始化历史"
author: aymericzip
---

# 填充内容声明文件翻译

**在 CI 中自动填充内容声明文件**是加快开发工作流程的一种方式。

## 理解行为

`fill` 命令包括两种模式：

- **Complete**: 自动为每个区域设置填充所有缺失的内容，并编辑当前文件或指定的另一个文件。也就是说，完整模式将跳过已翻译内容的翻译。
- **Review**: 自动为每个区域设置填充**所有**内容，并为特定文件或指定的另一个文件生成。

fill 命令将处理您的所有区域内容声明文件。也就是说，它不会处理来自 Studio 的远程内容。Studio 包含其自己的翻译管理。
通过[内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)读取的消息文件（next-intl、i18next、vue-i18n、react-intl、Lingui…）也会按各自格式被填充。

新生成的文件包含一个 `filled` 指令作为字典元数据。此指令将由 Intlayer 用来判断文件是否已自动填充，以及如果存在则跳过此文件不再进行翻译。

Intlayer 还将考虑以下自动填充指令：

- 来自您的 `.content.{ts|js|json}` → `fill` 指令
- 来自配置文件 `intlayer.config.ts` → 该文件所属内容规则的 `fill`
- 否则将默认设置为 `true`

对于按 locale 拆分的内容声明文件，其他每个 locale 都写在它旁边：`example.en.content.ts` 会生成 `example.fr.content.json`、`example.es.content.json`…

## 默认行为

默认情况下，`fill` 全局设置为 `true`，这意味着 Intlayer 将自动填充所有内容文件并编辑文件本身。这个行为可以通过以下几种方式自定义：

### 全局配置选项

1. **`fill: true` (默认)** - 自动填充所有语言并编辑当前文件
2. **`fill: false`** - 禁用此内容文件的自动填充
3. **`fill: "./relative/path/to/file"`** - 创建/更新指定的文件，不编辑当前文件，指向基于当前文件位置解析的相对路径
4. **`fill: "/absolute/path/to/file"`** - 创建/更新指定的文件，不编辑当前文件，指向基于基目录位置解析的相对路径（配置文件 `.intlayer.config.ts` 中的 `baseDir` 字段）
5. **`fill: "C:\\absolute\path\to\file"`** - 创建/更新指定的文件，不编辑当前文件，指向基于你的操作系统解析的绝对路径
6. **`fill: { [key in Locales]?: string }`** - 为每个语言创建/更新指定的文件

### v7 行为更改

在 v7 中，`fill` 命令的行为已更新：

- **`fill: true`** - 使用所有语言的已填充内容重写当前文件
- **`fill: "path/to/file"`** - 填充指定文件而不修改当前文件
- **`fill: false`** - 完全禁用自动填充

使用路径选项写入另一个文件时，填充机制通过内容声明文件之间的 _主从_ 关系工作。主（master）文件作为真实来源，当它被更新时，Intlayer 将自动将这些更改应用到由路径指定的派生（填充）声明文件。

### 按语言环境自定义

您也可以使用对象为每个语言环境自定义行为：

```ts fileName="intlayer.config.ts"
const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.POLISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH], // 建议设置以避免在 t 函数中出现"Property 'pl' is missing in type '{ en: string; xxx }"错误
  },
  content: {
    content: "**/*.content.*",
    fill: {
      en: true, // 为英文填充并编辑当前文件
      fr: "./translations/fr.json", // 为法文创建单独的文件
      pl: false, // 禁用波兰语的 fill
    },
  },
};
```

这允许您在同一项目中为不同的语言环境设置不同的填充行为。

```ts fileName="src/components/example/example.content.ts"
import { Locales, type Dictionary } from "intlayer";

const exampleContent = {
  key: "example",
  locale: Locales.ENGLISH,
  fill: "./example.content.json",
  content: {
    contentExample: "This is an example of content",
  },
} satisfies Dictionary;

export default exampleContent;
```

这是一个[按语言环境的内容声明文件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/per_locale_file.md)，使用了 `fill` 指令。

- [按语言环境的内容声明文件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/per_locale_file.md)

然后，当您运行以下命令时：

```bash packageManager="npm"
npx intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="yarn"
yarn intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="pnpm"
pnpm intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="bun"
bun x intlayer fill --file 'src/components/example/example.content.ts'
```

Intlayer 将自动在 `src/components/example/example.content.json` 生成派生声明文件，填充主文件中尚未声明的所有语言环境。

```json5 fileName="src/components/example/example.content.json"
{
  "key": "example",
  "content": {
    "contentExample": {
      "nodeType": "translation",
      "translation": {
        "fr": "Ceci est un exemple de contenu",
        "es": "Este es un ejemplo de contenido",
      },
    },
  },
}
```

之后，两个声明文件将被合并为一个单一字典，可以使用标准的 `useIntlayer("example")` hook (react) / composable (vue) 访问。

## 全局配置

在 `intlayer.config.ts` 中用[内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)的 `fill` 字段设置翻译的写入位置。`fill: true` 是默认值，`fill: false` 会禁用 fill。

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH, Locales.FRENCH],
  },
  content: [
    {
      // 所有 .content 文件：翻译写入另一个文件
      content: "**/*.content.*",
      fill: ({ fileName }) => `./${fileName}Filled.content.ts`,
    },
    {
      // 某个库的消息文件：每个 locale 一个文件
      format: "i18next",
      content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
    },
    {
      // 只读来源，翻译放在另一个文件夹
      content: ({ key }) => `/vendor/en/${key}.json`,
      readOnly: true,
      fill: {
        fr: ({ key }) => `/locales/fr/${key}.json`,
        es: false, // 不要西班牙语
      },
    },
  ],
};

export default config;
```

翻译按以下顺序写入：内容文件的 `fill`、其规则的 `fill`、规则依赖 `{{locale}}` 时的 `content`，否则写入同一文件。

## 自动填充文件格式

推荐的自动填充声明文件格式是 **JSON**，这有助于避免格式限制。然而，Intlayer 也支持 `.ts`、`.js`、`.mjs`、`.cjs` 及其他格式。

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  autoFill: "./example.filled.content.ts",
  content: {
    // 你的内容
  },
};
```

这将生成文件于：

```
src/components/example/example.filled.content.ts
```

> `.js`、`.ts` 及类似文件的生成方式如下：
>
> - 如果文件已存在，Intlayer 将使用 AST（抽象语法树）解析文件，定位每个字段并插入任何缺失的翻译。
> - 如果文件不存在，Intlayer 将使用默认的内容声明文件模板生成它。

## 绝对路径

`autoFill` 字段也支持绝对路径。

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  autoFill: "/messages/example.content.json",
  content: {
    // 你的内容
  },
};
```

这将生成文件于：

```
/messages/example.content.json
```

## 自动生成每个语言环境的内容声明文件

`autoFill` 字段还支持生成**每个语言环境**的内容声明文件。

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  autoFill: {
    fr: "./example.fr.content.json",
    es: "./example.es.content.json",
  },
  content: {
    // 您的内容
  },
};
```

这将生成两个独立的文件：

- `src/components/example/example.fr.content.json`
- `src/components/example/example.es.content.json`

> 在这种情况下，如果对象不包含所有语言，Intlayer 将跳过剩余语言的生成。

## 过滤特定语言的自动填充

为 `autoFill` 字段使用对象可以让您应用过滤器，只生成特定语言的文件。

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  autoFill: {
    fr: "./example.fr.content.json",
  },
  content: {
    // 您的内容
  },
};
```

这将只生成法语翻译文件。

## 路径变量

您可以在 `autoFill` 路径中使用变量，以动态解析生成文件的目标路径。

**可用变量：**

- `{{locale}}` – 语言代码（例如 `fr`，`es`）
- `{{fileName}}` – 文件名（例如 `index`）
- `{{key}}` – 字典键（例如 `example`）

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  autoFill: "/messages/{{locale}}/{{key}}.content.json",
  content: {
    // 您的内容
  },
};
```

这将生成：

- `/messages/fr/example.content.json`
- `/messages/es/example.content.json`

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  autoFill: "./{{fileName}}.content.json",
  content: {
    // 您的内容
  },
};
```

这将生成：

- `./index.content.json`
- `./index.content.json`
