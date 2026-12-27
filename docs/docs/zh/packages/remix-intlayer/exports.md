---
createdAt: 2026-09-19
updatedAt: 2026-12-25
priority: 5
title: remix-intlayer 包文档
description: remix-intlayer 包的导出项文档，为 Remix 3 应用程序提供国际化 (i18n) 支持。
keywords:
  - remix-intlayer
  - remix
  - remix-3
  - intlayer
  - 国际化
  - i18n
slugs:
  - doc
  - packages
  - remix-intlayer
  - exports
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "新增 `setVariant`、`serializeLocaleCookies`、`remix-intlayer/flags` 与 `remix-intlayer/analytics` 子路径，并说明 `useIntl` 的返回值"
  - version: 9.12.0
    date: 2026-12-12
    changes: "新增 `remix-intlayer/navigation` 和 `remix-intlayer/jsx-runtime` 子路径"
  - version: 9.5.5
    date: 2026-09-19
    changes: "remix-intlayer 导出的初始文档"
author: aymericzip
---

# remix-intlayer 包

`remix-intlayer` 包提供了将 Intlayer 集成到 Remix 3 应用程序中所需的工具。它包含用于请求语言环境检测的中间件、请求上下文访问以及用于检索字典和管理语言环境的Hook (hooks)。

## 安装

```bash
npm install remix-intlayer
```

## 包导出项

### 中间件

导入：

```tsx
import { intlayer } from "remix-intlayer";
```

| 导出项     | 类型       | 描述                                                                      | 相关文档                                                                                                                       |
| ---------- | ---------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `intlayer` | 中间件函数 | 用于 Remix 3 的中间件，用于检测请求语言环境、处理重定向并填充请求上下文。 | [intlayer 中间件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/remix-intlayer/intlayerMiddleware.md) |

### 上下文存储

导入：

```tsx
import { Intlayer, INTLAYER_CONTEXT_PROPERTY } from "remix-intlayer";
```

| 导出项                      | 类型                         | 描述                                                                                                              | 相关文档                                                                                                             |
| --------------------------- | ---------------------------- | ----------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `Intlayer`                  | RequestContext 键 / 存储标识 | 用于从 Remix 3 请求上下文 (`context.get(Intlayer)`) 中检索 Intlayer 状态的请求上下文键。                          | [Intlayer 上下文](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/remix-intlayer/Intlayer.md) |
| `INTLAYER_CONTEXT_PROPERTY` | `string`                     | 直接安装在请求上下文中的属性名称（`'intlayer'`），允许通过 `context.intlayer` 以及 `context.get(Intlayer)` 访问。 | -                                                                                                                    |

### Hook (Hooks)

导入：

```tsx
import { useIntlayer, useDictionary, useLocale } from "remix-intlayer";
```

| 导出项          | 类型 | 描述                                                                           | 相关文档                                                                                                                     |
| --------------- | ---- | ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| `useIntlayer`   | Hook | 根据当前请求语言环境，按键获取并处理字典内容。                                 | [useIntlayer Hook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/remix-intlayer/useIntlayer.md)     |
| `useDictionary` | Hook | 从导入的字典对象中获取与当前请求语言环境匹配的内容。                           | [useDictionary Hook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/remix-intlayer/useDictionary.md) |
| `useLocale`     | Hook | 提供对当前请求语言环境、默认语言环境以及项目中所有可用语言环境列表的访问权限。 | [useLocale Hook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/remix-intlayer/useLocale.md)         |

### 实用工具

导入：

```tsx
import {
  createLocaleRouting,
  getAnalyticsProps,
  getIntlayerState,
  serializeLocaleCookies,
  setVariant,
} from "remix-intlayer";
```

