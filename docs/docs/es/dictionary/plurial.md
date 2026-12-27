---
createdAt: 2026-05-04
updatedAt: 2026-12-26
priority: 8
title: "Contenido plural: reglas de plural CLDR"
description: "Declara plurales adaptados a cada locale en Intlayer con las categorías CLDR (zero, one, two, few, many, other), resueltas a partir de un número."
keywords:
  - Plural
  - Pluralización
  - CLDR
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
  - plural
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Los ejemplos JSON usan la clave `$plural`, que reemplaza a `nodeType`"
  - version: 8.8.0
    date: 2026-05-04
    changes: "Init history"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2357s
---

# Contenido en Plural / El plural en Intlayer

<iframe title="Todo sobre i18n: la guía completa de la internacionalización web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2357&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Cómo funciona el plural

La función `plural` asigna contenido a las categorías CLDR (`zero`, `one`, `two`, `few`, `many`, `other`). Intlayer elige la categoría según la configuración regional activa y una cantidad, mediante [`Intl.PluralRules`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules).

A diferencia de [`enu`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/enumeration.md), que selecciona el contenido en función de rangos numéricos que tú mismo defines, `plural` delega la selección a las reglas de CLDR. Esto es lo que lo hace escalable a idiomas con reglas de pluralización complejas, como el ruso, el polaco, el árabe o el galés, sin tener que escribir a mano lógica de módulo.

- [`enu`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/enumeration.md)

## Cuándo usar `plural` vs `enu`

| Caso de uso                                                               | Helper   |
| ------------------------------------------------------------------------- | -------- |
| Formas plurales gramaticales según la locale (una manzana / dos manzanas) | `plural` |
| Rangos numéricos personalizados (`<5`, `>=10`) o categorías fuera de CLDR | `enu`    |

Si solo apunta al inglés (que solo tiene `one` / `other`), cualquiera funciona. Para cualquier idioma con distinciones `few` / `many` / `two`, prefiera `plural`.

## Configuración del contenido en plural

Declare las categorías con `plural`. `other` es obligatoria: es el respaldo para cualquier categoría que omita.

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { plural, t, type Dictionary } from "intlayer";

const openingsContent = {
  key: "total-openings",
  content: {
    totalOpenings: t({
      en: plural({
        one: "{{count}} opening",
        other: "{{count}} openings",
      }),
      es: plural({
        one: "{{count}} vacante",
        other: "{{count}} vacantes",
      }),
    }),
  },
} satisfies Dictionary;

export default openingsContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "total-openings",
  "content": {
    "totalOpenings": {
      "$t": {
        "en": {
          "$plural": {
            "one": "{{count}} opening",
            "other": "{{count}} openings"
          }
        },
        "es": {
          "$plural": {
            "one": "{{count}} vacante",
            "other": "{{count}} vacantes"
          }
        }
      }
    }
  }
}
```

> En los archivos `.content.json` y `.content.yaml`, la clave `$plural` declara un nodo de plural, como hace `plural()` en TypeScript. Consulta [Nodos de contenido en JSON y YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/content_file.md#nodos-de-contenido-en-json-y-yaml).

> Las categorías admitidas son `zero`, `one`, `two`, `few`, `many`, `other`. Solo necesitas declarar las categorías que utiliza tu idioma de destino; Intlayer recurre a `other` cuando no coincide ninguna categoría específica.
>
> El marcador de posición `{{count}}` se reemplaza automáticamente con el conteo que pases en runtime. También puedes incluir otros marcadores de posición (consulta [Marcadores de posición personalizados](#custom-placeholders) a continuación).

## Uso de contenido en plural con React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Llame al nodo devuelto por `useIntlayer` con una cantidad:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Llame al nodo devuelto por `useIntlayer` con una cantidad:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Llame al nodo devuelto por `useIntlayer` con una cantidad:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

defineProps<{ count: number }>();

const { totalOpenings } = useIntlayer("total-openings");
</script>

<template>
  <div>
    <p>{{ totalOpenings(count) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Al store se accede con `$`. Llame al nodo devuelto por `useIntlayer` con una cantidad:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

export let count: number;

const content = useIntlayer("total-openings");
</script>

<div>
  <p>{$content.totalOpenings(count)}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Llame al nodo devuelto por `useIntlayer` con una cantidad:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      {/* En inglés:                                   */}
      {/*  count=0  → "0 openings"   (other)           */}
      {/*  count=1  → "1 opening"    (one)             */}
      {/*  count=2  → "2 openings"   (other)           */}
      {/*  count=21 → "21 openings"  (other)           */}
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Llame al nodo devuelto por `useIntlayer` con una cantidad:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const OpeningsComponent: Component<{ count: number }> = (props) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(props.count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Llame al nodo devuelto por `useIntlayer` con una cantidad:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component, Input } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-openings",
  template: `
    <div>
      <p>{{ content().totalOpenings(count) }}</p>
    </div>
  `,
})
export class OpeningsComponent {
  @Input() count!: number;

  content = useIntlayer("total-openings");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Llame al nodo devuelto por `useIntlayer` con una cantidad:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("total-openings").onChange((newContent) => {
  document.getElementById("openings")!.textContent =
    newContent.totalOpenings(5);
});

// Initial render
document.getElementById("openings")!.textContent = content.totalOpenings(5);
```

