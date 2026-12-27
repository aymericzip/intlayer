---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: useDictionary Hook 文档 | next-intlayer
description: "在 Next.js 中使用 useDictionary 解析你自己声明的字典对象，并获取当前语言的翻译。"
keywords:
  - useDictionary
  - dictionary
  - key
  - Intlayer
  - 国际化
  - 文档
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - next-intlayer
  - useDictionary
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "初始化历史"
author: aymericzip
---

# React 集成：`useDictionary` Hook文档

`useDictionary` 在客户端和服务端组件中从字典对象读取本地化内容。

## 在 React 中导入 `useDictionary`

`useDictionary` Hook可以根据上下文导入到 React 应用中：

- **客户端组件：**

  ```typescript codeFormat="typescript"
  import { useDictionary } from "next-intlayer"; // 用于客户端 React 组件
  ```

  ```javascript codeFormat="esm"
  import { useDictionary } from "next-intlayer"; // 用于客户端 React 组件
  ```

  ```javascript codeFormat="commonjs"
  const { useDictionary } = require("next-intlayer"); // 用于客户端 React 组件
  ```

- **服务器端组件：**

  ```typescript codeFormat="typescript"
  import { useDictionary } from "next-intlayer/server"; // 用于服务器端 React 组件
  ```

  ```javascript codeFormat="esm"
  import { useDictionary } from "next-intlayer/server"; // 用于服务器端 React 组件
  ```

  ```javascript codeFormat="commonjs"
  const { useDictionary } = require("next-intlayer/server"); // 用于服务器端 React 组件
  ```

## 参数

该Hook接受两个参数：

1. **`dictionary`**：一个声明的字典对象，包含特定键的本地化内容。
2. **`locale`**（可选）：期望的语言环境。如果未指定，默认为当前上下文的语言环境。

## 字典

所有字典对象都应声明在结构化内容文件中，以确保类型安全并防止运行时错误。您可以在[此处找到设置说明](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md)。以下是内容声明的示例：

```typescript fileName="component.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const exampleContent = {
  key: "component-example",
  content: {
    title: t({
      en: "Client Component Example",
      fr: "Exemple de composant client",
      es: "Ejemplo de componente cliente",
    }),
    content: t({
      en: "This is the content of a client component example",
      fr: "Ceci est le contenu d'un exemple de composant client",
      es: "Este es el contenido de un ejemplo de componente cliente",
    }),
  },
} satisfies Dictionary;

export default exampleContent;
```

- [内容声明文件（.content.ts）](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md)

## React 客户端组件中的示例用法

下面是如何在 React 组件中使用 `useDictionary` Hook的示例：

```tsx fileName="ClientComponentExample.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useDictionary } from "next-intlayer";
import clientComponentExampleContent from "./component.content";

const ClientComponentExample: FC = () => {
  const { title, content } = useDictionary(clientComponentExampleContent);

  return (
    <div>
      <h1>{title}</h1>
      <p>{content}</p>
    </div>
  );
};
```

## React 服务器组件中的示例用法

在 `IntlayerProvider`（Intlayer < 9.4 时为 `IntlayerServerProvider`）之外，服务端 Hook 使用请求的语言。如需指定语言，请将 `locale` 作为第二个参数传入：

```tsx fileName="ServerComponentExample.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useDictionary } from "next-intlayer/server";
import clientComponentExampleContent from "./component.content";

const ServerComponentExample: FC = () => {
  const { title, content } = useDictionary(clientComponentExampleContent);

  return (
    <div>
      <h1>{title}</h1>
      <p>{content}</p>
    </div>
  );
};
```

## 属性说明

与 `useIntlayer` 一样，当属性需要纯字符串时请加上 `.value`：

```jsx
<button title={content.title.value}>{content.content}</button>
```

## 额外提示

- **类型安全**：始终使用 `Dictionary` 来定义你的字典，以确保类型安全。
- **本地化更新**：更新内容时，确保所有语言版本保持一致，以避免遗漏翻译。
