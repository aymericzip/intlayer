---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: getLocale 函数文档 | intlayer
description: "使用 getLocale 从请求的 cookie 或请求头中检测语言，找不到时回退到默认语言。"
keywords:
  - getLocale
  - translation
  - Intlayer
  - intlayer
  - Internationalization
  - Documentation
slugs:
  - doc
  - packages
  - intlayer
  - getLocale
history:
  - version: 8.0.0
    date: 2026-01-21
    changes: "Init doc"
author: aymericzip
---

# getLocale 函数文档

`getLocale` 函数检测请求的 locale。它依次读取已存储的 locale（cookie 或请求头）和 `Accept-Language`，最后回退到默认 locale。若要从 URL 或路径读取 locale，请使用 [`getLocaleFromPath`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/intlayer/exports.md)。

## 用法

```ts
import { getLocale } from "intlayer";

const locale = await getLocale({
  getHeader: (name) => request.headers.get(name),
});

// 输出: 'fr'
```

## 参数

| 参数        | 类型                                            | 描述                          |
| ----------- | ----------------------------------------------- | ----------------------------- |
| `getHeader` | `(name: string) => string \| null \| undefined` | 按名称读取请求头。可选。      |
| `getCookie` | `(name: string) => string \| null \| undefined` | 按名称读取请求 cookie。可选。 |

## 返回值

一个 `Promise`，解析为检测到的 locale 或默认 locale。
