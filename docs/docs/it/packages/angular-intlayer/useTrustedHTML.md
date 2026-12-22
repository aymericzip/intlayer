---
createdAt: 2026-12-22
updatedAt: 2026-12-22
priority: 5
title: "Documentazione di useTrustedHTML | angular-intlayer"
description: "Renderizza i nodi html() e md() di Intlayer in Angular con [innerHTML], con i tuoi componenti per i tag personalizzati e senza warning del sanitizer."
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

# Integrazione Angular: documentazione di `useTrustedHTML`

Il sanitizer di `[innerHTML]` di Angular rimuove i tag personalizzati come `<Callout>` e gli attributi `id`, `style` e `data-*`. `useTrustedHTML` renderizza i nodi `html()` e `md()` dei tuoi dizionari come fa React: i tag standard mantengono i loro attributi e quelli personalizzati vengono renderizzati con i tuoi componenti.

## Utilizzo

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

Chiama `useTrustedHTML()` in un contesto di injection, per esempio nell’inizializzazione di un campo.

## Componenti per i tag personalizzati

Un componente riceve gli attributi del suo tag e il suo contenuto (`children`, in HTML), e restituisce HTML.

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

L’output di un componente è considerato sicuro: esegui l’escape dei valori degli attributi che scrive. Un tag senza componente mantiene solo il suo contenuto.

I componenti seguono la dependency injection di Angular: registrali di nuovo nei `providers` di un componente per sostituirli in tutti i nodi sottostanti. Possono anche sostituire tag standard, come `h2` o `a`.

## Modello di fiducia

- Solo i nodi che Intlayer costruisce dai tuoi dizionari sono considerati sicuri. Qualsiasi altro valore, come una string da un’API o da un form, viene restituito come string e Angular lo sanifica come al solito.
- Anche i nodi sicuri vengono ripuliti prima del rendering: `<script>`, `<style>`, `<iframe>`, gli event handler (`onclick`) e gli URL `javascript:` vengono rimossi.
- Per l’HTML scritto dagli utenti, filtralo con la tua allowlist prima di marcarlo come sicuro.

## Nodi di `.use()`

`.use()` restituisce un nuovo nodo a ogni chiamata. Chiamato nel template, renderizza di nuovo l’HTML a ogni change detection. Tieni il nodo in un `computed`:

```typescript
styledArticle = computed(() =>
  this.content().article.use({ h2: { class: "text-xl" } })
);
// template: <div [innerHTML]="renderHTML(styledArticle())"></div>
```

## API

| Funzione                                        | Descrizione                                                                                                                    |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `useTrustedHTML()`                              | Restituisce una funzione che renderizza un nodo `html()` o `md()` per `[innerHTML]`. Qualsiasi altro valore torna come string. |
| `provideIntlayerHTMLComponents(components)`     | Registra i componenti dei tag personalizzati dei nodi `html()`.                                                                |
| `provideIntlayerMarkdownComponents(components)` | Registra i componenti dei tag personalizzati dei nodi `md()`.                                                                  |

`useTrustedHTML` e `provideIntlayerMarkdownComponents` sono esportati anche da `angular-intlayer/markdown`.

Vedi anche la documentazione dei contenuti [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/markdown.md) e [HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/it/dictionary/html.md).
