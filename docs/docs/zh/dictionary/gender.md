---
createdAt: 2025-07-27
updatedAt: 2026-12-25
priority: 8
title: "Intlayer 中按性别区分的内容"
description: "使用 Intlayer 的 gender() 节点根据读者性别调整消息：男性、女性和默认变体集中声明。"
keywords:
  - 基于性别的内容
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
  - gender
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON 示例使用取代 `nodeType` 的 `$gender` 键"
  - version: 5.7.2
    date: 2025-07-27
    changes: "引入基于性别的内容显示功能"
author: aymericzip
---

# 基于性别的内容 / Intlayer 中的性别

## 性别的工作原理

`gender()` 函数将性别值（`male`、`female`）映射到内容。使用 React Intlayer 或 Next Intlayer 时，运行时传入的性别决定显示哪条内容。

## 设置基于性别的内容

在内容文件中声明性别变体：

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { gender, type Dictionary } from "intlayer";

const myGenderContent = {
  key: "my-key",
  content: {
    myGender: gender({
      male: "针对男性用户的内容",
      female: "针对女性用户的内容",
      fallback: "未指定性别时的内容", // 可选
    }),
  },
} satisfies Dictionary;

export default myGenderContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myGender": {
      "$gender": {
        "male": "针对男性用户的内容",
        "female": "针对女性用户的内容",
        "fallback": "未指定性别时的内容", // 可选
      },
    },
  },
}
```

> 在 `.content.json` 和 `.content.yaml` 文件中，`$gender` 键声明性别节点，与 TypeScript 中的 `gender()` 相同。参见[JSON 和 YAML 中的内容节点](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md#json-和-yaml-中的内容节点)。

> 未声明 `fallback` 时，若性别缺失或未知，则使用最后声明的键。

## 在各框架中使用基于性别的内容

<Tabs group="framework">
  <Tab label="React" value="react">

用性别调用 `useIntlayer`（来自 `react-intlayer`）返回的节点：

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* 输出：针对男性用户的内容 */
          myGender("male")
        }
      </p>
      <p>
        {
          /* 输出：针对女性用户的内容 */
          myGender("female")
        }
      </p>
      <p>
        {
          /* 输出：针对男性用户的内容 */
          myGender("m")
        }
      </p>
      <p>
        {
          /* 输出：针对女性用户的内容 */
          myGender("f")
        }
      </p>
      <p>
        {
          /* 输出：未指定性别时的 fallback 内容 */
          myGender("")
        }
      </p>
      <p>
        {
          /* 输出：未指定性别时的 fallback 内容 */
          myGender(undefined)
        }
      </p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

在 Client Component 中，通过 `useIntlayer` 读取：

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

通过 `useIntlayer` 读取：

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myGender } = useIntlayer("my-key");
</script>

<template>
  <div>
    <p>{{ myGender("male") }}</p>
    <p>{{ myGender("female") }}</p>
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
  <p>{$content.myGender("male")}</p>
  <p>{$content.myGender("female")}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

通过 `useIntlayer` 读取：

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

通过 `useIntlayer` 读取：

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const GenderComponent: Component = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

通过 `useIntlayer` 读取：

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-gender",
  template: `
    <div>
      <p>{{ content().myGender("male") }}</p>
      <p>{{ content().myGender("female") }}</p>
    </div>
  `,
})
export class GenderComponent {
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
  document.getElementById("gender-male")!.textContent =
    newContent.myGender("male");
  document.getElementById("gender-female")!.textContent =
    newContent.myGender("female");
});

// 初始渲染
document.getElementById("gender-male")!.textContent = content.myGender("male");
document.getElementById("gender-female")!.textContent =
  content.myGender("female");
```

  </Tab>
</Tabs>

## 其他资源

- [Intlayer CLI 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)
- [React Intlayer 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_create_react_app.md)
- [Next Intlayer 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_15.md)
