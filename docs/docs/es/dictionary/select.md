---
createdAt: 2026-07-30
updatedAt: 2026-12-26
priority: 8
title: "Contenido por selección en Intlayer"
description: "Elige contenido a partir de un valor de texto con el nodo select de Intlayer, una alternativa tipo switch para estados, roles o variantes."
keywords:
  - Contenido Basado en Selección
  - Contenido Switch
  - ICU select
  - Renderizado Dinámico
  - Documentación
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - select
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Los ejemplos JSON usan la clave `$select`, que reemplaza a `nodeType`"
  - version: 9.1.0
    date: 2026-07-30
    changes: "Introducir contenido basado en selección"
author: aymericzip
---

# Contenido Basado en Selección / Select en Intlayer

## Cómo funciona Select

La función `select` asigna contenido a cadenas arbitrarias, como un mensaje ICU `{value, select, …}` o una sentencia `switch`.

Usa `select` cuando el discriminante es una cadena de formato libre: un estado, un plan, una plataforma, un rol. Para los demás discriminantes, Intlayer proporciona nodos dedicados:

| Discriminante         | Nodo       |
| --------------------- | ---------- |
| Una cantidad          | `enu()`    |
| Un booleano           | `cond()`   |
| Un género             | `gender()` |
| Cualquier otra cadena | `select()` |

## Configurando el Contenido Basado en Selección

Declare los casos en un archivo de contenido:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { select, type Dictionary } from "intlayer";

const myPostContent = {
  key: "my-key",
  content: {
    publishStatus: select({
      draft: "This post is a draft",
      published: "This post is live",
      scheduled: "This post is scheduled",
      fallback: "Unknown status", // Opcional
    }),
  },
} satisfies Dictionary;

export default myPostContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "publishStatus": {
      "$select": {
        "draft": "This post is a draft",
        "published": "This post is live",
        "scheduled": "This post is scheduled",
        "fallback": "Unknown status", // Opcional
      },
    },
  },
}
```

> En los archivos `.content.json` y `.content.yaml`, la clave `$select` declara un nodo de selección, como hace `select()` en TypeScript. Consulta [Nodos de contenido en JSON y YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md#nodos-de-contenido-en-json-y-yaml).

> Sin `fallback`, un valor sin coincidencia devuelve el caso `other` si está declarado; si no, el último caso declarado. Igual que en `cond()` y `gender()`.

### Seguridad de tipos

El argumento aceptado se infiere de los casos declarados:

- Sin un `fallback`, solo se aceptan los casos declarados: un error tipográfico es un error de tipo.
- Con un `fallback`, se acepta cualquier cadena (el fallback cubre los valores no coincidentes) mientras los casos declarados siguen autocompletándose.

## ¿Por qué no un objeto simple?

Es tentador declarar un objeto simple e indexarlo con el valor de tiempo de ejecución:

```tsx
// ❌ No hagas esto
const { publishStatus } = useIntlayer("my-key");

return <p>{publishStatus[publishType]}</p>;
```

El compilador de Intlayer analiza tu fuente para eliminar el contenido no utilizado y minificar las claves restantes. Un acceso computado dinámico (`obj[expr]`) no se puede resolver estáticamente, por lo que toda la rama se marca como opaca: se mantiene en el paquete y sus claves permanecen sin minificar.

Con `select()`, la resolución del caso ocurre dentro de una llamada de función en lugar de como un acceso a una propiedad. El compilador ve un solo acceso de campo estático y optimiza el nodo exactamente como `enu()`, `cond()` o `gender()`:

```tsx
// ✅ Haz esto
const { publishStatus } = useIntlayer("my-key");

return <p>{publishStatus(publishType)}</p>;
```

## Usando Contenido Basado en Selección

<Tabs group="framework">
  <Tab label="React" value="react">

Pase el valor al nodo devuelto por `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const PostStatus: FC = () => {
  const { publishStatus } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Salida: This post is a draft */
          publishStatus("draft")
        }
      </p>
      <p>
        {
          /* Salida: This post is live */
          publishStatus("published")
        }
      </p>
      <p>
        {
          /* Salida: Unknown status */
          publishStatus("Archived")
        }
      </p>
    </div>
  );
};

export default PostStatus;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Pase el valor al nodo devuelto por `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const PostStatus: FC = () => {
  const { publishStatus } = useIntlayer("my-key");

  return (
    <div>
      <p>{publishStatus("draft")}</p>
      <p>{publishStatus("published")}</p>
    </div>
  );
};

export default PostStatus;
```

  </Tab>
  <Tab label="Vue" value="vue">

