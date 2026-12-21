---
createdAt: 2024-08-13
updatedAt: 2026-12-20
priority: 8
title: "Intlayer 配置（intlayer.config.ts）"
description: 了解如何为您的应用程序配置 Intlayer。了解可用于根据您的需求自定义 Intlayer 的各种设置和选项。
keywords:
  - 配置
  - 设置
  - 自定义
  - Intlayer
  - 选项
slugs:
  - doc
  - concept
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "将 `codeDir`、`excludedPath` 和 `outputFormat` 移到 `system`，将 `liveSync` 重命名为 `liveContent`。`excludedPath` 默认排除 `out` 和其他构建输出，像 `.gitignore` 一样解析名称，并同样适用于提取。补充 `flags`、`experiments` 和 `database` 的文档"
  - version: 10.0.0
    date: 2026-12-19
    changes: "用内容规则替换 `content.contentDir`、`content.fileExtensions`、`compiler.output`、`compiler.noMetadata`、`compiler.dictionaryKeyPrefix`、`dictionary.fill` 和同步插件。`codeDir` 和 `excludedPath` 移到 `system`，`watch` 和 `formatCommand` 移到 `build`"
  - version: 10.0.0
    date: 2026-12-19
    changes: "`editor` 拆分为 `auth`、`editor`、`studio` 和 `liveContent`：凭据和 `applicationURL` 移至 `auth`，`cmsURL` 和 `backendURL` 移至 `studio`，`liveSync*` 字段移至 `liveContent`，`editorURL` 改为 `editor.url`。运行 `npx intlayer config migrate` 以更新配置文件"
  - version: 10.0.0
    date: 2026-12-17
    changes: "`liveSyncURL` 为可选项，且只接受 origin：live 路由位于 `/_intlayer` 下，未设置时位于页面的 origin 上。`liveSyncPort` 默认为 `liveSyncURL` 的端口"
  - version: 9.11.0
    date: 2026-12-08
    changes: "默认在 `excludedPath` 中排除 test 和 spec 文件"
  - version: 9.10.0
    date: 2026-12-04
    changes: "新增 `preset` 字段，用于继承配置文件"
  - version: 9.9.7
    date: 2026-12-02
    changes: "默认提取 `description`；新增 `compiler.extractAttributes`、`compiler.extractComponentProps` 和 `compiler.cache` 选项"
  - version: 9.3.3
    date: 2026-08-22
    changes: "安装 `@intlayer/analytics` 后默认启用分析功能"
  - version: 9.1.3
    date: 2026-08-06
    changes: "将 `routing.enableProxy` 改为三态：未设置（auto）、`true`、`false`"
  - version: 9.0.0
    date: 2026-07-11
    changes: "添加 `analytics` 配置"
  - version: 9.0.0
    date: 2026-06-24
    changes: "Add `enableProxy` option to the routing configuration"
  - version: 8.10.0
    date: 2026-06-17
    changes: "向字典配置添加 `format` 选项"
  - version: 8.9.4
    date: 2026-05-12
    changes: "添加对 LM Studio 提供者的支持"
  - version: 8.7.0
    date: 2026-04-08
    changes: "在构建配置中添加了 `prune` 和 `minify` 选项"
  - version: 8.7.0
    date: 2026-04-03
    changes: "添加了 `currentDomain` 选项"
  - version: 8.4.0
    date: 2026-03-20
    changes: "为 'compiler.output' 和 'dictionary.fill' 添加了按区域设置的路径定义支持"
  - version: 8.3.0
    date: 2026-03-11
    changes: "将 'baseDir' 从 'content' 配置移至 'system' 配置"
  - version: 8.2.0
    date: 2026-03-09
    changes: "更新了编译器选项，添加了对 'output' 和 'noMetadata' 的支持"
  - version: 8.1.7
    date: 2026-02-25
    changes: "更新了编译器选项"
  - version: 8.1.5
    date: 2026-02-23
    changes: "添加了 'build-only' 编译器选项和字典前缀"
  - version: 8.0.6
    date: 2026-02-12
    changes: "添加了对 Open Router, Alibaba, Amazon, Google Vertex Bedrock, Fireworks, Groq, Hugging Face 和 Together AI 提供商的支持"
  - version: 8.0.5
    date: 2026-02-06
    changes: "在 AI 配置中添加了 `dataSerialization`"
  - version: 8.0.0
    date: 2026-01-24
    changes: "将 `live` 导入模式重命名为 `fetch`，以更好地描述底层机制。"
  - version: 8.0.0
    date: 2026-01-22
    changes: "将构建配置 `importMode` 移至 `dictionary` 配置。"
  - version: 8.0.0
    date: 2026-01-22
    changes: "在路由配置中添加了 `rewrite` 选项"
  - version: 8.0.0
    date: 2026-01-18
    changes: "将系统配置从内容配置中分离。将内部路径移至 `system` 属性。添加了 `codeDir` 以将内容文件与代码转换分离。"
  - version: 8.0.0
    date: 2026-01-18
    changes: "添加了字典选项 `location` 和 `schema`"
  - version: 7.5.1
    date: 2026-01-10
    changes: "添加了对 JSON5 和 JSONC 文件格式的支持"
  - version: 7.5.0
    date: 2025-12-17
    changes: "添加了 `buildMode` 选项"
  - version: 7.0.0
    date: 2025-10-25
    changes: "添加了 `dictionary` 配置"
  - version: 7.0.0
    date: 2025-10-21
    changes: "将 `middleware` 替换为 `routing` 配置"
  - version: 7.0.0
    date: 2025-10-12
    changes: "添加了 `formatCommand` 选项"
  - version: 6.2.0
    date: 2025-10-12
    changes: "更新了 `excludedPath` 选项"
  - version: 6.0.2
    date: 2025-09-23
    changes: "添加了 `outputFormat` 选项"
  - version: 6.0.0
    date: 2025-09-21
    changes: "删除了 `dictionaryOutput` 和 `i18nextResourcesDir` 字段"
  - version: 6.0.0
    date: 2025-09-16
    changes: "添加了 `live` 导入模式"
  - version: 6.0.0
    date: 2025-09-04
    changes: "将 `hotReload` 字段替换为 `liveSync` 并添加了 `liveSyncPort`、`liveSyncURL` 字段"
  - version: 5.6.1
    date: 2025-07-25
    changes: "将 `activateDynamicImport` 替换为 `importMode` 选项"
  - version: 5.6.0
    date: 2025-07-13
    changes: "将默认 `contentDir` 从 `['src']` 改为 `['.']`"
  - version: 5.5.11
    date: 2025-06-29
    changes: "添加了 `docs` 命令"
author: aymericzip
---

# 配置

## 概述

Intlayer 配置文件允许您自定义插件的各个方面，例如国际化 (i18n)、中间件和内容管理。本文档提供了配置中每个属性的详细说明。

## 目录

<TOC/>

## 配置文件支持

Intlayer 接受 JSON、JS、MJS 和 TS 配置文件格式：

- `intlayer.config.ts`
- `intlayer.config.js`
- `intlayer.config.json`
- `intlayer.config.json5`
- `intlayer.config.jsonc`
- `intlayer.config.cjs`
- `intlayer.config.mjs`
- `.intlayerrc`

## 配置文件示例

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";
import { nextjsRewrite } from "intlayer/routing";
import { z } from "zod";

/**
 * 包含所有可用选项的 Intlayer 配置文件示例。
 */
