---
createdAt: 2026-08-23
updatedAt: 2026-12-05
priority: 5
title: getIntlayer 函数文档 | intlayer
description: "使用 getIntlayer 在任何地方读取某个语言的字典内容，既可同步读取，也可通过 await 按需只加载单个语言环境。"
keywords:
  - getIntlayer
  - dictionary
  - content
  - selector
  - Intlayer
  - intlayer
  - Internationalization
  - Documentation
  - JavaScript
  - TypeScript
slugs:
  - doc
  - packages
  - intlayer
  - getIntlayer
history:
  - version: 9.11.0
    date: 2026-12-05
    changes: "结果可通过 await 按需加载单个语言环境，取代 getIntlayerAsync"
  - version: 9.5.12
    date: 2026-09-28
    changes: "省略语言环境时，先解析请求的语言环境或已保存的语言环境，再回退到默认语言环境"
  - version: 9.4.0
    date: 2026-08-23
    changes: "初始文档"
author: aymericzip
---

# 文档：`intlayer` 中的 `getIntlayer` 函数

## 描述

`getIntlayer` 函数通过其键选择一个字典，并返回针对给定区域设置解释的内容。它是 `useIntlayer` Hook的框架无关对应物：相同的内容、相同的选择器，但可在 React 上下文不可用的任何地方使用，Node 脚本、服务器函数、路由加载器、元数据构建器、Express/Fastify 处理程序、测试。

它读取由 Intlayer 在 `.intlayer/` 中生成的字典，因此 `key` 参数是从您自己的内容声明中类型化和自动完成的，返回的对象从每个叶子节点都是完全类型化的。

**主要特性：**

- 类型化的字典键和类型化的返回内容
- 解释每个内容节点（`t()`、`enu()`、`cond()`、`insert()`、`nest()`、`md()`、`html()`、`file()`、`gender()`）
- 接受区域设置或选择器对象（集合、变体）
- 可同步读取，也可通过 await 按需加载单个语言环境
- 结果根据 `key + locale + selector` 进行记忆化
- 在开发中当字典缺失时回退到安全代理，而不是崩溃

## 函数签名

```typescript
getIntlayer(
  key: DictionaryKeys,                        // 必需
  localeOrSelector?: LocalesValues | DictionarySelector, // 可选
  plugins?: Plugins[]                         // 可选
): AwaitableContent<DeepTransformContent<...>>
```

## 参数

- `key: DictionaryKeys`
  - **描述**: 要读取的字典的键，如在您的内容文件中声明的那样。
  - **类型**: `DictionaryKeys`，每个声明的字典键的联合。
  - **必需**: 是

