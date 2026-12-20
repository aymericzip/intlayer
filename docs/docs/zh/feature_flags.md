---
createdAt: 2026-12-16
updatedAt: 2026-12-20
priority: 8
title: "Feature flags：在 Studio 中切换、无需 rebuild 的类型化 flag"
description: "在 intlayer.config.ts 中声明 boolean 和类型化的 string feature flags，在 React、Next.js、Vue、Svelte、Solid、Preact、Angular、Lit 或 vanilla JS 中用 useFlag 读取，并在 Intlayer Studio 中无需 rebuild 即可切换。"
keywords:
  - Feature Flags
  - Feature Toggles
  - useFlag
  - Kill Switch
  - A/B Testing
  - Progressive Rollout
  - Live Content
  - Studio
  - React
  - Next.js
  - Vue
  - Svelte
  - Angular
  - Intlayer
slugs:
  - doc
  - concept
  - feature-flags
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "规则的 `experiment` 默认为其实验的 key；有访问密钥时，`intlayer build` 会包含 CMS 的值和规则"
  - version: 10.0.0
    date: 2026-12-17
    changes: "新增 `experiments`：flag 上的定向规则、渐进式发布和 A/B 测试，以及变体跟随该 flag 的字典和数据表"
  - version: 10.0.0
    date: 2026-12-17
    changes: "为 Next.js、Vue、Svelte、Solid、Preact、Angular、Lit 和 vanilla JS 新增 useFlag；值写入 JS 模块；flags.json 只保存你设置的值"
  - version: 10.0.0
    date: 2026-12-16
    changes: "初始历史"
author: aymericzip
---

# Intlayer Feature Flags

Feature flags 让你无需修改代码就能开启或关闭功能，或选择某个变体。你在 `intlayer.config.ts` 中声明每个 flag，用 `useFlag` 读取，并在 [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md) 中切换。运行中的应用会通过 [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/live-sync.md) 在几秒内收到新值。

> Feature flags 处于预览阶段：其 API 仍可能变化。

## 目录

<TOC />

## 为什么使用 Intlayer feature flags？

<AccordionGroup>
<Accordion header="根据你的配置获得类型">

boolean flag 返回 `boolean`。string flag 返回其声明值的 union，因此 `useFlag("pricing-layout")` 的类型是 `"grid" | "list"`。拼错的 key 或值会在编译时报错。

</Accordion>
<Accordion header="无需 rebuild 即可切换">

在 Studio 中修改一个值，每个使用 `intlayer live` 运行的应用都会在几秒内应用它。可用于逐步发布功能，或在生产环境中关闭出问题的功能。

</Accordion>
<Accordion header="没有 Studio 也能工作">

值保存在项目中的一个 JSON 文件里。没有访问密钥时，编辑该文件，应用就会读取它。Studio 只是增加了远程编辑和实时更新。

</Accordion>
</AccordionGroup>

## 设置

<Steps>
<Step number={1} title="声明你的 flags">

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... other configuration settings
  flags: {
    "new-checkout": { type: "boolean", default: false },
    "pricing-layout": {
      type: "string",
      values: ["grid", "list"],
      default: "grid",
      description: "Layout of the pricing page",
    },
  },
};

export default config;
```

重启开发服务器，或运行 `npx intlayer build`。Intlayer 会生成 flag 类型，并创建一个空的 `.intlayer/flag/flags.json`，你可以在其中在本地覆盖某个值。

</Step>
<Step number={2} title="读取 flag">

<Tabs group="framework">
  <Tab label="React" value="react">

```tsx fileName="src/Checkout.tsx"
import { useFlag } from "react-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return isNewCheckout ? <NewCheckout /> : <LegacyCheckout />;
};
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

```tsx fileName="src/app/checkout/page.tsx"
import { getFlag } from "next-intlayer/flags";

// Server component: read the value once per render
const CheckoutPage = () =>
  getFlag("new-checkout") ? <NewCheckout /> : <LegacyCheckout />;

export default CheckoutPage;
```

```tsx fileName="src/components/CheckoutButton.tsx"
"use client";

import { useFlag } from "next-intlayer/flags";

export const CheckoutButton = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return <button>{isNewCheckout ? "Pay now" : "Checkout"}</button>;
};
```

  </Tab>
  <Tab label="Vue" value="vue">