| 函数                     | 描述                                                                                                                                     | 相关文档 |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `createLocaleRouting`    | 根据请求、配置和选项计算区域设置路由决策（`redirect`、`rewrite` 或 `pass`）的纯函数。                                                    | -        |
| `getIntlayerState`       | 在 React 组件外部从 `AsyncLocalStorage` 请求作用域中读取当前的 `IntlayerState`（`locale`、`defaultLocale`、`availableLocales`）。        | -        |
| `setVariant`             | 设置当前请求的环境变体：该请求之后的每个 `useIntlayer` / `useDictionary` 都会读取它，作用同 React `IntlayerProvider` 的 `variant` prop。 | -        |
| `serializeLocaleCookies` | 返回用于保存 locale 的 `document.cookie` 字符串。将其传给语言切换器的 client entry，由它在导航前写入。                                   | -        |
| `getAnalyticsProps`      | 当前请求中 `IntlayerAnalytics` client entry 的 props：`intlayer.config.ts` 的客户端设置、locale、访客和实验。                            | -        |

### 格式化工具 (remix-intlayer/format)

导入：

```tsx
import {
  useIntl,
  useDate,
  useNumber,
  useCurrency,
  usePercentage,
  useRelativeTime,
  useList,
  useUnit,
  useCompact,
} from "remix-intlayer/format";
```

| Hook              | 描述                                                                             |
| ----------------- | -------------------------------------------------------------------------------- |
| `useIntl`         | 返回 `{ intl, subscribe }`：`intl` 是绑定到请求 locale 的缓存 Intl。见下方说明。 |
| `useDate`         | 返回预绑定到当前语言环境的日期格式化函数 (`Intl.DateTimeFormat`)。               |
| `useNumber`       | 返回预绑定到当前语言环境的数字格式化函数 (`Intl.NumberFormat`)。                 |
| `useCurrency`     | 返回预绑定到当前语言环境的货币格式化函数。                                       |
| `usePercentage`   | 返回预绑定到当前语言环境的百分比格式化函数。                                     |
| `useRelativeTime` | 返回预绑定到当前语言环境的相对时间格式化函数 (`Intl.RelativeTimeFormat`)。       |
| `useList`         | 返回预绑定到当前语言环境的列表格式化函数 (`Intl.ListFormat`)。                   |
| `useUnit`         | 返回预绑定到当前语言环境的单位格式化函数。                                       |
| `useCompact`      | 返回预绑定到当前语言环境的紧凑数字格式化函数（例如 `1.5K`）。                    |

`useIntl()` 返回 `{ intl, subscribe }`，而 `react-intlayer` 直接返回 Intl 对象。请解构使用：`const { intl } = useIntl();`。当浏览器中的 locale 变化时，`subscribe` 会用新的 `intl` 回调。服务器组件每个请求只渲染一次：直接读取 `intl` 即可。

### HTML 实用工具 (remix-intlayer/html)

导入：

```tsx
import { renderHTML, useHTML, useHTMLRenderer } from "remix-intlayer/html";
```

| 导出项            | 类型       | 描述                                 |
| ----------------- | ---------- | ------------------------------------ |
| `renderHTML`      | `Function` | 用于渲染 HTML 节点的独立实用函数。   |
| `useHTML`         | `Hook`     | 获取 HTML 提供者上下文和配置的Hook。 |
| `useHTMLRenderer` | `Hook`     | 获取预配置的 HTML 渲染器函数的Hook。 |

### Markdown 实用工具 (remix-intlayer/markdown)

导入：

```tsx
import {
  compileMarkdown,
  renderMarkdown,
  parseMarkdown,
  useMarkdown,
  useMarkdownRenderer,
} from "remix-intlayer/markdown";
```

| 导出项                | 类型       | 描述                                     |
| --------------------- | ---------- | ---------------------------------------- |
| `compileMarkdown`     | `Function` | 将 Markdown 字符串编译为结构化表示。     |
| `renderMarkdown`      | `Function` | 将 Markdown 内容渲染为输出节点。         |
| `parseMarkdown`       | `Function` | 将原始 Markdown 内容解析为 AST。         |
| `useMarkdown`         | `Hook`     | 获取 Markdown 提供者上下文的Hook。       |
| `useMarkdownRenderer` | `Hook`     | 获取预配置的 Markdown 渲染器函数的Hook。 |

### 本地化导航

根据请求的语言本地化链接和重定向：`/about` 会跳转到 `/fr/about`。参见 [国际化链接](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_remix_3.md)。

