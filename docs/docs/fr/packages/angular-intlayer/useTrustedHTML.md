---
createdAt: 2026-12-22
updatedAt: 2026-12-22
priority: 5
title: "Documentation de useTrustedHTML | angular-intlayer"
description: "Rendez les nœuds html() et md() d’Intlayer dans Angular avec [innerHTML], avec vos propres composants pour les balises personnalisées et sans warning du sanitizer."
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

# Intégration Angular : documentation de `useTrustedHTML`

Le sanitizer de `[innerHTML]` d’Angular retire les balises personnalisées comme `<Callout>`, ainsi que les attributs `id`, `style` et `data-*`. `useTrustedHTML` rend les nœuds `html()` et `md()` de vos dictionnaires comme React : les balises standard gardent leurs attributs, et les balises personnalisées sont rendues avec vos composants.

## Utilisation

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

Appelez `useTrustedHTML()` dans un contexte d’injection, par exemple dans l’initialisation d’un champ.

## Composants des balises personnalisées

Un composant reçoit les attributs de sa balise et son contenu (`children`, en HTML), et retourne du HTML.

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

La sortie d’un composant est considérée comme sûre : échappez les valeurs d’attributs qu’il écrit. Une balise sans composant ne garde que son contenu.

Les composants suivent l’injection de dépendances d’Angular : enregistrez-les à nouveau dans les `providers` d’un composant pour les remplacer dans tous les nœuds en dessous. Ils peuvent aussi remplacer des balises standard, comme `h2` ou `a`.

## Modèle de confiance

- Seuls les nœuds qu’Intlayer construit à partir de vos dictionnaires sont considérés comme sûrs. Toute autre valeur, comme une string venant d’une API ou d’un formulaire, est retournée en string, et Angular la nettoie comme d’habitude.
- Les nœuds sûrs sont quand même nettoyés avant le rendu : `<script>`, `<style>`, `<iframe>`, les gestionnaires d’événements (`onclick`) et les URL `javascript:` sont retirés.
- Pour du HTML saisi par les utilisateurs, filtrez-le avec votre propre allowlist avant de le marquer comme sûr.

## Nœuds de `.use()`

`.use()` retourne un nouveau nœud à chaque appel. Appelé dans le template, il refait le rendu HTML à chaque détection de changements. Gardez le nœud dans un `computed` :

```typescript
styledArticle = computed(() =>
  this.content().article.use({ h2: { class: "text-xl" } })
);
// template: <div [innerHTML]="renderHTML(styledArticle())"></div>
```

## API

| Fonction                                        | Description                                                                                                         |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `useTrustedHTML()`                              | Retourne une fonction qui rend un nœud `html()` ou `md()` pour `[innerHTML]`. Toute autre valeur revient en string. |
| `provideIntlayerHTMLComponents(components)`     | Enregistre les composants des balises personnalisées des nœuds `html()`.                                            |
| `provideIntlayerMarkdownComponents(components)` | Enregistre les composants des balises personnalisées des nœuds `md()`.                                              |

`useTrustedHTML` et `provideIntlayerMarkdownComponents` sont aussi exportés par `angular-intlayer/markdown`.

Voir aussi la documentation des contenus [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/markdown.md) et [HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/html.md).
