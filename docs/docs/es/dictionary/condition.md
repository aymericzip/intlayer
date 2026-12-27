---
createdAt: 2025-02-07
updatedAt: 2026-12-26
priority: 8
title: "Contenido condicional en Intlayer"
description: "Muestra contenido distinto según una condición booleana con el nodo cond() de Intlayer, declarado una vez y resuelto al renderizar."
keywords:
  - Contenido condicional
  - Renderizado dinámico
  - Documentación
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - condition
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Los ejemplos JSON usan la clave `$cond`, que reemplaza a `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historial inicial"
author: aymericzip
---

# Contenido Condicional / Condición en Intlayer

## Cómo Funciona la Condición

La función `cond()` asocia una condición (normalmente un booleano) con contenido. Con React Intlayer o Next Intlayer, el valor que pasas en tiempo de ejecución selecciona el contenido correspondiente.

## Configuración de Contenido Condicional

Declara las condiciones en un archivo de contenido:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { cond, type Dictionary } from "intlayer";

const myConditionalContent = {
  key: "my-key",
  content: {
    myCondition: cond({
      true: "mi contenido cuando es verdadero",
      false: "mi contenido cuando es falso",
      fallback: "mi contenido cuando la condición falla", // Opcional
    }),
  },
} satisfies Dictionary;

export default myConditionalContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myCondition": {
      "$cond": {
        "true": "mi contenido cuando es verdadero",
        "false": "mi contenido cuando es falso",
        "fallback": "mi contenido cuando la condición falla", // Opcional
      },
    },
  },
}
```

> En los archivos `.content.json` y `.content.yaml`, la clave `$cond` declara una condición, como hace `cond()` en TypeScript. Consulta [Nodos de contenido en JSON y YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md#nodos-de-contenido-en-json-y-yaml).

> Sin `fallback`, se usa la última clave declarada cuando la condición no coincide.

## Uso de Contenido Condicional con React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Llama al nodo que devuelve `useIntlayer` (de `react-intlayer`) con una condición:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const ConditionalComponent: FC = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Output: my content when it's true */
          myCondition(true)
        }
      </p>
      <p>
        {
          /* Output: my content when it's false */
          myCondition(false)
        }
      </p>
      <p>
        {
          /* Output: my content when the condition fails */
          myCondition("")
        }
      </p>
      <p>
        {
          /* Output: my content when the condition fails */
          myCondition(undefined)
        }
      </p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

En un Client Component, léelo con `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const ConditionalComponent: FC = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>{myCondition(true)}</p>
      <p>{myCondition(false)}</p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Léelo con `useIntlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myCondition } = useIntlayer("my-key");
</script>

<template>
  <div>
    <p>{{ myCondition(true) }}</p>
    <p>{{ myCondition(false) }}</p>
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
  <p>{$content.myCondition(true)}</p>
  <p>{$content.myCondition(false)}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Léelo con `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const ConditionalComponent: FC = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>{myCondition(true)}</p>
      <p>{myCondition(false)}</p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Léelo con `useIntlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const ConditionalComponent: Component = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>{myCondition(true)}</p>
      <p>{myCondition(false)}</p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Léelo con `useIntlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-conditional",
  template: `
    <div>
      <p>{{ content().myCondition(true) }}</p>
      <p>{{ content().myCondition(false) }}</p>
    </div>
  `,
})
export class ConditionalComponent {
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
  document.getElementById("true-content")!.textContent =
    newContent.myCondition(true);
  document.getElementById("false-content")!.textContent =
    newContent.myCondition(false);
});

// Initial render
document.getElementById("true-content")!.textContent =
  content.myCondition(true);
document.getElementById("false-content")!.textContent =
  content.myCondition(false);
```

  </Tab>
</Tabs>

## Preguntas frecuentes

<FAQ>

<Question title="¿Cómo traduzco un mensaje condicional, como sesión iniciada o cerrada, en React?">

Usa `t()` dentro de cada rama de `cond()` y pasa el booleano desde tu componente:

```ts
status: cond({
  true: t({ en: "Signed in", fr: "Connecté" }),
  false: t({ en: "Signed out", fr: "Déconnecté" }),
});
```

`status(isLoggedIn)` devuelve el texto correspondiente en el idioma actual.

</Question>

<Question title="¿Qué diferencia hay entre `cond()`, `enu()` y `select()` en Intlayer?">

La diferencia está en el valor que pasas. `cond()` recibe un booleano, `enu()` recibe un número y coincide con valores exactos o rangos, y `select()` recibe un string como un estado o un rol. Para variantes masculina y femenina también existe `gender()`. Consulta [enumeration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/enumeration.md) y [select](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/select.md).

</Question>

<Question title="¿Puedo pasar un objeto o una variable de usuario a `cond()`?">

`cond()` espera un booleano, así que convierte antes el valor: `myCondition(Boolean(user))` o `myCondition(items.length > 0)`. Así la comprobación queda en el código de tu aplicación y los dos textos en el archivo de contenido. Cuando hay más de dos estados, como cargando, vacío y listo, `select()` encaja mejor que las condiciones anidadas.

</Question>

</FAQ>

## Recursos Adicionales

- [Documentación de Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/index.md)
- [Documentación de React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_create_react_app.md)
- [Documentación de Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_nextjs_15.md)