const config: IntlayerConfig = {
  /**
   * 基于另一个 Intlayer 配置文件预设配置。
   * 路径相对于声明它的文件解析
   */
  preset: "../../packages/i18n/intlayer.config.ts",
  /**
   * 国际化设置配置。
   */
  internationalization: {
    /**
     * 应用程序中支持的区域设置列表。
     * 默认值：[Locales.ENGLISH]
     */
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],

    /**
     * 每个字典中必须定义的必需区域设置列表。
     * 如果为空，则在 `strict` 模式下所有区域设置都是必需的。
     * 默认值：[]
     */
    requiredLocales: [Locales.ENGLISH],

    /**
     * 国际化内容的严格级别。
     * - "strict": 如果缺少已声明的区域设置或使用未声明的区域设置，则报错。
     * - "inclusive": 如果缺少已声明的区域设置，则发出警告。
     * - "loose": 接受任何现有的区域设置。
     * 默认值："inclusive"
     */
    strictMode: "inclusive",

    /**
     * 如果请求的区域设置不可用，则用作回退的默认区域设置。
     * 默认值：Locales.ENGLISH
     */
    defaultLocale: Locales.ENGLISH,
  },

  /**
   * 控制字典操作和缺失内容行为的设置。
   */
  dictionary: {
    /**
     * 控制字典的导入方式。
     * - "static": 构建时静态导入。
     * - "dynamic": 使用 Suspense 进行动态导入。
     * - "fetch": 运行时从 Live Content 获取。
     * 默认值："static"
     */
    importMode: "static",

    /**
     * 词典的默认消息格式。
     * - "intlayer": Intlayer 原生格式。
     * - "icu": ICU 消息格式（next-intl、react-intl…）。
     * - "i18next": i18next 插值格式。
     * - "vue-i18n": vue-i18n 格式。
     * - "po": GNU gettext 格式。
     * 默认值："intlayer"
     */
    format: "intlayer",

    /**
     * 字典文件的物理位置。
     * - "local": 存储在本地文件系统中。
     * - "remote": 存储在 Intlayer Studio 中。
     * - "hybrid": 同时存储在本地和 Intlayer Studio 中。
     * - "plugin" (或任何自定义字符串): 由插件或自定义源提供。
     * 默认值："local"
     */
    location: "local",

    /**
     * 是否自动转换内容（例如将 Markdown 转换为 HTML）。
     * 默认值：false
     */
    contentAutoTransformation: false,
  },

  /**
   * 路由和中间件配置。
   */
  routing: {
    /**
     * 区域设置路由策略。
     * - "prefix-no-default": 除默认语言外所有语言都有前缀（例如 /dashboard, /fr/dashboard）。
     * - "prefix-all": 所有语言都有前缀（例如 /en/dashboard, /fr/dashboard）。
     * - "no-prefix": URL 中没有区域设置。
     * - "search-params": 使用 ?locale=...
     * 默认值："prefix-no-default"
     */
    mode: "prefix-no-default",

    /**
     * 启用 Intlayer 语言环境路由代理（中间件）。
     * 负责在 dev、preview 和 SSR 中进行语言环境检测、重定向和重写。
     * - 未设置（auto）：dev 和 preview 服务器忽略 Cookie 和请求头中存储的语言环境，
     *   保持路由由 URL 驱动。前缀仍会解析，语言环境仍会持久化，
     *   Accept-Language 检测仍然生效。生产环境下的行为与 `true` 相同。
     * - true：在所有环境中启用完整行为。
     * - false：不进行语言环境路由。
     * 默认值：undefined（auto）
     */
    enableProxy: undefined,

    /**
     * 用户选择的区域设置存储在哪里。
     * 选项：'cookie', 'localStorage', 'sessionStorage', 'header' 或这些选项的数组。
     * 默认值：['cookie', 'header']
     */
    storage: ["cookie", "header"],

    /**
     * 应用程序 URL 的基础路径。
     * 默认值：""
     */
    basePath: "",

    /**
     * 特定区域设置路径的自定义 URL 重写规则。
     */
    rewrite: nextjsRewrite({
      "/[locale]/about": {
        en: "/[locale]/about",
        fr: "/[locale]/a-propos",
      },
    }),

    /**
     * 将区域设置映射到域主机名以进行基于域的路由。
     * 这些区域设置的 URL 将是绝对的（例如，https://intlayer.cn/）。
     * 域意味着区域设置，因此不会向路径添加区域设置前缀。
     * 默认值：undefined
     */
    domains: {
      en: "intlayer.org",
      zh: "intlayer.cn",
    },
  },

  /**
   * 内容所在位置：`.content` 文件、某个库的消息文件、
   * 提取目标以及 AI 翻译的写入位置。
   * 默认：项目中所有 `.content.*` 文件。
   */
  content: [
    {
      // 组件提取出的内容放在组件旁边
      code: "src/**/*.tsx",
      content: ({ fileName }) => `./${fileName}.content.ts`,
    },
    {
      // 现有库的消息文件
      format: "next-intl",
      content: ({ locale }) => `/messages/${locale}.json`,
      key: "common",
    },
  ],

  /**
   * 将项目连接到 Intlayer 平台的凭据。
   */
  auth: {
    /**
     * 项目的访问密钥，来自 Intlayer Studio。
     */
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,

    /**
     * 您的应用程序 URL，用于源验证。
     * 默认值：""
     */
    applicationURL: "http://localhost:3000",
  },

  /**
   * 可视化编辑器配置。
   */
  editor: {
    /**
     * 是否启用可视化编辑器。
     * 默认值：false
     */
    enabled: true,

    /**
     * 本地编辑器服务器的端口。
     * 默认值：8000
     */
    port: 8000,

    /**
     * 编辑器的公共 URL。
     * 默认值："http://localhost:8000"
     */
    url: "http://localhost:8000",
  },

  /**
   * Intlayer Studio 配置。
   */
  studio: {
    /**
     * 构建时加载 Intlayer Studio 的词典。
     * 默认值：true
     */
    enabled: true,

    /**
     * Intlayer Studio 的 URL。
     * 默认值："https://studio.intlayer.org"
     */
    url: "https://studio.intlayer.org",

    /**
     * 后端 API 服务器的 URL。
     * 默认值："https://back.intlayer.org"
     */
    backendURL: "https://back.intlayer.org",

    /**
     * 词典同时存在于本地和 Studio 时，哪一方优先。
     * 默认值："local_first"
     */
    dictionaryPriorityStrategy: "local_first",
  },

  /**
   * Live Content 配置。
   *
   * 在生产环境中更新应用的内容，
   * 无需重新构建或重新部署。
   */
  liveContent: {
    /**
     * 是否启用运行时内容更新。
     * 默认值：false
     */
    enabled: true,
  },

  /**
   * 分析（analytics）配置。
   */
  analytics: {
    /**
     * 是否启用分析数据收集（页面浏览量、内容曝光、A/B 事件）。
     * 需要安装 `@intlayer/analytics` 并设置 `auth.clientId` 以进行归因。
     * 默认值：true
     */
    enabled: true,

    /**
     * 自动批量发送到后端之间的毫秒数。
     * 默认值：20000
     */
    flushInterval: 20000,

    /**
     * 要记录的会话比例，从 0（不记录）到 1（全部记录）。
     * 默认值：1
     */
    sampleRate: 1,
  },

  /**
   * 使用 AI 进行翻译和生成的设置。
   */
  ai: {
    /**
     * 使用的 AI 提供商。
     * 选项：'openai', 'anthropic', 'mistral', 'deepseek', 'gemini', 'ollama', 'openrouter', 'alibaba', 'fireworks', 'groq', 'huggingface', 'bedrock', 'googlevertex', 'togetherai', 'lmstudio', 'moonshotai'
     * 默认值：'openai'
     */
    provider: "openai",

    /**
     * 所选提供商使用的模型。
     */
    model: "gpt-5.6-terra",

    /**
     * 提供商的 API 密钥。
     */
    apiKey: process.env.OPENAI_API_KEY,

    /**
     * 引导 AI 生成翻译时的全局上下文。
     */
    applicationContext: "这是一个旅游预订应用程序。",

    /**
     * AI API 的基础 URL。
     */
    baseURL: "http://localhost:3000",

    /**
     * 数据序列化方式
     *
     * 选项：
     * - "json": 默认，可靠；使用更多 token。
     * - "toon": 更快，更少 token，但不如 JSON 稳定。
     *
     * 默认值："json"
     */
    dataSerialization: "json",
  },

  /**
   * 构建和优化设置。
   */
  build: {
    /**
     * 构建执行模式。
     * - "auto": 应用程序构建期间自动构建。
     * - "manual": 需要显式构建命令。
     * 默认值："auto"
     */
    mode: "auto",

    /**
     * 是否在开发过程中监控更改并重新生成字典。
     * 默认值：开发模式下为 true
     */
    watch: true,

    /**
     * 用于格式化 Intlayer 写入的内容文件的命令。
     */
    formatCommand: 'npx prettier --write "{{file}}"',

    /**
     * 是否通过删除未使用的字典来优化应用程序包。
     * 默认值：生产环境中为 true
     */
    optimize: true,

    /**
     * 压缩字典以减小包体大小。
     * 默认值：true
     *
     * 注意：
     * - 如果禁用 `optimize`，此选项将被忽略。
     * - 如果 `editor.enabled` 为 true，此选项将被忽略。
     */
    minify: true,

    /**
     * 清除字典中未使用的键。
     * 默认值：true
     *
     * 注意：
     * - 如果禁用 `optimize`，此选项将被忽略。
     */
    purge: true,

    /**
     * 按使用它们的代码分割边界对各语言的字典分块进行分组，使懒加载页面只需一次请求即可获取其内容。
     * 默认值：true
     *
     * 注意：
     * - 仅适用于使用 `importMode: 'dynamic'` 的字典。
     */
    chunkGrouping: true,

    /**
     * 让字典与使用它的分块一起加载，而不是等该分块渲染后再获取。读取将同步渲染而不是挂起，因此导航时不再闪烁加载状态。
     * 默认值：true
     *
     * 注意：
     * - 仅等待已解析的语言，因此页面只会下载它所呈现的语言。
     */
    dictionariesPreload: true,

    /**
     * 是否在构建期间执行 TypeScript 类型检查。
     * 默认值：false
     */
    checkTypes: false,
  },

  /**
   * 日志记录器配置。
   */
  log: {
    /**
     * 日志级别。
     * - "default": 标准日志记录。
     * - "verbose": 详细调试日志记录。
     * - "disabled": 禁用日志记录。
     * 默认值："default"
     */
    mode: "default",

    /**
     * 日志中所有消息的前缀。
     * 默认值："[intlayer]"
     */
    prefix: "[intlayer]",
  },

  /**
   * 系统配置（用于高级用法）
   */
  system: {
    /**
     * 需要优化并从中提取内容的代码目录。
     * 添加项目之外的代码文件夹，例如设计系统。
     * 默认值：["."]
     */
    codeDir: ["src", "../../packages/design-system/src"],

    /**
     * 内容查找和提取时排除的模式。
     * 设置后会替换默认列表。
     * 默认值：["**/node_modules/**", "**/dist/**", "**/.next/**", …]
     */
    excludedPath: ["**/node_modules/**", "**/dist/**", "**/*.stories.*"],

    /**
     * 生成的词典入口文件的格式。
     * 默认值：["esm", "cjs"]
     */
    outputFormat: ["esm", "cjs"],

    /**
     * 存储本地化字典的目录。
     */
    dictionariesDir: ".intlayer/dictionary",

    /**
     * 模块扩充 (module augmentation) 的目录。
     */
    moduleAugmentationDir: ".intlayer/types",

    /**
     * 存储未合并字典的目录。
     */
    unmergedDictionariesDir: ".intlayer/unmerged_dictionary",

    /**
     * 存储字典类型的目录。
     */
    typesDir: ".intlayer/types",

    /**
     * 应用程序主文件所在的目录。
     */
    mainDir: ".intlayer/main",

    /**
     * 已编译配置文件的目录。
     */
    configDir: ".intlayer/config",

    /**
     * 缓存文件的目录。
     */
    cacheDir: ".intlayer/cache",
  },

  /**
   * 编译器配置（用于高级用法）
   */
  compiler: {
    /**
     * 是否启用编译器。
     *
     * - false: 禁用编译器。
     * - true: 启用编译器。
     * - "build-only": 开发期间跳过编译器以加快启动速度。
     *
     * 默认值：false
     */
    enabled: true,

    /**
     * 转换组件后是否保存它们。
     *
     * - 如果为 `true`，编译器将重写磁盘中的组件文件。因此转换将是永久性的，编译器将跳过下一次进程的转换。这样，编译器可以在转换应用后被移除。
     *
     * - 如果为 `false`，编译器仅在构建输出中将 `useIntlayer()` 函数调用注入代码中，并保持基础代码库不变。转换将仅在内存中进行。
     */
    saveComponents: false,
  },

  /**
   * 按名称命名的 Zod schema。
   * - 验证词典的内容（其 `schema` 字段）。
   * - 定义 Intlayer Database 的表（见 `database`）。
   */
  schemas: {
    "my-schema": z.object({
      title: z.string(),
    }),
    product: z.object({
      name: z.string(),
      price: z.number(),
    }),
  },

  /**
   * Intlayer Database：成为表的 schema 及其选项。
   */
  database: {
    tables: {
      product: { indexes: [["price"]], autoFill: true, publicRead: true },
    },
  },

  /**
   * 按键声明的 feature flag。用 `useFlag` 或 `getFlag` 读取。
   */
  flags: {
    "new-checkout": { type: "boolean", default: false },
    "cta-copy": { type: "string", values: ["default", "urgent"] },
  },

  /**
   * 基于 flag 的实验：谁获得哪个值，
   * 以及跟随该 flag 的词典和表。
   */
  experiments: {
    "cta-copy": {
      flag: "cta-copy",
      dictionaries: ["cta"],
      rules: [
        {
          kind: "experiment",
          arms: [{ value: "default" }, { value: "urgent" }],
        },
      ],
    },
  },
};

