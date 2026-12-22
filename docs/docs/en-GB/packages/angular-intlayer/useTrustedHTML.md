---
createdAt: 2026-12-22
updatedAt: 2026-12-22
priority: 5
title: "useTrustedHTML Documentation | angular-intlayer"
description: "Render Intlayer html() and md() nodes in Angular with [innerHTML], with your own components for custom tags and no sanitiser warning."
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

# Angular Integration: `useTrustedHTML` Documentation

Angular’s `[innerHTML]` sanitiser drops custom tags such as `<Callout>`, and the `id`, `style` and `data-*` attributes. `useTrustedHTML` renders the `html()` and `md()` nodes of your dictionaries as React does: standard tags keep their attributes, and custom tags render with your components.

## Usage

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

Call `useTrustedHTML()` in an injection context, such as a field initializer.

## Components for custom tags

A component takes the attributes of its tag and its content (`children`, as HTML), and returns HTML.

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

The output of a component is trusted: escape the attribute values it writes. A tag without a component keeps only its content.

The components follow Angular dependency injection: register them again in the `providers` of a component to replace them for every node below it. They can also replace standard tags, such as `h2` or `a`.

## Trust model

- Only the nodes Intlayer builds from your dictionaries are trusted. Any other value, such as a string from an API or a form, is returned as a string, and Angular sanitises it as usual.
- Trusted nodes are still cleaned before they render: `<script>`, `<style>`, `<iframe>`, event handlers (`onclick`) and `javascript:` URLs are removed.
- For HTML typed by users, filter it with your own allowlist before you mark it as safe.

## Nodes from `.use()`

`.use()` returns a new node on each call. Called in the template, it renders the HTML again on each change detection. Keep the node in a `computed`:

```typescript
styledArticle = computed(() =>
  this.content().article.use({ h2: { class: "text-xl" } })
);
// template: <div [innerHTML]="renderHTML(styledArticle())"></div>
```

## API

| Function                                        | Description                                                                                                           |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `useTrustedHTML()`                              | Returns a function that renders an `html()` or `md()` node for `[innerHTML]`. Any other value comes back as a string. |
| `provideIntlayerHTMLComponents(components)`     | Registers the components of the custom tags of `html()` nodes.                                                        |
| `provideIntlayerMarkdownComponents(components)` | Registers the components of the custom tags of `md()` nodes.                                                          |

`useTrustedHTML` and `provideIntlayerMarkdownComponents` are also exported from `angular-intlayer/markdown`.

See also the [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/markdown.md) and [HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/html.md) content docs.