Puedes llamar a la función devuelta de dos maneras equivalentes:

```tsx
totalOpenings(21); // forma abreviada: solo conteo
totalOpenings({ count: 21 }); // forma explícita
```

  </Tab>
</Tabs>

## Marcadores de posición personalizados

Las cadenas en plural pueden incluir marcadores de posición distintos de `{{count}}`. Pásalos en forma de objeto junto con `count`:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { plural, type Dictionary } from "intlayer";

const inboxContent = {
  key: "inbox-summary",
  content: {
    summary: plural({
      one: "{{name}}, tienes {{count}} mensaje nuevo",
      other: "{{name}}, tienes {{count}} mensajes nuevos",
    }),
  },
} satisfies Dictionary;

export default inboxContent;
```

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
const { summary } = useIntlayer("inbox-summary");

summary({ count: 1, name: "Alice" });
// → "Alice, tienes 1 mensaje nuevo"

summary({ count: 7, name: "Alice" });
// → "Alice, tienes 7 mensajes nuevos"
```

## Categorías CLDR de un vistazo

Diferentes idiomas utilizan diferentes subconjuntos de las categorías CLDR. Algunos casos comunes:

| Idioma          | Categorías utilizadas                        |
| --------------- | -------------------------------------------- |
| Inglés (`en`)   | `one`, `other`                               |
| Francés (`fr`)  | `one`, `many`, `other`                       |
| Ruso (`ru`)     | `one`, `few`, `many`, `other`                |
| Polaco (`pl`)   | `one`, `few`, `many`, `other`                |
| Árabe (`ar`)    | `zero`, `one`, `two`, `few`, `many`, `other` |
| Japonés / Chino | solo `other`                                 |

No necesitas memorizar esto: declara las categorías para las que tienes traducciones e Intlayer recurrirá a `other` cuando sea necesario.

## Limitación

`plural` todavía no puede envolver otros nodos: coloque `t()` alrededor de `plural()`, no dentro.

Válido:

```ts
    totalOpenings: t({
      en: plural({
        one: "{{count}} opening",
        other: "{{count}} openings",
      }),
      fr: plural({
        one: "{{count}} offre",
        other: "{{count}} offres",
      }),
    }),
```

Inválido:

```ts
totalOpenings: plural({
  one: t({
    en: "{{count}} opening",
    fr: "{{count}} offre",
  }),
  other: t({
    en: "{{count}} openings",
    fr: "{{count}} offres",
  }),
}),
```

## Preguntas frecuentes

<FAQ>

<Question title="¿Cómo muestro un mensaje 'No items' cuando el número es cero con `plural()`?">

Añade una clave de número exacto, `'=0'`. Intlayer comprueba los números exactos antes que la categoría CLDR, así que funciona en todos los idiomas:

```ts
plural({
  "=0": "No items",
  one: "{{count}} item",
  other: "{{count}} items",
});
```

La categoría `zero` es distinta: solo se aplica en los idiomas cuyas reglas CLDR la definen, como el árabe. En inglés, 0 cae en `other`.

</Question>

<Question title="¿`plural()` de Intlayer gestiona los ordinales como 1st, 2nd y 3rd?">

No. `plural()` usa reglas cardinales, que responden a "cuántos". Para los ordinales, obtén la categoría con `new Intl.PluralRules(locale, { type: "ordinal" })` de JavaScript y pásala a un [nodo `select()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/select.md) con los casos `one`, `two`, `few` y `other`. En inglés, esto también resuelve bien 11th, 12th y 13th.

</Question>

<Question title="¿Tengo que declarar todas las categorías de plural CLDR para cada idioma?">

No. El tipo de `plural()` solo exige `other`. Añade las categorías que use la gramática de cada idioma, por ejemplo `one` y `other` en inglés, o `one`, `few`, `many` y `other` en polaco. Una categoría ausente recurre a `other`, así que revisa los idiomas con varias formas: el texto de fallback puede ser gramaticalmente incorrecto en ellos.

</Question>

</FAQ>

## Recursos adicionales

- [Documentación de Enumeración](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/enumeration.md)
- [Documentación de Inserción](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/dictionary/insertion.md)
- [Documentación de la CLI de Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/cli/index.md)
- [Documentación de React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_create_react_app.md)
- [Documentación de Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/es/intlayer_with_nextjs_15.md)