```vue fileName="src/components/Checkout.vue"
<script setup lang="ts">
import { useFlag } from "vue-intlayer/flags";

const isNewCheckout = useFlag("new-checkout"); // Ref<boolean>
</script>

<template>
  <NewCheckout v-if="isNewCheckout" />
  <LegacyCheckout v-else />
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

```svelte fileName="src/lib/Checkout.svelte"
<script lang="ts">
  import { useFlag } from "svelte-intlayer/flags";

  const isNewCheckout = useFlag("new-checkout"); // store of a boolean
</script>

{#if $isNewCheckout}
  <NewCheckout />
{:else}
  <LegacyCheckout />
{/if}
```

  </Tab>
  <Tab label="Solid" value="solid">

```tsx fileName="src/Checkout.tsx"
import { Show } from "solid-js";
import { useFlag } from "solid-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // Accessor<boolean>

  return (
    <Show when={isNewCheckout()} fallback={<LegacyCheckout />}>
      <NewCheckout />
    </Show>
  );
};
```

  </Tab>
  <Tab label="Preact" value="preact">

```tsx fileName="src/Checkout.tsx"
import { useFlag } from "preact-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return isNewCheckout ? <NewCheckout /> : <LegacyCheckout />;
};
```

  </Tab>
  <Tab label="Angular" value="angular">

```ts fileName="src/app/checkout.component.ts"
import { Component } from "@angular/core";
import { useFlag } from "angular-intlayer/flags";

@Component({
  selector: "app-checkout",
  template: `
    @if (isNewCheckout()) {
      <p>New checkout</p>
    } @else {
      <p>Legacy checkout</p>
    }
  `,
})
export class CheckoutComponent {
  isNewCheckout = useFlag("new-checkout"); // Signal<boolean>
}
```

在注入上下文（字段初始化器或构造函数）中调用 `useFlag`。

  </Tab>
  <Tab label="Lit" value="lit">

```ts fileName="src/checkout-page.ts"
import { LitElement, html } from "lit";
import { customElement } from "lit/decorators.js";
import { useFlag } from "lit-intlayer/flags";

@customElement("checkout-page")
export class CheckoutPage extends LitElement {
  private newCheckout = useFlag(this, "new-checkout"); // .value: boolean

  render() {
    return this.newCheckout.value
      ? html`<new-checkout></new-checkout>`
      : html`<legacy-checkout></legacy-checkout>`;
  }
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

```ts fileName="src/main.ts"
import { useFlag } from "vanilla-intlayer/flags";

const newCheckout = useFlag("new-checkout");
const checkout = document.querySelector("#checkout");

const render = (isNewCheckout: boolean) => {
  checkout?.classList.toggle("checkout--new", isNewCheckout);
};

render(newCheckout.value);
newCheckout.subscribe(render);
```

  </Tab>
  <Tab label="Astro" value="astro">

```astro fileName="src/pages/checkout.astro"
---
import { getFlag } from "intlayer/flags";

const isNewCheckout = getFlag("new-checkout"); // boolean
---

{isNewCheckout ? <NewCheckout /> : <LegacyCheckout />}
```

在 island 中，请使用其所属框架的 `useFlag`。

