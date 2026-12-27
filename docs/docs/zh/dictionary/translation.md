---
createdAt: 2024-08-11
updatedAt: 2026-12-26
priority: 8
title: "翻译内容：t() 函数"
description: "使用 Intlayer 的 t() 函数按语言环境声明翻译，类型检查会在构建时提示缺失的语言。"
keywords:
  - 翻译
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
  - translation
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON 示例使用取代 `nodeType` 的 `$t` 键"
  - version: 5.5.10
    date: 2025-06-29
    changes: "初始化历史"
author: aymericzip
---

# 翻译

## 定义翻译

`t` 用于声明多语言内容。如果缺少翻译，TypeScript 会报错。

示例：

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

interface Content {
  welcomeMessage: string;
}

export default {
  key: "multi-lang",
  content: {
    welcomeMessage: t({
      en: "Welcome to our application",
      fr: "Bienvenue dans notre application",
      es: "Bienvenido a nuestra aplicación",
    }),
  },
} satisfies Dictionary<Content>;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "multi-lang",
  "content": {
    "welcomeMessage": {
      "$t": {
        "en": "Welcome to our application",
        "fr": "Bienvenue dans notre application",
        "es": "Bienvenido a nuestra aplicación"
      }
    }
  }
}
```

> 在 `.content.json` 和 `.content.yaml` 文件中，`$t` 键声明翻译，与 TypeScript 中的 `t()` 相同。参见[JSON 和 YAML 中的内容节点](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md#json-和-yaml-中的内容节点)。

## 本地化配置

在 `intlayer.config.ts` 中设置支持的语言：

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

## 在组件中使用翻译

<Tabs group="framework">
  <Tab label="React" value="react">

在 React 组件中使用 `react-intlayer`：

```jsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const MyComponent: FC = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

组件会渲染当前语言环境对应的翻译。

  </Tab>
  <Tab label="Next.js" value="nextjs">

使用 `next-intlayer`，可用于 React Server Components 或 Client Components。Client Component 示例：

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const MyComponent: FC = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

在 Vue 组件中使用 `vue-intlayer`：

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const content = useIntlayer("multi-lang");
</script>

<template>
  <div>
    <p>{{ content.welcomeMessage }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

该 hook 返回一个 Svelte store。在 Svelte 组件中使用 `svelte-intlayer`：

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("multi-lang");
</script>

<div>
  <p>{$content.welcomeMessage}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

在 Preact 组件中使用 `preact-intlayer`：

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const MyComponent: FC = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

在 SolidJS 组件中使用 `solid-intlayer`：

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const MyComponent: Component = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

在 Angular 组件中使用 `angular-intlayer`：

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-my-component",
  template: `
    <div>
      <p>{{ content().welcomeMessage }}</p>
    </div>
  `,
})
export class MyComponent {
  content = useIntlayer("multi-lang");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

使用 `vanilla-intlayer`，订阅内容变化：

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("multi-lang").onChange((newContent) => {
  document.getElementById("welcome-message")!.textContent = String(
    newContent.welcomeMessage
  );
});

// 初始渲染
document.getElementById("welcome-message")!.textContent = String(
  content.welcomeMessage
);
```

  </Tab>
</Tabs>

## 常见问题

<FAQ>

<Question title="Intlayer 中某个 locale 缺少翻译会怎样？">

TypeScript 会对任何缺失的必需 locale 报错。默认情况下，`locales` 中的每个 locale 都是必需的，你可以用 `requiredLocales` 缩小列表，或用 `strictMode` 放宽检查。运行时 Intlayer 回退到默认 locale，因此用户仍能看到内容。参阅[配置参考](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)。

</Question>

<Question title="Intlayer 的 `t()` 函数能翻译对象和数组，而不只是字符串吗？">

能。`t()` 节点的每个 locale 可以是字符串、对象、数组，或 `plural()`、`gender()` 等其他内容节点。请在各 locale 中保持相同结构，使组件中读取的值保持类型正确。对于部分翻译的对象，Intlayer 从 fallback locale 补齐缺失的 key。

</Question>

<Question title="在 Intlayer 中如何处理 `en-GB` 或 `fr-CA` 之类的地区变体？">

在 `locales` 中声明地区 locale，然后把它的 key 添加到 `t()`。Intlayer 先查找精确 locale（`en-GB`），再查基础语言（`en`），最后是默认 locale。对于对象内容，地区条目可以只列出有差异的 key，其余来自 `en`。如果该变体是必需 locale，TypeScript 仍要求它的 key。

</Question>

</FAQ>
