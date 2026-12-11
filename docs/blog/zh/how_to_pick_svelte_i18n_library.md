---
createdAt: 2026-09-16
updatedAt: 2026-12-10
priority: 8
title: "Svelte 和 SvelteKit i18n：2027 年最佳库"
description: "针对 Svelte 5 和 SvelteKit 对比 svelte-i18n、Paraglide、Tolgee、wuchale 和 Intlayer：bundle 体积、泄漏、key 类型和 SSR，附基准测试数据。"
keywords:
  - 最佳 svelte i18n 库
  - svelte i18n
  - sveltekit i18n
  - svelte 国际化
  - svelte 本地化
  - svelte-i18n
  - Paraglide
  - Tolgee
  - typesafe-i18n
  - wuchale
  - Intlayer
  - svelte i18n 库对比
slugs:
  - blog
  - how-to-pick-svelte-i18n-library
author: aymericzip
---

# 适用于 SvelteKit 和 Vite 的最佳 Svelte i18n 库：2027 年如何选择

Svelte 本身没有提供任何 i18n 功能。没有 `$t`，没有 locale 原语，也没有消息格式。每个选项都是第三方方案，而 Svelte 生态又是编译时 i18n 走得最远的地方，因此各候选方案之间的差异比 React 或 Vue 中更大。

本指南涵盖 Vite + Svelte 和 SvelteKit。数据来自 2026 年 12 月 5 日运行的 [Svelte 基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/svelte.md)：用每个库构建同一个包含 10 个页面、10 种语言的 Vite + Svelte 应用。

- [Svelte 基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/svelte.md)

## 简短回答

以下默认选择适用于大多数项目。

- **你在用 `svelte-i18n` 跑 Vite SPA，而且运行良好**：继续用。它是文档最完善的选项，支持 ICU。不过每个 locale 的 catalog 会被整体发送：在基准测试中，页面上 90% 的翻译文本属于其他页面。
- **你在用 SvelteKit**：选择按请求保存 locale 的库，而不是把 locale 放在模块级 store 中。Paraglide 和 Intlayer 都能处理。使用 `svelte-i18n` 则需要你自己接入（见下文 SvelteKit 一节）。
- **你的翻译由 TMS 或翻译公司以 ICU 格式交付**：`svelte-i18n`，如果需要上下文内编辑则选 Tolgee。两者都原生支持 ICU。
- **你想要最小的运行时，并能接受仓库中有生成文件**：Paraglide。它的库只有 1.8 KB，但一条消息的所有 locale 都会随页面一起发送。
- **你想要类型化 key、每个页面最少的 JavaScript，并且仓库中没有生成文件**：Intlayer。在 dynamic 模式下，它相比无 i18n 的应用每个页面只增加 11.2 KB，是所有方案中最低的。

## 目录

<TOC/>

## 对比各库之前需要回答的六个问题

1. **Vite SPA 还是 SvelteKit？** 在 SPA 中，模块级 store 没有问题。在 SvelteKit 上，它会在服务端的多个请求之间共享，这会改变候选名单（见 SvelteKit 一节）。
2. **谁来编写翻译？** 开发者、TMS、交付 ICU 字符串的翻译公司，还是 AI pipeline。`svelte-i18n` 和 Tolgee 使用 ICU。Paraglide 和 `typesafe-i18n` 使用各自的语法。请与供应商的格式保持一致。
3. **有多少 locale 和页面？** 2 个 locale、5 个页面可以把所有内容都发出去。10 个 locale、40 个路由就不行了，运行时 catalog 与编译后消息之间的差异会成为主要成本。
4. **key 需要类型吗？** 在 `svelte-i18n` 中，`$_("cart.totl")` 是一个运行时错误。编译时库在设计上就会把它变成类型错误。
5. **Svelte 4 stores 还是 Svelte 5 runes？** Runes 改变的是 locale 状态的语法，而不是共享问题。但 `.ts` 文件中的 `$state` 会被编译成普通变量，所以如果你在用 Svelte 5，库的运行时必须能感知 runes。
6. **能接受仓库中有生成文件吗？** Paraglide 和 `typesafe-i18n` 都会在源码树中生成 JavaScript 或 TypeScript。有些团队无所谓，另一些团队则会在每个并行分支上遇到 merge 冲突。

