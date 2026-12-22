---
createdAt: 2026-12-22
updatedAt: 2026-12-22
priority: 5
title: "توثيق useTrustedHTML | angular-intlayer"
description: "اعرض عقد html() وmd() من Intlayer في Angular عبر [innerHTML]، بمكوناتك الخاصة للوسوم المخصصة ومن دون تحذيرات sanitizer."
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

# تكامل Angular: توثيق `useTrustedHTML`

يزيل sanitizer الخاص بـ `[innerHTML]` في Angular الوسوم المخصصة مثل `<Callout>`، والسمات `id` و`style` و`data-*`. يعرض `useTrustedHTML` عقد `html()` و`md()` من قواميسك كما يفعل React: تحتفظ الوسوم القياسية بسماتها، وتُعرض الوسوم المخصصة بمكوناتك.

## الاستخدام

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

استدعِ `useTrustedHTML()` داخل injection context، مثل تهيئة حقل.

## مكونات للوسوم المخصصة

يستقبل المكوّن سمات وسمه ومحتواه (`children`، بصيغة HTML)، ويعيد HTML.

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

يُعدّ ناتج المكوّن موثوقًا: قم بعمل escape لقيم السمات التي يكتبها. الوسم الذي ليس له مكوّن يحتفظ بمحتواه فقط.

تتبع المكونات dependency injection في Angular: سجّلها مجددًا في `providers` لمكوّن ما لتستبدلها في كل العقد تحته. ويمكنها أيضًا استبدال الوسوم القياسية مثل `h2` أو `a`.

## نموذج الثقة

- لا يُوثق إلا بالعقد التي يبنيها Intlayer من قواميسك. أي قيمة أخرى، مثل string من API أو نموذج، تُعاد كـ string، وينقّيها Angular كالمعتاد.
- تُنظَّف العقد الموثوقة أيضًا قبل عرضها: تُزال `<script>` و`<style>` و`<iframe>` ومعالجات الأحداث (`onclick`) وعناوين `javascript:`.
- بالنسبة إلى HTML الذي يكتبه المستخدمون، رشّحه بـ allowlist خاصة بك قبل وسمه كآمن.

## عقد `.use()`

يعيد `.use()` عقدة جديدة عند كل استدعاء. إذا استُدعي في القالب، يُعاد عرض HTML عند كل change detection. احتفظ بالعقدة في `computed`:

```typescript
styledArticle = computed(() =>
  this.content().article.use({ h2: { class: "text-xl" } })
);
// template: <div [innerHTML]="renderHTML(styledArticle())"></div>
```

## API

| الدالة                                          | الوصف                                                                                     |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `useTrustedHTML()`                              | تعيد دالة تعرض عقدة `html()` أو `md()` من أجل `[innerHTML]`. أي قيمة أخرى تعود كـ string. |
| `provideIntlayerHTMLComponents(components)`     | تسجّل مكونات الوسوم المخصصة لعقد `html()`.                                                 |
| `provideIntlayerMarkdownComponents(components)` | تسجّل مكونات الوسوم المخصصة لعقد `md()`.                                                   |

تُصدَّر `useTrustedHTML` و`provideIntlayerMarkdownComponents` أيضًا من `angular-intlayer/markdown`.

راجع أيضًا توثيق محتوى [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/markdown.md) و[HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ar/dictionary/html.md).
