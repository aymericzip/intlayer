---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: solid-intlayer 包文档
description: Intlayer 在 Solid 上的集成，提供用于 Solid 应用的 providers 和 hooks。
keywords:
  - solid-intlayer
  - solidjs
  - 国际化
  - i18n
slugs:
  - doc
  - packages
  - solid-intlayer
  - exports
history:
  - version: 9.8.2
    date: 2026-11-18
    changes: "说明对 Solid 1 和 Solid 2 的支持"
  - version: 10.0.0
    date: 2026-06-23
    changes: "添加 usePathname 实用程序"
  - version: 8.0.0
    date: 2026-01-21
    changes: "统一了所有导出的文档"
author: aymericzip
---

# solid-intlayer 包

`solid-intlayer` 包提供将 Intlayer 集成到 Solid 应用所需的工具。它包含用于处理多语言内容的 providers 和 hooks。

它通过同一个包支持 Solid 1.9 和 Solid 2：已安装的 `solid-js` 版本会在运行时被检测，因此无需配置。

## 安装

```bash
npm install solid-intlayer
```

## 导出

### Provider（提供者）

导入：

```tsx
import "solid-intlayer";
```

| 组件               | 描述                                                      | 相关文档                                                                                                                      |
| ------------------ | --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `IntlayerProvider` | 主要的 provider，用于包裹你的应用并提供 Intlayer 上下文。 | [IntlayerProvider](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/solid-intlayer/IntlayerProvider.md) |

### Hook (Hooks)

导入：

```tsx
import "solid-intlayer";
```

| Hook                   | 描述                                                                                        | 相关文档                                                                                                                |
| ---------------------- | ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `useIntlayer`          | 基于 `useDictionary`，但注入了从生成的声明中优化后的字典版本。                              | [useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/solid-intlayer/useIntlayer.md)     |
| `useDictionary`        | 处理类似字典（键，内容）的对象。它处理 `t()` 翻译、枚举等。                                 | -                                                                                                                       |
| `useDictionaryAsync`   | 与 `useDictionary` 相同，但处理异步字典。                                                   | -                                                                                                                       |
| `useDictionaryDynamic` | 与 `useDictionary` 相同，但处理动态字典。                                                   | -                                                                                                                       |
| `useLocale`            | 返回当前 locale 和一个用于设置它的函数。                                                    | [useLocale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/solid-intlayer/useLocale.md)         |
| `usePathname`          | 返回移除了 locale 分段的当前路径 (pathname)，作为一个 `Accessor<string>`。响应 `popstate`。 | [usePathname](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/solid-intlayer/usePathname.md)     |
| `useRewriteURL`        | 客户端 hook，用于管理 URL 重写。如果存在本地化的重写规则，会自动更新 URL。                  | [useRewriteURL](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/solid-intlayer/useRewriteURL.md) |
| `useIntl`              | 返回当前 locale 的 Intl 对象（`solid-intlayer/format`）。                                   | -                                                                                                                       |
| `useLoadDynamic`       | 用于加载动态字典的 Hook。                                                                   | -                                                                                                                       |
| `t`                    | 根据当前 locale 选择内容。                                                                  | [translation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/translation.md)                  |

### 组件

导入：

```tsx
import "solid-intlayer/markdown";
```

| 组件               | 描述                                  |
| ------------------ | ------------------------------------- |
| `MarkdownProvider` | 用于 Markdown 渲染上下文的 Provider。 |
