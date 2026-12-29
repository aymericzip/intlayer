---
createdAt: 2026-08-12
updatedAt: 2026-12-28
priority: 6
title: ESLint 插件 | Intlayer 的 Lint 规则
description: "使用 eslint-plugin-intlayer 发现硬编码文本、Intlayer 编译器无法优化的动态调用以及未使用的内容，支持 ESLint 和 oxlint。"
keywords:
  - Intlayer
  - ESLint
  - oxlint
  - bun lint
  - 代码检查
  - i18n
  - 国际化
  - no-raw-text
  - 硬编码字符串
  - 未使用的翻译
  - 死内容
  - React
  - Vue
  - Svelte
  - Angular
slugs:
  - doc
  - eslint
history:
  - version: 10.0.0
    date: 2026-12-28
    changes: "no-dynamic-field-access 会报告嵌套字段并建议使用 select()。新增 no-direct-database-import 规则"
  - version: 9.8.5
    date: 2026-11-22
    changes: "新增 no-node-as-string 规则"
  - version: 9.3.1
    date: 2026-08-12
    changes: "初始化历史"
author: aymericzip
---

# ESLint x OXLint 插件

`eslint-plugin-intlayer` 能够捕获 TypeScript 无法发现的几类 i18n 错误：

1. **硬编码文本**：从未写入字典中的文本。
2. **动态调用**：能够通过类型检查并正常运行，但 Intlayer 编译器无法进行优化的调用。
3. **作为字符串使用的内容**：缺少 `.value` 时，一旦启用可视化编辑器，类型就会出错。
4. **死内容（Dead content）**：项目中没有任何地方读取的字典和字段（需手动开启）。

未知的字典键、未知的字段路径和缺失的语言环境本身已是编译错误，因此插件不会重复报告它们。

## 安装

```bash packageManager="npm"
npm install --save-dev eslint-plugin-intlayer
```

```bash packageManager="pnpm"
pnpm add --save-dev eslint-plugin-intlayer
```

```bash packageManager="yarn"
yarn add --dev eslint-plugin-intlayer
```

```bash packageManager="bun"
bun add --dev eslint-plugin-intlayer
```

需要 ESLint 9 或更高版本（Flat config）。支持 ESLint 10。 `bun lint` 需要 Bun 1.5 或更高版本。

## 使用方法

