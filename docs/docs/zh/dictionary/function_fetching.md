---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 8
title: "函数获取：从函数加载内容"
description: "从同步或异步函数声明 Intlayer 内容，例如在构建时从 API 获取翻译。"
keywords:
  - 函数获取
  - 国际化
  - 文档
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - function-fetching
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "初始化历史"
author: aymericzip
---

# 函数获取

内容字段可以是同步或异步函数。Intlayer 在构建时执行它并保存结果，结果必须是 JSON 对象或字符串、数字等简单值。

> 警告：函数获取当前不支持 JSON 内容声明和远程内容声明文件。

## 函数声明

同步函数：

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import type { Dictionary } from "intlayer";

const functionContent = {
  key: "function-content",
  content: {
    text: () => "这是由函数渲染的内容",
  },
} satisfies Dictionary;

export default functionContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "function-content",
  "content": {
    "text": "这是由函数渲染的内容"
  }
}
```

`text` 函数返回一个字符串。在 React 中可用 `react-intlayer` 等解释器包渲染。

## 异步函数获取

异步函数可以从外部来源获取数据，或返回模拟数据。

下例模拟一次服务器请求：

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { setTimeout } from "node:timers/promises";
import type { Dictionary } from "intlayer";

const fakeFetch = async (): Promise<string> => {
  // 等待200毫秒以模拟从服务器获取数据
  return await setTimeout(200).then(() => "这是从服务器获取的内容");
};

const asyncFunctionContent = {
  key: "async-function-content",
  content: { text: fakeFetch },
} satisfies Dictionary;

export default asyncFunctionContent;
```

```plaintext fileName="**/*.content.json" contentDeclarationFormat="json"
无法从JSON文件获取内容，请改用.ts或.js文件
```

`fakeFetch` 通过等待来模拟服务器响应时间。Intlayer 执行它，并将结果用作 `text` 的内容。

## 获取远程内容

你也可以将 Promise 赋给内容字段。Intlayer 在构建字典时等待它，并内联解析后的值：

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import type { Dictionary } from "intlayer";

const remoteContent = {
  key: "remote-content",
  content: {
    externalContent: fetch("https://example.com").then((res) => res.json()),
  },
} satisfies Dictionary;

export default remoteContent;
```

```plaintext fileName="**/*.content.json" contentDeclarationFormat="json"
无法从JSON文件获取内容，请改用.ts或.js文件
```

> 该请求在构建时执行，因此获取到的数据是嵌入字典中的快照。重新构建字典即可更新它。

## 在 React 组件中使用基于函数的内容

在 React 组件中，用内容 ID 调用 `react-intlayer` 的 `useIntlayer`：

```typescript fileName="**/*.jsx" codeFormat={["typescript", "esm", "commonjs"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const MyComponent: FC = () => {
  const functionContent = useIntlayer("function-content");
  const asyncFunctionContent = useIntlayer("async-function-content");

  return (
    <div>
      <p>{functionContent.text}</p>
      {/* 输出：这是由函数渲染的内容 */}
      <p>{asyncFunctionContent.text}</p>
      {/* 输出：这是从服务器获取的内容 */}
    </div>
  );
};

export default MyComponent;
```
