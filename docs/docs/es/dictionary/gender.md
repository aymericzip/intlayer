---
createdAt: 2025-07-27
updatedAt: 2026-12-26
priority: 8
title: "Contenido según el género en Intlayer"
description: "Adapta los mensajes al género del lector con el nodo gender() de Intlayer: variantes masculina, femenina y por defecto en un solo lugar."
keywords:
  - Contenido Basado en Género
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
  - gender
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Los ejemplos JSON usan la clave `$gender`, que reemplaza a `nodeType`"
  - version: 5.7.2
    date: 2025-07-27
    changes: "Introducción de contenido basado en género"
author: aymericzip
---

# Contenido Basado en Género / Género en Intlayer

## Cómo Funciona el Género

La función `gender()` asocia valores de género (`male`, `female`) con contenido. Con React Intlayer o Next Intlayer, el género que pasas en tiempo de ejecución selecciona el contenido correspondiente.

## Configuración de Contenido Basado en Género

Declara las variantes de género en un archivo de contenido:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { gender, type Dictionary } from "intlayer";

const myGenderContent = {
  key: "my-key",
  content: {
    myGender: gender({
      male: "mi contenido para usuarios masculinos",
      female: "mi contenido para usuarias femeninas",
      fallback: "mi contenido cuando el género no está especificado", // Opcional
    }),
  },
} satisfies Dictionary;

export default myGenderContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myGender": {
      "$gender": {
        "male": "mi contenido para usuarios masculinos",
        "female": "mi contenido para usuarias femeninas",
        "fallback": "mi contenido cuando el género no está especificado", // Opcional
      },
    },
  },
}
```

> En los archivos `.content.json` y `.content.yaml`, la clave `$gender` declara un nodo de género, como hace `gender()` en TypeScript. Consulta [Nodos de contenido en JSON y YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md#nodos-de-contenido-en-json-y-yaml).

> Sin `fallback`, se usa la última clave declarada cuando el género falta o es desconocido.

## Uso de contenido basado en género con React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Llama al nodo que devuelve `useIntlayer` (de `react-intlayer`) con un género:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Output: my content for male users */
          myGender("male")
        }
      </p>
      <p>
        {
          /* Output: my content for female users */
          myGender("female")
        }
      </p>
      <p>
        {
          /* Output: my content for male users */
          myGender("m")
        }
      </p>
      <p>
        {
          /* Output: my content for female users */
          myGender("f")
        }
      </p>
      <p>
        {
          /* Output: my content when gender is not specified */
          myGender("")
        }
      </p>
      <p>
        {
          /* Output: my content when gender is not specified */
          myGender(undefined)
        }
      </p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

En un Client Component, léelo con `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Léelo con `useIntlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myGender } = useIntlayer("my-key");
</script>

<template>
  <div>
    <p>{{ myGender("male") }}</p>
    <p>{{ myGender("female") }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Léelo con `useIntlayer` y accede al store con `$`:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("my-key");
</script>

<div>
  <p>{$content.myGender("male")}</p>
  <p>{$content.myGender("female")}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Léelo con `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Léelo con `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const GenderComponent: Component = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Léelo con `useIntlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-gender",
  template: `
    <div>
      <p>{{ content().myGender("male") }}</p>
      <p>{{ content().myGender("female") }}</p>
    </div>
  `,
})
export class GenderComponent {
  content = useIntlayer("my-key");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Con `vanilla-intlayer`, léelo con `useIntlayer`:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("my-key").onChange((newContent) => {
  document.getElementById("gender-male")!.textContent =
    newContent.myGender("male");
  document.getElementById("gender-female")!.textContent =
    newContent.myGender("female");
});

// Initial render
document.getElementById("gender-male")!.textContent = content.myGender("male");
document.getElementById("gender-female")!.textContent =
  content.myGender("female");
```

  </Tab>
</Tabs>

## Preguntas frecuentes

<FAQ>

<Question title="¿Cómo gestiono un género no binario o desconocido en Intlayer?">

El nodo `gender()` reconoce `male`, `female` y `fallback`. Escribe una frase de género neutro en `fallback`, que se usa cuando el género falta o se desconoce. Si tu producto almacena más valores y cada uno necesita su propio texto, usa un [nodo `select()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/select.md), que acepta cualquier caso de tipo string.

</Question>

<Question title="¿Cómo traduzco mensajes con género al francés, al español y a otros idiomas?">

Pon `t()` dentro de cada caso de género. Los idiomas que no flexionan la frase repiten el mismo texto:

```ts
welcome: gender({
  male: t({ en: "Welcome", fr: "Bienvenu" }),
  female: t({ en: "Welcome", fr: "Bienvenue" }),
  fallback: t({ en: "Welcome", fr: "Bienvenue à vous" }),
});
```

</Question>

<Question title="¿Puedo combinar el género con una variable como el nombre del usuario?">

Sí. Declara cada caso con [`insert()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/insertion.md), por ejemplo `female: insert("{{name}} updated her profile")`. En tu componente, selecciona primero el género y después pasa los valores: `profileUpdate("female")({ name: "Alice" })`. También puedes envolver `t()` dentro de `insert()` para traducir cada caso.

</Question>

</FAQ>

## Recursos Adicionales

- [Documentación de Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/index.md)
- [Documentación de React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_create_react_app.md)
- [Documentación de Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_nextjs_15.md)
