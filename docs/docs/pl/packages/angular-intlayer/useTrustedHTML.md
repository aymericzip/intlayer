---
createdAt: 2026-12-22
updatedAt: 2026-12-22
priority: 5
title: "Dokumentacja useTrustedHTML | angular-intlayer"
description: "Renderuj węzły html() i md() Intlayer w Angularze przez [innerHTML], z własnymi komponentami dla custom tagów i bez ostrzeżeń sanitizera."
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

# Integracja z Angularem: dokumentacja `useTrustedHTML`

Sanitizer `[innerHTML]` w Angularze usuwa własne tagi, takie jak `<Callout>`, oraz atrybuty `id`, `style` i `data-*`. `useTrustedHTML` renderuje węzły `html()` i `md()` twoich słowników tak jak React: standardowe tagi zachowują atrybuty, a własne tagi renderują się twoimi komponentami.

## Użycie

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

Wywołuj `useTrustedHTML()` w injection context, na przykład w inicjalizacji pola.

## Komponenty dla własnych tagów

Komponent dostaje atrybuty swojego tagu i jego zawartość (`children`, jako HTML), a zwraca HTML.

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

Wynik komponentu jest traktowany jako zaufany: escapuj wartości atrybutów, które zapisuje. Tag bez komponentu zachowuje tylko swoją zawartość.

Komponenty działają zgodnie z dependency injection Angulara: zarejestruj je ponownie w `providers` komponentu, aby zastąpić je we wszystkich węzłach poniżej. Mogą też zastępować standardowe tagi, takie jak `h2` czy `a`.

## Model zaufania

- Zaufane są tylko węzły, które Intlayer buduje z twoich słowników. Każda inna wartość, na przykład string z API lub formularza, wraca jako string, a Angular oczyszcza go jak zwykle.
- Zaufane węzły i tak są czyszczone przed renderowaniem: `<script>`, `<style>`, `<iframe>`, handlery zdarzeń (`onclick`) i adresy `javascript:` są usuwane.
- HTML wpisany przez użytkowników przefiltruj własną allowlistą, zanim oznaczysz go jako bezpieczny.

## Węzły z `.use()`

`.use()` zwraca nowy węzeł przy każdym wywołaniu. Wywołane w szablonie renderuje HTML ponownie przy każdym change detection. Trzymaj węzeł w `computed`:

```typescript
styledArticle = computed(() =>
  this.content().article.use({ h2: { class: "text-xl" } })
);
// template: <div [innerHTML]="renderHTML(styledArticle())"></div>
```

## API

| Funkcja                                         | Opis                                                                                                               |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `useTrustedHTML()`                              | Zwraca funkcję, która renderuje węzeł `html()` lub `md()` dla `[innerHTML]`. Każda inna wartość wraca jako string. |
| `provideIntlayerHTMLComponents(components)`     | Rejestruje komponenty własnych tagów węzłów `html()`.                                                              |
| `provideIntlayerMarkdownComponents(components)` | Rejestruje komponenty własnych tagów węzłów `md()`.                                                                |

`useTrustedHTML` i `provideIntlayerMarkdownComponents` są też eksportowane z `angular-intlayer/markdown`.

Zobacz też dokumentację treści [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/markdown.md) i [HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/dictionary/html.md).
