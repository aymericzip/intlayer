---
createdAt: 2026-12-22
updatedAt: 2026-12-22
priority: 5
title: "useTrustedHTML Dokumentation | angular-intlayer"
description: "Rendern Sie html()- und md()-Knoten von Intlayer in Angular mit [innerHTML], mit eigenen Komponenten für Custom Tags und ohne Sanitizer-Warnung."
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

# Angular-Integration: Dokumentation zu `useTrustedHTML`

Der `[innerHTML]`-Sanitizer von Angular entfernt eigene Tags wie `<Callout>` sowie die Attribute `id`, `style` und `data-*`. `useTrustedHTML` rendert die `html()`- und `md()`-Knoten Ihrer Dictionaries wie React: Standard-Tags behalten ihre Attribute, eigene Tags werden mit Ihren Komponenten gerendert.

## Verwendung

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

Rufen Sie `useTrustedHTML()` in einem Injection Context auf, etwa in einem Feld-Initializer.

## Komponenten für eigene Tags

Eine Komponente erhält die Attribute ihres Tags und dessen Inhalt (`children`, als HTML) und gibt HTML zurück.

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

Die Ausgabe einer Komponente gilt als vertrauenswürdig: Escapen Sie die Attributwerte, die sie schreibt. Ein Tag ohne Komponente behält nur seinen Inhalt.

Die Komponenten folgen der Dependency Injection von Angular: Registrieren Sie sie erneut in den `providers` einer Komponente, um sie für alle Knoten darunter zu ersetzen. Sie können auch Standard-Tags wie `h2` oder `a` ersetzen.

## Vertrauensmodell

- Nur die Knoten, die Intlayer aus Ihren Dictionaries baut, gelten als vertrauenswürdig. Jeder andere Wert, etwa ein String aus einer API oder einem Formular, wird als String zurückgegeben, und Angular bereinigt ihn wie gewohnt.
- Auch vertrauenswürdige Knoten werden vor dem Rendern bereinigt: `<script>`, `<style>`, `<iframe>`, Event-Handler (`onclick`) und `javascript:`-URLs werden entfernt.
- HTML, das Nutzer eingeben, filtern Sie mit Ihrer eigenen Allowlist, bevor Sie es als sicher markieren.

## Knoten aus `.use()`

`.use()` gibt bei jedem Aufruf einen neuen Knoten zurück. Im Template aufgerufen, rendert es das HTML bei jeder Change Detection neu. Halten Sie den Knoten in einem `computed`:

```typescript
styledArticle = computed(() =>
  this.content().article.use({ h2: { class: "text-xl" } })
);
// template: <div [innerHTML]="renderHTML(styledArticle())"></div>
```

## API

| Funktion                                        | Beschreibung                                                                                                                            |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `useTrustedHTML()`                              | Gibt eine Funktion zurück, die einen `html()`- oder `md()`-Knoten für `[innerHTML]` rendert. Jeder andere Wert kommt als String zurück. |
| `provideIntlayerHTMLComponents(components)`     | Registriert die Komponenten der eigenen Tags von `html()`-Knoten.                                                                       |
| `provideIntlayerMarkdownComponents(components)` | Registriert die Komponenten der eigenen Tags von `md()`-Knoten.                                                                         |

`useTrustedHTML` und `provideIntlayerMarkdownComponents` werden auch von `angular-intlayer/markdown` exportiert.

Siehe auch die Dokumentation zu [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/markdown.md)- und [HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/de/dictionary/html.md)-Inhalten.
