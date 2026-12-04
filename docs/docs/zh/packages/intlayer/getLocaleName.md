---
createdAt: 2024-08-11
updatedAt: 2026-12-01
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

`getLocaleName` 函数返回给定语言环境（`targetLocale`）在显示语言环境（`displayLocale`）中的本地化名称。如果未提供 `targetLocale`，则返回 `displayLocale` 自身语言的名称。

## 参数

- `displayLocale: Locales`
  - **描述**：用于显示目标语言环境名称的语言环境。
  - **类型**：表示有效语言环境的枚举或字符串。

- `targetLocale?: Locales`
  - **描述**：需要本地化名称的语言环境。
  - **类型**：可选。表示有效语言环境的枚举或字符串。

## 返回值

- **类型**：`string`
- **描述**：`targetLocale` 在 `displayLocale` 中的本地化名称，如果未提供 `targetLocale`，则返回 `displayLocale` 自身的名称。如果未找到翻译，则返回 `"Unknown locale"`。

## 示例用法

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, getLocaleName } from "intlayer";

getLocaleName(Locales.ENGLISH); // 输出: "English"
getLocaleName(Locales.ENGLISH, Locales.FRENCH); // 输出: "Anglais"
getLocaleName(Locales.ENGLISH, Locales.ESPANOL); // 输出: "Inglés"
getLocaleName(Locales.ENGLISH, Locales.ENGLISH); // 输出: "English"

getLocaleName(Locales.FRENCH); // 输出: "Français"
getLocaleName(Locales.FRENCH, Locales.FRENCH); // 输出: "Français"
getLocaleName(Locales.FRENCH, Locales.ESPANOL); // 输出: "Francés"
getLocaleName(Locales.FRENCH, Locales.ENGLISH); // 输出: "French"

getLocaleName(Locales.CHINESE); // 输出: "中文"
getLocaleName(Locales.CHINESE, Locales.FRENCH); // 输出: "Chinois"
getLocaleName(Locales.CHINESE, Locales.ESPANOL); // 输出: "Chino"
getLocaleName(Locales.CHINESE, Locales.ENGLISH); // 输出: "Chinese"

getLocaleName("unknown-locale"); // 输出: "未知语言"
```

## 边界情况

- **未提供 `targetLocale`：**
  - 该函数默认返回 `displayLocale` 自身的名称。
- **大小写：**
  - 名称始终以大写字母开头（`"Русский"`、`"Español"`），并使用名称所用语言环境的大小写规则。各 JavaScript 引擎在这一点上并不一致：V8（Node.js、Chrome）返回 `"русский"`，而 JavaScriptCore（Bun、Safari）返回 `"Русский"`。如果服务端和浏览器使用不同的引擎，渲染出的文本就会不同，从而导致水合错误。
- **缺少翻译：**
  - 如果 `localeNameTranslations` 中不包含 `targetLocale` 或特定 `displayLocale` 的条目，函数将回退到 `ownLocalesName`，或者返回 `"Unknown locale"`。

## React Native 和旧环境的 Polyfills

`getLocaleName` 函数依赖于 `Intl.DisplayNames` API，该 API 在 React Native 或较旧的 JavaScript 环境中不可用。如果您在这些环境中使用 `getLocaleName`，需要添加 polyfills。

在应用程序的早期导入 polyfills，最好在入口文件中（例如 `index.js`、`App.tsx` 或 `main.tsx`）：

```typescript
import "intl";
import "@formatjs/intl-locale/polyfill";
import "@formatjs/intl-displaynames/polyfill";
```

更多详细信息，请参阅 [FormatJS polyfills 文档](https://formatjs.io/docs/polyfills/intl-displaynames/)。