- `localeOrSelector: LocalesValues | DictionarySelector`
  - **描述**: 用于解释内容的语言环境，或用于[动态字典](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dynamic_dictionaries/index.md)的选择器对象。
    - `'fr'`：一个语言环境
    - `{ item: 2 }`：一个[集合](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dynamic_dictionaries/collections.md)项目（省略 `item` 以获取每个项目作为数组）
    - `{ variant: 'black-friday' }`：一个命名的[变体](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dynamic_dictionaries/variants.md)（省略以使用 `default` 版本）
    - `{ variant: { id: 'prod_abc', userId: '123' } }`：一个结构化变体
    - 任何选择器都可以携带一个语言环境：`{ item: 2, locale: 'fr' }`
  - **类型**: `LocalesValues | DictionarySelector`
  - **必需**：否（可选）。省略时，请参阅[不指定语言](#不指定语言)。

- `plugins: Plugins[]`
  - **描述**: 自定义节点转换器，替换基础解释器插件。仅用于高级用法；省略它以保持默认行为。
  - **类型**: `Plugins[]`
  - **必需**: 否（可选）

### 返回值

- **类型**: 字典的解释内容，根据您的声明进行类型化。
- **描述**: 一个对象，镜像您字典的 `content` 字段，其中每个 Intlayer 节点都已解析为请求的语言环境的最终值。它也可以被 `await`，此时解析为纯内容对象，参见[使用 await 读取内容](#使用-await-读取内容)。

## 示例用法

### 基本用法

```typescript fileName="src/app.content.ts" codeFormat="typescript"
import { t, type Dictionary } from "intlayer";

const appContent = {
  key: "app",
  content: {
    title: t({
      zh: "你好",
      en: "Hello",
      fr: "Bonjour",
    }),
  },
} satisfies Dictionary;

export default appContent;
```

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getIntlayer } from "intlayer";

const { title } = getIntlayer("app", "fr"); // "Bonjour"
```

### 不指定语言

未传入语言环境时，`getIntlayer` 不会直接回退到默认语言环境，而是按以下顺序解析：

1. **当前请求的语言环境**：在服务器上，由 Intlayer 集成处理该请求时。包括 `express-intlayer`、`fastify-intlayer`、`hono-intlayer`、`adonis-intlayer` 和 `elysia-intlayer` 的 middleware，`remix-intlayer` 和 `astro-intlayer` 的 middleware，以及 React Server Components 中的 `IntlayerProvider` / `setLocale`。每个请求都根据自己的 cookies 和 headers 解析，因此并发用户之间绝不会共享语言环境。
2. **浏览器中保存的语言环境**（cookie、`localStorage`、`sessionStorage`），即语言切换器保存的语言环境。
3. 在[配置](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)中声明的 **`defaultLocale`**。

- [配置](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/configuration.md)

```typescript
import { getIntlayer } from "intlayer";

const { title } = getIntlayer("app"); // 请求的语言环境，否则为已保存的，否则为默认语言环境
```

同样的解析也适用于 `getDictionary`、被[构建插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md)重写的调用，以及在 provider 之外渲染的 `useIntlayer` / `useDictionaryDynamic`。显式传入的语言环境始终优先。

- [构建插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md)

> `getIntlayer` 不是响应式的：切换语言环境后，需要再次调用它才能读取新的语言环境。在服务端渲染的页面上，在任何 provider 之外的调用会在服务器上渲染默认语言环境，在浏览器中渲染已保存的语言环境，可能导致 hydration mismatch。这种情况下，请挂载你所用框架的 provider，或传入语言环境。

### 使用 await 读取内容

`getIntlayer` 的结果可以被 `await`。

```ts
const content = getIntlayer("my-key", "fr"); // 获取法语内容，页面加载的 chunk 中包含所有语言环境

const content = await getIntlayer("my-key", "fr"); // 通过动态导入获取法语内容，chunk 中只加载所需的语言环境
```

- **只加载请求的语言环境。** 对于[导入模式](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md#导入模式（import-mode）)为 `dynamic` 或 `fetch` 的字典，[构建插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md)会重写 `await getIntlayer(...)`、`getIntlayer(...).then(...)` 和 `Promise.all([getIntlayer(...), ...])`，加载该语言环境对应的字典 chunk，而不是把所有语言环境打包进 bundle。其他调用以及 `static` 字典仍读取打包进 bundle 的字典。

- [导入模式](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md#导入模式（import-mode）)
- [构建插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md)

> 在渲染之外读取内容的地方使用它：元数据构建函数、路由 `head`、加载器、服务器函数。

```typescript
import { getIntlayer } from "intlayer";

export const generateMetadata = async ({ params }) => {
  const { locale } = await params;
  const { title, description } = await getIntlayer("page-metadata", locale);

  return { title, description };
};
```

使用 `Promise.all` 并行读取多个字典，而不是逐个依次 await：

```typescript
const [metadata, navigation] = await Promise.all([
  getIntlayer("page-metadata", locale),
  getIntlayer("navigation", locale),
]);
```

> `await` 会解析为纯内容对象。不使用 `await` 返回的值仍可同步读取，因此现有代码无需修改。
>
> 如需对结果进行类型断言，请对 await 后的值进行断言（`(await getIntlayer('doc-data', locale)) as Section`），或在 `Promise.all` 中断言为 `PromiseLike<Section>`。

### 在服务器处理程序内

```typescript fileName="src/routes/greeting.ts" codeFormat="typescript"
import { getIntlayer, getLocale } from "intlayer";

export const greetingHandler = async (request: Request) => {
  const locale = await getLocale({
    getHeader: (name) => request.headers.get(name) ?? undefined,
  });

  const { title } = getIntlayer("app", locale);

  return Response.json({ title });
};
```

### 使用选择器（集合和变体）

```typescript
import { getIntlayer } from "intlayer";

// 单个集合项
const secondPost = getIntlayer("blog-post", { item: 2, locale: "fr" });

// 集合的所有项，作为有序数组
const allPosts = getIntlayer("blog-post", { locale: "fr" });

// 命名变体
const banner = getIntlayer("banner", { variant: "black-friday", locale: "fr" });
```

## 行为说明

### 缓存

结果在模块级缓存中进行了记忆化处理，缓存键由 `key + locale + selector` 组成。重复调用 `getIntlayer("app", "fr")` 只会解释一次字典，之后返回同一个对象。

### 缺失的字典

在开发过程中，请求一个没有生成字典的键会记录一次警告并返回一个安全的回退代理：读取 `content.title` 会产生字符串 `"app.title"` 而不是抛出错误。这使页面在修复缺失声明时保持可用。运行 Intlayer 构建（或开发服务器）以生成字典。

### Bundle size

同步读取时，`getIntlayer` 读取合并的字典，其中包含**每个**语言环境。在客户端 bundles 中，[构建插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md)重写调用，以便只传输所需的内容。如需按需加载单个语言环境，请[对调用使用 await](#使用-await-读取内容)。

- [构建插件](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/bundle_optimization.md)

## 相关函数

- [`getDictionaryAsync`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/intlayer/getDictionaryAsync.md)
- [`getDictionary`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/intlayer/getDictionary.md)
- [`useIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/packages/react-intlayer/useIntlayer.md)

## TypeScript

```typescript
function getIntlayer<
  const T extends DictionaryKeys,
  const A extends LocalesValues | DictionarySelector = DeclaredLocales,
>(
  key: T,
  localeOrSelector?: A,
  plugins?: Plugins[]
): AwaitableContent<
  DeepTransformContent<
    DictionaryRegistryResult<T, A>,
    IInterpreterPluginState,
    ExtractSelectorLocale<A>
  >
>;

/** 可同步读取，await 后解析为相同的内容 */
type AwaitableContent<Content> = Content extends object
  ? Content & PromiseLike<Content>
  : Content;
```
