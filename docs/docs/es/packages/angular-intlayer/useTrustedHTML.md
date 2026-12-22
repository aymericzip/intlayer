---
createdAt: 2026-12-22
updatedAt: 2026-12-22
priority: 5
title: "Documentación de useTrustedHTML | angular-intlayer"
description: "Renderiza los nodos html() y md() de Intlayer en Angular con [innerHTML], con tus propios componentes para las etiquetas personalizadas y sin warnings del sanitizer."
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

# Integración con Angular: documentación de `useTrustedHTML`

El sanitizer de `[innerHTML]` de Angular elimina las etiquetas personalizadas como `<Callout>` y los atributos `id`, `style` y `data-*`. `useTrustedHTML` renderiza los nodos `html()` y `md()` de tus diccionarios como lo hace React: las etiquetas estándar conservan sus atributos y las personalizadas se renderizan con tus componentes.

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

Llama a `useTrustedHTML()` en un contexto de inyección, por ejemplo al inicializar un campo.

## Componentes para etiquetas personalizadas

Un componente recibe los atributos de su etiqueta y su contenido (`children`, en HTML), y devuelve HTML.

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

La salida de un componente se considera segura: escapa los valores de atributos que escribe. Una etiqueta sin componente solo conserva su contenido.

Los componentes siguen la inyección de dependencias de Angular: regístralos de nuevo en los `providers` de un componente para reemplazarlos en todos los nodos de debajo. También pueden reemplazar etiquetas estándar, como `h2` o `a`.

## Modelo de confianza

- Solo se consideran seguros los nodos que Intlayer construye a partir de tus diccionarios. Cualquier otro valor, como un string de una API o de un formulario, se devuelve como string, y Angular lo sanea como siempre.
- Los nodos seguros se limpian igualmente antes de renderizarse: se eliminan `<script>`, `<style>`, `<iframe>`, los manejadores de eventos (`onclick`) y las URL `javascript:`.
- Para HTML escrito por usuarios, fíltralo con tu propia allowlist antes de marcarlo como seguro.

## Nodos de `.use()`

`.use()` devuelve un nodo nuevo en cada llamada. Si se llama en el template, vuelve a renderizar el HTML en cada detección de cambios. Guarda el nodo en un `computed`:

```typescript
styledArticle = computed(() =>
  this.content().article.use({ h2: { class: "text-xl" } })
);
// template: <div [innerHTML]="renderHTML(styledArticle())"></div>
```

## API

| Función                                         | Descripción                                                                                                               |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `useTrustedHTML()`                              | Devuelve una función que renderiza un nodo `html()` o `md()` para `[innerHTML]`. Cualquier otro valor vuelve como string. |
| `provideIntlayerHTMLComponents(components)`     | Registra los componentes de las etiquetas personalizadas de los nodos `html()`.                                           |
| `provideIntlayerMarkdownComponents(components)` | Registra los componentes de las etiquetas personalizadas de los nodos `md()`.                                             |

`useTrustedHTML` y `provideIntlayerMarkdownComponents` también se exportan desde `angular-intlayer/markdown`.

Consulta también la documentación de contenido [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/markdown.md) y [HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/html.md).
