---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 6
title: "Sync JSON 插件：保留你的 i18n JSON 文件"
description: "将 Intlayer 字典与 i18next、next-intl、react-intl 或 vue-i18n 的 JSON 文件同步，并用 Intlayer 管理、翻译和测试它们。"
keywords:
  - Intlayer
  - 同步 JSON
  - i18next
  - next-intl
  - react-intl
  - vue-i18n
  - next-translate
  - nuxt-i18n
  - LinguiJS
  - Polyglot.js
  - Solid-i18next
  - svelte-i18n
  - i18n
  - 翻译
slugs:
  - doc
  - plugin
  - sync-json
youtubeVideo: https://www.youtube.com/watch?v=MpGMxniDHNg
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "弃用该插件，改用内容规则"
  - version: 9.0.0
    date: 2026-06-21
    changes: "添加 splitKeys 选项（每个顶级命名空间键一个字典），用于 next-intl / react-intl 单文件布局"
  - version: 7.5.0
    date: 2025-12-13
    changes: "添加 ICU 和 i18next 格式支持"
  - version: 6.1.6
    date: 2025-10-05
    changes: "初始同步 JSON 插件文档"
author: aymericzip
---

# 同步 JSON（i18n 桥接）- 支持 ICU / i18next 的同步 JSON

> **v10 中弃用，未来版本中移除。** 插件仍然是将 Intlayer 连接到外部系统的方式，但消息文件不再需要插件。请改用[内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)声明你的 JSON 文件：无需额外的包，文件保持不变。`npx intlayer config migrate` 会转换你的插件。
>
> ```ts
> // v9
> plugins: [syncJSON({ format: "i18next", source: ({ locale, key }) => `./locales/${locale}/${key}.json` })],
>
> // v10
> content: { format: "i18next", content: ({ locale, key }) => `/locales/${locale}/${key}.json` },
> ```
>
> `loadJSON` 变为带 `readOnly: true` 的规则，`location` 选项变为 `name`。
>
> 在 v10 中，插件仍按下文所述工作，但会显示警告。如果你的应用自己读取 JSON 文件，并且需要仅在 `.content` 文件中声明的键，请暂时保留它：内容规则不会复制这些键。JS 或 TS 消息文件同样如此，规则无法读取它们。

<iframe title="如何保持您的 JSON 翻译与 Intlayer 同步" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/MpGMxniDHNg?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

将 Intlayer 作为您现有 i18n 体系的附加组件使用。此插件可使您的 JSON 消息与 Intlayer 字典保持同步，从而您可以：

- 继续使用 i18next、next-intl、react-intl、vue-i18n、next-translate、nuxt-i18n、Solid-i18next、svelte-i18n 等。
- 使用 Intlayer（CLI、CI、AI 提供者、Intlayer Studio）管理和翻译您的消息，而无需重构您的应用程序。

## 何时使用此插件

仅当您的应用自己读取 JSON 文件，并且需要将 `.content` 文件中声明的键复制到这些文件中时。否则，[内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)无需插件即可读取和写入相同的文件。JS 或 TS 消息文件同样如此，规则无法读取它们。

## 安装

```bash
pnpm add -D @intlayer/sync-json-plugin
# 或者
npm i -D @intlayer/sync-json-plugin
```

## Plugins

此包提供两个插件：

- `loadJSON`：将 JSON 文件加载到 Intlayer 字典中。
  - 此插件用于从某个来源将 JSON 文件加载到 Intlayer 字典中。它可以扫描整个代码库并查找特定的 JSON 文件。
    此插件适用于以下情况
    - 你使用的 i18n 库要求 JSON 放在固定位置（例如 `next-intl`、`i18next`、`react-intl`、`vue-i18n` 等），但你想把内容声明放在代码库的任意位置。
    - 你也可以用它从远程来源（例如 Intlayer Studio、某个 API 等）获取消息，并将其保存在 JSON 文件中。

  > 在底层，此插件会扫描整个代码库，查找特定的 JSON 文件并将其加载到 Intlayer 字典中。
  > 注意，此插件不会将输出和翻译写回 JSON 文件。

- `syncJSON`：将 JSON 文件与 Intlayer 字典同步。
  - 此插件用于将 JSON 文件与 Intlayer 字典同步。它可以扫描给定位置并加载匹配模式的 JSON 文件。如果你想在使用其他 i18n 库的同时享受 Intlayer 的好处，此插件很有用。

