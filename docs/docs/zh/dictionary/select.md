---
createdAt: 2026-07-30
updatedAt: 2026-12-26
priority: 8
title: "Intlayer 中基于选择的内容"
description: "使用 Intlayer 的 select 节点根据任意字符串值选择内容，类似 switch，适用于状态、角色或变体。"
keywords:
  - 基于选择的内容
  - 选择内容
  - Select Content
  - Switch 内容
  - ICU select
  - 动态渲染
  - 文档
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - select
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON 示例使用取代 `nodeType` 的 `$select` 键"
  - version: 9.1.0
    date: 2026-07-30
    changes: "引入基于选择的内容"
author: aymericzip
---

# 基于选择的内容 (Select) / Intlayer

## Select 的工作原理

`select` 函数将任意字符串值映射到内容，类似 ICU 的 `{value, select, …}` 消息或 `switch` 语句。

当判别条件是一个自由格式的字符串时（如状态、计划、平台、角色），请使用 `select`。对于其他判别条件，Intlayer 提供了专用的节点：

| 判别条件       | 节点       |
| -------------- | ---------- |
| 一个数量       | `enu()`    |
| 一个布尔值     | `cond()`   |
| 一个性别       | `gender()` |
| 任何其他字符串 | `select()` |

## 设置基于选择的内容

在内容文件中声明各个分支：

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { select, type Dictionary } from "intlayer";

const myPostContent = {
  key: "my-key",
  content: {
    publishStatus: select({
      draft: "This post is a draft",
      published: "This post is live",
      scheduled: "This post is scheduled",
      fallback: "Unknown status", // 可选
    }),
  },
} satisfies Dictionary;

export default myPostContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "publishStatus": {
      "$select": {
        "draft": "This post is a draft",
        "published": "This post is live",
        "scheduled": "This post is scheduled",
        "fallback": "Unknown status", // 可选
      },
    },
  },
}
```

> 在 `.content.json` 和 `.content.yaml` 文件中，`$select` 键声明select 节点，与 TypeScript 中的 `select()` 相同。参见[JSON 和 YAML 中的内容节点](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md#json-和-yaml-中的内容节点)。

> 未声明 `fallback` 时，不匹配的值返回 `other` 分支（如已声明），否则返回最后声明的分支。 这与 `cond()` 和 `gender()` 一致。

### 类型安全

接受的参数是从声明的情况中推断出来的：

- 如果没有 `fallback`，则只接受声明的情况：输入错误将导致类型错误。
- 如果有 `fallback`，则接受任何字符串（后备项会处理不匹配的值），同时声明的情况仍然支持自动补全。

## 为什么不使用简单对象？

声明一个简单的对象并使用运行时值进行索引是很诱人的：

```tsx
// ❌ 不要这样做
const { publishStatus } = useIntlayer("my-key");

return <p>{publishStatus[publishType]}</p>;
```

Intlayer 编译器会分析您的源代码，以丢弃未使用的内容并压缩剩余的键。动态计算访问 (`obj[expr]`) 无法在静态时解析，因此整个分支会被标记为不透明（opaque）：它将保留在包中，且其键保持不被压缩。

使用 `select()`，情况解析发生在函数调用内部，而不是属性访问。编译器看到的是单一静态字段访问，并像对待 `enu()`、`cond()` 或 `gender()` 一样精确优化该节点：

```tsx
// ✅ 请这样做
const { publishStatus } = useIntlayer("my-key");

return <p>{publishStatus(publishType)}</p>;
```

## 使用基于选择的内容

<Tabs group="framework">
  <Tab label="React" value="react">

将值传给 `useIntlayer` 返回的节点：

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const PostStatus: FC = () => {
  const { publishStatus } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* 输出: This post is a draft */
          publishStatus("draft")
        }
      </p>
      <p>
        {
          /* 输出: This post is live */
          publishStatus("published")
        }
      </p>
      <p>
        {
          /* 输出: Unknown status */
          publishStatus("Archived")
        }
      </p>
    </div>
  );
};

export default PostStatus;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

将值传给 `useIntlayer` 返回的节点：

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const PostStatus: FC = () => {
  const { publishStatus } = useIntlayer("my-key");

  return (
    <div>
      <p>{publishStatus("draft")}</p>
      <p>{publishStatus("published")}</p>
    </div>
  );
};

export default PostStatus;
```

  </Tab>
  <Tab label="Vue" value="vue">

将值传给 `useIntlayer` 返回的节点：

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { publishStatus } = useIntlayer("my-key");
</script>

