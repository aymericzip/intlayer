---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: validatePrefix 函数文档 | intlayer
description: "使用 validatePrefix 检查某个 URL 段是否为 Intlayer 配置中的有效 locale 前缀。"
keywords:
  - validatePrefix
  - 翻译
  - Intlayer
  - intlayer
  - 国际化
  - 文档
slugs:
  - doc
  - packages
  - intlayer
  - validatePrefix
history:
  - version: 8.0.0
    date: 2026-01-21
    changes: "Init doc"
author: aymericzip
---

# validatePrefix 函数文档

`validatePrefix` 函数根据配置检查某个 URL 段是否为有效的 locale 前缀。

## 使用方法

```ts
import { validatePrefix } from "intlayer";

validatePrefix("fr");
// 输出: { isValid: true, localePrefix: "fr" }

validatePrefix("de");
// 输出: { isValid: false, localePrefix: undefined }
```

## 参数

| 参数     | 类型     | 描述                                                                                            |
| -------- | -------- | ----------------------------------------------------------------------------------------------- |
| `locale` | `string` | 要检查的段，不带斜杠（`'fr'`）。可选的第二个参数用于覆盖 `locales`、`defaultLocale` 和 `mode`。 |

## 返回值

返回对象 `{ isValid, localePrefix }`。在 `no-prefix` 和 `search-params` 模式下，以及对不像 locale 代码的段，`isValid` 始终为 `true`。
