---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: useIntlayer Hook 文档 | react-intlayer
description: "在 React 中使用 useIntlayer 按键读取字典的本地化内容，类型来自你的内容声明文件。"
keywords:
  - useIntlayer
  - 字典
  - 键
  - Intlayer
  - 国际化
  - 文档
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - react-intlayer
  - useIntlayer
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "初始化历史"
author: aymericzip
---

# useIntlayer Hook 文档

`useIntlayer` Hook 通过 key 从字典中获取本地化内容。它基于 `useDictionary`，但会从生成的声明中自动注入优化后的字典版本。

## 用法

```tsx
import { useIntlayer } from "react-intlayer";

const MyComponent = () => {
  const content = useIntlayer("my-dictionary-key");

  return (
    <div>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </div>
  );
};
```

## 说明

该 Hook 执行以下任务：

1. **语言检测**：使用 `IntlayerProvider` 上下文中的当前语言。
2. **字典注入**：使用 Intlayer 编译器生成的优化声明，自动注入所提供 key 对应字典的内容。
3. **翻译处理**：根据检测到的语言解析内容，处理字典中的 `t()`、`enu()` 等定义。
