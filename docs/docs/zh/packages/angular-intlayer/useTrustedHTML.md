---
createdAt: 2026-12-22
updatedAt: 2026-12-22
priority: 5
title: "useTrustedHTML 文档 | angular-intlayer"
description: "在 Angular 中用 [innerHTML] 渲染 Intlayer 的 html() 和 md() 节点，自定义标签使用你自己的组件，不会出现 sanitizer 警告。"
keywords:
  - useTrustedHTML
  - provideIntlayerHTMLComponents
  - provideIntlayerMarkdownComponents
  - innerHTML
  - Markdown
  - HTML
  - Angular
  - Intlayer
slugs:
  - doc
  - packages
  - angular-intlayer
  - useTrustedHTML
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Add useTrustedHTML, provideIntlayerHTMLComponents and provideIntlayerMarkdownComponents"
author: aymericzip
---

# Angular 集成：`useTrustedHTML` 文档

Angular 的 `[innerHTML]` sanitizer 会移除 `<Callout>` 这类自定义标签，以及 `id`、`style` 和 `data-*` 属性。`useTrustedHTML` 像 React 一样渲染字典中的 `html()` 和 `md()` 节点：标准标签保留属性，自定义标签用你的组件渲染。

## 用法

```typescript fileName="article.component.ts"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";
import { useTrustedHTML } from "angular-intlayer/html";

@Component({
  selector: "app-article",
  template: `<div [innerHTML]="renderHTML(content().article)"></div>`,
})
export class ArticleComponent {
  content = useIntlayer("article");
  renderHTML = useTrustedHTML();
}
```

请在 injection context 中调用 `useTrustedHTML()`，例如字段初始化时。

## 自定义标签的组件

组件接收其标签的属性和内容（HTML 形式的 `children`），并返回 HTML。

```typescript fileName="app.config.ts"
import type { ApplicationConfig } from "@angular/core";
import { provideIntlayer } from "angular-intlayer";
import { provideIntlayerHTMLComponents } from "angular-intlayer/html";
import { provideIntlayerMarkdownComponents } from "angular-intlayer/markdown";

export const appConfig: ApplicationConfig = {
  providers: [
    provideIntlayer(),
    // Custom tags of md() nodes, such as <Callout>
    provideIntlayerMarkdownComponents({
      Callout: ({ children }) => `<aside class="callout">${children}</aside>`,
    }),
    // Custom tags of html() nodes, such as <PlanLink plan="pro">
    provideIntlayerHTMLComponents({
      PlanLink: ({ plan, children }) =>
        `<a href="/pricing#${String(plan)}">${children}</a>`,
    }),
  ],
};
```

组件的输出被视为可信：请转义它写出的属性值。没有组件的标签只保留其内容。

组件遵循 Angular 的 dependency injection：在某个组件的 `providers` 中重新注册，即可替换其下所有节点的组件。它们也可以替换 `h2`、`a` 等标准标签。

## 信任模型

- 只有 Intlayer 根据你的字典构建的节点才被信任。其他任何值，例如来自 API 或表单的字符串，都会作为字符串返回，由 Angular 照常清理。
- 可信节点在渲染前仍会被清理：`<script>`、`<style>`、`<iframe>`、事件处理器（`onclick`）和 `javascript:` URL 都会被移除。
- 对于用户输入的 HTML，请先用你自己的 allowlist 过滤，再标记为安全。

## `.use()` 的节点

`.use()` 每次调用都会返回一个新节点。在模板中调用时，每次变更检测都会重新渲染 HTML。请把节点放在 `computed` 中：

```typescript
styledArticle = computed(() =>
  this.content().article.use({ h2: { class: "text-xl" } })
);
// template: <div [innerHTML]="renderHTML(styledArticle())"></div>
```

## API

| 函数                                            | 描述                                                                                    |
| ----------------------------------------------- | --------------------------------------------------------------------------------------- |
| `useTrustedHTML()`                              | 返回一个函数，把 `html()` 或 `md()` 节点渲染给 `[innerHTML]` 使用。其他值以字符串返回。 |
| `provideIntlayerHTMLComponents(components)`     | 注册 `html()` 节点自定义标签的组件。                                                    |
| `provideIntlayerMarkdownComponents(components)` | 注册 `md()` 节点自定义标签的组件。                                                      |

`useTrustedHTML` 和 `provideIntlayerMarkdownComponents` 也从 `angular-intlayer/markdown` 导出。

另请参阅 [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/markdown.md) 和 [HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/zh/dictionary/html.md) 内容文档。
