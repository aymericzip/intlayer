---
createdAt: 2026-12-22
updatedAt: 2026-12-22
priority: 5
title: "Documentação do useTrustedHTML | angular-intlayer"
description: "Renderize os nós html() e md() do Intlayer no Angular com [innerHTML], com seus próprios componentes para tags personalizadas e sem warning do sanitizer."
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

# Integração com Angular: documentação do `useTrustedHTML`

O sanitizer do `[innerHTML]` do Angular remove tags personalizadas como `<Callout>` e os atributos `id`, `style` e `data-*`. `useTrustedHTML` renderiza os nós `html()` e `md()` dos seus dicionários como o React faz: as tags padrão mantêm seus atributos e as personalizadas são renderizadas com seus componentes.

## Uso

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

Chame `useTrustedHTML()` em um contexto de injeção, por exemplo na inicialização de um campo.

## Componentes para tags personalizadas

Um componente recebe os atributos da sua tag e o seu conteúdo (`children`, em HTML), e retorna HTML.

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

A saída de um componente é considerada segura: escape os valores de atributos que ele escreve. Uma tag sem componente mantém só o seu conteúdo.

Os componentes seguem a injeção de dependências do Angular: registre-os de novo nos `providers` de um componente para substituí-los em todos os nós abaixo dele. Eles também podem substituir tags padrão, como `h2` ou `a`.

## Modelo de confiança

- Só os nós que o Intlayer constrói a partir dos seus dicionários são considerados seguros. Qualquer outro valor, como uma string vinda de uma API ou de um formulário, é retornado como string, e o Angular o sanitiza como de costume.
- Os nós seguros ainda são limpos antes de renderizar: `<script>`, `<style>`, `<iframe>`, handlers de eventos (`onclick`) e URLs `javascript:` são removidos.
- Para HTML digitado por usuários, filtre-o com a sua própria allowlist antes de marcá-lo como seguro.

## Nós de `.use()`

`.use()` retorna um novo nó a cada chamada. Chamado no template, ele renderiza o HTML de novo a cada detecção de mudanças. Guarde o nó em um `computed`:

```typescript
styledArticle = computed(() =>
  this.content().article.use({ h2: { class: "text-xl" } })
);
// template: <div [innerHTML]="renderHTML(styledArticle())"></div>
```

## API

| Função                                          | Descrição                                                                                                             |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `useTrustedHTML()`                              | Retorna uma função que renderiza um nó `html()` ou `md()` para `[innerHTML]`. Qualquer outro valor volta como string. |
| `provideIntlayerHTMLComponents(components)`     | Registra os componentes das tags personalizadas dos nós `html()`.                                                     |
| `provideIntlayerMarkdownComponents(components)` | Registra os componentes das tags personalizadas dos nós `md()`.                                                       |

`useTrustedHTML` e `provideIntlayerMarkdownComponents` também são exportados por `angular-intlayer/markdown`.

Veja também a documentação de conteúdo [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/markdown.md) e [HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/html.md).
