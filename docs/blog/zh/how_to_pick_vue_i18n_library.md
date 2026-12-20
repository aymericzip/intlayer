---
createdAt: 2026-09-16
updatedAt: 2026-12-20
priority: 8
title: "2027 年最佳 Vue i18n 和 Nuxt i18n 库"
description: "针对 Vue 3 和 Nuxt 对比 vue-i18n、@nuxtjs/i18n、fluent-vue、Tolgee、Paraglide 和 Intlayer：bundle 体积、key 类型和 SSR，附基准测试数据。"
keywords:
  - 最佳 vue i18n 库
  - vue i18n
  - nuxt i18n
  - vue 3 i18n
  - vue 国际化
  - vue-i18n
  - "@nuxtjs/i18n"
  - fluent-vue
  - Tolgee
  - Paraglide
  - Intlayer
  - vue i18n 库对比
slugs:
  - blog
  - how-to-pick-vue-i18n-library
author: aymericzip
---

# 最佳 Vue i18n 和 Nuxt i18n 库：2027 年如何选择

"Vue i18n" 既是一个通用术语，也是几乎所有人都会安装的那个库的名字。`vue-i18n` 是一个不错的默认选择，但并不是唯一的选项，而那些本应决定选型的问题（是否需要 SSR、有多少页面、谁来写翻译），在 `npm install` 之前很少有人会问。

本指南涵盖 Vite + Vue 3 和 Nuxt。数据来自 2026 年 12 月 5 日运行的 [Vue 基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/vue.md)：用每个库构建同一个包含 10 个页面的 Vite + Vue 应用。

- [Vue 基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/vue.md)

## 简短回答

以下默认选择适用于大多数 Vue 和 Nuxt 项目。

- **只有少量 locale 的 Vite + Vue 3 应用**：使用 Composition API 模式的 `vue-i18n`，配合 `@intlify/unplugin-vue-i18n` 实现 runtime-only 构建。它的生态最大，在这种规模下用 `import()` 按 locale 懒加载就足够了。
- **需要本地化路由、`hreflang` 和 SEO 标签的 Nuxt 应用**：`@nuxtjs/i18n`。它封装了 `vue-i18n`，无需写代码就能处理路由、语言检测和 head 标签。
- **你的翻译由 TMS 或翻译公司以 ICU 格式交付**：Tolgee 原生支持 ICU。`vue-i18n` 使用自有的复数语法，需要自定义 message compiler 才能支持 ICU。
- **你想要类型化 key，又不想维护 schema**：Paraglide 或 Intlayer。两者都会从内容生成类型。
- **你的内容不只是 UI 标签（markdown、句中链接），或者由 AI 翻译**：Intlayer。它的内容节点支持 markdown 和 HTML，`intlayer fill` 会用你自己的 API key 翻译缺失的 locale。

## 目录

<TOC/>

## 对比各库之前需要回答的六个问题

1. **Vite + Vue 3 SPA 还是 Nuxt？** 在 SPA 中，catalog 的成本是 JS bundle 的问题。在 Nuxt 中，它还是 HTML payload 的问题，因为消息会被序列化到 SSR state 中并进行 hydration。大多数 "vue-i18n 很慢" 的反馈都是因为这个原因，来自 Nuxt 应用。
2. **谁来编写翻译？** 开发者、TMS、交付 ICU 字符串的翻译公司，还是 AI pipeline。`vue-i18n` 使用自有的管道符分隔复数语法，而不是 ICU。如果字符串来自外部，这一点很重要。
3. **有多少 locale 和页面？** 2 个 locale、5 个页面可以把所有内容都发出去。10 个 locale、40 个路由就不行了，加载策略会成为主要成本。
4. **key 需要类型吗？** 在 `vue-i18n` 中，除非传入 message schema 泛型，否则 `t("cart.totl")` 也能通过编译，而这个 schema 又会和懒加载的 catalog 冲突。
5. **内容包含什么？** 只有 UI 标签，还是有 markdown、句中链接和按 locale 区分的区块。富内容正是返回字符串的 `t()` 开始变得别扭的地方。
6. **CSP 是不是一个约束？** 默认的 `vue-i18n` 构建会在浏览器中用 `new Function` 编译消息。runtime-only 构建需要 `@intlify/unplugin-vue-i18n` 在构建时预编译。

