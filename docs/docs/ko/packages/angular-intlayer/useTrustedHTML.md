---
createdAt: 2026-12-22
updatedAt: 2026-12-22
priority: 5
title: "useTrustedHTML 문서 | angular-intlayer"
description: "Angular에서 Intlayer의 html()과 md() 노드를 [innerHTML]로 렌더링합니다. 커스텀 태그에는 직접 만든 컴포넌트를 쓰고, sanitizer 경고도 없습니다."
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

# Angular 통합: `useTrustedHTML` 문서

Angular의 `[innerHTML]` sanitizer는 `<Callout>` 같은 커스텀 태그와 `id`, `style`, `data-*` 속성을 지웁니다. `useTrustedHTML`은 사전의 `html()`과 `md()` 노드를 React처럼 렌더링합니다. 표준 태그는 속성을 유지하고, 커스텀 태그는 직접 만든 컴포넌트로 렌더링됩니다.

## 사용법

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

`useTrustedHTML()`은 필드 초기화처럼 injection context 안에서 호출하세요.

## 커스텀 태그용 컴포넌트

컴포넌트는 태그의 속성과 내용(HTML 형태의 `children`)을 받아 HTML을 반환합니다.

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

컴포넌트의 출력은 신뢰됩니다. 컴포넌트가 쓰는 속성 값은 이스케이프하세요. 컴포넌트가 없는 태그는 내용만 남습니다.

컴포넌트는 Angular의 dependency injection을 따릅니다. 컴포넌트의 `providers`에 다시 등록하면 그 아래 모든 노드에서 교체됩니다. `h2`나 `a` 같은 표준 태그도 교체할 수 있습니다.

## 신뢰 모델

- Intlayer가 사전에서 만든 노드만 신뢰됩니다. API나 폼에서 온 string 같은 다른 값은 string으로 반환되고, Angular가 평소처럼 정리합니다.
- 신뢰된 노드도 렌더링 전에 정리됩니다. `<script>`, `<style>`, `<iframe>`, 이벤트 핸들러(`onclick`), `javascript:` URL은 제거됩니다.
- 사용자가 입력한 HTML은 안전하다고 표시하기 전에 직접 만든 allowlist로 필터링하세요.

## `.use()` 노드

`.use()`는 호출할 때마다 새 노드를 반환합니다. 템플릿에서 호출하면 변경 감지마다 HTML을 다시 렌더링합니다. 노드는 `computed`에 보관하세요.

```typescript
styledArticle = computed(() =>
  this.content().article.use({ h2: { class: "text-xl" } })
);
// template: <div [innerHTML]="renderHTML(styledArticle())"></div>
```

## API

| 함수                                            | 설명                                                                                                           |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `useTrustedHTML()`                              | `html()` 또는 `md()` 노드를 `[innerHTML]`용으로 렌더링하는 함수를 반환합니다. 다른 값은 string으로 돌아옵니다. |
| `provideIntlayerHTMLComponents(components)`     | `html()` 노드의 커스텀 태그용 컴포넌트를 등록합니다.                                                           |
| `provideIntlayerMarkdownComponents(components)` | `md()` 노드의 커스텀 태그용 컴포넌트를 등록합니다.                                                             |

`useTrustedHTML`과 `provideIntlayerMarkdownComponents`는 `angular-intlayer/markdown`에서도 export됩니다.

[Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/markdown.md) 및 [HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ko/dictionary/html.md) 콘텐츠 문서도 참고하세요.
