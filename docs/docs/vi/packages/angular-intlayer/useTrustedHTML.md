---
createdAt: 2026-12-22
updatedAt: 2026-12-22
priority: 5
title: "Tài liệu useTrustedHTML | angular-intlayer"
description: "Render các node html() và md() của Intlayer trong Angular bằng [innerHTML], với component của riêng bạn cho thẻ tùy chỉnh và không có cảnh báo sanitizer."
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

# Tích hợp Angular: tài liệu `useTrustedHTML`

Sanitizer của `[innerHTML]` trong Angular bỏ các thẻ tùy chỉnh như `<Callout>`, cùng các thuộc tính `id`, `style` và `data-*`. `useTrustedHTML` render các node `html()` và `md()` trong từ điển của bạn như React: thẻ chuẩn giữ nguyên thuộc tính, còn thẻ tùy chỉnh được render bằng component của bạn.

## Cách dùng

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

Gọi `useTrustedHTML()` trong một injection context, ví dụ khi khởi tạo một field.

## Component cho thẻ tùy chỉnh

Một component nhận các thuộc tính của thẻ và nội dung của nó (`children`, dạng HTML), rồi trả về HTML.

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

Output của component được tin cậy: hãy escape các giá trị thuộc tính mà nó ghi ra. Thẻ không có component chỉ giữ lại nội dung.

Các component tuân theo dependency injection của Angular: đăng ký lại chúng trong `providers` của một component để thay thế cho mọi node bên dưới. Chúng cũng có thể thay thế thẻ chuẩn, như `h2` hoặc `a`.

## Mô hình tin cậy

- Chỉ các node do Intlayer tạo từ từ điển của bạn mới được tin cậy. Mọi giá trị khác, như một string từ API hay form, được trả về dạng string, và Angular làm sạch nó như bình thường.
- Node tin cậy vẫn được làm sạch trước khi render: `<script>`, `<style>`, `<iframe>`, event handler (`onclick`) và URL `javascript:` bị loại bỏ.
- Với HTML do người dùng nhập, hãy lọc bằng allowlist của riêng bạn trước khi đánh dấu là an toàn.

## Node từ `.use()`

`.use()` trả về một node mới ở mỗi lần gọi. Nếu gọi trong template, HTML được render lại ở mỗi lần change detection. Hãy giữ node trong một `computed`:

```typescript
styledArticle = computed(() =>
  this.content().article.use({ h2: { class: "text-xl" } })
);
// template: <div [innerHTML]="renderHTML(styledArticle())"></div>
```

## API

| Hàm                                             | Mô tả                                                                                                   |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `useTrustedHTML()`                              | Trả về một hàm render node `html()` hoặc `md()` cho `[innerHTML]`. Mọi giá trị khác trả về dạng string. |
| `provideIntlayerHTMLComponents(components)`     | Đăng ký component cho các thẻ tùy chỉnh của node `html()`.                                              |
| `provideIntlayerMarkdownComponents(components)` | Đăng ký component cho các thẻ tùy chỉnh của node `md()`.                                                |

`useTrustedHTML` và `provideIntlayerMarkdownComponents` cũng được export từ `angular-intlayer/markdown`.

Xem thêm tài liệu nội dung [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/markdown.md) và [HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/vi/dictionary/html.md).
