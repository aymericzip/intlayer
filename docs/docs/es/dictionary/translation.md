---
createdAt: 2024-08-11
updatedAt: 2026-12-26
priority: 8
title: "Contenido traducido: la función t()"
description: "Declara traducciones por locale con la función t() de Intlayer, con tipado que señala las locales que faltan en el build."
keywords:
  - Traducción
  - Internacionalización
  - Documentación
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - translation
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Los ejemplos JSON usan la clave `$t`, que reemplaza a `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historial inicial"
author: aymericzip
---

# Traducción

## Definiendo Traducciones

`t` declara contenido en varios idiomas. TypeScript genera un error si falta una traducción.

Ejemplo:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

interface Content {
  welcomeMessage: string;
}

export default {
  key: "multi-lang",
  content: {
    welcomeMessage: t({
      en: "Welcome to our application",
      fr: "Bienvenue dans notre application",
      es: "Bienvenido a nuestra aplicación",
    }),
  },
} satisfies Dictionary<Content>;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "multi-lang",
  "content": {
    "welcomeMessage": {
      "$t": {
        "en": "Welcome to our application",
        "fr": "Bienvenue dans notre application",
        "es": "Bienvenido a nuestra aplicación"
      }
    }
  }
}
```

> En los archivos `.content.json` y `.content.yaml`, la clave `$t` declara una traducción, como hace `t()` en TypeScript. Consulta [Nodos de contenido en JSON y YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md#nodos-de-contenido-en-json-y-yaml).

## Configuración de Locales

Define los idiomas soportados en `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

## Uso de Traducciones en Componentes React

<Tabs group="framework">
  <Tab label="React" value="react">

En componentes React, con `react-intlayer`:

```jsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const MyComponent: FC = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

El componente muestra la traducción del locale actual.

  </Tab>
  <Tab label="Next.js" value="nextjs">

Con `next-intlayer`, en React Server Components o Client Components. Ejemplo de Client Component:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const MyComponent: FC = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

En componentes Vue, con `vue-intlayer`:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const content = useIntlayer("multi-lang");
</script>

<template>
  <div>
    <p>{{ content.welcomeMessage }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

El hook devuelve un store de Svelte. En componentes Svelte, con `svelte-intlayer`:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("multi-lang");
</script>

<div>
  <p>{$content.welcomeMessage}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

En componentes Preact, con `preact-intlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const MyComponent: FC = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

En componentes SolidJS, con `solid-intlayer`:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const MyComponent: Component = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

En componentes Angular, con `angular-intlayer`:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-my-component",
  template: `
    <div>
      <p>{{ content().welcomeMessage }}</p>
    </div>
  `,
})
export class MyComponent {
  content = useIntlayer("multi-lang");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Con `vanilla-intlayer`, suscríbete a los cambios de contenido:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("multi-lang").onChange((newContent) => {
  document.getElementById("welcome-message")!.textContent = String(
    newContent.welcomeMessage
  );
});

// Initial render
document.getElementById("welcome-message")!.textContent = String(
  content.welcomeMessage
);
```

  </Tab>
</Tabs>

## Preguntas frecuentes

<FAQ>

<Question title="¿Qué ocurre si falta la traducción de un idioma en Intlayer?">

TypeScript informa de un error por cualquier idioma obligatorio que falte. Por defecto, todos los idiomas de `locales` son obligatorios, y puedes reducir la lista con `requiredLocales` o relajar la comprobación con `strictMode`. En tiempo de ejecución, Intlayer recurre al idioma por defecto, así que el usuario sigue viendo contenido. Consulta la [referencia de configuración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/configuration.md).

</Question>

<Question title="¿La función `t()` de Intlayer puede traducir objetos y arrays, y no solo strings?">

Sí. Cada idioma de un nodo `t()` puede contener un string, un objeto, un array u otro nodo de contenido como `plural()` o `gender()`. Mantén la misma estructura en todos los idiomas para que el valor que lees en tu componente siga tipado. En objetos traducidos parcialmente, Intlayer completa las claves que faltan desde el idioma de fallback.

</Question>

<Question title="¿Cómo gestiono variantes regionales como `en-GB` o `fr-CA` en Intlayer?">

Declara el idioma regional en `locales` y añade su clave a `t()`. Intlayer busca primero el idioma exacto (`en-GB`), luego el idioma base (`en`) y luego el idioma por defecto. Con contenido de tipo objeto, una entrada regional puede incluir solo las claves que difieren, y las demás vienen de `en`. Si la variante es un idioma obligatorio, TypeScript sigue esperando su clave.

</Question>

</FAQ>
