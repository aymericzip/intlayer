---
createdAt: 2026-05-04
updatedAt: 2026-12-26
priority: 8
title: "复数内容：CLDR 复数规则"
description: "在 Intlayer 中使用 CLDR 类别（zero、one、two、few、many、other）声明按语言环境变化的复数形式，根据数量解析。"
keywords:
  - 复数
  - 复数化
  - CLDR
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
  - plural
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON 示例使用取代 `nodeType` 的 `$plural` 键"
  - version: 8.8.0
    date: 2026-05-04
    changes: "Init history"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2357s
---

# 复数内容 / Intlayer 中的复数

<iframe title="关于 i18n 的一切：Web 国际化完整指南" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2357&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## 复数如何工作

`plural` 函数将 CLDR 类别 (`zero`, `one`, `two`, `few`, `many`, `other`) 映射到内容。Intlayer 通过 [`Intl.PluralRules`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules)，根据当前语言区域和数量选择类别。

与 [`enu`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/enumeration.md) 不同，`enu` 是根据您自己定义的数值范围选择内容的，而 `plural` 将选择权交给 CLDR 规则。这使得它能够扩展到具有复杂复数规则的语言（如俄语、波兰语、阿拉伯语或威尔士语），而无需手动编写求余逻辑。

- [`enu`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/enumeration.md)

## 何时使用 `plural` 与 `enu`

| 用例                                            | 辅助函数 |
| ----------------------------------------------- | -------- |
| 语言相关的语法复数形式 (one apple / two apples) | `plural` |
| 自定义数值范围 (`<5`, `>=10`) 或非 CLDR 分类    | `enu`    |

如果您仅针对英语（只有 `one` / `other`），两者皆可。对于具有 `few` / `many` / `two` 区分的语言，推荐使用 `plural`。

## 设置复数内容

用 `plural` 声明各类别。`other` 为必填项：省略的类别都会回退到它。

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { plural, t, type Dictionary } from "intlayer";

const openingsContent = {
  key: "total-openings",
  content: {
    totalOpenings: t({
      en: plural({
        one: "{{count}} opening",
        other: "{{count}} openings",
      }),
      zh: plural({
        other: "{{count}} 个职位",
      }),
    }),
  },
} satisfies Dictionary;

export default openingsContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "total-openings",
  "content": {
    "totalOpenings": {
      "$t": {
        "en": {
          "$plural": {
            "one": "{{count}} opening",
            "other": "{{count}} openings"
          }
        },
        "zh": {
          "$plural": {
            "other": "{{count}} 个职位"
          }
        }
      }
    }
  }
}
```

> 在 `.content.json` 和 `.content.yaml` 文件中，`$plural` 键声明复数节点，与 TypeScript 中的 `plural()` 相同。参见[JSON 和 YAML 中的内容节点](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md#json-和-yaml-中的内容节点)。

> 支持的类别包括 `zero`、`one`、`two`、`few`、`many`、`other`。您只需要声明目标语言使用的类别, 当没有特定类别匹配时，Intlayer 会回退到 `other`。
>
> `{{count}}` 占位符会自动替换为您在运行时传入的计数。您也可以包含其他占位符（参见下面的[自定义占位符](#custom-placeholders)）。

## 在 React Intlayer 中使用复数内容

<Tabs group="framework">
  <Tab label="React" value="react">

用数量调用 `useIntlayer` 返回的节点：

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

用数量调用 `useIntlayer` 返回的节点：

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

用数量调用 `useIntlayer` 返回的节点：

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

defineProps<{ count: number }>();

const { totalOpenings } = useIntlayer("total-openings");
</script>

<template>
  <div>
    <p>{{ totalOpenings(count) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

使用 `$` 访问 store。 用数量调用 `useIntlayer` 返回的节点：

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

export let count: number;

const content = useIntlayer("total-openings");
</script>

<div>
  <p>{$content.totalOpenings(count)}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

用数量调用 `useIntlayer` 返回的节点：

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      {/* 英语中：                                     */}
      {/*  count=0  → "0 openings"   (other)           */}
      {/*  count=1  → "1 opening"    (one)             */}
      {/*  count=2  → "2 openings"   (other)           */}
      {/*  count=21 → "21 openings"  (other)           */}
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

用数量调用 `useIntlayer` 返回的节点：

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const OpeningsComponent: Component<{ count: number }> = (props) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(props.count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

用数量调用 `useIntlayer` 返回的节点：

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component, Input } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-openings",
  template: `
    <div>
      <p>{{ content().totalOpenings(count) }}</p>
    </div>
  `,
})
export class OpeningsComponent {
  @Input() count!: number;

  content = useIntlayer("total-openings");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

用数量调用 `useIntlayer` 返回的节点：

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("total-openings").onChange((newContent) => {
  document.getElementById("openings")!.textContent =
    newContent.totalOpenings(5);
});

// Initial render
document.getElementById("openings")!.textContent = content.totalOpenings(5);
```