export default config;
```

## 配置参考指南

以下是 Intlayer 中可用的各种配置参数的详细说明。

### 国际化配置 (Internationalization)

定义国际化相关的设置，包括可用区域设置和默认区域设置。

| 字段              | 说明                                                 | 类型       | 默认值              | 示例                 | 备注                                                                                                                                                                                                                               |
| ----------------- | ---------------------------------------------------- | ---------- | ------------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `locales`         | 应用程序中支持的区域设置列表。                       | `string[]` | `[Locales.ENGLISH]` | `['en', 'fr', 'es']` |                                                                                                                                                                                                                                    |
| `requiredLocales` | 应用程序中必需的区域设置列表。                       | `string[]` | `[]`                | `[]`                 | • 如果为空，则在 `strict` 模式下所有区域设置都是必需的。<br/>• 请确保必需的区域设置也已在 `locales` 字段中定义。                                                                                                                   |
| `strictMode`      | 使用 TypeScript 确保国际化内容的强实现。             | `string`   | `'inclusive'`       |                      | • 如果为 `"strict"`: 为 `t` 函数定义每个已声明的区域设置是强制性的--如缺少或未声明则报错。<br/>• 如果为 `"inclusive"`: 对缺少的区域设置发出警告，但允许使用未声明的现有区域设置。<br/>• 如果为 `"loose"`: 接受任何现有的区域设置。 |
| `defaultLocale`   | 如果请求的区域设置不可用，则用作回退的默认区域设置。 | `string`   | `Locales.ENGLISH`   | `'en'`               | 如果 URL、cookie 或 header 中未指定区域设置，则用于确定区域设置。                                                                                                                                                                  |

### 认证配置 (Auth)

定义将项目连接到 Intlayer 平台（Studio、Live Content、Intlayer Database、feature flag、analytics）的凭据，以及应用的 URL。

| 字段             | 说明                                                                                                                            | 类型                              | 默认值      | 示例                                                                                            | 备注                                                                                  |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ----------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `clientId`       | 允许 intlayer 包通过 oAuth2 向后端进行身份验证。访问 [Intlayer Studio](https://studio.intlayer.org/projects) 获取您的访问令牌。 | `string` &#124; <br/> `undefined` | `undefined` |                                                                                                 | 应保持私密；使用环境变量。                                                            |
| `clientSecret`   | 允许 intlayer 包通过 oAuth2 向后端进行身份验证。访问 [Intlayer Studio](https://studio.intlayer.org/projects) 获取您的访问令牌。 | `string` &#124; <br/> `undefined` | `undefined` |                                                                                                 | 应保持私密；使用环境变量。                                                            |
| `applicationURL` | 您的应用程序 URL。                                                                                                              | `string`                          | `undefined` | `'http://localhost:3000'` <br/> `'https://example.com'` <br/> `process.env.INTLAYER_EDITOR_URL` | • 用于出于安全原因限制编辑器的源。<br/>• 如果设置为 `'*'`，则可以从任何源访问编辑器。 |

### 编辑器配置 (Editor)

定义可视化编辑器的设置，包括服务器端口和启用状态。

| 字段      | 说明                               | 类型      | 默认值                    | 示例                                                                                            | 备注                                                                                                                                       |
| --------- | ---------------------------------- | --------- | ------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `enabled` | 应用程序是否应与可视化编辑器通信。 | `boolean` | `false`                   | `process.env.NODE_ENV !== 'production'`                                                         | • 如果为 `false`，编辑器将无法与应用程序通信。<br/>• 在某些环境中禁用此项可提高安全性。                                                    |
| `port`    | 可视化编辑器服务器的端口。         | `number`  | `8000`                    |                                                                                                 |                                                                                                                                            |
| `url`     | 编辑器服务器的 URL。               | `string`  | `'http://localhost:8000'` | `'http://localhost:3000'` <br/> `'https://example.com'` <br/> `process.env.INTLAYER_EDITOR_URL` | • 用于限制可以与应用程序通信的源。<br/>• 如果设置为 `'*'`，则可以从任何源访问。<br/>• 如果端口已更改或编辑器托管在其他域，则需要设置此项。 |

### Studio 配置 (Studio)

定义 Intlayer Studio 的运行位置，以及其字典如何与本地字典合并。

| 字段                         | 说明                                         | 类型      | 默认值                          | 示例                            | 备注                                                                                          |
| ---------------------------- | -------------------------------------------- | --------- | ------------------------------- | ------------------------------- | --------------------------------------------------------------------------------------------- |
| `enabled`                    | 在 build 时加载 Studio 的字典。              | `boolean` | `true`                          | `false`                         | 需要 `auth.clientId` 和 `auth.clientSecret`。                                                 |
| `url`                        | Intlayer Studio 的 URL。                     | `string`  | `'https://studio.intlayer.org'` | `'https://studio.intlayer.org'` |                                                                                               |
| `backendURL`                 | 后端服务器的 URL。                           | `string`  | `https://back.intlayer.org`     | `http://localhost:4000`         |                                                                                               |
| `dictionaryPriorityStrategy` | 当同时存在本地和远程字典时的字典优先级策略。 | `string`  | `'local_first'`                 | `'distant_first'`               | • `'distant_first'`: 远程字典优先于本地字典。<br/>• `'local_first'`: 本地字典优先于远程字典。 |

### Live Content 配置 (Live Content)

Live Content 可以在生产环境中更新正在运行的应用的内容，无需重新构建或重新部署。在 Intlayer Studio 或可视化编辑器中所做的编辑会同步到已打开的页面。参见 [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/live-sync.md)。

