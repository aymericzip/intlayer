---
createdAt: 2025-02-07
updatedAt: 2026-12-26
priority: 8
title: "Intlayer 中的条件内容"
description: "使用 Intlayer 的 cond() 节点，根据布尔条件显示不同内容，只需声明一次，渲染时解析。"
keywords:
  - 条件内容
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
  - condition
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON 示例使用取代 `nodeType` 的 `$cond` 键"
  - version: 5.5.10
    date: 2025-06-29
    changes: "初始化历史"
author: aymericzip
---

# 条件内容 / Intlayer 中的条件

## 条件如何工作

`cond()` 函数将条件（通常是布尔值）映射到内容。使用 React Intlayer 或 Next Intlayer 时，运行时传入的值决定显示哪条内容。

## 设置条件内容

在内容文件中声明条件：

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { cond, type Dictionary } from "intlayer";

const myConditionalContent = {
  key: "my-key",
  content: {
    myCondition: cond({
      true: "当条件为真时的内容",
      false: "当条件为假时的内容",
      fallback: "当条件不满足时的内容", // 可选
    }),
  },
} satisfies Dictionary;

export default myConditionalContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myCondition": {
      "$cond": {
        "true": "当条件为真时的内容",
        "false": "当条件为假时的内容",
        "fallback": "当条件不满足时的内容", // 可选
      },
    },
  },
}
```

> 在 `.content.json` 和 `.content.yaml` 文件中，`$cond` 键声明条件，与 TypeScript 中的 `cond()` 相同。参见[JSON 和 YAML 中的内容节点](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md#json-和-yaml-中的内容节点)。

> 未声明 `fallback` 时，若条件不匹配，则使用最后声明的键。

## 在各框架中使用条件内容

<Tabs group="framework">
  <Tab label="React" value="react">

用条件调用 `useIntlayer`（来自 `react-intlayer`）返回的节点：

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const ConditionalComponent: FC = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* 输出：条件为 true 时的内容 */
          myCondition(true)
        }
      </p>
      <p>
        {
          /* 输出：条件为 false 时的内容 */
          myCondition(false)
        }
      </p>
      <p>
        {
          /* 输出：条件不满足时的 fallback 内容 */
          myCondition("")
        }
      </p>
      <p>
        {
          /* 输出：条件不满足时的 fallback 内容 */
          myCondition(undefined)
        }
      </p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

在 Client Component 中，通过 `useIntlayer` 读取：

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const ConditionalComponent: FC = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>{myCondition(true)}</p>
      <p>{myCondition(false)}</p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

通过 `useIntlayer` 读取：

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myCondition } = useIntlayer("my-key");
</script>

<template>
  <div>
    <p>{{ myCondition(true) }}</p>
    <p>{{ myCondition(false) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

通过 `useIntlayer` 读取，并用 `$` 访问 store：

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("my-key");
</script>

<div>
  <p>{$content.myCondition(true)}</p>
  <p>{$content.myCondition(false)}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

通过 `useIntlayer` 读取：

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const ConditionalComponent: FC = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>{myCondition(true)}</p>
      <p>{myCondition(false)}</p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

通过 `useIntlayer` 读取：

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const ConditionalComponent: Component = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>{myCondition(true)}</p>
      <p>{myCondition(false)}</p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

通过 `useIntlayer` 读取：

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-conditional",
  template: `
    <div>
      <p>{{ content().myCondition(true) }}</p>
      <p>{{ content().myCondition(false) }}</p>
    </div>
  `,
})
export class ConditionalComponent {
  content = useIntlayer("my-key");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

在 `vanilla-intlayer` 中，通过 `useIntlayer` 读取：

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("my-key").onChange((newContent) => {
  document.getElementById("true-content")!.textContent =
    newContent.myCondition(true);
  document.getElementById("false-content")!.textContent =
    newContent.myCondition(false);
});

// 初始渲染
document.getElementById("true-content")!.textContent =
  content.myCondition(true);
document.getElementById("false-content")!.textContent =
  content.myCondition(false);
```

  </Tab>
</Tabs>

## 常见问题

<FAQ>

<Question title="React 中如何翻译条件消息，例如已登录和已登出？">

在 `cond()` 的每个分支中使用 `t()`，然后从组件传入布尔值：

```ts
status: cond({
  true: t({ en: "Signed in", fr: "Connecté" }),
  false: t({ en: "Signed out", fr: "Déconnecté" }),
});
```

`status(isLoggedIn)` 返回当前 locale 中对应的文本。

</Question>

<Question title="Intlayer 中 `cond()`、`enu()` 和 `select()` 有什么区别？">

区别在于传入的值。`cond()` 接收布尔值，`enu()` 接收数字并匹配精确值或范围，`select()` 接收状态或角色之类的字符串。男性和女性变体还有 `gender()`。参阅 [enumeration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/enumeration.md) 和 [select](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/select.md)。

</Question>

<Question title="能把对象或用户变量传给 `cond()` 吗？">

`cond()` 期望布尔值，因此先转换：`myCondition(Boolean(user))` 或 `myCondition(items.length > 0)`。这样判断逻辑留在应用代码中，两段文本留在内容文件中。当状态超过两个时（例如加载中、空、就绪），`select()` 比嵌套条件更合适。

</Question>

</FAQ>

## 其他资源

- [Intlayer CLI 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)
- [React Intlayer 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_create_react_app.md)
- [Next Intlayer 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_15.md)