## 同时使用两个插件

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadJSON, syncJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  // Keep your current JSON files in sync with Intlayer dictionaries
  plugins: [
    /**
     * Will load all the JSON files in the src that match the pattern {key}.i18n.json
     */
    loadJSON({
      source: ({ key }) => `./src/**/${key}.i18n.json`,
      locale: Locales.ENGLISH,
      priority: 1, // Ensures these JSON files take precedence over files at `./locales/en/${key}.json`
      format: "intlayer", // Format of the JSON content
    }),
    /**
     * Will load, and write the output and translations back to the JSON files in the locales directory
     */
    syncJSON({
      source: ({ key, locale }) => `./locales/${locale}/${key}.json`,
      priority: 0,
      format: "i18next",
    }),
  ],
};

export default config;
```

## `syncJSON` 插件

### 快速开始

将插件添加到您的 `intlayer.config.ts` 中，并指向您现有的 JSON 结构。

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  // 保持您当前的 JSON 文件与 Intlayer 字典同步
  plugins: [
    syncJSON({
      // 每个语言环境，每个命名空间的布局（例如，next-intl，带命名空间的 i18next）
      source: ({ key, locale }) => `./locales/${locale}/${key}.json`,
      format: "icu",
    }),
  ],
};

export default config;
```

替代方案：每个语言环境一个文件（常见于 i18next/react-intl 设置）：

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  plugins: [
    syncJSON({
      format: "i18next",
      source: ({ locale }) => `./locales/${locale}.json`,
    }),
  ],
};

export default config;
```

#### 工作原理

- 读取：插件从您的 `source` 构建器发现 JSON 文件，并将其加载为 Intlayer 字典。
- 写入：在构建和填充之后，它将本地化的 JSON 写回相同路径（末尾带有换行符以避免格式问题）。
- 自动填充：运行 `intlayer fill` 默认只会更新 JSON 文件中缺失的翻译。

API：

```ts
syncJSON({
  source: ({ key, locale }) => string, // 必填
  location?: string, // 'local' | 'hybrid' | 'remote'（默认：配置中的 `dictionary.location`），或来源的任意名称
  priority?: number, // 可选优先级，用于冲突解决，默认值：0
  format?: 'intlayer' | 'icu' | 'i18next' | 'vue-i18n', // 可选格式化器，用于 Intlayer 运行时兼容性
  splitKeys?: boolean | 'key-prefix', // 可选，将单个文件拆分为每个顶级键一个字典（自动检测）
});
```

#### `format` ('intlayer' | 'icu' | 'i18next')

指定在同步 JSON 文件时用于字典内容的格式化器。这允许使用与 Intlayer 运行时兼容的不同消息格式化语法。

- `undefined`：不使用格式化器，JSON 内容将按原样使用。
- `'intlayer'`：默认的 Intlayer 格式化器（默认值）。
- `'icu'`：使用 ICU 消息格式化（与 react-intl、next-intl 等库兼容）。
- `'i18next'`：使用 i18next 消息格式化（与 i18next、next-i18next、Solid-i18next 兼容）。
- `'vue-i18n'`：vue-i18n 消息语法。

> 请注意，使用格式化器会转换您的 JSON 内容的输入和输出。对于复杂的 JSON 规则（如 ICU 复数），解析可能无法确保输入和输出之间的 1 对 1 映射。
> 如果您不使用 Intlayer 运行时，您可能更倾向于不设置格式化器。

**示例：**

```ts
syncJSON({
  source: ({ key, locale }) => `./locales/${locale}/${key}.json`,
  format: "i18next", // 使用 i18next 格式化以保持兼容性
}),
```

#### `splitKeys` (boolean)

控制单个 JSON 文件（其**第一级键是命名空间**）是否应拆分为每个顶级键一个字典，而不是将整个文件作为一个字典。

这与 `next-intl` 和 `react-intl` 等库的命名空间模型相匹配，其中一个 `messages/{locale}.json` 文件通过其第一级键将多个命名空间分组，每个命名空间独立寻址（例如 `useTranslations('Hero')` 解析为 `Hero` 字典）。

- `undefined` (默认)：**自动检测**，当 `source` 模式没有 `{key}` 段时（一个文件包含所有命名空间），文件将被拆分；否则（每个键一个文件），文件将保持为单个字典。
- `true`：始终将每个顶级键拆分为其自己的字典。
- `false`：从不拆分；整个文件将成为一个字典。
- `'key-prefix'`：每个 id 的第一个点号分段即字典名称（`footer.github` 是 `footer` 的 `github` 键）。

给定一个 `messages/{locale}.json` 文件：

```json fileName="messages/en.json"
{
  "Hero": { "title": "Full-stack developer" },
  "Nav": { "work": "Work", "about": "About" },
  "About": { "lead": "I build apps end to end." }
}
```

```ts fileName="intlayer.config.ts"
syncJSON({
  format: "icu",
  source: ({ locale }) => `./messages/${locale}.json`,
  // splitKeys: true, // 隐含，因为模式没有 `{key}` 段
}),
```

这将生成三个字典（`Hero`、`Nav` 和 `About`）因此 `useTranslations('Hero')` (next-intl) 可以正确解析。在写回时，所有命名空间将重新组装到同一个按语言环境的文件中。

> 当您在 `source` 中保留显式的 `{key}` 段时（例如 `./locales/${locale}/${key}.json`），每个文件已经是一个命名空间，因此默认禁用拆分。

### 多个 JSON 源和优先级

你可以添加多个 `syncJSON` 插件来同步不同的 JSON 源。当你的项目中使用多个 i18n 库或有不同的 JSON 结构时，这非常有用。

#### 优先级系统

当多个插件针对同一个词典键时，`priority` 参数决定哪个插件优先：

- 数值越高的优先级胜出
- `.content` 文件的默认优先级是 `0`
- 插件内容文件的默认优先级是 `-1`
- 具有相同优先级的插件按它们在配置中出现的顺序处理

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },

  plugins: [
    // 主要 JSON 源（最高优先级）
    syncJSON({
      format: "i18next",
      source: ({ key, locale }) => `./locales/${locale}/${key}.json`,
      location: "main-translations",
      priority: 10,
    }),

    // 备用 JSON 源（较低优先级）
    syncJSON({
      format: "i18next",
      source: ({ locale }) => `./fallback-locales/${locale}.json`,
      location: "fallback-translations",
      priority: 5,
    }),

    // 旧版 JSON 源（最低优先级）
    syncJSON({
      format: "i18next",
      source: ({ locale }) => `/my/other/app/legacy/${locale}/messages.json`,
      location: "legacy-translations",
      priority: 1,
    }),
  ],
};

export default config;
```