您可以通过两种等效的方式调用返回的函数：

```tsx
totalOpenings(21); // 简写：仅传入计数
totalOpenings({ count: 21 }); // 显式形式
```

  </Tab>
</Tabs>

## 自定义占位符

复数文本可以包含除 `{{count}}` 之外的占位符。请在对象形式中与 `count` 一起传入：

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { plural, type Dictionary } from "intlayer";

const inboxContent = {
  key: "inbox-summary",
  content: {
    summary: plural({
      other: "{{name}}，您有 {{count}} 条新消息",
    }),
  },
} satisfies Dictionary;

export default inboxContent;
```

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
const { summary } = useIntlayer("inbox-summary");

summary({ count: 1, name: "Alice" });
// → "Alice，您有 1 条新消息"

summary({ count: 7, name: "Alice" });
// → "Alice，您有 7 条新消息"
```

## CLDR 类别一览

不同的语言使用 CLDR 类别的不同子集。一些常见情况：

| 语言            | 使用的类别                                   |
| --------------- | -------------------------------------------- |
| 英语 (`en`)     | `one`, `other`                               |
| 法语 (`fr`)     | `one`, `many`, `other`                       |
| 俄语 (`ru`)     | `one`, `few`, `many`, `other`                |
| 波兰语 (`pl`)   | `one`, `few`, `many`, `other`                |
| 阿拉伯语 (`ar`) | `zero`, `one`, `two`, `few`, `many`, `other` |
| 日语 / 中文     | 仅 `other`                                   |

您无需死记硬背, 只需为您拥有翻译的类别进行声明，Intlayer 会在需要时回退到 `other`。

## 限制

`plural` 暂时不能包裹其他节点：应将 `t()` 放在 `plural()` 外层，而不是内部。

有效：

```ts
    totalOpenings: t({
      en: plural({
        one: "{{count}} opening",
        other: "{{count}} openings",
      }),
      fr: plural({
        one: "{{count}} offre",
        other: "{{count}} offres",
      }),
    }),
```

无效：

```ts
totalOpenings: plural({
  one: t({
    en: "{{count}} opening",
    fr: "{{count}} offre",
  }),
  other: t({
    en: "{{count}} openings",
    fr: "{{count}} offres",
  }),
}),
```

## 常见问题

<FAQ>

<Question title="用 `plural()` 时，如何在数量为零时显示 'No items'？">

添加精确数量 key `'=0'`。Intlayer 在 CLDR 类别之前先检查精确数量，因此在所有语言中都有效：

```ts
plural({
  "=0": "No items",
  one: "{{count}} item",
  other: "{{count}} items",
});
```

`zero` 类别不同：它只在 CLDR 规则定义了它的语言（如阿拉伯语）中生效。在英语中，0 归入 `other`。

</Question>

<Question title="Intlayer 的 `plural()` 支持 1st、2nd、3rd 这样的序数吗？">

不支持。`plural()` 使用基数规则，回答的是"多少个"。对于序数，用 JavaScript 的 `new Intl.PluralRules(locale, { type: "ordinal" })` 获取类别，并传给带 `one`、`two`、`few` 和 `other` 分支的 [`select()` 节点](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/select.md)。在英语中，这样 11th、12th 和 13th 也能正确处理。

</Question>

<Question title="需要为每种语言声明所有 CLDR 复数类别吗？">

不需要。`plural()` 类型只要求 `other`。按各 locale 语法添加所用的类别，例如英语的 `one` 和 `other`，或波兰语的 `one`、`few`、`many` 和 `other`。缺失的类别回退到 `other`，因此请检查有多种形式的语言：那里的 fallback 文本可能语法不正确。

</Question>

</FAQ>

## 更多资源

- [枚举 (Enumeration) 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/enumeration.md)
- [插值 (Insertion) 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/insertion.md)
- [Intlayer CLI 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)
- [React Intlayer 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_create_react_app.md)
- [Next Intlayer 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_15.md)