Pase el valor al nodo devuelto por `useIntlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { publishStatus } = useIntlayer("my-key");
</script>

<template>
  <div>
    <p>{{ publishStatus("draft") }}</p>
    <p>{{ publishStatus("published") }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Al store se accede con `$`. Pase el valor al nodo devuelto por `useIntlayer`:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("my-key");
</script>

<div>
  <p>{$content.publishStatus("draft")}</p>
  <p>{$content.publishStatus("published")}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Pase el valor al nodo devuelto por `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const PostStatus: FC = () => {
  const { publishStatus } = useIntlayer("my-key");

  return (
    <div>
      <p>{publishStatus("draft")}</p>
      <p>{publishStatus("published")}</p>
    </div>
  );
};

export default PostStatus;
```

  </Tab>
  <Tab label="Solid" value="solid">

Pase el valor al nodo devuelto por `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const PostStatus: Component = () => {
  const { publishStatus } = useIntlayer("my-key");

  return (
    <div>
      <p>{publishStatus("draft")}</p>
      <p>{publishStatus("published")}</p>
    </div>
  );
};

export default PostStatus;
```

  </Tab>
  <Tab label="Angular" value="angular">

Pase el valor al nodo devuelto por `useIntlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-post-status",
  template: `
    <div>
      <p>{{ content().publishStatus("draft") }}</p>
      <p>{{ content().publishStatus("published") }}</p>
    </div>
  `,
})
export class PostStatusComponent {
  content = useIntlayer("my-key");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Pase el valor al nodo devuelto por `useIntlayer`:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("my-key").onChange((newContent) => {
  document.getElementById("status")!.textContent =
    newContent.publishStatus("draft");
});

// Renderizado inicial
document.getElementById("status")!.textContent = content.publishStatus("draft");
```

  </Tab>
</Tabs>

## Combinando Select con Otros Nodos

Cada caso contiene un nodo de contenido completo, por lo que `select` se compone con `t()`, `insert()`, `md()` y los demás:

```typescript fileName="**/*.content.ts" codeFormat="typescript"
import { insert, select, t, type Dictionary } from "intlayer";

const myPostContent = {
  key: "my-key",
  content: {
    publishStatus: select({
      draft: insert(
        t({
          en: "{{name}} saved a draft",
          fr: "{{name}} a enregistré un brouillon",
          es: "{{name}} guardó un borrador",
        })
      ),
      published: insert(
        t({
          en: "{{name}} published the post",
          fr: "{{name}} a publié l’article",
          es: "{{name}} publicó el artículo",
        })
      ),
      fallback: insert(
        t({
          en: "{{name}} updated the post",
          fr: "{{name}} a mis à jour l’article",
          es: "{{name}} actualizó el artículo",
        })
      ),
    }),
  },
} satisfies Dictionary;

export default myPostContent;
```

```tsx
publishStatus("draft")({ name: "Alice" }); // Salida: Alice guardó un borrador
```

## Migrando desde ICU `select`

Los mensajes que usan el argumento ICU `select` se importan como nodos `select`:

```text
{publishType, select, draft {draft} published {published} other {Unknown}}
```

se convierte en

```typescript
select(
  {
    draft: "draft",
    published: "published",
    fallback: "Unknown",
  },
  "publishType"
);
```

El caso ICU `other` pasa a llamarse `fallback`, que es el nombre canónico de Intlayer para el caso general. El segundo argumento de `select()`, o el atributo `$variable` en un archivo `.content.json`, registra el nombre de la variable ICU, para que el mensaje regrese exactamente al mismo string ICU cuando se exporte:

```json
{
  "$select": {
    "draft": "draft",
    "published": "published",
    "fallback": "Unknown"
  },
  "$variable": "publishType"
}
```

> Un ICU `select` cuyos casos son valores de género (`male` / `female` / `other`) se importa en su lugar como un nodo [`gender`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/gender.md).

- [`gender`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/gender.md)

## Preguntas frecuentes

<FAQ>

<Question title="¿Cómo traduzco en React un estado o un valor enum de mi API?">

Declara un caso de `select()` por valor, con `t()` dentro de cada uno, y llama al nodo con el valor recibido, como en `publishStatus(post.status)`. Si TypeScript tipa ese valor como un `string` genérico, añade un caso `fallback`: el nodo acepta entonces cualquier string y muestra el texto de fallback para los valores que no has declarado.

</Question>

<Question title="¿Puedo seleccionar contenido según dos valores, como un rol y un estado?">

Sí. Anida un `select()` dentro de los casos de otro y llama al resultado una vez por valor, primero el externo:

```ts
// content: select({ admin: select({ draft: "Publish" }), fallback: select({ draft: "Wait for review" }) })
action(role)(status);
```

Cada nivel tiene sus propios casos y su propio `fallback`.

</Question>

</FAQ>

## Recursos Adicionales

- [Documentación CLI de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/index.md)
- [Documentación React de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_create_react_app.md)
- [Documentación Next de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_nextjs_15.md)
