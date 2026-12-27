---
createdAt: 2024-08-11
updatedAt: 2026-12-26
priority: 8
title: "枚举：按数量显示消息"
description: "使用 Intlayer 枚举，根据数字或区间显示不同内容，配合 enu() 节点和 '<-1'、'>5' 等条件。"
keywords:
  - 枚举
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
  - enumeration
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON 示例使用取代 `nodeType` 的 `$enu` 键"
  - version: 5.5.10
    date: 2025-06-29
    changes: "初始化历史"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2357s
---

# 枚举 / 复数形式

<iframe title="关于 i18n 的一切：Web 国际化完整指南" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2357&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## 枚举的工作原理

`enu` 函数将键（数字、范围或自定义标识符）映射到内容。Intlayer 根据传入的值选择条目。

## 设置枚举

在内容文件中声明各个分支，这里以汽车数量为例：

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { enu, type Dictionary } from "intlayer";

const carEnumeration = {
  key: "car-count",
  content: {
    numberOfCar: enu({
      "<-1": "少于负一辆车",
      "-1": "负一辆车",
      "0": "没有车",
      "1": "一辆车",
      ">19": "许多车",
      ">5": "几辆车",
      "fallback": "备用值", // 可选
    }),
  },
} satisfies Dictionary;

export default carEnumeration;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "car-count",
  "content": {
    "numberOfCar": {
      "$enu": {
        "<-1": "少于负一辆车",
        "-1": "负一辆车",
        "0": "没有车辆",
        "1": "一辆车",
        ">19": "许多车辆",
        ">5": "一些车辆",
        "fallback": "备用值" // 可选
      }
    }
  }
}
```

> 在 `.content.json` 和 `.content.yaml` 文件中，`$enu` 键声明枚举，与 TypeScript 中的 `enu()` 相同。参见[JSON 和 YAML 中的内容节点](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/content_file.md#json-和-yaml-中的内容节点)。

> 在 Intlayer 枚举中，声明的顺序非常重要。第一个有效的声明将被选中。如果多个条件适用，请确保它们的顺序正确，以避免意外行为。

> 如果未声明备用值，当没有匹配的键时，函数将返回 `undefined`。

## 在各框架中使用枚举

<Tabs group="framework">
  <Tab label="React" value="react">

用数字调用 `useIntlayer` 返回的节点：

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const CarComponent: FC = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>
        {
          numberOfCar(0) // 输出：无车辆
        }
      </p>
      <p>
        {
          numberOfCar(6) // 输出：一些车辆
        }
      </p>
      <p>
        {
          numberOfCar(20) // 输出：许多车辆
        }
      </p>
      <p>
        {
          numberOfCar(0.01) // 输出：备用值
        }
      </p>
    </div>
  );
};
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

用数字调用 `useIntlayer` 返回的节点：

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const CarComponent: FC = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>{numberOfCar(6)}</p>
    </div>
  );
};

export default CarComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

用数字调用 `useIntlayer` 返回的节点：

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { numberOfCar } = useIntlayer("car-count");
</script>

<template>
  <div>
    <p>{{ numberOfCar(6) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

使用 `$` 访问 store。 用数字调用 `useIntlayer` 返回的节点：

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("car-count");
</script>

<div>
  <p>{$content.numberOfCar(6)}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

用数字调用 `useIntlayer` 返回的节点：

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const CarComponent: FC = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>{numberOfCar(6)}</p>
    </div>
  );
};

export default CarComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

用数字调用 `useIntlayer` 返回的节点：

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const CarComponent: Component = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>{numberOfCar(6)}</p>
    </div>
  );
};

export default CarComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

用数字调用 `useIntlayer` 返回的节点：

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-car",
  template: `
    <div>
      <p>{{ content().numberOfCar(6) }}</p>
    </div>
  `,
})
export class CarComponent {
  content = useIntlayer("car-count");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

用数字调用 `useIntlayer` 返回的节点：

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("car-count").onChange((newContent) => {
  document.getElementById("cars")!.textContent = newContent.numberOfCar(6);
});

// 初始渲染
document.getElementById("cars")!.textContent = content.numberOfCar(6);
```

  </Tab>
</Tabs>

## 结合枚举与插值实现序数

一个常见的用例是显示序数（1st、2nd、3rd 等）。您可以将 `enu` 与 `insert` 结合使用，创建动态的序数内容：

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { enu, insert, type Dictionary } from "intlayer";

const rankingContent = {
  key: "ranking-component",
  content: {
    ordinal: enu({
      1: insert("{{count}}st place"),
      2: insert("{{count}}nd place"),
      3: insert("{{count}}rd place"),
      fallback: insert("{{count}}th place"),
    }),
  },
} satisfies Dictionary;