  </Tab>
</Tabs>

使用 `useFlag` 的组件会在值变化时重新渲染。

</Step>
<Step number={3} title="将 flags 推送到 Studio">

在 [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) 中创建一个访问密钥（新密钥默认可以读取和写入 flags），把它添加到你的 `.env`，然后推送配置：

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

```bash packageManager="npm"
npx intlayer config push
```

```bash packageManager="pnpm"
pnpm intlayer config push
```

```bash packageManager="yarn"
yarn intlayer config push
```

```bash packageManager="bun"
bun intlayer config push
```

这些 flags 会连同默认值出现在 Studio 的 **Feature flags** 页面上。每个 Studio 环境都有各自的值。

</Step>
<Step number={4} title="实时应用变更">

启用 Live Content，然后将你的应用与 `intlayer live` 一起启动：

```ts fileName="intlayer.config.ts"
const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
  // ... flags
};
```

```json5 fileName="package.json"
{
  "scripts": {
    "dev": "npx intlayer live 5173:5174 --with 'vite dev --port 5174 --strictPort'",
    "start": "npx intlayer live 3000:4143 --with 'vite preview --port 4143 --strictPort'",
  },
}
```

在 Studio 中切换一个 flag：页面无需刷新即可更新。

`intlayer live 3000:4143` 在端口 `3000` 上提供你的应用，并在 `/_intlayer` 下提供 live 路由。有关 Next.js 和其他服务器，请参见 [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/live-sync.md)。

</Step>
</Steps>

## 声明 flags

`flags` 的每个 key 都是一个 flag。key 可使用字母、数字、`.`、`_` 和 `-`，最多 100 个字符。

| 字段          | 类型                    | 说明                                                               |
| ------------- | ----------------------- | ------------------------------------------------------------------ |
| `type`        | `"boolean" \| "string"` | 必填。                                                             |
| `values`      | `string[]`              | `string` flag 必填：它可以取的值，至少一个，不能重复。             |
| `default`     | `boolean \| string`     | 在有人修改之前使用的值。默认为 `false`，或 `values` 中的第一个值。 |
| `description` | `string`                | 显示在 Studio 中。                                                 |

string flag 只接受其声明的值：不支持自由文本，因此你的代码处理的每个值都是事先已知的。

## 读取 flags

在组件之外（server components、loader、middleware、API 路由、Astro 页面、Node 脚本），使用 `getFlag` 读取当前值：

```ts
import { getFlag, getFlags, subscribeFlags } from "intlayer/flags";

const layout = getFlag("pricing-layout"); // "grid" | "list"

const unsubscribe = subscribeFlags((flags) => {
  console.log(flags["pricing-layout"]);
});
```

每个框架包都会重新导出 `getFlag`、`getFlags` 和 `subscribeFlags`。`subscribeFlags` 会在每次变更时回调你。

## 定向与实验

默认情况下，每位访客都会获得环境的值。`experiments` 为部分访客提供另一个值，并可选择跟随该 flag 的内容。flag 只声明它的值：其他一切都在它的实验中。

```ts fileName="intlayer.config.ts"
flags: {
  "new-checkout": { type: "boolean", default: false },
  "pricing-layout": { type: "string", values: ["grid", "list"], default: "grid" },
},
experiments: {
  "new-checkout": {
    flag: "new-checkout",
    rules: [
      // 所有说法语的访客
      { kind: "target", when: { locales: ["fr"] }, value: true },
      // 然后是 10 % 的移动端访客
      { kind: "rollout", percentage: 10, value: true, when: { devices: ["mobile"] } },
    ],
  },
  "pricing-layout": {
    flag: "pricing-layout",
    rules: [
      {
        kind: "experiment",
        allocation: 20, // 20 % 的访客参与
        arms: [{ value: "grid" }, { value: "list", weight: 1 }],
      },
    ],
  },
},
```

| 字段           | 描述                                                                  |
| -------------- | --------------------------------------------------------------------- |
| `flag`         | 必填。实验所提供的 flag 的键。                                        |
| `rules`        | 决定哪位访客获得哪个值的规则。                                        |
| `dictionaries` | 变体跟随该 flag 的字典。请参阅[选择内容的 flags](#选择内容的-flags)。 |
| `database`     | 变体跟随该 flag 的数据库表。                                          |
| `description`  | 实验的目的。                                                          |

Intlayer 按顺序读取规则，flag 的第一个实验的规则先于下一个实验的规则。由第一条适用的规则决定，没有任何规则适用的访客获得环境的值。

| 规则         | 适用于                                                                                                 |
| ------------ | ------------------------------------------------------------------------------------------------------ |
| `target`     | 所有匹配 `when` 的访客。                                                                               |
| `rollout`    | 匹配 `when` 的访客中的 `percentage` %。提高百分比会保留已包含的访客。                                  |
| `experiment` | 匹配 `when` 的访客中的 `allocation` %（默认全部），按 `weight` 分配到各个 `arms`。第一个分组是对照组。 |

`when` 将规则限定到特定受众。你设置的每个字段都必须匹配：

| 字段          | 匹配对象                                                 |
| ------------- | -------------------------------------------------------- |
| `locales`     | 访客的语言区域。`"fr"` 也匹配 `"fr-CA"`。                |
| `countries`   | 访客所在的国家（ISO 代码），前提是你的服务器提供该信息。 |
| `urlPatterns` | 页面的 pathname。`*` 匹配任意字符：`"/blog/*"`。         |
| `devices`     | `"mobile"`、`"tablet"` 或 `"desktop"`。                  |

访客每次访问都会获得相同的值。Intlayer 在 `INTLAYER_VISITOR` cookie 中存储一个匿名 id，并由此推导出值：没有请求，也无需为每个 flag 存储数据。渐进式发布和实验需要这个 id，因此没有访客的读取（build、脚本）只应用 `target` 规则。

要检查某个值，请通过 URL 强制指定。在本次访问的剩余时间内它会一直保持强制：

```
https://example.com/?intlayer_force=pricing-layout:list,new-checkout:true
```

`useFlag` 和 `getFlag` 返回向访客提供的值。`getFlagDecision` 还会告诉你是哪条规则或哪个实验选择了它：

```ts
import { getFlagDecision } from "@intlayer/core/flags";

getFlagDecision("pricing-layout");
// { value: "list", ruleIndex: 0, experiment: "pricing-layout", isControl: false }
```

从声明到结果的 A/B 测试分步指南，请参阅 [A/B 测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/ab_testing.md)。

> 在 Studio 中设置的规则先于 `intlayer.config.ts` 的规则生效。它们通过 `intlayer live` 到达你的应用，或在下一次带访问密钥的 `intlayer build` 中生效。

## 选择内容的 flags

实验可以让字典跟随它的 flag。你的组件照常读取字典：它们从不读取 flag。

```ts fileName="intlayer.config.ts"
flags: {
  "cta-copy": { type: "string", values: ["default", "urgent"], default: "default" },
},
experiments: {
  "cta-copy": {
    flag: "cta-copy",
    dictionaries: ["cta"],
    rules: [
      {
        kind: "experiment",
        arms: [{ value: "default" }, { value: "urgent" }],
      },
    ],
  },
},
```

```ts fileName="cta.urgent.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  variant: "urgent",
  content: {
    label: t({
      zh: "仅剩 3 个名额",
      en: "Only 3 spots left",
      fr: "Plus que 3 places",
    }),
  },
} satisfies Dictionary;
```

```tsx fileName="Cta.tsx"
const { label } = useIntlayer("cta"); // 访客所在分组的变体
```

- 字符串 flag 提供与其值同名的变体。`"default"` 提供默认条目，因此选择内容的 flag 必须在 `values` 中声明 `"default"`。
- 布尔 flag 为 `true` 时提供与 flag 同名的变体，为 `false` 时提供默认条目。
- 字典未声明的变体会回退到 provider 的变体，再回退到默认条目。
- 调用时传入的变体（`useIntlayer("cta", { variant: "urgent" })`）始终优先。
- 一个字典只能跟随一个 flag。
- 当某个字典缺少其 flag 某个值对应的 variant 时，`intlayer build` 会发出警告：获得该值的访客会看到默认条目。

### 服务端渲染

服务器还不认识访客：它渲染没有 id 的访客所获得的值，浏览器以相同的输出进行 hydration。访客的值在 hydration 之后立即生效。单页应用从首次渲染起就会显示它。

要在服务器上渲染访客的值，请告诉 Intlayer 发出请求的访客是谁：

```ts
import { setFlagContextResolver } from "@intlayer/core/flags";

setFlagContextResolver(() => ({
  visitorId: readCookie("INTLAYER_VISITOR"),
  country: readHeader("cf-ipcountry"),
}));
```

你的应用只有在使用这些功能时才会产生开销：没有 `experiments` 的项目不会打包任何相关代码。

## 值来自哪里

Intlayer 按以下顺序选择第一个有效的值：

1. 该环境在 Studio 中的值：`intlayer live` 使用访问密钥运行时保存在内存中，或由带访问密钥的 `intlayer build` 获取。
2. `.intlayer/flag/flags.json`，你可以手动编辑。
3. 声明中的 `default`。

`flags.json` 只保存你设置的值。Intlayer 从不向其中写入值，因此在 `intlayer.config.ts` 中修改的 `default` 会应用于该文件未设置的每个 flag。从文件中删除某个 key 即可恢复为默认值：

```json fileName=".intlayer/flag/flags.json"
{
  "pricing-layout": "list"
}
```

没有访问密钥时，`intlayer build` 只读取该文件和默认值。有访问密钥时，它还会获取 Studio 中设置的值和规则，并写入 build，绝不写入 `flags.json`。与声明不匹配的值（JSON 中的拼写错误、已删除的 string 值）会被忽略，并在终端中给出警告，然后使用默认值。文件本身保持你写的样子。

如果团队需要共享相同的本地值，请 commit `flags.json`；如果希望每位开发者保留自己的值，则忽略它。`npx intlayer build --clean` 会保留它。

## 在生产环境中

在 build 时，Intlayer 会把这些值写入 `.intlayer/main/flags.mjs`，这是一个会打包进你应用的普通 JavaScript 模块。`flags.json` 从不会被导入，已部署的应用也不需要 `.intlayer` 文件夹。

> 在应用 build 完成之前，请保持 `.intlayer` 完整：bundler 通过它来解析 flags。在 `intlayer build` 与应用 build 之间，不要删除它，也不要把它排除在 build 上下文（`.dockerignore`、CI 缓存）之外。

打包后的应用保留其 build 时的值。若要在不 rebuild 的情况下切换 flags，请用 `intlayer live` 运行它并启用 Live Content（[步骤 4](#设置)）：

- **浏览器**监听 `intlayer live` 并更新已打开的页面。
- **你的服务器**（服务端渲染、API 路由）在后台刷新这些值，最多每秒一次。
- **普通 Node 服务器**（没有 bundler）读取在 `.intlayer/main` 中生成的值：请把该文件夹随它一起部署。

在代理模式（`intlayer live 3000:4143`）下，你的应用和 Live Content 共用一个端口：不需要子域名或额外的路由。参见[部署 Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/live-sync.md#部署-live-content)。

## 在 Studio 中切换 flags

Studio 的 **Feature flags** 页面会列出所选环境的 flags。可在顶部栏切换环境。

- 开关用于切换 boolean flag，列表用于切换 string flag。
- 在生产环境中的变更会先要求确认。
- 当某个值与其默认值不同时，会出现**重置为默认值**。
- 从 `intlayer.config.ts` 中移除的 flag 会移到**不再声明**。你的应用会忽略它。在没有任何分支再使用它时将其删除。

项目管理员和成员可以切换 flags。审阅者只能查看。

## FAQ

<FAQ>

<Question title="我需要 Intlayer Studio 吗？">

不需要。没有访问密钥时，编辑 `.intlayer/flag/flags.json`，应用就会读取它。启用 Live Content 并运行 `npx intlayer live` 时，编辑该文件也会更新已打开的页面。

</Question>
<Question title="我可以定向到某个用户、某个语言或一定比例的访客吗？">

可以，使用 `experiments`：语言区域、国家、URL、设备、访客百分比或 A/B 测试。请参阅[定向与实验](#定向与实验)。你也可以从 Studio 启动 A/B 测试：参见 [A/B 测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/ab_testing.md)。

</Question>
<Question title="flag 的变更会应用到已经部署的应用吗？">

会，只要应用使用 `intlayer live` 运行并启用了 Live Content：已打开的页面和服务端渲染都会跟随变更。没有使用它启动的应用会保留 build 时的值，直到下一次 build。参见[在生产环境中](#在生产环境中)。

</Question>
<Question title="flags 会让我的 bundle 变大吗？">

几乎不会。这些值是写在生成模块中的一个小对象。只有当组件读取 flag 且启用了 Live Content 时，才会建立实时连接。

</Question>
<Question title="服务端渲染时会发生什么？">

组件渲染时不会出现 hydration 不匹配。在 Next.js 中，服务器渲染实时值并随 HTML 一起发送。在其他框架中，组件在服务器上以及 hydrate 期间渲染 build 时的值，然后显示实时值。组件之外的 `getFlag` 始终返回实时值。

</Question>

</FAQ>
