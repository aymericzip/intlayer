---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/next-intl：next-intl 兼容适配器"
description: "保留 next-intl 代码，改由 Intlayer 提供内容：安装 @intlayer/next-intl，为导入设置别名，并了解适配器在底层做了哪些改变。"
keywords:
  - next-intl
  - nextjs
  - intlayer
  - 迁移
  - 兼容
slugs:
  - doc
  - compatibility
  - next-intl
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "插件更名为 `createNextIntl()`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/next-intl：next-intl 兼容适配器

有关完整详细的分步教程，请参阅我们完整的 [next-intl 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_next-intl_to_intlayer.md)。

- [next-intl 迁移指南](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/migration_from_next-intl_to_intlayer.md)

从 `next-intl` 迁移到 Intlayer 时，应用的路由和语法保持不变。

## 操作步骤

在您的仓库中执行以下命令：

```bash
npx intlayer init --interactive
```

这将创建一个 `intlayer.config.ts`。在您的 `next.config.ts` 中，使用插件包装器无缝地将 `next-intl` 别名注入到 `@intlayer/next-intl`。

```diff fileName="next.config.ts"
  import type { NextConfig } from "next";
- import createNextIntlPlugin from "next-intl/plugin";
+ import { createNextIntl } from "@intlayer/next-intl/plugin";

- const withNextIntl = createNextIntlPlugin();
+ const withIntlayer = createNextIntl();

  const nextConfig: NextConfig = {};

- export default withNextIntl(nextConfig);
+ export default withIntlayer(nextConfig);
```

## 底层原理

bundler 包装器将 `next-intl`、`/server`, `/routing`, `/navigation` 和 `/middleware` 别名指向 `@intlayer/next-intl`，因此 `Link`, `redirect` 和 `usePathname` 同样来自适配器。保留为 `next-intl` 的导入沿用其类型：改为 `@intlayer/next-intl` 即可根据字典为键提供类型。

- **ICU 运行时：** 复数（`=0`、`one`、`other`）、select/selectordinal、`#` 和格式化参数（`{ts, date, long}`）均可使用：内容规则在构建时转换它们，适配器负责求值。
- **`useTranslations()` 和 `getTranslations()`：** 没有 namespace 时，键的第一段即字典名。嵌套 namespace（`about.counter`）会拆分为字典和键前缀。
- **富文本格式化：** `t.rich()` 返回 React 节点，`t.markup()` 返回字符串，两者都基于 `<tag>chunks</tag>` 标记。
- **`useFormatter`：** `relativeTime`、`list`、`dateTimeRange` 及其他格式化器使用原生 `Intl`。命名格式读取自传给 `createFormatter` 的 `formats`，而非您的 next-intl 配置。

> 想了解这些库的由来，请阅读 JavaScript i18n 的发展史。

- [JavaScript i18n 的发展史](https://github.com/aymericzip/intlayer/blob/main/docs/blog/zh/history_of_i18n.md)

## 常见问题

<FAQ>

<Question title="next-intl 的 middleware 在 Intlayer 下还能用吗？">

能。adapter 的 `createMiddleware` 运行 Intlayer 的 proxy，同时写入 `NEXT_LOCALE` cookie。`routing` 参数会被接受但忽略：locales、默认 locale 和 URL 模式来自 `intlayer.config.ts`，请在那里声明。如果你设置了自己的 `routing.storage`，它会替换插件默认的 `NEXT_LOCALE`。

</Question>

<Question title="能保留 next-intl 的 `messages/en.json` 文件吗？">

可以。声明一个带 `format: "next-intl"` 的 [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/content_rules.md)，它会解析 ICU 占位符，例如 `{count, plural, one {# item} other {# items}}`。每个语言一个文件时，每个顶层 key 就是一个 namespace。

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "next-intl",
    content: ({ locale }) => `./messages/${locale}.json`,
  },
],
```

</Question>

<Question title="从 next-intl 迁移后，为什么 `useTranslations` 的 key 没有类型检查？">

插件只在构建时把 `next-intl` 别名到 `@intlayer/next-intl`，而 TypeScript 不会跟随 bundler 别名。仍从 `next-intl` 导入的文件会保留原始类型。把 import 改为 `@intlayer/next-intl`（或 `@intlayer/next-intl/server`），即可根据你的 Intlayer 字典检查 namespace 和 key。

</Question>

</FAQ>