把答案写下来。下文的所有内容都会回到这些问题。

## 一图看懂全局

Vue 生态的 i18n 库比 React 少，而且它们来自不同的架构阶段。

![JavaScript i18n 库发展史](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="运行时字典（2015 至 2019 年）：vue-i18n、@nuxt/i18n">

`vue-i18n` 于 2015 年出现，从那以后一直是默认选择。`@nuxt/i18n` 在它之上封装了 locale 路由、SEO 标签和按 locale 懒加载。消息会被编译成 render 函数：如果添加了 unplugin，就在构建时编译，否则在浏览器中编译。

</Accordion>
<Accordion header="替代格式（2020 年）：fluent-vue">

Mozilla Fluent 的 `.ftl` 文件带来了更友好的消息语法，支持感知语法的变体。没有 key 类型，而且 Vite 插件会把所有 locale 加载到每个页面中。

</Accordion>
<Accordion header="编译器与就近内容（2024 至 2026 年）：Paraglide、Intlayer">

Paraglide 为每条消息生成一个函数，由打包工具 tree-shake 掉其余部分。Intlayer 在 `.content.ts` 文件中按组件声明内容，并据此生成类型。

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

`vue-i18n` 支持动态这一维度：在 `import()` 之后调用 `setLocaleMessage`，就不必再发送九个没人看的 locale。它没有提供的是页面维度。一个 locale 的 catalog 是一个整体对象，加载它就会加载所有页面的文案。在 SPA 中没人会注意到。在 Nuxt 中，使用 `@nuxtjs/i18n` 且页面超过十个时，每个路由都会携带其他所有路由的字符串，而且是两份：一份在 JS chunk 中，一份在 SSR payload 中。

[Vue 基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/vue.md) 把这一点衡量为 "其他路由泄漏" 和 "其他 locale 泄漏"。如果你对第 3 个问题的回答是"很多页面"，那么这一节比任何 API 偏好都更重要。[按组件 vs 集中式 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/per-component_vs_centralized_i18n.md) 一文从维护角度讨论了同一个取舍。

- [Vue 基准测试](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/vue.md)
- [按组件 vs 集中式 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/per-component_vs_centralized_i18n.md)

## 候选方案

![Vue i18n 库生态](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| 库             | 内容模型                                             | key 类型            | 消息格式                                       | 库体积（gzip）        |
| :------------- | :--------------------------------------------------- | :------------------ | :--------------------------------------------- | :-------------------- |
| Paraglide      | 生成的消息函数                                       | 自动生成            | 自有格式                                       | 59.2 KB               |
| `fluent-vue`   | `.ftl` 文件（Mozilla Fluent）                        | 无                  | Fluent                                         | 29.5 KB               |
| `vue-i18n`     | 每个 locale 一个集中式 catalog，可选 SFC `<i18n>` 块 | 可选（schema 泛型） | 自有格式（管道符复数）                         | 27.3 KB               |
| `@nuxtjs/i18n` | 与 `vue-i18n` 相同，另加路由和 SEO 标签              | 与 `vue-i18n` 相同  | 与 `vue-i18n` 相同                             | `vue-i18n` 加上该模块 |
| `@tolgee/vue`  | 集中式，上下文内编辑                                 | 无                  | ICU                                            | 13.7 KB               |
| `vue-intlayer` | 每个组件一个 `.content.ts`                           | 自动生成，默认开启  | Intlayer（+ 通过 `format` 支持 ICU、vue-i18n） | 5.3 KB                |

库体积是指打包和压缩后，插件加上一个空组件中的 composable 的大小。Paraglide 的数字需要谨慎看待：它的代码被生成到了你的仓库中，所以库与内容之间的界线和其他库不一样。

版本：`vue-i18n` 11.4.25、`fluent-vue` 3.8.3、`@tolgee/vue` 7.4.0、Paraglide 3.5.0、`vue-intlayer` 9.10.0。`@nuxtjs/i18n` 未参与基准测试。

### 页面实际发送了什么

单看库体积意义不大。用户实际下载的是库加上页面内容。在同一次运行中，无 i18n 的应用每个页面加载 43.4 KB 的 JavaScript（gzip）。

- **`vue-i18n`**：按路由划分命名空间并使用动态加载时，每个页面 65.3 KB，其他页面和其他 locale 的内容均为 0%。不使用命名空间时，页面 bundle 中 90% 的翻译内容属于其他页面。
- **`@tolgee/vue`**：使用动态加载时为 60.8 KB。其他 locale 降到 0%，其他页面仍为 90%。
- **`fluent-vue`**：默认配置下为 174.0 KB，每个 bundle 都包含所有 locale 和所有页面，是本次运行中最重的页面。
- **Intlayer**：从 9 月以来测试的四个版本中，它的 dynamic 构建测量结果都与 static 构建相同，为 141.4 KB，所有页面和 locale 都被打包在一起。基准测试尚未在 Vue 上确认按路由拆分的效果，所以请在你自己的应用中测量。
- **Paraglide**：运行不完整，没有页面级数据。

有几个 Vue 应用只完成了部分运行，[原始结果](https://github.com/intlayer-org/benchmark-i18n/tree/main) 按指标标注了这些情况。

- [原始结果](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## Commit 活跃度

commit 数反映了每个项目投入的工作量。monorepo 会把它发布的所有包都计算在内，所以请把这个数字看作活跃度的信号，而不是质量的信号。

<GithubCommits repositories="intlify/vue-i18n,nuxt-modules/i18n,fluent-vue/fluent-vue,opral/paraglide-js,aymericzip/intlayer" />

## npm 下载量

<NpmDownloads packages="vue-i18n,@nuxtjs/i18n,fluent-vue,@inlang/paraglide-js,vue-intlayer" period="last-6-months" />

下载量奖励的是最老的方案，而不是最好的方案。一个多年前发布的库，仍会被当年选择它的每个项目、每次 CI 运行以及每个依赖它的包安装。这个数字衡量的更多是惯性，而不是新的选择。AI 助手也在推高它：它们默认推荐 `vue-i18n`，因为它们训练时看到的代码里到处都是它。

## 根据你的答案匹配库

<AccordionGroup>
<Accordion header="Vite SPA，小团队，locale 不多">

使用 Composition 模式（`legacy: false`）的 `vue-i18n`，配合 `@intlify/unplugin-vue-i18n` 实现 runtime-only 构建，并用 `import()` 懒加载 locale。SFC `<i18n>` 块能把消息和组件放在一起，但围绕它们的提取和 TMS 工具不如 JSON catalog 丰富，所以请尽早决定团队使用哪一种。

</Accordion>
<Accordion header="翻译来自 TMS 或交付 ICU 的翻译公司">

`vue-i18n` 的复数语法（`"no item | one item | {count} items"`）不是 ICU，也不可移植。TMS 导出不会生成这种格式，还需要专门告知译者。`vue-i18n` 可以通过自定义 message compiler 读取 ICU，Tolgee 原生支持 ICU，Intlayer 则通过 `format` 选项读取 ICU 或 `vue-i18n` 字符串。请在第一个 catalog 出现之前就商定格式。

</Accordion>
<Accordion header="大型应用，路由众多，有 bundle 或 SSR payload 预算">

从第一天起就规划按作用域划分的内容和动态加载。`vue-i18n` 在基准测试中达到了 0% 泄漏，但前提是你手动按路由配置命名空间，而且没有任何机制强制执行：一个导入全局命名空间的共享组件，就会悄悄让拆分失效。Intlayer 按组件声明内容，让路由只导入它用到的字典，不过 Vue 基准测试尚未证实这一点。Paraglide 依赖对生成函数的 tree-shaking，没有按 locale 加载。

</Accordion>
<Accordion header="类型安全不容妥协">

`vue-i18n` 可以通过向 `createI18n` 传入 schema 泛型来获得类型。这能用，但一旦 catalog 改为懒加载就会失效，因为 schema 描述的消息可能还没有加载。如果你不想维护这些，请选择从内容生成类型的库：Paraglide 或 Intlayer。[检测缺失的翻译](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/detecting_missing_translations.md) 一文对比了各个库在构建时能发现哪些问题。

- [检测缺失的翻译](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/detecting_missing_translations.md)

</Accordion>
<Accordion header="内容不只是 UI 标签">

markdown 页面、中间夹着 `<RouterLink>` 的句子、按 locale 区分的组件。`vue-i18n` 提供 `<i18n-t>` 来做组件插值，能用但很啰嗦。Intlayer 的内容节点可以直接接受 markdown、HTML 和嵌套对象，更适合内容较多的应用。

</Accordion>
<Accordion header="翻译将由 AI 生成">

那么集中式 JSON 就没有使用者来证明它的必要性了。就近存放内容，再配合一个补全缺失 locale 的 CLI，是更短的路径。Intlayer 的 `fill` 命令使用你自己的 API key（OpenAI、Anthropic、Mistral、Gemini）运行，并且只重新翻译有变化的内容。

</Accordion>
</AccordionGroup>

## Nuxt i18n：@nuxtjs/i18n 增加了什么

`@nuxtjs/i18n` 就是 `vue-i18n` 加上 Nuxt 网站围绕它所需的功能：

- 本地化路由：一种路由策略（`prefix`、`prefix_except_default`、`prefix_and_default` 或 `no_prefix`），以及 `useLocalePath`、`useSwitchLocalePath` 和 `<NuxtLinkLocale>` 等辅助工具。
- 从浏览器检测语言，并保存在 cookie 中。
- SEO 标签：`useLocaleHead` 输出 `hreflang` 链接、`og:locale` 和 `<html lang>`。
- 按 locale 加载 locale 文件，而不是在启动时全部加载。

对于只有少量页面的内容型网站，单凭这些就值得使用该模块。它和 `vue-i18n` 有同样的局限：一个 catalog 覆盖整个 locale，所以超过十个左右的页面后，SSR payload 就会携带所有路由的文案。要拆分它，就得手动按路由配置消息，或者改用按作用域划分的内容。

如果想在保留 `@nuxtjs/i18n` API 的同时由 Intlayer 提供内容，[`@intlayer/nuxt-i18n` 兼容适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/nuxtjs-i18n.md) 复刻了它的路由 composables。全新配置请参阅 [Nuxt 指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nuxt.md)。

- [`@intlayer/nuxt-i18n` 兼容适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/nuxtjs-i18n.md)
- [Nuxt 指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nuxt.md)

## 各库的不足

- **`vue-i18n`**：运行时较重，使用自有的复数格式，类型是可选的且在懒加载时很脆弱，默认没有按路由的作用域划分，无用的 key 会悄无声息地堆积。在 Vue 3 应用中保留 `legacy: true` 会保留 Vue 2 的兼容层，并失去 `useI18n()` 的类型。
- **`fluent-vue`**：消息语法不错，但没有 key 类型，默认的 Vite 配置会把所有语言打包进每个页面。
- **`@tolgee/vue`**：没有 key 类型，选择它的主要理由是上下文内编辑。
- **Paraglide**：生成文件要提交到仓库，每次 push 前都要重新生成，而且 locale 在每次调用消息时解析，而不是从响应式 store 中读取。该项目已于 2026 年 11 月加入 General Translation。
- **Intlayer**：必须使用构建插件，生态较小，原生语法不是 ICU（ICU 需要通过 `format` 选项或兼容适配器），按路由拆分尚未得到 Vue 基准测试的证实，并且内容在设计上就分散在整个代码库中，所以要为译者导出一份 JSON 需要借助工具。

## 各方案的代码示例

同一个组件，一个包含标题和复数的购物车摘要，用每个候选方案分别实现。值得关注的不是模板，而是内容放在哪里，以及 `vue-tsc` 对它了解多少。

<Tabs defaultTab="vue-i18n">
  <Tab label="vue-i18n" value="vue-i18n">

  <Tabs group="locale">
  <Tab value="en" label="英语">

```json fileName="src/locales/en.json"
{
  "cart": {
    "title": "Your cart",
    "items": "no item | one item | {count} items"
  }
}
```

  </Tab>
  <Tab value="fr" label="法语">

```json fileName="src/locales/fr.json"
{
  "cart": {
    "title": "Votre panier",
    "items": "aucun article | un article | {count} articles"
  }
}
```

  </Tab>
  <Tab value="es" label="西班牙语">

```json fileName="src/locales/es.json"
{
  "cart": {
    "title": "Tu carrito",
    "items": "ningún artículo | un artículo | {count} artículos"
  }
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useI18n } from "vue-i18n";

const props = defineProps<{ count: number }>();
const { t } = useI18n();
</script>

<template>
  <section>
    <h2>{{ t("cart.title") }}</h2>
    <p>{{ t("cart.items", { count: props.count }, props.count) }}</p>
  </section>
</template>
```

管道符分隔的复数是 vue-i18n 自有的格式，不是 ICU，`{count}` 是一个命名插值。模板中也可以调用全局的 `$t`。除非向 `createI18n` 传入 message schema 泛型，否则 `t` 接受任意字符串。

  </Tab>
  <Tab label="fluent-vue" value="fluent-vue">

  <Tabs group="locale">
  <Tab value="en" label="英语">

```ftl fileName="src/locales/en.ftl"
cart-title = Your cart
cart-items = { $count ->
    [one] { $count } item
   *[other] { $count } items
}
```

  </Tab>
  <Tab value="fr" label="法语">

```ftl fileName="src/locales/fr.ftl"
cart-title = Votre panier
cart-items = { $count ->
    [one] { $count } article
   *[other] { $count } articles
}
```

  </Tab>
  <Tab value="es" label="西班牙语">

```ftl fileName="src/locales/es.ftl"
cart-title = Tu carrito
cart-items = { $count ->
    [one] { $count } artículo
   *[other] { $count } artículos
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useFluent } from "fluent-vue";

const props = defineProps<{ count: number }>();
const { $t } = useFluent();
</script>

<template>
  <section>
    <h2>{{ $t("cart-title") }}</h2>
    <p>{{ $t("cart-items", { count: props.count }) }}</p>
  </section>
</template>
```

Fluent 的语法能很好地处理复数和语法变体。消息 id 是无类型的字符串，而且 Vite 插件会把所有 locale 打包进每个页面。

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
  <Tab value="es" label="西班牙语">

```json fileName="messages/es.json"
{
  "cart_title": "Tu carrito",
  "cart_items": "{count} artículos"
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { m } from "../paraglide/messages.js";

const props = defineProps<{ count: number }>();
</script>

<template>
  <section>
    <h2>{{ m.cart_title() }}</h2>
    <p>{{ m.cart_items({ count: props.count }) }}</p>
  </section>
</template>
```

每条消息都是一个生成的、带类型的函数，所以缺失的 key 会变成导入错误。`paraglide/` 文件夹会生成到你的仓库中，并在每次变更时重新生成。

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/components/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({
      zh: "你的购物车",
      en: "Your cart",
      fr: "Votre panier",
      es: "Tu carrito",
    }),
    items: t({
      zh: plural({ other: "{{count}} 件商品" }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
      es: plural({ one: "{{count}} artículo", other: "{{count}} artículos" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const props = defineProps<{ count: number }>();
const { title, items } = useIntlayer("cart-summary");
</script>

<template>
  <section>
    <h2><title /></h2>
    <p>{{ items(props.count) }}</p>
  </section>
</template>
```

所有 locale 都在组件旁的一个文件中。类型在构建时生成，所以 `title` 可以自动补全，拼写错误会让 `vue-tsc` 报错。`<title />` 渲染一个可视化编辑器可以定位的节点；`{{ items(props.count) }}` 则输出纯字符串。

  </Tab>
</Tabs>

已经在用 `vue-i18n`？[`@intlayer/vue-i18n` 兼容适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/vue-i18n.md) 在打包工具层面为该包设置别名，让 `useI18n()`、`$t`、管道符复数和 `v-t` 继续工作，同时由 Intlayer 提供内容。[迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_vue-i18n_to_intlayer.md) 介绍了之后如何彻底移除适配器，此外还有一份 [Nuxt 专用迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_nuxtjs_i18n_to_intlayer.md)。

- [`@intlayer/vue-i18n` 兼容适配器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compat/vue-i18n.md)
- [迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_vue-i18n_to_intlayer.md)
- [Nuxt 专用迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_nuxtjs_i18n_to_intlayer.md)

## 做决定之前

功能表告诉你一个库今天能做什么。下面这些点则告诉你长期和它共处会是什么样子。

**检查仓库活跃度。**

看 commit、issue 响应时间，以及最近一个 minor 版本是否在今年发布。一个设计优秀却没人维护的库，迟早意味着一次迁移。

![JavaScript i18n 库梯队排行](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**问问谁在资助维护者，以及他们卖什么。**

有几个 Vue i18n 库与出售翻译管理服务的公司有关联：

- `vue-i18n`：Crowdin 是其维护者的 GitHub 赞助方。
- `@tolgee/vue`：这个库是 Tolgee 自家平台的入口。
- Paraglide：于 2026 年 11 月 16 日加入 General Translation，其 README 现在推荐使用 GT 来翻译消息文件。

维护者需要资金，赞助也是大多数开源项目赖以生存的方式。但它仍会影响路线图：一家按托管字数或处理字数收费的公司，没什么理由让翻译在你的工具链中免费完成。Intlayer 不按字数收费。`intlayer fill` 用你自己的 key 调用模型，[自托管 CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md) 也没有席位、字数或项目数量的限制。

- [自托管 CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/self_hosting.md)

**是否对 AI agent 友好？**

agent 在处理 i18n 时仍然吃力：它们会遗漏 locale、臆造 key、混用消息语法。这个库是否提供 [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/agent_skills.md) 或 [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md)，让 agent 能够列出、补全和测试内容？内容加载是否默认就经过优化，还是需要有人每个季度都去审查命名空间和懒加载 import？

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/agent_skills.md)
- [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/mcp_server.md)

**检测未使用的内容。**

catalog 只会越来越大。Intlayer 的构建会清除未使用的字段并记录下来（`build.purge`）。Paraglide 靠架构做到这一点，因为未被调用的消息函数会被 tree-shake 掉。其他方案都需要你自己清理。

**开发者体验。**

留意是否有在悬停时显示翻译的 [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/lsp.md) 或 [VS Code 插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)、用于补全和测试内容的 [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)、能提取写死字符串的 [编译器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md)，以及让非开发人员无需 pull request 就能编辑内容的方式（[可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md) 或 [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)）。

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/lsp.md)
- [VS Code 插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/vs_code_extension.md)
- [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/cli/index.md)
- [编译器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/compiler.md)
- [可视化编辑器](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_visual_editor.md)
- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_studio.md)

## 常见问题

<FAQ>

<Question title="2027 年 vue-i18n 仍然是合适的默认选择吗？">

对大多数 Vue 应用来说，是的。它的生态最大，文档详尽，成本也可以预见：较重的运行时、自定义的复数格式，以及需要你自己搭建并维护的按路由作用域划分。

</Question>

<Question title="哪个 vue-i18n 版本适用于 Vue 3？">

9 版及以后面向 Vue 3，8 版用于 Vue 2。在 Vue 3 上，请使用 Composition API（`legacy: false`），并在 `<script setup>` 中使用 `useI18n()`。

</Question>

<Question title="在 Nuxt 中应该用 @nuxtjs/i18n 还是手动接入 vue-i18n？">

除非你的路由很特殊，或者应用页面很少，否则请使用该模块。手动接入意味着要自己重建 locale 路由、中间件、`hreflang` 和 sitemap，而这些比看上去要繁琐得多。

</Question>

<Question title="我需要基于编译器的库吗？">

只有当 bundle 体积、SSR payload、生成的类型或构建时缺失 key 检查确实是需求时才需要。[编译器 vs 声明式 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/compiler_vs_declarative_i18n.md) 一文解释了编译器能带来什么，以及它们可能在哪里出错。

- [编译器 vs 声明式 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/compiler_vs_declarative_i18n.md)

</Question>

<Question title="库的选择会影响 SEO 吗？">

间接会。爬虫关心的是路由、`hreflang`、`<html lang>`，以及文本是否在服务端渲染的 HTML 中。请参阅 [hreflang 指南](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/hreflang_guide_multilingual_seo.md)。

- [hreflang 指南](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## 延伸阅读

- [Vue i18n 基准测试：bundle 体积、泄漏与 locale 切换耗时](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/benchmark/vue.md)
- [vue-i18n vs Intlayer 功能逐项对比](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/vue-i18n_vs_intlayer.md)
- [vue-i18n 过时了吗？](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/is_vue-i18n_outdated.md)
- [JavaScript i18n 的发展史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/history_of_i18n.md)
- [编译器 vs 声明式 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/compiler_vs_declarative_i18n.md)
- [按组件 vs 集中式 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/per-component_vs_centralized_i18n.md)
- [在 Vite + Vue 应用中配置 i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_vite+vue.md)
- [Nuxt 应用](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/intlayer_with_nuxt.md)

同系列指南：

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/how_to_pick_react_i18n_library.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/how_to_pick_solid_i18n_library.md)