把答案写下来。下文的所有内容都会回到这些问题。

## 一图看懂全局

Svelte i18n 比 React 或 Vue 起步更晚，直接跳到了编译时的阶段。

![JavaScript i18n 库发展史](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="运行时字典（2019 至 2020 年）：svelte-i18n、sveltekit-i18n">

JSON catalog，在浏览器中通过 `intl-messageformat` 解析 ICU，locale 存放在模块级 stores（`$locale`、`$_`）中。采用最广，文档齐全，SSR 需要自己接入。

</Accordion>
<Accordion header="生成类型（2020 至 2022 年）：typesafe-i18n">

生成器监听 catalog，并输出类型化的访问器（`$LL.cart.total()`）。模型合理，但仓库中会有生成文件，而且该仓库近期没什么动静。

</Accordion>
<Accordion header="编译器与就近内容（2022 至 2026 年）：Paraglide、wuchale、Intlayer">

Paraglide 把每条消息编译成一个导出函数，让打包工具 tree-shake 掉路由从未调用的部分。`wuchale` 在构建时从标记中提取字符串。Intlayer 按组件声明内容，并生成类型和按组件划分的字典。

</Accordion>
</AccordionGroup>

[JavaScript i18n 的发展史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/history_of_i18n.md) 详细介绍了每个阶段。

- [JavaScript i18n 的发展史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/history_of_i18n.md)

## 最关键的决定：内容放在哪里、何时加载

两个结构性选择解释了不同方案之间大部分的 bundle 差异：

- **集中式还是按作用域划分的内容。** 整个应用一个 `locales/en.json`，还是每个组件一份声明。
- **静态导入还是动态导入。** 启动时加载全部内容，还是按需获取当前 locale（最好还有当前路由）。

下图估算了一个理论应用的负载：1 到 10 个页面，翻译成 1 到 10 种语言，每个页面约 30 KB 文本。

![按架构划分的理论内容泄漏](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

`svelte-i18n` 默认位于左上角：`register("fr", () => import("./fr.json"))` 可以按 locale 动态加载，但一个 locale 的 catalog 是一个整体对象，加载它就会加载所有页面的文案。Paraglide 走的是相反的路线：每条消息都是独立的导出，所以 tree-shaking 消除了页面维度，但没有按 locale 加载。Intlayer 通过按组件声明处理页面维度，通过动态导入处理 locale 维度。

如果你对第 3 个问题的回答是"很多页面"，那么这一节的权重应该高于任何 API 偏好。[按组件 vs 集中式 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/per-component_vs_centralized_i18n.md) 一文从维护角度讨论了同一个取舍。

- [按组件 vs 集中式 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/per-component_vs_centralized_i18n.md)

## 候选方案

![Svelte i18n 库生态](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| 库                | 内容模型                      | key 类型           | 消息格式                         | 库体积（gzip） |
| :---------------- | :---------------------------- | :----------------- | :------------------------------- | :------------- |
| `svelte-i18n`     | 每个 locale 一个 JSON catalog | 无（手写联合类型） | ICU                              | 16.6 KB        |
| `@tolgee/svelte`  | 集中式，上下文内编辑          | 无                 | ICU                              | 13.0 KB        |
| `svelte-intlayer` | 组件旁的 `.content.ts`        | 自动生成，默认开启 | Intlayer（+ 通过适配器支持 ICU） | 3.8 KB         |
| Paraglide         | 生成的消息函数                | 自动生成           | 自有格式                         | 1.8 KB         |
| `wuchale`         | 构建时从标记中提取            | 不需要（没有 key） | 自有格式                         | 未测量         |
| `typesafe-i18n`   | 生成的 TS 模块                | 自动生成           | 自有格式                         | 未参与基准测试 |

库体积是指打包和压缩后，store 加上一个空组件中的访问器的大小。单看这个数字意义不大：Paraglide 的运行时之所以小，是因为代码被生成到了你的仓库里。用户实际下载的是库加上页面内容，下一张表测量的就是这个。

### 页面实际发送了什么

同一个应用，按页面测量。无 i18n 的应用有 31.5 KB 的 JavaScript（gzip）。"额外 JS" 是每个库在四种加载策略中取得的最佳结果。泄漏两列使用不带命名空间的动态加载，或该库唯一支持的模式。

| 库               | 每页额外 JS（最佳策略） | 其他页面内容 | 其他语言内容             |
| :--------------- | :---------------------- | :----------- | :----------------------- |
| Intlayer         | +11.2 KB                | 58.7%        | 19.3%                    |
| `@tolgee/svelte` | +17.5 KB                | 90.0%        | 0%                       |
| `svelte-i18n`    | +24.4 KB                | 90.0%        | 23.1%                    |
| Paraglide        | +29.4 KB                | 63.1%        | 50.0%（无 dynamic 模式） |
| `wuchale`        | +46.8 KB                | 89.8%        | 未测量                   |

版本：`svelte-i18n` 4.0.1、`@tolgee/svelte` 7.4.0、Paraglide 3.5.0、`wuchale` 0.26.7、`svelte-intlayer` 9.10.0。Tolgee、`svelte-i18n` 和 `wuchale` 在部分模式下只有部分结果。[原始结果](https://github.com/intlayer-org/benchmark-i18n/tree/main) 包含每个页面和每种语言的数据。

- [原始结果](https://github.com/intlayer-org/benchmark-i18n/tree/main)

看其他页面这一列时要参照一个下限：无 i18n 的应用本身就是 61.6%，因为这个 Vite SPA 把所有页面的标记打包在了一起。Intlayer 和 Paraglide 停留在这个下限附近，几乎没有引入其他页面的内容。基于 catalog 的库则达到 90%。在 locale 维度上，只有 Tolgee 是 0%，而 Paraglide 会发送每条消息的所有 locale。

这些表格没有体现工作流成本。Paraglide 会把代码生成到你的仓库中，这意味着每次 commit 前都要重新生成，还会在生成文件上产生 merge 冲突。Intlayer 需要一个打包工具插件（`vite-intlayer`），因此无法在无构建的环境中运行。

## SvelteKit i18n：每个请求一个 locale

在 Vite SPA 中，模块级 store 是正确的做法：一个标签页、一个用户、一个 locale。在 SvelteKit 上，同一个模块会在服务端为每个访问者运行，所以一个请求中设置的 locale 会被下一个请求读到，请求 B 就会以请求 A 的语言渲染。这个 bug 只会在并发流量下出现，所以往往会一路进入生产环境。

各候选方案的应对方式：

- **`svelte-i18n`**：store 是模块级的。你需要在 `hooks.server.ts` 中读取 locale，通过 `locals` 和 `load` 传递，然后自己调用 `setContext`。
- **Paraglide**：提供一个处理路由的 SvelteKit 集成，并在每次调用消息时读取 locale，而不是从共享 store 中读取。
- **Intlayer**：一个可选的 `[[locale=locale]]` 路由段，在 `hooks.server.ts` 中通过请求头和 cookie 检测 locale，并在根 layout 中调用 `setupIntlayer(data.locale)`，把 locale 放进 context。[SvelteKit 指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_svelte_kit.md) 逐个文件讲解了这些配置。

- [SvelteKit 指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_svelte_kit.md)

在选库之前，先确定两个路由问题：默认 locale 是否带前缀（`/en/about` 还是 `/about`），以及首次请求从哪里读取 locale（URL、cookie 还是 `Accept-Language`）。对 SEO 来说，这两点比库本身更重要。

## Commit 活跃度

commit 数反映了每个项目投入的工作量。monorepo 会把它发布的所有包都计算在内，所以请把这个数字看作活跃度的信号，而不是质量的信号。

<GithubCommits repositories="kaisermann/svelte-i18n,tolgee/tolgee-js,codingcommons/typesafe-i18n,opral/paraglide-js,wuchalejs/wuchale,aymericzip/intlayer" />

## npm 下载量

<NpmDownloads packages="svelte-i18n,@tolgee/svelte,typesafe-i18n,@inlang/paraglide-js,wuchale,svelte-intlayer" period="last-6-months" />

下载量衡量的是惯性。一个多年前发布的库，仍会被当年选择它的每个项目以及每次 CI 运行安装。AI 助手也倾向于推荐训练时见得最多的库，这又进一步增加了下载量。

## 根据你的答案匹配库

<AccordionGroup>
<Accordion header="Vite SPA，小团队，locale 不多">

`svelte-i18n`。它是文档最完善的选项，`$_` 在标记中读起来很自然，`register` 加上 `waitLocale()` 就能实现按 locale 懒加载。首次绘制要等 `isLoading` 结束，否则会闪现原始 key。如果应用以后可能会加上服务端，请从第一天起就把 locale 放进 Svelte context，而不是依赖模块 store；现在这样做没有成本，还能避免以后出现只在生产环境中才会发生的 bug。

</Accordion>
<Accordion header="翻译来自 TMS 或交付 ICU 的翻译公司">

`svelte-i18n` 通过 `intl-messageformat` 原生支持 ICU，因此可以直接对接大多数供应商。Tolgee 也支持 ICU。Paraglide 和 `typesafe-i18n` 使用各自的语法，需要转换。Intlayer 通过其 `svelte-i18n` 适配器读取 ICU，你的 catalog 保持原样。它自己的 `.content.ts` 格式使用自有的复数语法，所以 ICU 流程应该经过适配器。

</Accordion>
<Accordion header="类型安全不容妥协">

除了裸用 `svelte-i18n` 以外都可以，因为它唯一的类型就是一个手写的联合类型，很快就会与 JSON 脱节。`typesafe-i18n`、Paraglide 和 Intlayer 都会从内容生成类型。在把代码库押在 `typesafe-i18n` 上之前，请先检查它的仓库活跃度。[检测缺失的翻译](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/detecting_missing_translations.md) 一文对比了各个库在构建时能发现哪些问题。

- [检测缺失的翻译](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/detecting_missing_translations.md)

</Accordion>
<Accordion header="不希望仓库中有生成文件">

这就排除了 Paraglide 和 `typesafe-i18n`。`svelte-i18n` 和 Intlayer 把输出放在 `node_modules` 或构建目录中；使用 Intlayer 时，`.content.ts` 文件是手写的源码，编译后的字典和类型位于 `.intlayer/` 中，并被忽略。

</Accordion>
<Accordion header="翻译将由 AI 生成">

那么集中式 JSON 就没有使用者来证明它的必要性了。就近存放内容，再配合一个补全缺失 locale 的 CLI，是更短的路径。Intlayer 的 `fill` 命令使用你自己的 API key（OpenAI、Anthropic、Mistral、Gemini）或本地模型运行，并且只翻译有变化的内容。Tolgee 出售托管的 AI 翻译，而 Paraglide 的 README 现在会引导你使用 General Translation 来完成同样的工作。

</Accordion>
</AccordionGroup>

## 各库的不足

- **`svelte-i18n`**：所有方案中运行时最重，没有 key 类型，不能按页面拆分，而且模块级 store 在 SvelteKit 上会在请求之间泄漏，除非你自己接入 context。
- **Tolgee**：没有 key 类型，不能按页面拆分（90% 的其他页面内容），卖点是上下文内编辑。
- **`typesafe-i18n`**：需要一个 watcher 进程，仓库中有生成文件，而且仓库近期没什么动静。
- **Paraglide**：生成文件要提交到仓库，并且每次 push 前都要重新生成；并行分支上会有 merge 冲突；一条消息的所有 locale 会随之一起发送；locale 在每次调用时解析，而不是从 store 中读取。自 2026 年 11 月起，该项目归属于 General Translation。
- **`wuchale`**：提取的思路很有意思，但仍处于早期阶段。在 Svelte 基准测试中只有部分结果，在 React 基准测试中有响应式问题，文档也很单薄。
- **Intlayer**：必须使用构建插件，生态较小，只能通过适配器支持 ICU，并且内容在设计上就分散在整个代码库中，所以要为译者导出一份 JSON 需要借助工具。在 dynamic 模式下，基准测试仍发现页面上有 19.3% 的内容来自其他语言。

## 各方案的代码示例

同一个组件，一个包含标题和复数的购物车摘要，用每个候选方案分别实现。请比较内容放在哪里、locale 如何存储，以及类型检查器知道什么。

<Tabs defaultTab="svelte-i18n">
  <Tab label="svelte-i18n" value="svelte-i18n">

  <Tabs group="locale">
  <Tab value="en" label="英语">

```json fileName="src/locales/en.json"
{
  "cart": {
    "title": "Your cart",
    "items": "{count, plural, one {# item} other {# items}}"
  }
}
```

  </Tab>
  <Tab value="fr" label="法语">

```json fileName="src/locales/fr.json"
{
  "cart": {
    "title": "Votre panier",
    "items": "{count, plural, one {# article} other {# articles}}"
  }
}
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { _ } from "svelte-i18n";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{$_("cart.title")}</h2>
  <p>{$_("cart.items", { values: { count } })}</p>
</section>
```

通过 `intl-messageformat` 支持 ICU，locale 存放在模块级 store 中。`$_` 接受任意字符串；唯一的类型就是你手写的联合类型。

  </Tab>
  <Tab label="Paraglide" value="paraglide">

  <Tabs group="locale">
  <Tab value="en" label="英语">

```json fileName="messages/en.json"
{
  "cart_title": "Your cart",
  "cart_items": "{count} items"
}
```

  </Tab>
  <Tab value="fr" label="法语">

```json fileName="messages/fr.json"
{
  "cart_title": "Votre panier",
  "cart_items": "{count} articles"
}
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { m } from "$lib/paraglide/messages.js";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{m.cart_title()}</h2>
  <p>{m.cart_items({ count })}</p>
</section>
```

每条消息都是一个生成的、带类型的函数，从未被调用的会被 tree-shake 掉。`paraglide/` 文件夹会生成到你的仓库中，locale 在每次调用时读取，而不是从 store 中读取。

  </Tab>
  <Tab label="typesafe-i18n" value="typesafe-i18n">

  <Tabs group="locale">
  <Tab value="en" label="英语">

```ts fileName="src/i18n/en/index.ts"
import type { BaseTranslation } from "../i18n-types";

const en = {
  cart: {
    title: "Your cart",
    items: "{count} item{{s}}",
  },
} satisfies BaseTranslation;

export default en;
```

  </Tab>
  <Tab value="fr" label="法语">

```ts fileName="src/i18n/fr/index.ts"
import type { Translation } from "../i18n-types";

const fr = {
  cart: {
    title: "Votre panier",
    items: "{count} article{{s}}",
  },
} satisfies Translation;

export default fr;
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import LL from "$i18n/i18n-svelte";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{$LL.cart.title()}</h2>
  <p>{$LL.cart.items({ count })}</p>
</section>
```

由 watcher 进程生成的类型化访问器。模型合理；生成文件位于仓库中，而且该项目近期很安静。

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/lib/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({ zh: "你的购物车", en: "Your cart", fr: "Votre panier" }),
    items: t({
      zh: plural({ other: "{{count}} 件商品" }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  let { count }: { count: number } = $props();
  const content = useIntlayer("cart-summary");
</script>

<section>
  <h2>{$content.title}</h2>
  <p>{$content.items(count)}</p>
</section>
```

所有 locale 都在组件旁的一个文件中。`useIntlayer` 返回一个 readable store，所以 `$content` 就是你熟悉的自动订阅；locale 保存在 context 中（SSR 安全），而不是模块单例中。

  </Tab>
</Tabs>

已经在用 `svelte-i18n`？[`@intlayer/svelte-i18n` 兼容适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/svelte-i18n.md) 在打包工具层面为该包设置别名，让 `$_`、`$date`、`$number` 和你的扁平 key 继续工作，同时由 Intlayer 提供内容。

- [`@intlayer/svelte-i18n` 兼容适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/svelte-i18n.md)

## 做决定之前

**检查仓库活跃度。**

看 commit、issue 响应时间，以及最近一个 minor 版本是否在今年发布。一个设计优秀却没人维护的库，迟早意味着一次迁移。

**不要按 npm 下载量选型。**

安装量最多的库是最早发布的那个，而不是最适合 2027 年 Svelte 代码库的那个。下载量衡量的是历史，而不是契合度。

![JavaScript i18n 库梯队排行](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**问问谁在资助维护者，以及他们卖什么。**

Svelte 候选方案中有两个背后是出售翻译服务的公司：

- Paraglide：于 2026 年 11 月 16 日加入 General Translation，其 README 现在推荐使用 GT 来翻译消息文件。
- Tolgee：这个库是 Tolgee 自家平台的入口。

维护者需要资金，赞助也是大多数开源项目赖以生存的方式。但它仍会影响路线图：一家按托管字数或处理字数收费的公司，没什么理由让翻译在你的工具链中免费完成。Intlayer 不按字数收费。`intlayer fill` 用你自己的 key 调用模型，[自托管 CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md) 也没有席位、字数或项目数量的限制。

- [自托管 CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md)

**是否对 AI agent 友好？**

agent 在处理 i18n 时仍然吃力：它们会遗漏 locale、臆造 key、混用消息语法。这个库是否提供 [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/agent_skills.md) 或 [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md)，让 agent 能够列出、补全和测试内容？内容加载是否默认就经过优化，还是需要有人每个季度都去审查命名空间和懒加载 import？

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/agent_skills.md)
- [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md)

**检测未使用的内容。**

catalog 只会越来越大。Intlayer 的构建会清除未使用的字段并记录下来（`build.purge`）。Paraglide 靠架构做到这一点，因为未被调用的消息函数会被 tree-shake 掉。其他方案都需要你自己清理。

**开发者体验。**

从零到第一个翻译字符串所需的时间、编辑器支持（支持悬停提示和跳转到定义的 [VS Code 插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)）、能把组件中写死的字符串提取出来的 [编译器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md)，以及让非开发人员无需 pull request 就能编辑内容的方式（[可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)）。

- [VS Code 插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)
- [编译器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md)
- [可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)

## 常见问题

<FAQ>

<Question title="2027 年 svelte-i18n 仍然是合适的默认选择吗？">

对于 catalog 较小的 Vite SPA，是的。它是文档最完善的选项，而 ICU 兼容性对很多团队都很重要。在 SvelteKit 上，或者页面超过几十个之后，它的代价（没有类型、没有作用域划分、共享 store）就会开始累积。

</Question>

<Question title="哪个 Svelte i18n 库对 SvelteKit SSR 是安全的？">

按请求保存 locale 的库：Paraglide 在每次调用时解析 locale，Intlayer 把它保存在 Svelte context 中。`svelte-i18n` 也可以，只要你自己通过 `locals`、`load` 和 `setContext` 传递 locale。

</Question>

<Question title="Paraglide 的 tree-shaking 真的有效吗？">

对页面来说有效：在基准测试中，Paraglide 几乎没有引入其他页面的内容。但它不按 locale 拆分，所以一条消息的所有 locale 都会随页面一起发送。请在你自己的技术栈中验证这两点。

</Question>

<Question title="库的选择会影响 SEO 吗？">

间接会。爬虫关心的是路由、`hreflang`、`<html lang>`，以及文本是否在服务端渲染的 HTML 中。请参阅 [hreflang 指南](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/hreflang_guide_multilingual_seo.md)。

- [hreflang 指南](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## 延伸阅读

- [Svelte i18n 基准测试：bundle 体积、泄漏与 locale 切换耗时](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/svelte.md)
- [可直接替换的 `svelte-i18n` 兼容适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/svelte-i18n.md)
- [JavaScript i18n 的发展史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/history_of_i18n.md)
- [编译器 vs 声明式 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/compiler_vs_declarative_i18n.md)
- [按组件 vs 集中式 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/per-component_vs_centralized_i18n.md)
- [构建时 bundle 优化的原理](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md)
- [在 Vite + Svelte 应用中配置 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+svelte.md)
- [SvelteKit 应用](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_svelte_kit.md)

同系列指南：

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/how_to_pick_react_i18n_library.md)
- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/how_to_pick_vue_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/how_to_pick_solid_i18n_library.md)
