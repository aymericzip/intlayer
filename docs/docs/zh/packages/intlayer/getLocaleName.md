---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: getLocaleName 函数文档 | intlayer
description: "使用 getLocaleName 获取某个语言在另一种语言中的名称，例如「French」或「Français」，用于语言切换器。"
keywords:
  - getLocaleName
  - 翻译
  - Intlayer
  - intlayer
  - 国际化
  - 文档
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - intlayer
  - getLocaleName
history:
  - version: 9.10.0
    date: 2026-12-01
    changes: "名称始终以大写字母开头，使服务端和浏览器渲染相同的文本"
  - version: 7.5.0
    date: 2025-12-18
    changes: "为 React Native 和旧环境添加 polyfills"
  - version: 5.5.10
    date: 2025-06-29
    changes: "初始化历史"
author: aymericzip
---

# 文档：`intlayer` 中的 `getLocaleName` 函数

## 描述

`getLocaleName` 函数返回某个语言环境（`displayLocale`）的名称，并以 `targetLocale` 的语言书写。未提供 `targetLocale` 时，使用 `displayLocale` 自身的语言。

## 参数

- `displayLocale: Locales`
  - **描述**：要获取其名称的语言环境。
  - **类型**：表示有效语言环境的枚举或字符串。

- `targetLocale?: Locales`
  - **描述**：决定名称用哪种语言书写的语言环境。
  - **类型**：可选。表示有效语言环境的枚举或字符串。

## 返回值

- **类型**：`string`
- **描述**：以 `targetLocale` 语言书写的 `displayLocale` 名称；未提供 `targetLocale` 时使用其自身语言。仅当引擎没有返回任何名称时才返回 `"Unknown locale"`。

## 示例用法

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, getLocaleName } from "intlayer";

getLocaleName(Locales.ENGLISH); // 输出: "English"
getLocaleName(Locales.ENGLISH, Locales.FRENCH); // 输出: "Anglais"
getLocaleName(Locales.ENGLISH, Locales.SPANISH); // 输出: "Inglés"
getLocaleName(Locales.ENGLISH, Locales.ENGLISH); // 输出: "English"

getLocaleName(Locales.FRENCH); // 输出: "Français"
getLocaleName(Locales.FRENCH, Locales.FRENCH); // 输出: "Français"
getLocaleName(Locales.FRENCH, Locales.SPANISH); // 输出: "Francés"
getLocaleName(Locales.FRENCH, Locales.ENGLISH); // 输出: "French"

getLocaleName(Locales.CHINESE); // 输出: "中文"
getLocaleName(Locales.CHINESE, Locales.FRENCH); // 输出: "Chinois"
getLocaleName(Locales.CHINESE, Locales.SPANISH); // 输出: "Chino"
getLocaleName(Locales.CHINESE, Locales.ENGLISH); // 输出: "Chinese"

getLocaleName("unknown-locale"); // 输出: "unknown-locale" (Bun, Safari), "Unknown (LOCALE)" (Node.js, Chrome)
```

## 边界情况

- **未提供 `targetLocale`：**
  - 该函数默认返回 `displayLocale` 自身的名称。
- **大小写：**
  - 名称始终以大写字母开头（`"Русский"`、`"Español"`），并使用名称所用语言环境的大小写规则。各 JavaScript 引擎在这一点上并不一致：V8（Node.js、Chrome）返回 `"русский"`，而 JavaScriptCore（Bun、Safari）返回 `"Русский"`。如果服务端和浏览器使用不同的引擎，渲染出的文本就会不同，从而导致水合错误。
- **缺少翻译：**
  - 名称来自引擎的 `Intl.DisplayNames` 数据。当某个代码没有名称时，引擎会原样返回该代码。

## React Native 和旧环境的 Polyfills

`getLocaleName` 函数依赖于 `Intl.DisplayNames` API，该 API 在 React Native 或较旧的 JavaScript 环境中不可用。如果您在这些环境中使用 `getLocaleName`，需要添加 polyfills。

在应用程序的早期导入 polyfills，最好在入口文件中（例如 `index.js`、`App.tsx` 或 `main.tsx`）：

```typescript
import "intl";
import "@formatjs/intl-locale/polyfill";
import "@formatjs/intl-displaynames/polyfill";
```

更多详细信息，请参阅 [FormatJS polyfills 文档](https://formatjs.io/docs/polyfills/intl-displaynames/)。
