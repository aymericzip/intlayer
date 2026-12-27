---
createdAt: 2025-03-13
updatedAt: 2026-12-26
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
  - version: 7.0.0
    date: 2025-10-23
    changes: "将 `autoFill` 重命名为 `fill` 并更新行为"
  - version: 6.0.0
    date: 2025-09-20
    changes: "添加全局配置。添加 `{{fileName}}` 变量"
  - version: 5.5.10
    date: 2025-06-29
    changes: "初始化历史"
author: aymericzip
---

# 填充内容声明文件翻译

在 CI 中自动填充内容声明文件，加快开发速度。

![npx intlayer fill 命令将标题翻译成英语、法语和西班牙语](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

## 理解行为

`fill` 命令有两种模式，通过 `--mode` 设置：

- **Complete**（默认）：仅填充每个语言环境缺失的内容，写入当前文件或您指定的文件。已有的翻译会被跳过。
- **Review**：填充每个语言环境的**所有**内容，写入当前文件或您指定的文件。

`fill` 命令处理本地的内容声明文件，不处理 Studio 的远程内容，Studio 自行管理翻译。
通过[内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)读取的消息文件（next-intl、i18next、vue-i18n、react-intl、Lingui…）也会按各自格式被填充。

在内容声明旁生成的文件，其字典元数据中带有 `filled`。Intlayer 不会再次翻译此类文件。

Intlayer 按以下顺序读取自动填充指令：

- 来自您的 `.content.{ts|js|json}` → `fill` 指令
- 来自配置文件 `intlayer.config.ts` → 该文件所属内容规则的 `fill`
- 否则将默认设置为 `true`

对于按 locale 拆分的内容声明文件，其他每个 locale 都写在它旁边：`example.en.content.ts` 会生成 `example.fr.content.json`、`example.es.content.json`…

## 默认行为

`fill` 默认为 `true`：除非内容规则指定了其他位置，否则 `intlayer fill` 会把翻译写入内容文件本身。您可以更改此行为：

### 全局配置选项

1. **`fill: true` (默认)** - 自动填充所有语言并编辑当前文件
2. **`fill: false`** - 禁用此内容文件的自动填充
3. **`fill: "./relative/path/to/file"`** - 写入此文件，路径相对于当前文件解析，当前文件保持不变
4. **`fill: "/absolute/path/to/file"`** - 写入此文件，路径相对于项目根目录解析（`intlayer.config.ts` 中的 `baseDir`）
5. **`fill: "C:\\absolute\\path\\to\\file"`** - 写入操作系统的这个绝对路径（须位于项目内）
6. **`fill: { [key in Locales]?: string }`** - 为每个语言创建/更新指定的文件

### v7 行为更改

在 v7 中，`autoFill` 更名为 `fill`，行为也有变化：

- **`fill: true`** - 使用所有语言的已填充内容重写当前文件
- **`fill: "path/to/file"`** - 填充指定文件而不修改当前文件
- **`fill: false`** - 完全禁用自动填充

使用路径时，内容声明文件之间形成 _主从_ 关系：主（master）文件是唯一的真实来源。更新它之后，运行 `intlayer fill` 将更改应用到派生（已填充）文件。

### 按语言环境自定义

您也可以使用对象为每个语言环境自定义行为：

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.POLISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH], // 建议设置：避免 t() 出现 "Property 'pl' is missing" 类型错误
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

export default config;
```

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

上面的文件是一个使用 `fill` 指令的[按语言环境的内容声明文件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/per_locale_file.md)。

- [按语言环境的内容声明文件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/per_locale_file.md)

运行：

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
  "$schema": "https://intlayer.org/schema.json",
  "key": "example",
  "content": {
    "contentExample": {
      "$t": {
        "fr": "Ceci est un exemple de contenu",
        "es": "Este es un ejemplo de contenido",
      },
    },
  },
  "filled": true,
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
  fill: "./example.filled.content.ts",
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

`fill` 字段也支持绝对路径，相对于项目根目录（`baseDir`）解析。

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: "/messages/example.content.json",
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

`fill` 字段还支持生成**每个语言环境**的内容声明文件。

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: {
    fr: "./example.fr.content.json",
    es: "./example.es.content.json",
  },
  content: {
    // 你的内容
  },
};
```

这将生成两个独立的文件：

- `src/components/example/example.fr.content.json`
- `src/components/example/example.es.content.json`

> 在这种情况下，如果对象不包含所有语言，Intlayer 将跳过剩余语言的生成。

## 过滤特定语言的自动填充

为 `fill` 字段使用对象可以让您应用过滤器，只生成特定语言的文件。

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: {
    fr: "./example.fr.content.json",
  },
  content: {
    // 你的内容
  },
};
```

这将只生成法语翻译文件。

## 路径变量

您可以在 `fill` 路径中使用变量，以动态解析生成文件的目标路径。

**可用变量：**

- `{{locale}}` – 语言代码（例如 `fr`，`es`）
- `{{fileName}}` – 文件名（例如 `index`）
- `{{key}}` – 字典键（例如 `example`）

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  fill: "/messages/{{locale}}/{{key}}.content.json",
  content: {
    // 你的内容
  },
};
```

这将生成：

- `/messages/fr/example.content.json`
- `/messages/es/example.content.json`

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  fill: "./{{fileName}}.{{locale}}.content.json",
  content: {
    // 你的内容
  },
};
```

这将生成：

- `./index.fr.content.json`
- `./index.es.content.json`

## 常见问题

<FAQ>

<Question title="Intlayer 能用 AI 自动翻译 next-intl 或 i18next 的 JSON 文件吗？">

可以。通过 [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md) 声明这些文件，然后运行 `npx intlayer fill`。该命令会以对应库的格式写入缺失的翻译，并保留已有翻译。

```ts fileName="intlayer.config.ts"
content: {
  format: "i18next",
  content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
},
```

</Question>

<Question title="intlayer fill 会覆盖我已有的翻译吗？">

默认不会。`complete` 模式只补全每个 locale 中缺失的部分，跳过已有翻译。如果希望 AI 重新检查每个 locale 的全部内容，请传入 `--mode review`。要完全保护某个文件，请在其内容声明中设置 `fill: false`，或在覆盖该文件的 content rule 上设置。

</Question>

<Question title="为什么 intlayer fill 跳过了我的某个内容文件？">

检查三点。该文件或其 content rule 可能设置了 `fill: false`。之前运行生成的文件在 metadata 中带有 `filled: true`，Intlayer 不会再次翻译它，请改为编辑源文件。最后，该命令只读取本地声明文件：在 Studio 中管理的内容有自己的翻译流程。

</Question>

</FAQ>