export default rankingContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "ranking-component",
  "content": {
    "ordinal": {
      "$enu": {
        "1": { "$insert": "{{count}}st place" },
        "2": { "$insert": "{{count}}nd place" },
        "3": { "$insert": "{{count}}rd place" },
        "fallback": { "$insert": "{{count}}th place" }
      }
    }
  }
}
```

### 使用序数枚举

<Tabs group="framework">
  <Tab label="React" value="react">

用最后一位数字调用枚举以获取后缀，再将完整数字作为插入值传入：

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const RankingComponent: FC<{ count: number }> = ({ count }) => {
  const { ordinal } = useIntlayer("ranking-component");

  // 获取最后一位数字以确定正确的前缀/后缀
  const lastDigit = Math.abs(count) % 10;

  return (
    <div>
      <p>
        {
          ordinal(lastDigit)({ count }) // 例如 count=5 时输出 "第 5 名"
        }
      </p>
    </div>
  );
};
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

用最后一位数字调用枚举以获取后缀，再将完整数字作为插入值传入：

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const RankingComponent: FC<{ count: number }> = ({ count }) => {
  const { ordinal } = useIntlayer("ranking-component");
  const lastDigit = Math.abs(count) % 10;

  return (
    <div>
      <p>{ordinal(lastDigit)({ count })}</p>
    </div>
  );
};

export default RankingComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

用最后一位数字调用枚举以获取后缀，再将完整数字作为插入值传入：

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

defineProps<{ count: number }>();

const { ordinal } = useIntlayer("ranking-component");
</script>

<template>
  <div>
    <p>{{ ordinal(Math.abs(count) % 10)({ count }) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

用最后一位数字调用枚举以获取后缀，再将完整数字作为插入值传入：

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

export let count: number;

const content = useIntlayer("ranking-component");
$: lastDigit = Math.abs(count) % 10;
</script>

<div>
  <p>{$content.ordinal(lastDigit)({ count })}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

用最后一位数字调用枚举以获取后缀，再将完整数字作为插入值传入：

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const RankingComponent: FC<{ count: number }> = ({ count }) => {
  const { ordinal } = useIntlayer("ranking-component");
  const lastDigit = Math.abs(count) % 10;

  return (
    <div>
      <p>{ordinal(lastDigit)({ count })}</p>
    </div>
  );
};

export default RankingComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

用最后一位数字调用枚举以获取后缀，再将完整数字作为插入值传入：

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const RankingComponent: Component<{ count: number }> = (props) => {
  const { ordinal } = useIntlayer("ranking-component");

  return (
    <div>
      <p>{ordinal(Math.abs(props.count) % 10)({ count: props.count })}</p>
    </div>
  );
};

export default RankingComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

用最后一位数字调用枚举以获取后缀，再将完整数字作为插入值传入：

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component, Input } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-ranking",
  template: `
    <div>
      <p>{{ content().ordinal(lastDigit())({ count }) }}</p>
    </div>
  `,
})
export class RankingComponent {
  @Input() count!: number;

  content = useIntlayer("ranking-component");

  lastDigit() {
    return Math.abs(this.count) % 10;
  }
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

用最后一位数字调用枚举以获取后缀，再将完整数字作为插入值传入：

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("ranking-component");
const lastDigit = Math.abs(5) % 10;

document.getElementById("ranking")!.textContent = content.ordinal(lastDigit)({
  count: 5,
});
```

  </Tab>
</Tabs>

## 常见问题

<FAQ>

<Question title="Intlayer 中 `enu()` 和 `plural()` 有什么区别？">

`enu()` 根据你自己写的数字和范围（如 `0` 或 `>5`）选择内容，在每个 locale 中应用相同的规则。`plural()` 从当前 locale 选择 CLDR 类别（`one`、`few`、`many` 等）。语法形式用 `plural()`，业务阈值用 `enu()`。参阅[复数内容](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/plurial.md)。

</Question>

<Question title="为什么我的 Intlayer enumeration 返回了错误的条目？">

条目按对象 key 顺序依次判断，第一个匹配的胜出。请把窄范围放在宽范围之前，例如 `>19` 放在 `>5` 之前。另外，JavaScript 会把 `"0"` 或 `"2"` 这样的非负整数 key 排在所有其他 key 之前，无论你按什么顺序书写。所以在 `{ "<4": ..., "2": ... }` 中，值 2 匹配 `"2"`。

</Question>

<Question title="如何在 enumeration 消息中显示数字？">

在各个分支中写 `{{count}}` 占位符，用 `insert()` 包裹，并用对象调用该节点：

```ts
// content: enu({ "1": insert("{{count}} car"), ">1": insert("{{count}} cars") })
numberOfCar({ count: 6 }); // "6 cars"
```

`count` 值既用于选择分支，也用于填充占位符。

</Question>

<Question title="如何把 enumeration 翻译成多种语言？">

在 `t()` 中为每种语言包一个 `enu()`，这样每个 locale 可以定义自己的范围和措辞：

```ts
numberOfCar: t({
  en: enu({ "0": "No cars", ">0": "Some cars" }),
  fr: enu({ "0": "Aucune voiture", ">0": "Des voitures" }),
});
```

组件仍调用 `numberOfCar(count)`，Intlayer 返回当前 locale 的文本。

</Question>

</FAQ>

## 其他资源

- [Intlayer CLI 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)
- [React Intlayer 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_create_react_app.md)
- [Next Intlayer 文档](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nextjs_15.md)