| 字段      | 说明                                                                     | 类型      | 默认值                       | 示例                      | 备注                                                                                                                                        |
| --------- | ------------------------------------------------------------------------ | --------- | ---------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled` | 当 Studio、可视化编辑器或后端中的内容变化时，更新已打开的页面。          | `boolean` | `false`                      | `true`                    | • 不使用 Live Content 的构建会从 bundle 中移除其代码。<br/>• 页面从 `intlayer live` 读取内容：请将其部署在应用附近。                        |
| `port`    | 不带端口启动（无代理）时 `intlayer live` 监听的端口。                    | `number`  | `url` 的端口，否则为 `4000`  | `4000`                    |                                                                                                                                             |
| `url`     | `intlayer live` 的 origin，不含路径。live 路由始终位于 `/_intlayer` 下。 | `string`  | `undefined`（页面的 origin） | `'http://localhost:4000'` | • 使用代理模式（`intlayer live 3000:4143`）时请不要设置。<br/>• 当 `intlayer live` 在独立端口上运行时，以及用于 React Native 时，请设置它。 |

### 分析配置 (Analytics)

定义与 Intlayer 分析相关的设置：收集实际展示给用户的内容（页面浏览量、内容曝光），并支持内容的 A/B 测试。

分析功能采用选择退出（opt-out）模式：默认启用，只要安装了 [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/analytics.md) 包**并且**配置了用于归因的项目密钥（`auth.clientId`），即开始收集数据。将 `analytics.enabled` 设为 `false`（或不安装该包），整个分析集成就会从应用程序打包结果中被移除（死代码消除）。

- [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/analytics.md)

| 字段            | 描述                                                   | 类型      | 默认值  | 示例    | 说明                                                                                                                     |
| --------------- | ------------------------------------------------------ | --------- | ------- | ------- | ------------------------------------------------------------------------------------------------------------------------ |
| `enabled`       | 启用分析数据收集（页面浏览量、内容曝光、A/B 事件）。   | `boolean` | `true`  | `false` | 需要安装 `@intlayer/analytics` 并设置 `auth.clientId` 以进行归因；否则即使 `enabled` 为 `true`，分析功能仍保持禁用状态。 |
| `flushInterval` | 自动批量发送到后端之间的毫秒数。                       | `number`  | `20000` | `10000` |                                                                                                                          |
| `sampleRate`    | 要记录的会话比例，从 `0`（不记录）到 `1`（全部记录）。 | `number`  | `1`     | `0.5`   | 采样按会话确定性进行，因此被记录的会话会报告其所有事件（不会出现部分漏斗）。                                             |

### 路由配置 (Routing)

控制路由行为的设置，包括 URL 结构、区域设置存储和中间件管理。

| 字段          | 说明                                                                                                                                | 类型                                                                                                                                                                                                         | 默认值                 | 示例                                                                                                                                                                                    | 备注                                                                                                                                                                                                                                                                                                   |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `mode`        | 区域设置管理的 URL 路由模式。                                                                                                       | `'prefix-no-default'` &#124; <br/> `'prefix-all'` &#124; <br/> `'no-prefix'` &#124; <br/> `'search-params'`                                                                                                  | `'prefix-no-default'`  | `'prefix-no-default'`: `/dashboard` (en) 或 `/fr/dashboard` (fr)。 `'prefix-all'`: `/en/dashboard` 。 `'no-prefix'`: 区域设置以其他方式管理。 `'search-params'`: `/dashboard?locale=fr` | 不影响 cookie 管理或本地存储。                                                                                                                                                                                                                                                                         |
| `enableProxy` | 启用 Intlayer 语言环境路由代理（中间件）。                                                                                          | `boolean` &#124; <br/> `undefined`                                                                                                                                                                           | `undefined`（auto）    | `true`                                                                                                                                                                                  | • 未设置（auto）：dev 和 preview 服务器忽略 Cookie/请求头中存储的语言环境作为重定向来源；前缀、持久化和 `Accept-Language` 检测仍然生效。生产环境下的行为与 `true` 相同。<br/>• `true`：在任何地方都启用完整行为。<br/>• `false`：不进行语言环境路由。在 Next.js 中，`intlayerProxy` 中间件将变为直通。 |
| `storage`     | 客户端区域设置存储的配置。                                                                                                          | `false` &#124; <br/> `'cookie'` &#124; <br/> `'localStorage'` &#124; <br/> `'sessionStorage'` &#124; <br/> `'header'` &#124; <br/> `CookiesAttributes` &#124; <br/> `StorageAttributes` &#124; <br/> `Array` | `['cookie', 'header']` | `'localStorage'` <br/> `[{ type: 'cookie', name: 'custom-locale', secure: true }]`                                                                                                      | 参阅下方的存储参数表。                                                                                                                                                                                                                                                                                 |
| `basePath`    | 应用程序 URL 的基础路径。                                                                                                           | `string`                                                                                                                                                                                                     | `''`                   | `'/my-app'`                                                                                                                                                                             | 如果您的应用程序位于 `https://example.com/my-app`，则 basePath 为 `'/my-app'`，指向 URL 为 `https://example.com/my-app/en` 。                                                                                                                                                                          |
| `rewrite`     | 自定义 URL 重写规则，用于覆盖特定路径的默认路由模式。支持动态参数 `[param]`。                                                       | `Record<string, StrictModeLocaleMap<string>>`                                                                                                                                                                | `undefined`            | 见下方示例                                                                                                                                                                              | • 重写规则优先级高于 `mode`。<br/>• 与 Next.js 和 Vite 配合。 <br/>• `getLocalizedUrl()` 自动应用适当的规则。<br/>• 见 [自定义 URL 重写](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/custom_url_rewrites.md)。                                                                       |
| `domains`     | 将区域设置映射到域主机名以进行基于域的路由。设置后，区域设置的 URL 将使用该域作为基础（绝对 URL），并且不会向路径添加区域设置前缀。 | `Partial<Record<Locale, string>>`                                                                                                                                                                            | `undefined`            | `{ zh: 'intlayer.zh', fr: 'intlayer.org' }`                                                                                                                                             | • 如果主机名中未包含，默认协议为 `https://`。<br/>• 域本身标识区域设置，因此不会添加 `/zh/` 前缀。<br/>• `getLocalizedUrl('/', 'zh')` 返回 `https://intlayer.zh/`。                                                                                                                                    |

**`rewrite` 示例**:

```typescript
routing: {
  mode: "prefix-no-default", // 回退策略
  rewrite: nextjsRewrite({
    "/about": {
      en: "/about",
      fr: "/a-propos",
    },
    "/product/[slug]": {
      en: "/product/[slug]",
      fr: "/produit/[slug]",
    },
    "/blog/[category]/[id]": {
      en: "/blog/[category]/[id]",
      fr: "/journal/[category]/[id]",
    },
  }),
}
```

#### 存储参数 (Storage)

| 值                 | 备注                                                                                                                                                         | 说明                                                 |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| `'cookie'`         | • 确保适当的用户同意以符合 GDPR 要求。<br/>• 通过 `CookiesAttributes` (`{ type: 'cookie', name: 'custom-locale', secure: true, httpOnly: false }`) 可配置。  | 将区域设置存储在 cookie 中--客户端和服务器均可访问。 |
| `'localStorage'`   | • 除非明确删除，否则不会过期。<br/>• Intlayer Proxy 无法访问它。<br/>• 通过 `StorageAttributes` (`{ type: 'localStorage', name: 'custom-locale' }`) 可配置。 | 将区域设置存储在浏览器中，永不过期--仅限客户端。     |
| `'sessionStorage'` | • 关闭标签页/窗口时删除。<br/>• Intlayer Proxy 无法访问它。<br/>• 通过 `StorageAttributes` (`{ type: 'sessionStorage', name: 'custom-locale' }`) 可配置。    | 在页面会话期间存储区域设置--仅限客户端。             |
| `'header'`         | • 对于 API 调用很有用。<br/>• 客户端无法访问它。<br/>• 通过 `StorageAttributes` (`{ type: 'header', name: 'custom-locale' }`) 可配置。                       | 通过 HTTP header 存储或传递区域设置--仅限服务器。    |

#### Cookie 属性 (Cookies Attributes)

在 cookie 中使用存储时，可以设置额外属性：

| 字段       | 说明                                                                                   | 类型                                                  |
| ---------- | -------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `name`     | Cookie 名称。默认值：`'INTLAYER_LOCALE'`                                               | `string`                                              |
| `domain`   | Cookie 域。默认值：`undefined`                                                         | `string`                                              |
| `path`     | Cookie 路径。默认值：`undefined`                                                       | `string`                                              |
| `secure`   | 需要 HTTPS。默认值：`undefined`                                                        | `boolean`                                             |
| `httpOnly` | HTTP-only 标志。默认值：`undefined`                                                    | `boolean`                                             |
| `sameSite` | SameSite 策略。                                                                        | `'strict'` &#124; <br/> `'lax'` &#124; <br/> `'none'` |
| `expires`  | 数字表示自创建以来的天数；日期（或ISO日期字符串）是绝对的过期日期。默认值：`undefined` | `Date` &#124; <br/> `number` &#124; <br/> `string`    |
| `maxAge`   | 创建后的秒级生存时间。优先级高于 `expires`。默认值：`undefined`                        | `number`                                              |

#### 存储属性 (Storage Attributes)

使用 localStorage 或 sessionStorage 时：

| 字段   | 说明                                      | 类型                                             |
| ------ | ----------------------------------------- | ------------------------------------------------ |
| `type` | 存储类型。                                | `'localStorage'` &#124; <br/> `'sessionStorage'` |
| `name` | 存储中的键名。默认值：`'INTLAYER_LOCALE'` | `string`                                         |

#### 配置示例

以下是新 v7 路由结构的一些常见配置示例：

**基本配置（默认值）**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
    storage: "localStorage",
    basePath: "",
  },
};

export default config;
```

**符合 GDPR 的配置**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
    storage: [
      {
        type: "localStorage",
        name: "user-locale",
      },
      {
        type: "cookie",
        name: "user-locale",
        secure: true,
        sameSite: "strict",
        httpOnly: false,
      },
    ],
    basePath: "",
  },
};

export default config;
```

**搜索参数 (Search Params) 模式**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "search-params",
    storage: "localStorage",
    basePath: "",
  },
};

export default config;
```

**具有自定义存储的无前缀模式**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "no-prefix",
    storage: {
      type: "sessionStorage",
      name: "app-locale",
    },
    basePath: "/my-app",
  },
};

export default config;
```

