---
createdAt: 2026-12-22
updatedAt: 2026-12-22
priority: 5
title: "useTrustedHTML ドキュメント | angular-intlayer"
description: "Angular で Intlayer の html() と md() ノードを [innerHTML] でレンダリングします。カスタムタグには独自のコンポーネントを使え、サニタイザーの警告も出ません。"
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

# Angular 統合: `useTrustedHTML` ドキュメント

Angular の `[innerHTML]` のサニタイザーは、`<Callout>` のようなカスタムタグと、`id`、`style`、`data-*` 属性を取り除きます。`useTrustedHTML` は辞書の `html()` と `md()` ノードを React と同じようにレンダリングします。標準タグは属性を保ち、カスタムタグはあなたのコンポーネントでレンダリングされます。

## 使い方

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

`useTrustedHTML()` はフィールドの初期化子など、injection context の中で呼び出してください。

## カスタムタグのコンポーネント

コンポーネントはタグの属性と内容（HTML としての `children`）を受け取り、HTML を返します。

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

コンポーネントの出力は信頼されます。書き出す属性値はエスケープしてください。コンポーネントのないタグは内容だけが残ります。

コンポーネントは Angular の dependency injection に従います。コンポーネントの `providers` に再登録すると、その下のすべてのノードで置き換わります。`h2` や `a` などの標準タグも置き換えられます。

## 信頼モデル

- 信頼されるのは、Intlayer が辞書から作ったノードだけです。API やフォームから来た文字列など、それ以外の値は文字列として返され、Angular がいつも通りサニタイズします。
- 信頼されたノードもレンダリング前にクリーンアップされます。`<script>`、`<style>`、`<iframe>`、イベントハンドラー（`onclick`）、`javascript:` の URL は取り除かれます。
- ユーザーが入力した HTML は、安全とマークする前に独自の allowlist でフィルタリングしてください。

## `.use()` のノード

`.use()` は呼び出すたびに新しいノードを返します。テンプレート内で呼ぶと、変更検知のたびに HTML を再レンダリングします。ノードは `computed` に保持してください。

```typescript
styledArticle = computed(() =>
  this.content().article.use({ h2: { class: "text-xl" } })
);
// template: <div [innerHTML]="renderHTML(styledArticle())"></div>
```

## API

| 関数                                            | 説明                                                                                                                   |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `useTrustedHTML()`                              | `html()` または `md()` ノードを `[innerHTML]` 用にレンダリングする関数を返します。それ以外の値は文字列として返ります。 |
| `provideIntlayerHTMLComponents(components)`     | `html()` ノードのカスタムタグのコンポーネントを登録します。                                                            |
| `provideIntlayerMarkdownComponents(components)` | `md()` ノードのカスタムタグのコンポーネントを登録します。                                                              |

`useTrustedHTML` と `provideIntlayerMarkdownComponents` は `angular-intlayer/markdown` からもエクスポートされています。

[Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/markdown.md) と [HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ja/dictionary/html.md) のコンテンツのドキュメントもあわせて参照してください。
