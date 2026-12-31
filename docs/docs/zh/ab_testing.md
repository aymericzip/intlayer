---
createdAt: 2026-12-17
updatedAt: 2026-12-31
priority: 8
title: "A/B 测试：用 feature flags 进行内容实验"
description: "使用 Intlayer 对内容运行 A/B 测试：在 intlayer.config.ts 中声明实验，并在 React、Next.js、Vue、Svelte、Solid、Preact、Angular、Lit 或 vanilla JS 中为每个分组提供一个字典变体，没有闪烁，也没有 hydration 不匹配。"
keywords:
  - A/B Testing
  - Experiments
  - Split Testing
  - Feature Flags
  - Progressive Rollout
  - Content Variants
  - useFlag
  - React
  - Next.js
  - Vue
  - Svelte
  - Intlayer
slugs:
  - doc
  - concept
  - ab-testing
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "规则的 `experiment` 默认为其实验的 key；结果对每个访客只计一次"
author: aymericzip
---

# 使用 Intlayer 进行 A/B 测试

在 Intlayer 中，实验是 [feature flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/feature_flags.md) 的一条规则：flag 把访客划分到不同分组，每个分组都可以提供字典的专属变体。你的组件照常读取内容。

> A/B 测试处于预览阶段：其 API 仍可能变化。

## 目录

<TOC />

## 工作原理

<AccordionGroup>
<Accordion header="在浏览器中分配，无需请求">

每位访客都会获得一个匿名 id，存储在 `INTLAYER_VISITOR` cookie 中。分组根据该 id 和实验名称计算得出：没有服务器调用，无需为每个实验存储数据，每次访问都是同一分组。 Analytics 会随曝光和目标一起发送这个 id，因此每位访客只计数一次。后端只存储其 SHA-256 哈希值。

</Accordion>
<Accordion header="类型安全且已翻译">

分组是带类型的 flag 的值，因此拼错的分组会在代码的类型检查中报错，配置校验也会报告不在 `values` 中的规则值。每个分组都可以是一个字典变体，并像其他内容一样翻译成所有语言。

</Accordion>
<Accordion header="不使用则零成本">

没有实验的项目不会打包任何相关代码。使用一个实验约增加 2 KB（gzip）。

</Accordion>
</AccordionGroup>

## 设置

<Steps>
<Step number={1} title="声明实验">

声明一个字符串 flag，其值就是你的分组，然后在它上面声明一个实验。`dictionaries` 和 `database` 列出变体跟随该 flag 的字典和数据表。

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... 其他配置项
  flags: {
    "cta-copy": {
      type: "string",
      values: ["default", "urgent"],
      default: "default",
    },
  },
  experiments: {
    "cta-copy": {
      flag: "cta-copy",
      dictionaries: ["cta"], // 跟随该 flag 的字典
      database: ["blog"], // 跟随该 flag 的数据库表
      rules: [
        {
          kind: "experiment",
          arms: [{ value: "default" }, { value: "urgent" }],
        },
      ],
    },
  },
};

export default config;
```

第一个分组是对照组。未设置 `weight` 时，各分组平分访客。

结果以实验的 key（`cta-copy`）记录。在规则上设置 `experiment` 可以使用其他名称，例如让多个 flag 共享同一种分组。

</Step>
<Step number={2} title="为每个分组编写一个变体">

默认条目对应 `"default"` 分组。其他分组读取与其值同名的变体。

```ts fileName="cta.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  content: {
    label: t({
      zh: "开始免费试用",
      en: "Start your free trial",
      fr: "Commencez votre essai gratuit",
    }),
  },
} satisfies Dictionary;
```

```ts fileName="cta.urgent.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  variant: "urgent",
  content: {
    label: t({
      zh: "仅剩 3 个名额，立即开始",
      en: "Only 3 spots left, start now",
      fr: "Plus que 3 places, commencez",
    }),
  },
} satisfies Dictionary;
```

变体的声明方式请参阅[变体](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dynamic_dictionaries/index.md)。

`database` 中列出的表以同样的方式工作：`db.<table>.get()` 和 `list()` 返回与分组同名的记录变体，`"default"` 则返回基础记录。调用时传入的 `variant` 始终优先。

</Step>
<Step number={3} title="读取内容">

你的组件无需任何改动：每位访客都会获得自己分组的变体。

<Tabs group="framework">
  <Tab label="React" value="react">

```tsx fileName="src/Cta.tsx"
import { useIntlayer } from "react-intlayer";

