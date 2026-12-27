---
createdAt: 2024-08-11
updatedAt: 2026-12-26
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

## 常见问题

<FAQ>

<Question title="如何刷新从 API 获取的翻译？">

重新构建字典（例如运行 `npx intlayer build`），或重新部署。该函数在构建期间运行，结果是一份快照，因此 API 的变化不会到达正在运行的应用。如果编辑人员需要不经部署就发布改动，请配合 Intlayer Studio 使用 [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/live-sync.md)。

</Question>

<Question title="内容函数能接收当前 locale 吗？">

不能。Intlayer 不带参数调用它，整个字典只调用一次。请返回一个包含所有语言的 `t()` 节点，读取它的组件会选出正确的语言。

```typescript
title: async () => {
  const [en, fr] = await Promise.all([getTitle("en"), getTitle("fr")]);
  return t({ en, fr });
},
```

</Question>

<Question title="内容函数里能使用 API key 吗？">

能，从 `process.env` 读取。该函数在构建字典的机器上于 Node.js 中运行，只存储它的返回值，因此除非你返回 key，否则它不会进入客户端 bundle。请确保 CI 或托管平台的构建环境中也定义了该变量。

</Question>

<Question title="构建期间 API 请求失败会怎样？">

如果函数抛出异常或 promise 被 reject，Intlayer 会记录错误并丢弃该字典，包括其中的静态字段。当内容必须始终存在时，请在函数内部捕获错误并返回 fallback 文本。同时检查 HTTP 状态码，因为 `fetch` 在 404 或 500 时不会 reject。

</Question>

</FAQ>