## Load JSON 插件

### 快速开始

将插件添加到您的 `intlayer.config.ts` 以将现有 JSON 文件作为 Intlayer 字典导入。此插件是只读的（不写入磁盘）：

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  plugins: [
    // Ingest JSON messages located anywhere in your source tree
    loadJSON({
      source: ({ key }) => `./src/**/${key}.i18n.json`,
      // Load a single locale per plugin instance (defaults to the config defaultLocale)
      locale: Locales.ENGLISH,
      priority: 0,
    }),
  ],
};

export default config;
```

替代方案：按语言环境布局，仍然是只读的（只加载选定的语言环境）：

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  plugins: [
    loadJSON({
      // Only files for Locales.FRENCH will be loaded from this pattern
      source: ({ key, locale }) => `./locales/${locale}/${key}.json`,
      locale: Locales.FRENCH,
    }),
  ],
};

export default config;
```

### 工作原理

- 发现：从您的 `source` 构建器构建一个 glob 并收集匹配的 JSON 文件。
- 导入：将每个 JSON 文件作为 Intlayer 字典加载，并使用提供的 `locale`。
- 只读：不写入或格式化输出文件；如果您需要往返同步，请使用 `syncJSON`。
- 自动填充：无。这些文件是只读的，因此 `intlayer fill` 会对它们报错。如需填充，请使用 `syncJSON`。

### API

```ts
loadJSON({
  // Build paths to your JSON. `locale` is optional if your structure has no locale segment
  source: ({ key, locale }) => string,

  // Target locale for the dictionaries loaded by this plugin instance
  // Defaults to configuration.internationalization.defaultLocale
  locale?: Locale,

  // Optional label to identify the source
  location?: string, // 'local' | 'hybrid' | 'remote'（默认：配置中的 `dictionary.location`），或来源的任意名称

  // Priority used for conflict resolution against other sources
  priority?: number, // default: 0

  // Optional formatter for the JSON content
  format?: 'intlayer' | 'icu' | 'i18next' | 'vue-i18n', // default: 'intlayer'

  // Split a single file into one dictionary per top-level key (auto-detected)
  splitKeys?: boolean | 'key-prefix',
});
```