**具有动态路径的自定义 URL 重写**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { nextjsRewrite } from "intlayer/routing";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default", // 未重写路径的回退
    storage: "cookie",
    rewrite: nextjsRewrite({
      "/about": {
        en: "/about",
        fr: "/a-propos",
      },
      "/product/[slug]": {
        en: "/product/[slug]",
        fr: "/produit/[slug]",
      },
      "/blog/[category]/[id]": {
        en: "/blog/[category]/[id]",
        fr: "/journal/[category]/[id]",
      },
    }),
  },
};

export default config;
```

### 内容配置 (Content)

`content` 列出内容规则：你的 `.content` 文件和消息文件在哪里、编译器把提取的内容写到哪里，以及 AI 翻译写到哪里。未设置时，读取项目中所有 `.content.*` 文件。

```ts
content: [
  { code: "src/**/*.tsx", content: ({ fileName }) => `./${fileName}.content.ts` },
  { format: "next-intl" },
],
```

所有字段、路径变量、格式和示例，参见[内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)。

### 系统配置

Intlayer 读取和写入的路径。当部分代码位于项目之外时设置 `codeDir`，需要排除文件夹时设置 `excludedPath`；其余字段是内部使用的，很少修改。

| Field                     | Description                                          | Type                     | Default                                                                                                                                                                                                                      | Example                                    | Note                                                                                                                                                                                                                                                                                                                                            |
| ------------------------- | ---------------------------------------------------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `baseDir`                 | 项目的基础目录。                                     | `string`                 | `process.cwd()`                                                                                                                                                                                                              | `'/path/to/project'`                       | 用于解析所有 Intlayer 相关的目录。                                                                                                                                                                                                                                                                                                              |
| `dictionariesDir`         | 存储本地化字典的目录路径。                           | `string`                 | `'.intlayer/dictionary'`                                                                                                                                                                                                     |                                            |                                                                                                                                                                                                                                                                                                                                                 |
| `moduleAugmentationDir`   | 模块增强的目录，允许更好的 IDE 建议和类型检查。      | `string`                 | `'.intlayer/types'`                                                                                                                                                                                                          | `'intlayer-types'`                         | 确保在 `tsconfig.json` 中包含此目录。                                                                                                                                                                                                                                                                                                           |
| `unmergedDictionariesDir` | 存储未合并字典的目录。                               | `string`                 | `'.intlayer/unmerged_dictionary'`                                                                                                                                                                                            |                                            |                                                                                                                                                                                                                                                                                                                                                 |
| `typesDir`                | 存储字典类型的目录。                                 | `string`                 | `'.intlayer/types'`                                                                                                                                                                                                          |                                            |                                                                                                                                                                                                                                                                                                                                                 |
| `mainDir`                 | 存储主应用程序文件的目录。                           | `string`                 | `'.intlayer/main'`                                                                                                                                                                                                           |                                            |                                                                                                                                                                                                                                                                                                                                                 |
| `configDir`               | 存储配置文件的目录。                                 | `string`                 | `'.intlayer/config'`                                                                                                                                                                                                         |                                            |                                                                                                                                                                                                                                                                                                                                                 |
| `cacheDir`                | 存储缓存文件的目录。                                 | `string`                 | `'.intlayer/cache'`                                                                                                                                                                                                          |                                            |                                                                                                                                                                                                                                                                                                                                                 |
| `remoteDictionariesDir`   | 存放从 Studio 加载的词典的目录。                     | `string`                 | `'.intlayer/remote_dictionary'`                                                                                                                                                                                              |                                            |                                                                                                                                                                                                                                                                                                                                                 |
| `dynamicDictionariesDir`  | `importMode: 'dynamic'` 的按 locale 划分的词典目录。 | `string`                 | `'.intlayer/dynamic_dictionary'`                                                                                                                                                                                             |                                            |                                                                                                                                                                                                                                                                                                                                                 |
| `fetchDictionariesDir`    | `importMode: 'fetch'` 的词典目录。                   | `string`                 | `'.intlayer/fetch_dictionary'`                                                                                                                                                                                               |                                            |                                                                                                                                                                                                                                                                                                                                                 |
| `tempDir`                 | 临时文件目录。                                       | `string`                 | `'.intlayer/tmp'`                                                                                                                                                                                                            |                                            |                                                                                                                                                                                                                                                                                                                                                 |
| `flagsDir`                | 当前 feature flag 值（`flags.json`）所在的目录。     | `string`                 | `'.intlayer/flag'`                                                                                                                                                                                                           |                                            | 干净构建时会保留：`flags.json` 可编辑。                                                                                                                                                                                                                                                                                                         |
| `codeDir`                 | 需要优化并从中提取内容的代码目录。                   | `string[]`               | `['.']`                                                                                                                                                                                                                      | `['src', '../../ui-library']`              | • 添加项目之外的代码文件夹，例如设计系统。<br/>• 提取哪些组件以及在哪里提取，由内容规则的 `code` 决定。                                                                                                                                                                                                                                         |
| `excludedPath`            | 从内容搜索和代码扫描中排除的 glob 模式。             | `string[]`               | `['**/node_modules/**', '**/dist/**', '**/build/**', '**/out/**', '**/.intlayer/**', '**/.next/**', '**/.nuxt/**', '**/.output/**', '**/.svelte-kit/**', '**/.angular/**', '**/.astro/**', …, '**/*.test.*', '**/*.spec.*']` | `['**/node_modules/**', '**/*.stories.*']` | • 匹配到的文件不会被当作内容读取，编译器、`intlayer extract` 和 VS Code 扩展也不会从中提取内容。<br/>• 与 `.gitignore` 一样，名称（`generated`）或 `**/generated/**` 适用于任意层级，路径（`src/legacy/**`）则从项目根目录开始匹配。<br/>• 内容规则或 `codeDir` 指定的文件夹即使位于被排除的文件夹内，也会被读取。<br/>• 设置后会替换默认列表。 |
| `outputFormat`            | 生成的词典入口文件的格式。                           | `('esm' &#124; 'cjs')[]` | `['esm', 'cjs']`                                                                                                                                                                                                             | `['esm']`                                  | 只保留打包器会读取的格式，以少写一些文件。                                                                                                                                                                                                                                                                                                      |

### 字典配置 (Dictionary)

控制字典操作和内容生成的设置。AI 翻译的写入位置由[内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)的 `fill` 字段设置。

这个字典配置有两个主要目的：

1. **默认值**: 在创建内容声明文件时定义默认值
2. **回退行为**: 在未定义特定字段时提供回退值，允许您全局定义字典操作行为

有关内容声明文件以及配置值如何应用的更多信息，请参阅[内容文件文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md)。

- [内容文件文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md)

| 字段                        | 说明                                                                                         | 类型                                                                                                     | 默认值       | 示例                     | 备注                                                                                                                                                                                                                                                                                                           |
| --------------------------- | -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ------------ | ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `description`               | 帮助编辑器和 Studio 理解字典的目的。也用作 AI 生成翻译的上下文。                             | `string`                                                                                                 | `undefined`  | `'User profile section'` |                                                                                                                                                                                                                                                                                                                |
| `locale`                    | 将字典转换为特定区域设置格式。每个声明的字段变为一个翻译节点。如果缺少，则字典被视为多语言。 | `LocalesValues`                                                                                          | `undefined`  | `'en'`                   | 如果字典是针对特定区域设置而非包含多种翻译，请使用此项。                                                                                                                                                                                                                                                       |
| `contentAutoTransformation` | 是否将内容字符串自动转换为类型化的节点（Markdown、HTML 或插入内容）。                        | `boolean` &#124; <br/> `{ markdown?: boolean; html?: boolean; insertion?: boolean }`                     | `false`      | `true`                   | • Markdown : `### Title` → `md('### Title')` 。<br/>• HTML : `<div>Title</div>` → `html('<div>Title</div>')` 。<br/>• 插入内容 : `Hello {{name}}` → `insert('Hello {{name}}')` 。                                                                                                                              |
| `location`                  | 指出字典文件存储在哪里以及如何与 Studio 同步。                                               | `'local'` &#124; <br/> `'remote'` &#124; <br/> `'hybrid'` &#124; <br/> `'plugin'` &#124; <br/> `string`  | `'hybrid'`   | `'local'`                | • `'local'`: 仅本地管理。<br/>• `'remote'`: 仅远程管理 (Studio)。<br/>• `'hybrid'`: 本地和远程管理。<br/>• `'plugin'` 或自定义字符串：通过插件或自定义源管理。                                                                                                                                                 |
| `importMode`                | 控制字典的导入方式。                                                                         | `'static'` &#124; <br/> `'dynamic'` &#124; <br/> `'fetch'`                                               | `'static'`   | `'dynamic'`              | • `'static'`: 静态导入。<br/>• `'dynamic'`: 通过 Suspense 动态导入。<br/>• `'fetch'`: 运行时从 Live Content 获取；失败时回退到 `'dynamic'`。<br/>• 需要 `@intlayer/babel` 和 `@intlayer/swc` 插件。<br/>• 键必须静态声明。<br/>• 如果 `optimize` 关闭则忽略。<br/>• 不影响 `getIntlayer`, `getDictionary` 等。 |
| `format`                    | 项目中所有字典的默认消息格式。                                                               | `'intlayer'` &#124; <br/> `'icu'` &#124; <br/> `'i18next'` &#124; <br/> `'vue-i18n'` &#124; <br/> `'po'` | `'intlayer'` | `'icu'`                  | • `'intlayer'`: 原生 intlayer 格式。<br/>• `'icu'`: ICU 消息格式。<br/>• `'i18next'`: i18next 格式。<br/>• `'vue-i18n'`: Vue I18n 格式。<br/>• `'po'`: GNU Gettext PO 格式。                                                                                                                                   |
| `priority`                  | 字典优先级。在解决字典之间的冲突时，较高的值比较低的值具有优先级。                           | `number`                                                                                                 | `undefined`  | `1`                      |                                                                                                                                                                                                                                                                                                                |
| `title`                     | 帮助在编辑器和 Studio 中识别字典。                                                           | `string`                                                                                                 | `undefined`  | `'User Profile'`         |                                                                                                                                                                                                                                                                                                                |
| `tags`                      | 对字典进行分类并为编辑器和 AI 提供上下文或指令。                                             | `string[]`                                                                                               | `undefined`  | `['user', 'profile']`    |                                                                                                                                                                                                                                                                                                                |

### 日志记录器配置 (Log)

自定义 Intlayer 日志输出的参数。

| 字段     | 说明                   | 类型                                                           | 默认值          | 示例            | 备注                                                                       |
| -------- | ---------------------- | -------------------------------------------------------------- | --------------- | --------------- | -------------------------------------------------------------------------- |
| `mode`   | 指示日志记录器模式。   | `'default'` &#124; <br/> `'verbose'` &#124; <br/> `'disabled'` | `'default'`     | `'verbose'`     | • `'verbose'`: 记录更多调试信息。<br/>• `'disabled'`: 完全禁用日志记录器。 |
| `prefix` | 日志中所有消息的前缀。 | `string`                                                       | `'[intlayer] '` | `'[我的前缀] '` |                                                                            |

### AI 配置 (AI)

控制 Intlayer AI 功能的设置，包括提供商、模型和 API 密钥。

如果您在 [Intlayer Studio](https://studio.intlayer.org/projects) 中注册访问密钥，则此配置是可选的。Intlayer 将根据您的需求自动为您管理最具成本效益且最高效的 AI 解决方案。使用默认选项可确保获得最佳的长期支持，因为 Intlayer 会不断更新以使用最新模型。

如果您更喜欢使用自己的 API 密钥或特定模型，则可以定义自己的 AI 配置。
此 AI 配置将在您的 Intlayer 环境中全局使用。CLI 命令（如 `fill`）将默认使用这些设置，同样 SDK、可视化编辑器和 Studio 也是如此。您可以通过命令参数在特定情况下覆盖这些默认值。

Intlayer 支持多个 AI 提供商，以提供最大的灵活性。当前支持的提供商有：

- **OpenAI** (默认)
- **Anthropic Claude**
- **Mistral AI**
- **DeepSeek**
- **Google Gemini**
- **Google AI Studio**
- **Google Vertex**
- **Meta Llama**
- **Ollama**
- **OpenRouter**
- **Alibaba Cloud**
- **Fireworks**
- **Hugging Face**
- **Groq**
- **Amazon Bedrock**
- **Together.ai**
- **LM Studio**

| 字段                 | 说明                                                                                 | 类型                                                                                                                                                                                                                                                                                                                                                                                                                                                 | 默认值      | 示例                                                          | 备注                                                                                                                                              |
| -------------------- | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `provider`           | 要为 Intlayer AI 功能使用的提供商。                                                  | `'openai'` &#124; <br/> `'anthropic'` &#124; <br/> `'mistral'` &#124; <br/> `'deepseek'` &#124; <br/> `'gemini'` &#124; <br/> `'ollama'` &#124; <br/> `'openrouter'` &#124; <br/> `'alibaba'` &#124; <br/> `'fireworks'` &#124; <br/> `'groq'` &#124; <br/> `'huggingface'` &#124; <br/> `'bedrock'` &#124; <br/> `'googleaistudio'` &#124; <br/> `'googlevertex'` &#124; <br/> `'togetherai'` &#124; <br/> `'lmstudio'` &#124; <br/> `'moonshotai'` | `undefined` | `'anthropic'`                                                 | 不同的提供商需要不同的 API 密钥，且价格不同。                                                                                                     |
| `model`              | 要为 AI 功能使用的 AI 模型。                                                         | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | 无          | `'gpt-5.6-terra'`                                             | 具体模型取决于提供商。                                                                                                                            |
| `temperature`        | 控制 AI 响应的随机性。                                                               | `number`                                                                                                                                                                                                                                                                                                                                                                                                                                             | 无          | `0.1`                                                         | 温度越高 = 越具创造力且越不可靠。                                                                                                                 |
| `apiKey`             | 所选提供商的您的 API 密钥。                                                          | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | 无          | `process.env.OPENAI_API_KEY`                                  | 应保持私密；使用环境变量。                                                                                                                        |
| `applicationContext` | 有关应用程序的其他上下文，以帮助 AI 生成更准确的翻译（领域、目标受众、语气、术语）。 | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | 无          | `'我的自定义应用程序上下文'`                                  | 可用于添加规则（例如：`"您不应转换您的 URL"` ）。                                                                                                 |
| `baseURL`            | AI API 的基础 URL。                                                                  | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | 无          | `'https://api.openai.com/v1'` <br/> `'http://localhost:5000'` | 可以指向本地或自定义的 AI API 端点。                                                                                                              |
| `dataSerialization`  | AI 功能的数据序列化格式。                                                            | `'json'` &#124; <br/> `'toon'`                                                                                                                                                                                                                                                                                                                                                                                                                       | `undefined` | `'toon'`                                                      | • `'json'`: 默认，可靠；使用更多 token。<br/>• `'toon'`: token 更少，但也更不稳定。<br/>• 将上下文作为额外参数（reasoning effort 等）传递给模型。 |

### 构建配置 (Build)

控制 Intlayer 如何优化和编译应用程序国际化的参数。

构建选项应用于 `@intlayer/babel` 和 `@intlayer/swc` 插件。

> 在开发模式下，Intlayer 使用字典的静态导入以便于开发过程。

> 在优化期间，Intlayer 将替换字典调用以优化分块 (chunking)，使生成的包仅导入实际使用的字典。

| 字段                  | 说明                                                           | 类型                             | 默认值                                                                                                                                                                            | 示例                                                                                                                                                                                                                                                   | 备注                                                                                                                                                                                                                                                                                                                            |
| --------------------- | -------------------------------------------------------------- | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`                | 控制构建模式。                                                 | `'auto'` &#124; <br/> `'manual'` | `'auto'`                                                                                                                                                                          | `'manual'`                                                                                                                                                                                                                                             | • `'auto'`: 构建在应用程序构建期间自动启动。<br/>• `'manual'`: 仅通过显式构建命令触发。<br/>• 可用于防止字典构建（例如避免在 Node.js 环境中运行）。                                                                                                                                                                             |
| `optimize`            | 控制是否应执行构建优化。                                       | `boolean`                        | `undefined`                                                                                                                                                                       | `process.env.NODE_ENV === 'production'`                                                                                                                                                                                                                | • 如果未定义，则在框架构建 (Vite/Next.js) 期间启动优化。<br/>• `true` 在开发模式下也会强制执行优化。<br/>• `false` 将其禁用。<br/>• 如果启用，则会替换字典调用以优化分块。<br/>• 需要 `@intlayer/babel` 和 `@intlayer/swc` 插件。                                                                                               |
| `minify`              | 压缩字典以减小包体大小。                                       | `boolean`                        | `false`                                                                                                                                                                           |                                                                                                                                                                                                                                                        | • 指定是否应最小化包内容。<br/>• 默认值：生产环境中为 `true`。<br/>• 如果禁用了 `optimize`，该选项将被忽略。<br/>• 如果 `editor.enabled` 为 true，该选项将被忽略。                                                                                                                                                              |
| `purge`               | 清除字典中未使用的键。                                         | `boolean`                        | `false`                                                                                                                                                                           |                                                                                                                                                                                                                                                        | • 指定是否应清理包内容。<br/>• 默认值：生产环境中为 `true`。<br/>• 如果禁用了 `optimize`，该选项将被忽略。                                                                                                                                                                                                                      |
| `cache`               | 在两次运行之间将构建缓存保存在磁盘上（`.intlayer/cache`）。    | `boolean`                        | `true`                                                                                                                                                                            | `false`                                                                                                                                                                                                                                                |                                                                                                                                                                                                                                                                                                                                 |
| `checkTypes`          | 指示构建是否应检查 TypeScript 类型并记录错误。                 | `boolean`                        | `false`                                                                                                                                                                           |                                                                                                                                                                                                                                                        | 可能会减慢构建过程。                                                                                                                                                                                                                                                                                                            |
| `chunkGrouping`       | 是否按使用它们的代码分割边界对各语言的字典分块进行分组。       | `boolean`                        | `true`                                                                                                                                                                            |                                                                                                                                                                                                                                                        | • 不分组时，由众多组件构成的页面会为每个字典发出一次请求。<br/>• 从多个边界访问的字典会移入共享分块，因此任何页面都不会携带其他页面的内容。<br/>• 仅适用于使用 `importMode: 'dynamic'` 的字典。<br/>• 仅适用于客户端构建，且仅在打包时生效（开发模式除外）。                                                                    |
| `dictionariesPreload` | 字典是否应与使用它的分块一起加载，而不是等该分块渲染后再获取。 | `boolean`                        | `true`                                                                                                                                                                            |                                                                                                                                                                                                                                                        | • 生成的入口点在顶层等待浏览语言，因此懒加载路由在其内容就绪前不会被视为已加载。<br/>• 读取将同步渲染而不是挂起，因此导航时不再闪烁加载状态。<br/>• 仅等待已解析的语言，因此页面只会下载它所呈现的语言。<br/>• 仅适用于客户端构建中使用 `importMode: 'dynamic'` 的字典。<br/>• 需要支持顶层 await 的打包工具（Vite、esbuild）。 |
| `traversePattern`     | 优化期间指定要扫描的文件的模式。                               | `string[]`                       | `['**/*.{tsx,ts,js,mjs,cjs,jsx,vue,svelte,svte}', '!**/node_modules/**', '!**/dist/**', '!**/.intlayer/**', '!**/*.config.*', '!**/*.test.*', '!**/*.spec.*', '!**/*.stories.*']` | `['src/**/*.{ts,tsx}', '../ui-library/**/*.{ts,tsx}', '!**/node_modules/**']`                                                                                                                                                                          | • 通过将优化限制在相关文件来提高构建性能。<br/>• 如果 `optimize` 关闭则忽略。<br/>• 使用 glob 模式。                                                                                                                                                                                                                            |
| `watch`               | 指示 Intlayer 是否应监控内容声明文件中的更改以重新生成字典。   | `boolean`                        | `true`                                                                                                                                                                            |                                                                                                                                                                                                                                                        |                                                                                                                                                                                                                                                                                                                                 |
| `formatCommand`       | Intlayer 本地写入内容文件时对其进行格式化的命令。              | `string`                         | `undefined`                                                                                                                                                                       | `'npx oxfmt "{{file}}"'` (oxfmt), `'vp fmt "{{file}}"'` (Vite+), `'npx prettier --write "{{file}}" --log-level silent'` (Prettier), `'npx biome format "{{file}}" --write --log-level none'` (Biome), `'npx eslint --fix "{{file}}" --quiet'` (ESLint) | • `{{file}}` 将被替换为文件路径。<br/>• 如果未定义，Intlayer 会尝试推断（测试 prettier, biome, eslint）。                                                                                                                                                                                                                       |

### 编译器配置 (Compiler)

控制 Intlayer 编译器的设置，该编译器直接从组件中收集字典。
提取内容的写入位置由[内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)（`code` 和 `content`）设置，字典键由其 `key` 字段设置。

| 字段                    | 说明                                                                                                            | 类型                                  | 默认值      | 示例                      | 备注                                                                                                                                                    |
| ----------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------- | ----------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`               | 指示编译器是否应处于活动状态以收集字典。                                                                        | `boolean` &#124; <br/> `'build-only'` | `false`     | `'build-only'`            | `'build-only'` 在开发过程中跳过编译器以实现更快构建；仅在构建命令期间运行。                                                                             |
| `saveComponents`        | 转换组件后是否应将其保存。                                                                                      | `boolean`                             | `false`     |                           | • 如果为 `true`，原始文件将被转换后的版本覆盖。<br/>• 允许运行一次编译器后将其删除。                                                                    |
| `extractAttributes`     | 除内置的 `title`、`description`、`placeholder`、`alt`、`aria-label` 和 `label` 外，在每个元素上额外提取的属性。 | `string[]`                            | `undefined` | `['subtitle', 'tooltip']` | • 适用于 React、Vue 和 Svelte 组件。                                                                                                                    |
| `extractComponentProps` | 同时提取组件中类似文案的字符串 props（`<SettingsRow hint="Shown in the sidebar" />`）。                         | `boolean`                             | `false`     | `true`                    | • 仅适用于首字母大写的元素，且值包含两个或更多单词。<br/>• 标识符和样式类 props 永远不会被提取：`className`、`variant`、`href`、`*Id`、`data-*`、`on*`… |
| `cache`                 | 当组件的源码、编译器配置及其内容声明自上次构建以来均未更改时，复用该组件的提取结果。                            | `boolean`                             | `true`      | `false`                   | • 结果存储在 `.intlayer/cache/compiler` 中。<br/>• 编辑组件或其内容文件只会重新提取该组件。                                                             |

### 自定义架构 (Custom Schemas)

| 字段      | 说明                                                                                                                           | 类型                        |
| --------- | ------------------------------------------------------------------------------------------------------------------------------ | --------------------------- |
| `schemas` | 具名的 Zod schema。通过词典的 `schema` 字段关联，可验证每个 locale 的内容；也可以在 `database.tables` 中列出，使其成为一张表。 | `Record<string, ZodSchema>` |

同一个 schema 既验证词典，也定义 Intlayer Database 表的字段，因此内容和记录共用同一个事实来源。参见[用 schema 验证词典](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/schema.md)和 [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_database.md)。

### 数据库配置 (Database Configuration)

`database` 将 schema 变成 [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_database.md) 的表：在 Studio 中管理的多语言记录，通过 `@intlayer/db` 读写。`database.tables` 的每个键都是 `schemas` 中某个 schema 的名称。运行 `npx intlayer config push` 来创建或更新这些表。

```ts
schemas: {
  product: z.object({ name: z.string(), price: z.number() }),
},
database: {
  tables: {
    product: { indexes: [["price"]], autoFill: true, publicRead: true },
  },
},
```

| 字段            | 说明                                                                                  | 类型                                  | 默认值              | 备注                                                                     |
| --------------- | ------------------------------------------------------------------------------------- | ------------------------------------- | ------------------- | ------------------------------------------------------------------------ |
| `tables`        | 要创建的表，以其在 `schemas` 中的 schema 名称为键。                                   | `Record<string, DatabaseTableConfig>` | `undefined`         | 参见下面的表选项。                                                       |
| `auth`          | 终端用户令牌的签发方（`{ jwt: { jwksURL, issuer, audience } }`），用于 `owner` 规则。 | `DatabaseAuthConfig`                  | `undefined`         | 更换认证提供者期间，可以用数组指定多个签发方。                           |
| `migrationsDir` | 迁移文件的目录，相对于项目根目录。                                                    | `string`                              | `'./db/migrations'` |                                                                          |
| `functions`     | 导出 `query` 和 `mutation` 函数的模块，相对于项目根目录。                             | `string`                              | `undefined`         | 通过 `@intlayer/db` 的 `functions.<name>()` 调用，服务器和浏览器中均可。 |

表选项（`database.tables.<name>`）：

| 字段         | 说明                                                                | 类型                                                           | 默认值      |
| ------------ | ------------------------------------------------------------------- | -------------------------------------------------------------- | ----------- |
| `indexes`    | 表的索引。                                                          | `(string[] &#124; { fields: string[] })[]`                     | `undefined` |
| `autoFill`   | 每次写入后用 AI 翻译多语言字段。                                    | `boolean` &#124; <br/> `{ locales?, mode?, overwriteManual? }` | `false`     |
| `publicRead` | 允许浏览器使用公共令牌读取该表。对象形式可限制记录和字段。          | `boolean` &#124; <br/> `{ where?, fields? }`                   | `false`     |
| `owner`      | 允许终端用户读写自己的记录（`{ field, allow, writableFields? }`）。 | `DatabaseOwnerConfig`                                          | `undefined` |
| `relations`  | `include` 可以加载的具名关系。                                      | `Record<string, { table?, field }>`                            | `undefined` |
| `variants`   | 记录变体（A/B 测试、活动、按租户覆盖）。                            | `boolean` &#124; <br/> `{ names?, objects? }`                  | `false`     |
| `tags`       | 在 Studio 中对表进行分组的标签。                                    | `string[]`                                                     | `undefined` |

### Feature Flag 配置 (Feature Flags Configuration)

`flags` 按键声明项目的 [feature flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/feature_flags.md)。用 `useFlag`（`react-intlayer/flags` 等）或 `getFlag`（`intlayer/flags`）读取，并在 Live Content 开启时从 Studio 无需重新构建即可切换。当前值保存在 `.intlayer/flag/flags.json` 中。

```ts
flags: {
  "new-checkout": { type: "boolean", default: false },
  "pricing-layout": { type: "string", values: ["grid", "list"] },
},
```

| 字段          | 说明                            | 类型                          | 默认值                          |
| ------------- | ------------------------------- | ----------------------------- | ------------------------------- |
| `type`        | 值的类型。                      | `'boolean'` &#124; `'string'` |                                 |
| `values`      | string 类型 flag 允许的值。     | `string[]`                    | `type: 'string'` 时必填         |
| `default`     | 没有其他来源设置值时提供的值。  | `boolean` &#124; `string`     | `false`，或 `values` 中的第一个 |
| `description` | flag 的用途，显示在 Studio 中。 | `string`                      | `undefined`                     |

### 实验配置 (Experiments Configuration)

`experiments` 为每位访客决定提供 flag 的哪个值，以及哪些内容跟随它：定向、渐进式发布和 [A/B 测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/ab_testing.md)。规则按顺序尝试，第一个适用的规则生效。

```ts
experiments: {
  "cta-copy": {
    flag: "cta-copy",
    dictionaries: ["cta"],
    rules: [
      { kind: "target", when: { countries: ["FR"] }, value: "urgent" },
      { kind: "experiment", arms: [{ value: "default" }, { value: "urgent" }] },
    ],
  },
},
```

| 字段           | 说明                                                                                                            | 类型       |
| -------------- | --------------------------------------------------------------------------------------------------------------- | ---------- |
| `flag`         | 实验所设置的 flag 的键（`flags.<key>`）。                                                                       | `string`   |
| `dictionaries` | 其变体跟随该 flag 的词典。string flag 提供与其值同名的变体，boolean flag 在为 `true` 时提供与 flag 同名的变体。 | `string[]` |
| `database`     | 其记录变体跟随该 flag 的数据库表。                                                                              | `string[]` |
| `rules`        | 按访客的规则：`target`（受众）、`rollout`（稳定比例的访客）或 `experiment`（在 analytics 中比较的分组）。       | `Rule[]`   |
| `description`  | 实验的用途。                                                                                                    | `string`   |

受众（`when`）可以匹配 `locales`、`countries`、`urlPatterns`（`/blog/*`）和 `devices`。`experiment` 规则接受 `arms`（`{ value, weight? }`，第一个是对照组）和 0 到 100 的 `allocation`。

### 插件 (Plugins)

| 字段      | 说明                                                           | 类型               |
| --------- | -------------------------------------------------------------- | ------------------ |
| `plugins` | 在 Intlayer 构建前后，从其他来源引入词典或将其写到别处的插件。 | `IntlayerPlugin[]` |

插件将 Intlayer 连接到外部系统，例如翻译平台。要读取或写入某个库的消息文件（JSON、PO、Lingui 目录等），请改用[内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)：项目只需 `content: { format: "next-intl" }`。[`syncJSON`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-json.md) 和 [`syncPO`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/plugins/sync-po.md) 插件仍然可用，并保持 v9 的行为。

## 常见问题

<FAQ>

<Question title="intlayer.config.ts 文件应该放在哪里？">

放在项目的根目录下，与 `package.json` 同级。Intlayer 还支持 `intlayer.config.js`、`intlayer.config.mjs`、`intlayer.config.cjs` 以及 JSON 格式，因此您可以根据项目使用的模块系统自由选择。

</Question>
<Question title="monorepo 中的多个应用可以共享同一份配置吗？">

可以。把共用的设置（语言环境、AI 提供商……）放在一个文件中，然后让每个应用的 `preset` 字段指向它：`preset: "../../packages/i18n/intlayer.config.ts"`。每个应用只声明不同的部分，且其值优先。

</Question>
<Question title="i18n 会给我的 bundle 体积增加多少？">

远少于基于命名空间的方案，因为页面永远不会下载它不渲染的语言目录。服务端渲染的标记在服务端直接解析内容，而构建时编译器将 `useIntlayer` 调用替换为组件使用的确切字典条目，因此未使用的键和未使用的语言都会被自动丢弃。[动态字典](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dynamic_dictionaries/index.md) 会按语言环境拆分剩余内容。与常规替代方案相比，Intlayer 可将 bundle 和页面体积减少高达 50%。请参阅 [Bundle 体积优化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md) 和 [性能基准](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/index.md)。

- [动态字典](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dynamic_dictionaries/index.md)
- [Bundle 体积优化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md)
- [性能基准](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/index.md)

</Question>
<Question title="我可以从 i18next、next-intl 或 react-i18next 迁移而无需重写组件吗？">

可以，有两条迁移路径。您可以使用 [i18next 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_i18next_to_intlayer.md) 或 [next-intl 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_next-intl_to_intlayer.md) 逐步迁移内容。或者，您可以完全保留当前的 API：[兼容性适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/index.md) 公开与 `i18next`、`react-i18next`、`next-intl`、`next-i18next`、`react-intl`、`use-intl`、`vue-i18n` 和 `Lingui` 完全相同的 API，但底层由 Intlayer 字典驱动，因此只需更改导入语句，组件代码无需修改。

- [i18next 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_i18next_to_intlayer.md)
- [next-intl 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_next-intl_to_intlayer.md)
- [兼容性适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/index.md)

</Question>
<Question title="我可以保留现有的 JSON 翻译文件吗？">

可以。[内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)会在文件原来的位置读取它们：`/messages/{locale}.json` 使用 `content: { format: "next-intl" }`，`i18next`、`react-intl`、`vue-i18n` 或 `lingui` 的目录（JSON 和 PO）同理。这些文件仍是事实来源：编译器提取的内容和 `fill` 生成的 AI 翻译会写回其中。[按 locale 划分的文件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/per_locale_file.md)还能让你按语言拆分 `.content` 文件。

- [内容规则](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)
- [按语言环境组织的文件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/per_locale_file.md)

</Question>
<Question title="我必须逐个键迁移我的内容吗？">

不需要。运行 `npx intlayer extract`，Intlayer 会读取您的源码文件，提取面向用户的字符串，并在每个组件旁边生成 `.content` 文件，这样您只需审查 diff，而无需手动逐一复制字符串到语言目录中。请参阅 [extract 命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/extract.md)。

- [extract 命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/extract.md)

如需全自动流程，[Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md) 可以在构建时对 JSX、TSX、Vue 和 Svelte 源码执行相同操作，在每次更改时自动生成字典，完全无需手动维护键名。它通过静态分析工作，因此仅在运行时存在的字符串无法被捕获，并且需要少量注解以区分用户文本和应用程序逻辑。

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md)

</Question>
<Question title="有哪些可用的编辑器和 AI 代理工具？">

共有 5 个工具，均为可选：

- **[VS Code 扩展](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)**：从 `useIntlayer` 键跳转到声明它的内容文件，从组件中提取内容，并从命令面板或专属的 Intlayer 选项卡运行 build、fill、test、push 和 pull。
- **[LSP 服务器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/lsp.md)**：在任何支持 LSP 的编辑器中提供相同的感知能力，支持跳转到定义、查找所有引用、悬停预览翻译值、键和字段的自动补全，以及在键未声明时发出警告。它还可以解析 `i18next`、`react-i18next`、`next-intl` 和 `use-intl` 调用，助力平滑迁移。
- **[MCP 服务器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md)**：向 Cursor、VS Code、Claude Desktop、Claude Code 和 ChatGPT 公开 Intlayer 文档与 CLI，使 AI 助手能够基于最新文档进行准确回答，并能自行运行 `intlayer fill` 等命令。
- **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/agent_skills.md)**：针对特定领域的技能（如 `intlayer-config`、`intlayer-cli` 和 `intlayer-content`，以及每个框架对应的专属技能），教导 AI 代理您的路由配置和内容节点类型。
- **[ESLint 插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/eslint.md)**：`no-raw-text` 规则标记硬编码字符串，并提供针对静态字典键和未使用内容的额外规则。

</Question>
<Question title="如何向我的应用添加新语言？">

将新的语言环境添加到 `internationalization.locales` 中，然后运行 `npx intlayer fill` 将现有内容翻译为该语言。生成的类型定义会同步更新，因此任何缺少新语言环境的内容文件都会触发编译类型错误，而不是静默回退。

</Question>
<Question title="如何从 URL 中移除语言环境前缀？">

设置 `routing.mode` 选项。默认值 `"prefix-no-default"` 会为默认语言生成 `/about`，为其他语言生成 `/zh/about`。`"prefix-all"` 会为所有语言添加前缀。`"no-prefix"` 则完全不在路径中添加语言环境，而是通过 Cookie、请求头或域名进行解析。`"search-params"` 则将其作为查询参数放入 URL 中，如 `/about?locale=zh`。

</Question>
<Question title="我可以为每种语言配置独立的域名吗？">

可以。`routing.domains` 可以将语言环境映射到具体的主机名，例如 `{ zh: 'example.cn', en: 'example.com' }`。域名直接标识了语言环境，因此路径中无需添加任何前缀，并且 `getLocalizedUrl` 会返回对应正确域名的绝对 URL。

</Question>
<Question title="如何检测用户的语言？">

通过 `routing.storage` 进行检测，它会按顺序依次尝试列出的来源，通常首先是 URL，其次是 Cookie，最后是 `Accept-Language` 请求头。用户明确选择的语言会被持久化保存，从而在下次访问时优先采用。

</Question>
<Question title="routing.enableProxy 有什么作用？">

它控制语言路由代理，即处理路径前缀和重定向的中间件。若未显式设置，代理仍会运行，但开发和预览服务器会忽略持久化的存储语言作为重定向源，从而避免将您强制重定向到当前并未在测试的语言；在生产环境中其行为则等同于 `true`。若您希望自行处理多语言路由，可以将其显式设置为 `false`。

</Question>
<Question title="importMode 中的 static、dynamic 和 fetch 有什么区别？">

默认的 `"static"` 以静态方式导入词典，因此它们会被打包并同步读取。`"dynamic"` 通过 Suspense 导入，只有当组件渲染时才会下载某个 locale，适合大型内容集。`"fetch"` 在运行时从 Live Content 获取，失败时回退到 `"dynamic"`。参见[bundle 优化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md)和[动态词典](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dynamic_dictionaries/index.md)。

- [Bundle 体积优化](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md)
- [动态字典](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dynamic_dictionaries/index.md)

</Question>
<Question title="在哪里配置用于自动翻译的 AI 提供商和 API 密钥？">

可以在配置文件中设置，或者直接在命令行中使用 `--provider`、`--model` 和 `--api-key` 进行指定。密钥始终由您掌控：翻译请求直接从您的本地机器或 CI 执行器发送给您指定的模型提供商，不经过任何第三方中转。请参阅 [fill 命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/fill.md)。

- [fill 命令](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/fill.md)

</Question>
<Question title="修改配置后需要重启开发服务器吗？">

通常不需要。Intlayer 监听器会自动监视 `intlayer.config.ts` 本身：在保存时它会重新加载配置并重新准备字典，因此添加语言环境或更改路由模式会像修改内容一样被热更新捕获。不过，部分系统可能会对配置进行缓存，若遇到未生效的情况，重启应用是一个稳妥的解决办法。

</Question>

</FAQ>