该插件可在 ESLint、[oxlint](https://oxc.rs) 和 [`bun lint`](https://bun.com/docs/lint) 中运行，拥有相同的规则和配置选项。

<Tabs defaultTab="eslint">
  <Tab label="ESLint" value="eslint">

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [...intlayer.configs.recommended];
```

或者展开某个配置并自行设置严重级别：

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [
  ...intlayer.configs.recommended,
  {
    rules: {
      "intlayer/no-raw-text": "warn",
      "intlayer/static-dictionary-key": "error",
      "intlayer/no-dynamic-field-access": "error",
      "intlayer/no-direct-database-import": "error",
      "intlayer/enforce-adapter-import": "warn",
      "intlayer/no-unused-content": "warn",
    },
  },
];
```

  </Tab>
  <Tab label="oxlint" value="oxlint">

```json fileName=".oxlintrc.json"
{
  "jsPlugins": ["eslint-plugin-intlayer"],
  "rules": {
    "intlayer/no-raw-text": "warn",
    "intlayer/static-dictionary-key": "error",
    "intlayer/no-dynamic-field-access": "error",
    "intlayer/no-direct-database-import": "error",
    "intlayer/enforce-adapter-import": "warn",
    "intlayer/no-node-as-string": "warn"
  }
}
```

两点注意事项：oxlint 对 JS 插件的支持仍处于 Alpha 阶段，且 oxlint 不支持自定义解析器，因此 `.vue`、`.svelte`、`.astro` 和 Angular 模板无法在此处进行 lint。请在 JS/TS/JSX 文件上运行 oxlint，其余文件保留使用 ESLint。

上面特意排除了 `no-unused-content`：它需要从规则上下文中获取工作目录和被检查文件的路径，而 Alpha 阶段的 JS 插件桥接层无法保证提供这些信息。请在 ESLint 或 `bun lint` 下运行该规则。

  </Tab>
  <Tab label="bun lint" value="bun">

`bun lint` 读取与 oxlint 相同的 `.oxlintrc.json`。所有规则都在其中运行，包括 `no-unused-content`：

```json fileName=".oxlintrc.json"
{
  "jsPlugins": ["eslint-plugin-intlayer"],
  "rules": {
    "intlayer/no-raw-text": "warn",
    "intlayer/static-dictionary-key": "error",
    "intlayer/no-dynamic-field-access": "error",
    "intlayer/no-direct-database-import": "error",
    "intlayer/enforce-adapter-import": "warn",
    "intlayer/no-node-as-string": "warn",
    "intlayer/no-unused-content": "warn"
  }
}
```

```bash
bun lint
bun lint --fix
```

如果你的项目已经有 `eslint.config.mjs`，`bun lint` 会原样运行它，包括其中的 parser，因此由自定义 parser 读取的文件（例如使用 `vue-eslint-parser` 的 `.vue`）也会被检查。参见[框架支持](#框架支持)。两个文件同时存在时，用 `--flavor=eslint` 或 `--flavor=oxlint` 选择其一。

如果 `package.json` 中有 `lint` 脚本，`bun lint` 会改为运行该脚本。把脚本改成 `bun lint`，或传入 `--no-script`。

  </Tab>
</Tabs>

### 预设配置

| 配置            | `no-raw-text`           | `static-dictionary-key` | `no-dynamic-field-access` | `no-direct-database-import` | `no-node-as-string` | `enforce-adapter-import` | `no-unused-content` |
| --------------- | ----------------------- | ----------------------- | ------------------------- | --------------------------- | ------------------- | ------------------------ | ------------------- |
| `recommended`   | warn                    | error                   | error                     | error                       | warn                | off                      | off                 |
| `strict`        | error (+ 非 JSX 字面量) | error                   | error                     | error                       | error               | error                    | off                 |
| `contract-only` | off                     | error                   | error                     | error                       | off                 | off                      | off                 |

`recommended` 特意将 `no-raw-text` 设为 `warn`：将其指向现有代码库会一次性暴露所有未翻译的字符串，这不应该在第一天就导致构建中断。

`enforce-adapter-import` 默认关闭，如果需要请显式启用。

`no-unused-content` 在所有配置中均默认关闭（包括 `strict`）。这是唯一一个需要读取 Intlayer 配置并从磁盘遍历源文件的规则，因此启用它应当是一项经过深思熟虑的选择，而非预设自动执行的行为。

## 规则列表

### `no-raw-text`

报告未在字典中声明的面向用户的文本。它使用与 `intlayer extract` 相同的检测逻辑，因此品牌名称、CSS 类名和技术标识符都会被忽略。

```jsx
// ✗ 报告错误
<h1>Welcome to our documentation</h1>
<input placeholder="Enter your email address" />

// ✓ 正常
const { title } = useIntlayer("home");
<h1>{title}</h1>
```

内容声明文件（`*.content.ts`, …）会被跳过。

若要一次性修复整个文件，运行 `npx intlayer extract`，让编译器自动将字符串移入字典。

**配置选项**

```javascript fileName="eslint.config.mjs"
{
  "intlayer/no-raw-text": [
    "warn",
    {
      // 值为面向用户文本的属性列表。
      // 默认值: title, placeholder, alt, aria-label, label
      attributes: ["title", "placeholder", "alt", "aria-label", "label"],

      // 内容绝非面向用户文本的元素列表。
      // 默认值: code, pre, script, style
      ignoreElements: ["code", "pre", "script", "style"],

      // 绝不报告的文本正则表达式。
      ignorePatterns: ["^Powered by"],

      // 是否同时报告标记语言之外的字符串字面量。默认值: false
      includeStringLiterals: false,
    },
  ],
}
```

### `static-dictionary-key`

要求字典键必须是字符串字面量。

编译器只有在调用位置直接读取到键时，才能预加载字典。使用计算键会静默跳过优化，转而打包所有字典。

```typescript
// ✗ 报告错误
useIntlayer(dictionaryKey);
useIntlayer(`home-${suffix}`);
getTranslations({ namespace: page });

// ✗ 变量仍然不是字面量
const key = "home";
useIntlayer(key);

// ✓ 正常
useIntlayer("home");
getTranslations({ namespace: "home" });
```

这适用于 `useIntlayer`、`getIntlayer` 以及所有兼容适配器（`useTranslation`、`useTranslations`、`formatMessage`、`<FormattedMessage id>`、`<Trans i18nKey>` 等）。

### `no-dynamic-field-access`

要求从字典中读取的字段必须是静态已知的。

编译器无法判断动态计算访问读取的是哪个键，因此会将整个分支保留在 bundle 中，且不会压缩其中的键。无论嵌套多深，此类访问都会被报告。

```typescript
// ✗ 报告错误
const content = useIntlayer("home");
content[fieldName];
content.actions[transition].value;

const { actions } = useIntlayer("home");
actions[transition].value;

const t = useTranslations("home");
t(messageKey);

// ✓ 正常
content.title;
content["title"];
content.items[0];
actions(transition).value; // `actions` 使用 select() 声明
t("hero.title");
```

要根据运行时的值读取内容，请使用 [`select()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/select.md) 声明该字段，然后调用它：

```typescript fileName="home.content.ts"
import { select, t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    actions: select({
      start: t({ en: "Start", fr: "Lancer" }),
      pause: t({ en: "Pause", fr: "Mettre en pause" }),
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

### `no-node-as-string`

当内容被当作字符串使用时，要求使用 `.value`。支持自动修复。

在 `editor.enabled: true` 下，`useIntlayer` / `getIntlayer` 返回的每个字段都是可渲染的节点（`ReactNode`、`JSX.Element`、`VNode`…），而不是字符串，因此下面的写法无法通过类型检查。`.value` 在两种模式下都是字符串。

```tsx
const content = useIntlayer("home");

// ✗ 报告错误
content.name.toUpperCase();
<img alt={content.alt} />;
<h1>{content.title.value}</h1>; // React, Preact, Solid

// ✓ 正常
content.name.value.toUpperCase();
<img alt={content.alt.value} />;
<h1>{content.title}</h1>; // 作为节点渲染
<Card title={content.title} />; // 组件 props 可以接收节点
html`<h1>${content.title}</h1>`; // 标签模板（Lit）接收节点
```

同时会移除 JSX 子元素中的 `.value`：`<h1>{content.title.value}</h1>` 会变为 `<h1>{content.title}</h1>`，以便可视化编辑器选中该文本。适用于 React、Next.js、Preact、Solid 和 React Native。

支持 React、Next.js、Preact、Solid、React Native、Vue（script 与 `:attr` 绑定）、Svelte（script 与标记中的 `$content` 读取）、Angular（`content().title`）、Lit、vanilla 和 Astro。`intlayer` 的 `getIntlayer` 和服务端适配器返回普通字符串，不做检查。

### `no-direct-database-import`

报告从 `.db` 文件直接导入 query 或 mutation 的情况。在客户端 bundle 中，这种导入会以 `SERVER_ONLY` 失败，并可能带入服务器代码。请通过从 `@intlayer/db` 导入的 `key` 调用函数，在服务器上也是如此。允许导入类型。

```typescript
// ✗
import { addComment } from "./comments.db";

// ✓
import { comment } from "@intlayer/db"; // key: "comment"

await comment.addComment({ postId, body });
```

### `enforce-adapter-import`

优先使用 `@intlayer/*` 兼容适配器而非原始包。原始包仅在配置了打包工具别名时才会解析为 Intlayer；而适配器始终生效。可通过 `--fix` 自动修复。

```typescript
// ✗ 报告错误
import { useTranslation } from "react-i18next";
import { getTranslations } from "next-intl/server";

// ✓ 正常
import { useTranslation } from "@intlayer/react-i18next";
import { getTranslations } from "@intlayer/next-intl/server";
```

### `no-unused-content`

**默认关闭。** 报告项目中没有任何地方读取的内容，以及在多个位置声明的字典键。

```typescript fileName="src/home.content.ts"
export default {
  key: "home", // ✗ 当项目中没有任何调用方请求 "home" 时报告
  content: {
    title: t({ zh: "标题", en: "Title" }),

    // ✗ 当没有任何地方读取 `hero` 时报告
    hero: {
      subtitle: t({ zh: "副标题", en: "Subtitle" }),
    },
  },
};
```

与其他规则不同，这条规则无法仅凭眼前的文件给出结论：一个字段是否未被使用，只能相对于整个项目来判断。在一次 lint 运行的第一个内容声明处，它会加载你的 Intlayer 配置，用 glob 收集该配置声明的源文件（`build.traversePattern`、内容规则的 `code` glob），并运行与 `@intlayer/lsp` 以及 VS Code 扩展中 "unused" 删除线相同的使用分析器。结果会缓存 `cacheTtl` 毫秒，因此扫描每次运行只进行一次，而不是每个文件一次。

**配置选项**

```javascript fileName="eslint.config.mjs"
{
  "intlayer/no-unused-content": [
    "warn",
    {
      // 报告没有任何地方引用的字典键。默认值: true
      reportUnusedDictionaries: true,

      // 报告没有任何地方读取的内容字段。默认值: true
      reportUnusedFields: true,

      // 报告在多处声明的重复键。默认值: true
      reportDuplicateKeys: true,

      // 绝不报告的字段路径正则表达式。
      ignoreFields: ["^meta"],

      // 扫描起始的项目根目录。默认值: ESLint 的工作目录
      baseDir: process.cwd(),

      // 项目扫描结果复用时长（毫秒）。默认值: 30000
      cacheTtl: 30000,
    },
  ],
}
```

如果你在长期运行的编辑器服务中进行 lint 且希望更快看到修改结果，可以降低 `cacheTtl`；当单次 lint 运行跨越 monorepo 中的多个 Intlayer 项目时，请设置 `baseDir`。

> **倾向于保持沉默。** 此处的误报会导致翻译被误删，因此当字典以分析器无法跟踪的方式被使用时，不会报告任何内容：内容对象被整体传递、从中绑定的翻译函数（`const t = useTranslations("home")`）、通过直接导入访问的声明（`useDictionary(myDictionary)`）、来自另一个字典的 `nest()`、或者因 spread 展开而不详尽的字段列表。单文件组件（`.vue`、`.svelte`、`.astro`）计为使用了它们提及的字典中的所有字段，因为它们的脚本块在此处不会被解析。

`reportDuplicateKeys` 读取构建时写入 `.intlayer/` 下的未合并字典，因此在项目至少构建过一次之前它会保持静默。共享一个键的两个声明会被合并，这是一种合法的模式，该报告之所以存在，是因为在两边同时定义的字段会静默保留两个值中的一个。

分析器从以 ESM 形式分发的 `@intlayer/lsp` 中加载。因此该规则需要能够 `require()` ES 模块的 Node 版本，Node 20.19+ 或 22.12+。在更低版本上，它不会报错中断 lint 运行，而是什么都不报告。

## 框架支持

每条规则均适用于所有 Intlayer 集成，包括 Vue、Svelte 和 Angular 模板内部。你只需告诉 ESLint 哪个解析器负责读取对应的文件类型即可。

| 框架                      | 文件              | 解析器                            |
| ------------------------- | ----------------- | --------------------------------- |
| React, Preact, Solid, Lit | `.jsx` `.tsx`     | `typescript-eslint`               |
| Next.js                   | `.jsx` `.tsx`     | `typescript-eslint`               |
| Vue, Nuxt                 | `.vue`            | `vue-eslint-parser`               |
| Svelte, SvelteKit         | `.svelte`         | `svelte-eslint-parser`            |
| Angular                   | `.ts`             | `typescript-eslint`               |
| Angular 模板              | `.component.html` | `@angular-eslint/template-parser` |
| Astro                     | `.astro`          | `astro-eslint-parser`             |

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";
import tseslint from "typescript-eslint";
import vueParser from "vue-eslint-parser";
import svelteParser from "svelte-eslint-parser";
import angularTemplateParser from "@angular-eslint/template-parser";

export default [
  ...intlayer.configs.recommended,

  {
    files: ["**/*.{ts,tsx,jsx}"],
    languageOptions: { parser: tseslint.parser },
  },
  {
    files: ["**/*.vue"],
    languageOptions: {
      parser: vueParser,
      parserOptions: { parser: tseslint.parser },
    },
  },
  {
    files: ["**/*.svelte"],
    languageOptions: {
      parser: svelteParser,
      parserOptions: { parser: tseslint.parser },
    },
  },
  {
    files: ["**/*.component.html"],
    languageOptions: { parser: angularTemplateParser },
  },
];
```

请仅安装项目所需的解析器。

> **已知局限性。** 在 Vue 和 Angular 模板中，类似于 `{{ content[key] }}` 的表达式不会被 `no-dynamic-field-access` 检查。写在 script 块中的动态读取仍会被正常捕获。

## 常见问题

<FAQ>

<Question title="如何用 ESLint 检测 React 或 Vue 中的硬编码字符串？">

安装 `eslint-plugin-intlayer` 并展开其推荐的 flat config。之后 `intlayer/no-raw-text` 规则会报告直接写在标记以及 `placeholder`、`alt` 等属性中的文本：

```javascript fileName="eslint.config.mjs"
import intlayer from "eslint-plugin-intlayer";

export default [...intlayer.configs.recommended];
```

对于 `.vue` 文件，还需要按[框架支持](#框架支持)所示设置 `vue-eslint-parser`。

</Question>

<Question title="如何用 ESLint 查找未使用的翻译 key？">

开启 `intlayer/no-unused-content`，任何 preset 都没有启用它：

```javascript fileName="eslint.config.mjs"
{
  rules: { "intlayer/no-unused-content": "warn" },
}
```

它会报告项目中没有任何文件读取的字典和字段。删除任何内容前请逐条核对报告，尤其当代码以静态扫描无法追踪的方式拼接 key 或读取内容时。

</Question>

<Question title="为什么 `intlayer/no-unused-content` 什么都不报告？">

先检查 Node.js 版本：该规则需要 20.19+ 或 22.12+，在更早版本上保持静默。它还会跳过无法追踪使用情况的字典，例如你把整个 content 对象传给另一个函数时。重复的 key 只有在项目至少构建过一次后才会出现。

</Question>

</FAQ>
