---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/next-i18next：next-i18next 兼容适配器"
description: "保留 next-i18next 代码，改由 Intlayer 提供内容：安装 @intlayer/next-i18next，为导入设置别名，并了解适配器在底层做了哪些改变。"
keywords:
  - next-i18next
  - nextjs
  - intlayer
  - 迁移
  - 兼容
slugs:
  - doc
  - compatibility
  - next-i18next
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "插件更名为 `createNextI18n()`"
  - version: 9.13.0
    date: 2026-12-22
    changes: "说明 `getT` 在 Next.js 14 和 15 上的语言检测,以及 `getT`、`useT` 和 `<Trans>` 的构建 caller"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/next-i18next：next-i18next 兼容适配器

有关完整详细的分步教程，请参阅我们完整的 [next-i18next 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_next-i18next_to_intlayer.md)。

- [next-i18next 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_next-i18next_to_intlayer.md)

该适配器同时支持 Pages Router 和 App Router，您的 `next-i18next` 代码保持原样。

## 操作步骤

首先，运行：

```bash
npx intlayer init --interactive
```

这将创建所需的 Intlayer 设置文件。要在后台切换到 Intlayer，请更新您的 `next.config.ts`：

```diff fileName="next.config.ts"
  import type { NextConfig } from "next";
+ import { createNextI18n } from "@intlayer/next-i18next/plugin";

+ const withIntlayer = createNextI18n();
+
  const nextConfig: NextConfig = {}; // Pages Router: { i18n }

- export default nextConfig;
+ export default withIntlayer(nextConfig);
```

## 底层原理

`createNextI18n` 将 Next.js 的原生行为与核心 `next-intlayer` 插件组合在一起，为 `next-i18next`、`react-i18next` 和 `i18next` 注入所有必需的 Webpack/Turbopack 别名。

- **`serverSideTranslations` 和 `appWithTranslation`：** `appWithTranslation` 用 `IntlayerProvider` 包裹您的 `App`。字典在构建时编译，因此 `serverSideTranslations` 不会向页面 props 加载任何 JSON：它只返回页面所期望的 `_nextI18Next` 结构。
- **客户端 hook：** 立即委托给 `@intlayer/react-i18next`，保留所有格式化、复数和嵌套命名空间功能。
- **`getT`(App Router):** 语言依次取自 `lng` 选项、`localeParamName` root param、`headerName` header、`cookieName` cookie、`next-intlayer` 解析出的 locale(`x-intlayer-locale` header、locale cookie、`Accept-Language`),最后是 `fallbackLng`。插件只在 Next.js 提供 `next/root-params` 时启用 root params:Next.js 16,或开启 `experimental.rootParams` / `cacheComponents` 的 Next.js 15。在 Next.js 14 以及未开启该 flag 的 15 上,`getT` 从不 import 这个模块,因此构建无需任何变通:传入 `lng`,或让 proxy 设置 locale header。
- **构建优化:** 构建能识别 `next-i18next/server` 和 `next-i18next/client` 中的 `getT`、`useT` 和 `<Trans>`,并像 `useIntlayer` 一样保留和裁剪它们的字典。

> 想了解这些库的由来，请阅读 JavaScript i18n 的发展史。

- [JavaScript i18n 的发展史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/history_of_i18n.md)

## 常见问题

<FAQ>

<Question title="使用 Intlayer 后还需要 `public/locales` 和 `next-i18next.config.js` 吗？">

两者都可以保留。带 `format: "i18next"` 的 [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md) 会在构建时读取 `public/locales` 中的 JSON 文件。插件从 `next-i18next.config.js` 读取 `defaultNS`、`fallbackNS`、`keySeparator`、`nsSeparator` 和 `interpolation.escapeValue` 并内联，因此你的页面会保留这些设置。

</Question>

<Question title="在 App Router 中如何用 `@intlayer/next-i18next` 切换语言？">

和以前一样，使用 `next-i18next/client` 中的 `useChangeLanguage`。它会写入语言 cookie（默认是 `i18next`），切换客户端语言，并调用 `router.refresh()` 让 Server Components 重新渲染。URL 不变。

```tsx
const changeLanguage = useChangeLanguage();

<button onClick={() => changeLanguage("de")}>Deutsch</button>;
```

</Question>

<Question title="`next-i18next` adapter 支持 Turbopack 和 webpack 吗？">

支持。`createNextI18n()` 会把 `next-i18next`、`react-i18next` 和 `i18next` 的别名同时写入 `turbopack.resolveAlias` 和 webpack 的 `resolve.alias`，并将这些 package 加入 `transpilePackages`。Pages Router 需要最后这一步，否则 Node 会在服务端加载原始库。你现有的 `webpack` 函数仍会执行。

</Question>

</FAQ>