| 导出 (`remix-intlayer/navigation`) | 说明                                                                                      |
| ---------------------------------- | ----------------------------------------------------------------------------------------- |
| `localize`                         | 包装函数（例如 `redirect`，来自 `remix/response/redirect`），使其目标地址跟随请求的语言。 |

```tsx
import { localize } from "remix-intlayer/navigation";
```

在 `tsconfig.json` 中设置 `"jsxImportSource": "remix-intlayer"`（`remix-intlayer/jsx-runtime`），即可在渲染时本地化 `<a>` 元素的 `href`。

### Feature flags (remix-intlayer/flags)

```tsx
import { getFlag, getFlags, useFlag, useFlags } from "remix-intlayer/flags";
```

| 导出                    | 说明                                                                                                                                                    |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `useFlag` / `getFlag`   | `intlayer.config.ts` 中某个 flag 针对请求访客的值：依据其 `INTLAYER_VISITOR` cookie、locale、路径、国家、设备，以及用 `?intlayer_force=` 强制指定的值。 |
| `useFlags` / `getFlags` | 请求访客的所有 flag 值，按 key 排列。                                                                                                                   |

`intlayer()` middleware 为每个请求设置访客。仅当某个 flag 或实验读取访客 id 时，才会写入 `INTLAYER_VISITOR` cookie。

### Analytics (remix-intlayer/analytics)

安装 `@intlayer/analytics`，然后在文档中渲染 client entry，并传入在服务器端读取的 props：

```tsx fileName="src/views/Document.tsx"
import { getAnalyticsProps } from "remix-intlayer";
import { IntlayerAnalytics } from "remix-intlayer/analytics";

<body>
  {children}
  <IntlayerAnalytics {...getAnalyticsProps()} />
</body>;
```

| 导出                | 说明                                                                                                                            |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `IntlayerAnalytics` | 在浏览器中启动 analytics 客户端的 client entry：页面浏览、locale 切换和内容曝光。                                               |
| `useTracker`        | 返回 `{ track }`，用于从 client entry 记录目标：`track('signup', { value: 49 })`。在服务器端或 analytics 关闭时不执行任何操作。 |

设置以 props 形式来自服务器，因此浏览器不会读取配置。请通过 asset server（`allowPackages`）提供 `remix-intlayer`。

### 可视化编辑器 (remix-intlayer/editor)

安装 `@intlayer/editor`，然后在文档中渲染 client entry，并传入在服务器端读取的 props：

```tsx fileName="src/views/Document.tsx"
import { getEditorProps } from "remix-intlayer";
import { IntlayerEditor } from "remix-intlayer/editor";

<body>
  {children}
  <IntlayerEditor {...getEditorProps()} />
</body>;
```

| 导出             | 说明                                                                                              |
| ---------------- | ------------------------------------------------------------------------------------------------- |
| `IntlayerEditor` | 将页面连接到可视化编辑器和 Intlayer Studio 的 client entry。当页面不在 frame 中时不加载任何内容。 |

`getEditorProps` 来自 `remix-intlayer`。 请通过 asset server（`allowPackages`）提供 `remix-intlayer`。

### 类型

导入：

```tsx
import type {
  IntlayerState,
  IntlayerMiddlewareOptions,
  LocaleRoutingOptions,
  LocaleRoutingAction,
  LocaleRoutingRequest,
  UseLocaleResult,
} from "remix-intlayer";
```

| 类型                        | 描述                                                                                        |
| --------------------------- | ------------------------------------------------------------------------------------------- |
| `IntlayerState`             | 存储在 Remix 请求上下文中的状态对象，包含 `locale`、`defaultLocale` 和 `availableLocales`。 |
| `IntlayerMiddlewareOptions` | 传递给 `intlayer()` 中间件的配置选项。                                                      |
| `LocaleRoutingOptions`      | 自定义语言环境前缀、检测和重定向的选项。                                                    |
| `LocaleRoutingAction`       | 表示路由决策的可辨识联合：`redirect`、`rewrite` 或 `pass`。                                 |
| `LocaleRoutingRequest`      | `createLocaleRouting` 所需的最小请求表示。                                                  |
| `UseLocaleResult`           | `useLocale()` 的返回类型，包含 `locale`、`defaultLocale` 和 `availableLocales`。            |