<template>
  <div>
    <p>{{ publishStatus("draft") }}</p>
    <p>{{ publishStatus("published") }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

使用 `$` 访问 store。 将值传给 `useIntlayer` 返回的节点：

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("my-key");
</script>

<div>
  <p>{$content.publishStatus("draft")}</p>
  <p>{$content.publishStatus("published")}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

将值传给 `useIntlayer` 返回的节点：

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const PostStatus: FC = () => {
  const { publishStatus } = useIntlayer("my-key");

  return (
    <div>
      <p>{publishStatus("draft")}</p>
      <p>{publishStatus("published")}</p>
    </div>
  );
};

export default PostStatus;
```

  </Tab>
  <Tab label="Solid" value="solid">

将值传给 `useIntlayer` 返回的节点：

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const PostStatus: Component = () => {
  const { publishStatus } = useIntlayer("my-key");

  return (
    <div>
      <p>{publishStatus("draft")}</p>
      <p>{publishStatus("published")}</p>
    </div>
  );
};

export default PostStatus;
```

  </Tab>
  <Tab label="Angular" value="angular">

将值传给 `useIntlayer` 返回的节点：

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-post-status",
  template: `
    <div>
      <p>{{ content().publishStatus("draft") }}</p>
      <p>{{ content().publishStatus("published") }}</p>
    </div>
  `,
})
export class PostStatusComponent {
  content = useIntlayer("my-key");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

将值传给 `useIntlayer` 返回的节点：

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("my-key").onChange((newContent) => {
  document.getElementById("status")!.textContent =
    newContent.publishStatus("draft");
});

// 初始渲染
document.getElementById("status")!.textContent = content.publishStatus("draft");
```

  </Tab>
</Tabs>

## 将 Select 与其他节点结合使用

每个情况都包含一个完整的内容节点，因此 `select` 可以与 `t()`、`insert()`、`md()` 等结合使用：

```typescript fileName="**/*.content.ts" codeFormat="typescript"
import { insert, select, t, type Dictionary } from "intlayer";

const myPostContent = {
  key: "my-key",
  content: {
    publishStatus: select({
      draft: insert(
        t({
          en: "{{name}} saved a draft",
          fr: "{{name}} a enregistré un brouillon",
          zh: "{{name}} 保存了一份草稿",
        })
      ),
      published: insert(
        t({
          en: "{{name}} published the post",
          fr: "{{name}} a publié l’article",
          zh: "{{name}} 发布了帖子",
        })
      ),
      fallback: insert(
        t({
          en: "{{name}} updated the post",
          fr: "{{name}} a mis à jour l’article",
          zh: "{{name}} 更新了帖子",
        })
      ),
    }),
  },
} satisfies Dictionary;

export default myPostContent;
```

```tsx
publishStatus("draft")({ name: "Alice" }); // 输出: Alice 保存了一份草稿
```

## 从 ICU `select` 迁移

使用 ICU `select` 参数的消息将被作为 `select` 节点导入：

```text
{publishType, select, draft {draft} published {published} other {Unknown}}
```

变为

```typescript
select(
  {
    draft: "draft",
    published: "published",
    fallback: "Unknown",
  },
  "publishType"
);
```

ICU 中的 `other` 情况被重命名为 `fallback`，这是 Intlayer 用于所有未匹配情况的规范名称。`select()` 的第二个参数，或 `.content.json` 文件中的 `$variable` 属性，记录了 ICU 变量的名称，以便在导出时可以将消息完全恢复为原来的 ICU 字符串：

```json
{
  "$select": {
    "draft": "draft",
    "published": "published",
    "fallback": "Unknown"
  },
  "$variable": "publishType"
}
```

> 如果 ICU `select` 的情况是性别值（`male` / `female` / `other`），它将作为 [`gender`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/gender.md) 节点导入。

- [`gender`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/gender.md)

## 常见问题

<FAQ>

<Question title="React 中如何翻译来自 API 的状态或 enum 值？">

为每个值声明一个 `select()` 分支，分支内用 `t()`，然后用收到的值调用节点，例如 `publishStatus(post.status)`。如果 TypeScript 把该值类型定为普通 `string`，请添加 `fallback` 分支：节点随即接受任意字符串，并对未声明的值显示 fallback 文本。

</Question>

<Question title="能根据两个值选择内容吗，例如角色和状态？">

能。在另一个 `select()` 的分支里嵌套一个 `select()`，然后按值依次调用结果，外层值在前：

```ts
// content: select({ admin: select({ draft: "Publish" }), fallback: select({ draft: "Wait for review" }) })
action(role)(status);
```

每一层都有自己的分支和自己的 `fallback`。

</Question>

</FAQ>

## 其他资源

- [Intlayer CLI 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)
- [Intlayer React 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_create_react_app.md)
- [Intlayer Next.js 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_15.md)
