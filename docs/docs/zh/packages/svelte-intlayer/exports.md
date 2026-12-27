---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: svelte-intlayer 包文档
description: 针对 Svelte 的 Intlayer 集成，为 Svelte 应用提供 setup 函数和 stores。
keywords:
  - svelte-intlayer
  - svelte
  - internationalization
  - i18n
slugs:
  - doc
  - packages
  - svelte-intlayer
  - exports
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "每个读取 hook 的第二个参数都可以是返回 locale 或选择器的函数"
  - version: 10.0.0
    date: 2026-06-23
    changes: "添加 usePathname 实用程序"
  - version: 8.0.0
    date: 2026-01-21
    changes: "统一了所有导出的文档"
author: aymericzip
---

# svelte-intlayer 包

`svelte-intlayer` 包提供将 Intlayer 集成到 Svelte 应用所需的工具。它包含用于处理多语言内容的 setup 函数和 stores。

## 安装

```bash
npm install svelte-intlayer
```

## 导出

### 设置

导入：

```tsx
import "svelte-intlayer";
```

| 函数            | 描述                                       |
| --------------- | ------------------------------------------ |
| `setupIntlayer` | 在你的 Svelte 应用中设置 Intlayer 的函数。 |

### Store（存储）

Import:

```tsx
import "svelte-intlayer";
```

| Store           | 描述                                    |
| --------------- | --------------------------------------- |
| `intlayerStore` | 包含当前 Intlayer 状态的 Svelte store。 |

### Hooks（上下文）

Import:

```tsx
import "svelte-intlayer";
```

| Function               | Description                                                                                                   | Related Doc                                                                                                              |
| ---------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `useIntlayer`          | 基于 `useDictionary`，但注入从生成的声明中得到的优化版本的字典。                                              | -                                                                                                                        |
| `useDictionary`        | 处理类似字典的对象（键、内容）。它处理 `t()` 翻译、枚举等。                                                   | -                                                                                                                        |
| `useDictionaryAsync`   | 与 `useDictionary` 相同，但处理异步字典。                                                                     | -                                                                                                                        |
| `useDictionaryDynamic` | 与 `useDictionary` 相同，但处理动态字典。                                                                     | -                                                                                                                        |
| `useLocale`            | 返回当前 locale 以及用于设置它的函数。                                                                        | -                                                                                                                        |
| `usePathname`          | 返回当前路径名（pathname）作为 `Readable<string>` store，其中 locale 细分已被移除。对 `popstate` 具有响应性。 | [usePathname](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/svelte-intlayer/usePathname.md)     |
| `useRewriteURL`        | 用于客户端管理 URL 重写的函数。如果存在本地化的重写规则，会自动更新 URL。                                     | [useRewriteURL](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/svelte-intlayer/useRewriteURL.md) |
| `useIntl`              | 返回当前 locale 的 Intl 对象（`svelte-intlayer/format`）。                                                    | -                                                                                                                        |

> `useIntlayer` 和 `useDictionary` 的第二个参数可以是返回 locale 或选择器的函数：Svelte 会在其响应式作用域中调用它。参见 [响应式选择器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dynamic_dictionaries/variants.md)。

### Markdown

导入：

```tsx
import "svelte-intlayer/markdown";
```

| 函数                  | 描述                                                 |
| --------------------- | ---------------------------------------------------- |
| `setIntlayerMarkdown` | 用于在你的 Svelte 应用中设置 markdown 上下文的函数。 |