export const Cta = () => {
  const { label } = useIntlayer("cta");

  return <button>{label}</button>;
};
```

  </Tab>
  <Tab label="Vue" value="vue">

```vue fileName="src/Cta.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { label } = useIntlayer("cta");
</script>

<template>
  <button>{{ label }}</button>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

```svelte fileName="src/Cta.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const cta = useIntlayer("cta");
</script>

<button>{$cta.label}</button>
```

  </Tab>
</Tabs>

这同样适用于所有框架包，包括 Next.js、Solid、Preact、Angular、Lit 和 vanilla JS。

</Step>
</Steps>

## 测试代码而非内容

如果各分组改变的是行为而不是文本，请省略 `dictionaries` 并读取 flag：

```tsx fileName="src/Pricing.tsx"
import { useFlag } from "react-intlayer/flags";

export const Pricing = () => {
  const layout = useFlag("pricing-layout"); // "grid" | "list"

  return layout === "list" ? <PricingList /> : <PricingGrid />;
};
```

各框架的用法请参阅[读取 flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/feature_flags.md#读取-flags)。

## 选择参与者

| 字段         | 作用                                                                                              |
| ------------ | ------------------------------------------------------------------------------------------------- |
| `allocation` | 参与实验的访客百分比（默认 100）。其他访客获得环境的值。                                          |
| `arms`       | 要比较的值，每个值可带一个可选的 `weight`。`[{ weight: 1 }, { weight: 3 }]` 按 25 % / 75 % 分配。 |
| `when`       | 将实验限制在某些 `locales`、`countries`、`urlPatterns` 或 `devices`。                             |

这些字段属于实验 `rules` 中类型为 `experiment` 的规则：

```ts fileName="intlayer.config.ts"
{
  kind: "experiment",
  allocation: 20, // 法国移动端访客的 20 %
  when: { countries: ["FR"], devices: ["mobile"] },
  arms: [{ value: "grid" }, { value: "list" }],
}
```

规则按顺序生效：排在前面的 `target` 或 `rollout` 规则会把其访客排除在测试之外。所有规则请参阅[定向与实验](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/feature_flags.md#定向与实验)。

## 检查每个分组

通过 URL 强制指定分组。在本次访问的剩余时间内它会一直保持强制：

```
https://example.com/?intlayer_force=cta-copy:urgent
```

多个 flag 用逗号分隔：`?intlayer_force=cta-copy:urgent,new-checkout:true`。

[Intlayer 浏览器扩展](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/chrome_extension.md#a/b-测试)会列出实验的各个分组，一键即可强制进入其中一个。

## 衡量结果

使用 [Intlayer Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/analytics.md) 时，每次页面浏览都会记录向访客提供的分组。在访客达成目标的位置调用 `track()`：

```tsx fileName="src/Cta.tsx"
import { useIntlayer } from "react-intlayer";
import { useTracker } from "react-intlayer/analytics";

export const Cta = () => {
  const { label } = useIntlayer("cta");
  const { track } = useTracker();

  return <button onClick={() => track("cta_click")}>{label}</button>;
};
```

结果统计的是访客，而不是页面浏览：看了五个页面或点击两次的访客只计一次。目标会计入访客在达成它之前加入的每个实验，无论在哪个页面。强制指定的分组和实验之外的访客不计入。结果显示在仪表盘的实验页面上。

<StudioView page="experiments" />

如需使用其他分析工具，请用 `getFlagDecision` 读取分组，并随事件一起发送：

```ts
import { getFlagDecision } from "@intlayer/core/flags";

getFlagDecision("cta-copy");
// { value: "urgent", ruleIndex: 0, experiment: "cta-copy", isControl: false }
```

实验之外的访客没有 `experiment` 字段，强制指定的分组带有 `isForced: true`：请将两者都排除在结果之外。

## 修改正在运行的实验

只要实验的名称、分组及其权重不变，访客就会保持在原来的分组。

- **提高 `allocation`** 会保留已在实验中的访客，并加入新的访客。
- **更改权重**会把部分访客移到另一个分组。
- **重命名 `experiment`** 会重新分配所有分组：仅在想从头开始时这样做。
- **两个 flag 使用相同的 `experiment` 名称**和相同的分组时，访客在两者中会进入同一分组。可用它来测试涉及多个 flag 的改动。

在 `intlayer.config.ts` 中声明的实验通过 rebuild 修改。从仪表盘运行的实验通过 [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/live-sync.md) 无需 rebuild 即可到达你的应用，下一次带访问密钥的 `intlayer build` 也会包含它们。

要从零开始重新统计，项目管理员可以点击 **设置** 标签页底部的 **删除数据**。这会删除所有使用该实验键的环境中的参与者和转化，且无法撤销。

## 结束实验

1. 将 flag 的 `default` 设为胜出的值（Studio 或 `flags.json` 中设置的值会覆盖它：也请在那里更新）。测试之外的所有访客都会获得它。
2. 从 `experiments` 中移除该实验。现在所有访客都会获得胜出的值。
3. 部署后，将胜出的内容移到字典的默认条目，删除其他变体，然后移除该 flag。

## 服务端渲染

服务器还不认识访客。它渲染环境的值，浏览器以相同的输出进行 hydration，随后立即应用访客的分组。单页应用从首次渲染起就显示正确的分组。

要在服务器上读取访客的分组（`getFlag`、server components），请告诉 Intlayer 是谁发出的请求。client components 在 hydration 之前仍渲染环境的值。请参阅[服务端渲染](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/feature_flags.md#服务端渲染)。

## FAQ

<FAQ>

<Question title="访客会在看到自己的分组之前先看到对照组吗？">

在单页应用中不会：首次渲染前分组就已确定。使用服务端渲染时，client components 在 hydration 之前渲染环境的值。通过 `setFlagContextResolver` 提供访客后，服务器端的读取会得到该访客的分组。

</Question>
<Question title="清除 cookie 后会怎样？">

访客会获得新的 id，因此可能进入另一个分组。更换浏览器或设备时也是如此。

</Question>
<Question title="可以同时运行多个实验吗？">

可以。每个实验独立划分访客，因此某个实验的分组无法说明另一个实验的分组。

</Question>
<Question title="可以从 Studio 启动或停止实验吗？">

可以，在仪表盘的 **A/B 测试** 页面操作。你的应用通过 [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/live-sync.md)（`intlayer live`）接收变更，无需 rebuild。仪表盘中的实验先于 `intlayer.config.ts` 的规则应用。没有 `intlayer live` 时，下一次带访问密钥的 `intlayer build` 会应用该更改。

</Question>
<Question title="目标可以是页面而不是点击吗？">

可以。在仪表盘中选择 **page** 目标并填写路径，例如 `/thank-you` 或 `/checkout/*`。每次浏览匹配的页面都会计入访客的分组，无需调用 `track()`。

</Question>
<Question title="如何衡量目标？">

调用 `useTracker()` 中的 `track("goal")`。Intlayer 会将其计入访客参与的每个运行中实验的分组。请参阅[追踪目标](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/analytics.md#追踪目标)。

</Question>

</FAQ>