#### `format` ('intlayer' | 'icu' | 'i18next')

指定在加载 JSON 文件时用于字典内容的格式化器。这允许使用与各种 i18n 库兼容的不同消息格式化语法。

- `'intlayer'`：默认的 Intlayer 格式化器（默认值）。
- `'icu'`：使用 ICU 消息格式化（与 react-intl、next-intl 等库兼容）。
- `'i18next'`：使用 i18next 消息格式化（与 i18next、next-i18next、Solid-i18next 兼容）。
- `'vue-i18n'`：vue-i18n 消息语法。

**示例：**

```ts
loadJSON({
  source: ({ key }) => `./src/**/${key}.i18n.json`,
  locale: Locales.ENGLISH,
  format: "icu", // 使用 ICU 格式化以保持兼容性
}),
```

#### `splitKeys` (boolean)

与 [`syncJSON`](#splitkeys-boolean) 中的行为相同：当单个 JSON 文件通过其第一级键将多个命名空间分组时，每个顶级键都将成为其自己的字典。

- `undefined` (默认)：**自动检测**，当 `source` 模式没有 `{key}` 段时拆分，否则为单个字典。
- `true` / `false`：强制或禁用拆分。

```ts
loadJSON({
  source: ({ locale }) => `./messages/${locale}.json`,
  format: "icu",
  // splitKeys 自动启用：`Hero`、`Nav`、`About` 等每个都成为一个字典
}),
```

### 行为和约定

- 如果您的 `source` 掩码包含语言环境占位符，则只导入所选 `locale` 的文件。
- 如果您的掩码中没有 `{key}` 段，则文件的每个顶级键默认会成为其自己的字典（请参阅 [`splitKeys`](#splitkeys-boolean)）。将 `splitKeys: false` 设置为将整个文件加载为单个 `index` 字典。
- 键通过替换 `source` 构建器中的 `{key}` 占位符从文件路径派生。
- 插件只使用发现的文件，不制造缺失的语言环境或键。
- 该插件不设置 `fill` 路径：`intlayer fill` 不会写入这些文件。

## 冲突解决

当相同的翻译键存在于多个 JSON 源中时：

1. 优先级最高的插件决定最终的值
2. 优先级较低的源作为缺失键的备用
3. 这允许您在逐步迁移到新结构的同时，保持旧版翻译

## CLI

同步的 JSON 文件将被视为其他 `.content` 文件。这意味着所有 intlayer 命令都可以用于同步的 JSON 文件，包括：

- `intlayer content test` 用于测试是否有缺失的翻译
- `intlayer content list` 用于列出同步的 JSON 文件
- `intlayer fill` 用于填充缺失的翻译
- `intlayer push` 用于推送同步的 JSON 文件
- `intlayer pull` 用于拉取同步的 JSON 文件

请参阅[Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)了解更多详情。

- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)

## 局限性（当前）

- 插入内容和复数只有通过 `format` 才能传给第三方库。其语法无法表达的内容会被拒绝。
- 非 Intlayer 运行时尚不支持可视化编辑器。
- 只写入 JSON：JS 和 TS 消息文件只读取，从不写入。

## 为什么这很重要

- 你的应用保留现有的 i18n 库，无需重写任何组件。
- JSON 文件中缺失的消息可通过 Intlayer CLI、在 CI 中或使用你自己的 AI 提供商来翻译。
- 新内容可以声明在 JSON 文件旁的 `.content` 文件中，逐步迁移到 Intlayer。

## 常见问题

<FAQ>

<Question title="在 v10 中还需要 Intlayer sync JSON 插件吗？">

多数项目不需要。[content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md) 无需额外 package 即可读写同样的 JSON 文件，`npx intlayer config migrate` 会转换你的 `syncJSON` 和 `loadJSON` 调用。如果应用自己读取 JSON 文件、并需要把只在 `.content` 文件中声明的 key 复制进去，或消息位于 JS 或 TS 文件中，则保留该插件。

</Question>

<Question title="同步 JSON 文件后，为什么我的 ICU 或 i18next 消息发生了变化？">

设置了 `format` 时，插件在输入和输出时都会转换消息。对于 ICU 复数等复杂语法，这种往返可能无法还原完全相同的原字符串。如果应用不使用 Intlayer runtime 读取这些消息，请不要在 `syncJSON` 中设置 `format`，这样字符串不会经过 ICU 或 i18next 转换。

</Question>

</FAQ>
