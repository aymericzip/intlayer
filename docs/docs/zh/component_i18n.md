---
createdAt: 2024-03-07
updatedAt: 2026-12-26
priority: 8
title: "让 React 或 Next.js 组件支持多语言"
description: 学习如何声明和获取本地化内容，以使用 Intlayer 构建多语言 React 或 Next.js 组件。
keywords:
  - i18n
  - 组件
  - react
  - 多语言
  - next.js
  - intlayer
slugs:
  - doc
  - component
  - i18n
applicationTemplate: https://github.com/aymericzip/intlayer-vite-react-template
youtubeVideo: https://www.youtube.com/watch?v=dS9L7uJeak4
author: aymericzip
---

# 如何使用 Intlayer 制作多语言（i18n）组件

本指南展示了在两种常见环境中制作多语言 UI 组件的最简步骤：

- React（Vite/单页应用）
- Next.js（应用路由）

## 1) 声明您的内容（适用于 React 和 Next.js）

在组件附近创建一个内容声明文件。这可以让翻译内容靠近使用位置，并且支持类型安全。

```ts fileName="component.content.ts"
import { t, type Dictionary } from "intlayer";

const componentContent = {
  key: "component-example",
  content: {
    title: t({
      en: "Hello",
      fr: "Bonjour",
      es: "Hola",
    }),
    description: t({
      en: "A multilingual React component",
      fr: "Un composant React multilingue",
      es: "Un componente React multilingüe",
    }),
  },
} satisfies Dictionary;

export default componentContent;
```

如果您更喜欢配置文件，也支持 JSON 格式。

```json fileName="component.content.json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "component-example",
  "content": {
    "title": {
      "$t": { "en": "Hello", "fr": "Bonjour", "es": "Hola" }
    },
    "description": {
      "$t": {
        "en": "一个多语言的 React 组件",
        "fr": "Un composant React multilingue",
        "es": "Un componente React multilingüe"
      }
    }
  }
}
```

## 2) 获取您的内容

### 情况 A. React 应用 (Vite/SPA)

默认方法：使用 `useIntlayer` 通过键来获取内容。

```tsx fileName="ComponentExample.tsx"
import { useIntlayer } from "react-intlayer";

export function ComponentExample() {
  const content = useIntlayer("component-example");
  return (
    <div>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </div>
  );
}
```

服务器端渲染或在提供者外部使用时：使用 `react-intlayer/server`，并在需要时传入明确的 `locale`。

```tsx fileName="ServerRenderedExample.tsx"
import { useIntlayer } from "react-intlayer/server";

export function ServerRenderedExample({ locale }: { locale: string }) {
  const content = useIntlayer("component-example", locale);
  return (
    <>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </>
  );
}
```

另一种方式：如果你更喜欢在调用处组织结构，可以使用 `useDictionary` 读取整个声明的对象。

```tsx fileName="ComponentWithDictionary.tsx"
import { useDictionary } from "react-intlayer";
import componentContent from "./component.content";

export function ComponentWithDictionary() {
  const { title, description } = useDictionary(componentContent);
  return (
    <div>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );
}
```

### 方案 B. Next.js（App 路由）

优先使用服务器组件以确保数据安全和性能。在服务器文件中使用来自 `next-intlayer/server` 的 `useIntlayer`，在客户端组件中使用来自 `next-intlayer` 的 `useIntlayer`。

```tsx fileName="app/[locale]/example/ServerComponent.tsx"
import { useIntlayer } from "next-intlayer/server";

export default function ServerComponent() {
  const content = useIntlayer("component-example");
  return (
    <>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </>
  );
}
```

```tsx fileName="app/[locale]/example/ClientComponent.tsx"
"use client";

import { useIntlayer } from "next-intlayer";

export function ClientComponent() {
  const content = useIntlayer("component-example");
  return (
    <div>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </div>
  );
}
```

提示：对于页面元数据和 SEO，您还可以使用 `getIntlayer` 获取内容，并通过 `getMultilingualUrls` 生成多语言 URL。

## 为什么 Intlayer 的组件方法是最佳选择

- **内容共置**：内容声明与组件紧密相邻，减少偏差并提升设计系统中的复用性。
- **类型安全**：键和值结构均为强类型；缺失的翻译会在构建时 (build time)而非运行时暴露。
- **服务器优先**：原生支持服务器组件，提升安全性和性能。
- **摇树优化**：仅打包组件实际使用的内容，保持大型应用的负载体积小。
- **开发体验与工具**：内置中间件、SEO助手，以及可选的可视化编辑器/AI翻译，简化日常工作流程。

请参阅针对 Next.js 的对比和模式总结：https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/next-i18next_vs_next-intl_vs_intlayer.md

## 常见问题

<FAQ>

<Question title="React 中如何翻译 alt、placeholder 或 aria-label 属性？">

读取内容字段的 `.value`，它是 HTML 属性所需的纯字符串：

```tsx
const content = useIntlayer("component-example");

return (
  <input
    placeholder={content.title.value}
    aria-label={content.description.value}
  />
);
```

当作子节点渲染时请不带 `.value` 使用字段，这样可视化编辑器仍能定位它。

</Question>

<Question title="React 中如何在翻译字符串里插入变量？">

在每个翻译中写一个 `{{name}}` 占位符，并用 `insert` 包裹，例如 `insert(t({ en: "Hello {{name}}", fr: "Bonjour {{name}}" }))`。该字段随即变成函数：在组件中调用 `content.greeting({ name: "Alice" })`。每种语言可以按语法需要放置变量。参阅 [insertion](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/insertion.md)。

</Question>

<Question title="多语言 React 或 Next.js 组件中如何处理复数？">

在 `t` 的每种语言中声明一个 `plural` 节点，使用该语言需要的类别（`one`、`few`、`many`、`other`）。在组件中带 count 调用该字段，例如 `content.openings({ count: 3 })`。Intlayer 按当前 locale 的规则选择类别并替换 `{{count}}`。参阅[复数](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/plurial.md)。

</Question>

</FAQ>

## 相关指南和参考资料

- React 设置（Vite）：https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+react.md
- React Router v7：https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_react_router_v7.md
- TanStack 入门：https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_tanstack.md
- Next.js 设置：https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_16.md
- 为什么选择 Intlayer 而不是 next-intl 或 next-i18next：https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/next-i18next_vs_next-intl_vs_intlayer.md

这些页面包含端到端的设置、提供者、路由和 SEO 辅助工具。
